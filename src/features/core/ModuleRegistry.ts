import type { IModule } from './IModule.ts'
import type { FeatureServices } from './FeatureServices.ts'
import type { IEventBus } from '@/engine/scene/EventBus.ts'
import { ModuleEvents } from '@/shared/types/EventTypes.ts'
import { createLogger } from '@/shared/utils/logger.ts'

const log = createLogger('ModuleRegistry')

export type ModuleStatus = 'registered' | 'installed' | 'active' | 'inactive' | 'disposed' | 'error'

interface ModuleEntry {
  module: IModule
  status: ModuleStatus
  error?: Error
}

const VALID_TRANSITIONS: Record<string, ModuleStatus[]> = {
  registered: ['installed'],
  installed:  ['active', 'disposed'],
  active:     ['inactive'],
  inactive:   ['active', 'disposed'],
}

export class ModuleRegistry {
  private readonly _modules = new Map<string, ModuleEntry>()
  private readonly _eventBus: IEventBus

  constructor(eventBus: IEventBus) {
    this._eventBus = eventBus
  }

  register(module: IModule): void {
    if (this._modules.has(module.id)) {
      throw new Error(`Module "${module.id}" is already registered`)
    }
    this._modules.set(module.id, { module, status: 'registered' })
    log.info(`Module registered: ${module.id}`)
  }

  async install(moduleId: string, services: FeatureServices): Promise<void> {
    const entry = this._getEntry(moduleId)
    this._assertTransition(moduleId, entry.status, 'installed')
    try {
      await entry.module.install(services)
      entry.status = 'installed'
      log.info(`Module installed: ${moduleId}`)
    } catch (e) {
      this._setError(entry, moduleId, e as Error, 'install')
    }
  }

  async activate(moduleId: string): Promise<void> {
    const entry = this._getEntry(moduleId)
    this._assertTransition(moduleId, entry.status, 'active')
    try {
      await entry.module.activate()
      entry.status = 'active'
      log.info(`Module activated: ${moduleId}`)
    } catch (e) {
      this._setError(entry, moduleId, e as Error, 'activate')
    }
  }

  async deactivate(moduleId: string): Promise<void> {
    const entry = this._getEntry(moduleId)
    this._assertTransition(moduleId, entry.status, 'inactive')
    try {
      await entry.module.deactivate()
      entry.status = 'inactive'
      log.info(`Module deactivated: ${moduleId}`)
    } catch (e) {
      this._setError(entry, moduleId, e as Error, 'deactivate')
    }
  }

  async dispose(moduleId: string): Promise<void> {
    const entry = this._getEntry(moduleId)
    if (entry.status === 'disposed') return
    if (entry.status === 'active') {
      await this.deactivate(moduleId)
    }
    try {
      await entry.module.dispose()
      entry.status = 'disposed'
      log.info(`Module disposed: ${moduleId}`)
    } catch (e) {
      log.error(`Module dispose failed: ${moduleId}`, e)
    }
  }

  getStatus(moduleId: string): ModuleStatus {
    return this._getEntry(moduleId).status
  }

  getModule(moduleId: string): IModule {
    return this._getEntry(moduleId).module
  }

  getAllModules(): IModule[] {
    return Array.from(this._modules.values()).map(e => e.module)
  }

  async disposeAll(): Promise<void> {
    for (const [id, entry] of this._modules) {
      if (entry.status !== 'disposed') {
        await this.dispose(id)
      }
    }
    this._modules.clear()
  }

  private _getEntry(moduleId: string): ModuleEntry {
    const entry = this._modules.get(moduleId)
    if (!entry) throw new Error(`Module not found: "${moduleId}"`)
    return entry
  }

  private _assertTransition(moduleId: string, from: ModuleStatus, to: ModuleStatus): void {
    const allowed = VALID_TRANSITIONS[from]
    if (!allowed || !allowed.includes(to)) {
      throw new Error(
        `Invalid module transition for "${moduleId}": ${from} → ${to}`
      )
    }
  }

  private _setError(entry: ModuleEntry, moduleId: string, error: Error, phase: string): void {
    entry.status = 'error'
    entry.error = error
    log.error(`Module ${phase} failed: ${moduleId}`, error)
    this._eventBus.emit(ModuleEvents.ERROR, { moduleId, error })
  }
}
