import type { IModule } from './IModule.ts'
import type { FeatureServices } from './FeatureServices.ts'
import type { IEventBus } from '@/engine/scene/EventBus.ts'
import { ModuleEvents } from '@/shared/types/EventTypes.ts'
import { createLogger } from '@/shared/utils/logger.ts'

const log = createLogger('ModuleRegistry')

export const ModuleStatus = {
  REGISTERED: 'registered',
  INSTALLED:  'installed',
  ACTIVE:     'active',
  INACTIVE:   'inactive',
  DISPOSED:   'disposed',
  ERROR:      'error',
} as const

export type ModuleStatus = typeof ModuleStatus[keyof typeof ModuleStatus]

interface ModuleEntry {
  module: IModule
  status: ModuleStatus
  error?: Error
}

const VALID_TRANSITIONS: Partial<Record<ModuleStatus, ModuleStatus[]>> = {
  [ModuleStatus.REGISTERED]: [ModuleStatus.INSTALLED],
  [ModuleStatus.INSTALLED]:  [ModuleStatus.ACTIVE, ModuleStatus.DISPOSED],
  [ModuleStatus.ACTIVE]:     [ModuleStatus.INACTIVE],
  [ModuleStatus.INACTIVE]:   [ModuleStatus.ACTIVE, ModuleStatus.DISPOSED],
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
    this._modules.set(module.id, { module, status: ModuleStatus.REGISTERED })
    log.info(`Module registered: ${module.id}`)
  }

  async install(moduleId: string, services: FeatureServices): Promise<void> {
    const entry = this._getEntry(moduleId)
    this._assertTransition(moduleId, entry.status, ModuleStatus.INSTALLED)
    try {
      await entry.module.install(services)
      entry.status = ModuleStatus.INSTALLED
      log.info(`Module installed: ${moduleId}`)
    } catch (e) {
      this._setError(entry, moduleId, e as Error, 'install')
    }
  }

  async activate(moduleId: string): Promise<void> {
    const entry = this._getEntry(moduleId)
    this._assertTransition(moduleId, entry.status, ModuleStatus.ACTIVE)
    try {
      await entry.module.activate()
      entry.status = ModuleStatus.ACTIVE
      log.info(`Module activated: ${moduleId}`)
    } catch (e) {
      this._setError(entry, moduleId, e as Error, 'activate')
    }
  }

  async deactivate(moduleId: string): Promise<void> {
    const entry = this._getEntry(moduleId)
    this._assertTransition(moduleId, entry.status, ModuleStatus.INACTIVE)
    try {
      await entry.module.deactivate()
      entry.status = ModuleStatus.INACTIVE
      log.info(`Module deactivated: ${moduleId}`)
    } catch (e) {
      this._setError(entry, moduleId, e as Error, 'deactivate')
    }
  }

  async dispose(moduleId: string): Promise<void> {
    const entry = this._getEntry(moduleId)
    if (entry.status === ModuleStatus.DISPOSED || entry.status === ModuleStatus.REGISTERED) return

    if (entry.status === ModuleStatus.ACTIVE) {
      try {
        await entry.module.deactivate()
        entry.status = ModuleStatus.INACTIVE
      } catch (e) {
        log.error(`Module deactivate failed during dispose: ${moduleId}`, e)
      }
    }

    try {
      await entry.module.dispose()
      entry.status = ModuleStatus.DISPOSED
      log.info(`Module disposed: ${moduleId}`)
    } catch (e) {
      entry.status = ModuleStatus.DISPOSED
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

  getActiveModules(): IModule[] {
    return Array.from(this._modules.values())
      .filter(e => e.status === ModuleStatus.ACTIVE)
      .map(e => e.module)
  }

  async disposeAll(): Promise<void> {
    for (const [id, entry] of this._modules) {
      if (entry.status !== ModuleStatus.DISPOSED) {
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
    entry.status = ModuleStatus.ERROR
    entry.error = error
    log.error(`Module ${phase} failed: ${moduleId}`, error)
    this._eventBus.emit(ModuleEvents.ERROR, { moduleId, error })
  }
}
