import type { Engine } from '@/engine/Engine.ts'
import type { IModule, ModuleContributions } from './IModule.ts'
import type { FeatureServices } from './FeatureServices.ts'
import { ModuleRegistry, ModuleStatus } from './ModuleRegistry.ts'
import { CommandStack } from './CommandStack.ts'
import { SelectionModel } from './SelectionModel.ts'
import { ToolState } from './ToolState.ts'
import { createLogger } from '@/shared/utils/logger.ts'

const log = createLogger('FeatureHost')

export class FeatureHost {
  private readonly _registry: ModuleRegistry
  private _services: FeatureServices | null = null
  private _disposed = false

  private readonly _engine: Engine

  constructor(engine: Engine) {
    this._engine = engine
    this._registry = new ModuleRegistry(engine.eventBus)
  }

  use(module: IModule): this {
    this._registry.register(module)
    return this
  }

  async mount(): Promise<void> {
    if (this._disposed) return

    const services = this._createServices()
    this._services = services

    for (const module of this._registry.getAllModules()) {
      if (this._disposed) return
      await this._registry.install(module.id, services)
      if (this._disposed) return
      if (this._registry.getStatus(module.id) === ModuleStatus.INSTALLED) {
        await this._registry.activate(module.id)
      } else {
        log.warn(`Skipping activate for "${module.id}" (status: ${this._registry.getStatus(module.id)})`)
      }
    }

    if (!this._disposed) {
      log.info('FeatureHost mounted')
    }
  }

  async activate(...moduleIds: string[]): Promise<void> {
    for (const id of moduleIds) {
      await this._registry.activate(id)
    }
  }

  async deactivate(...moduleIds: string[]): Promise<void> {
    for (const id of moduleIds) {
      await this._registry.deactivate(id)
    }
  }

  get services(): FeatureServices | null {
    return this._services
  }

  /** 收集所有活跃模块的贡献点，合并为一个 ModuleContributions。 */
  getActiveContributions(): ModuleContributions {
    const result: Required<ModuleContributions> = {
      toolbarItems: [],
      panels: [],
      shortcuts: [],
      menuItems: [],
      statusBarItems: [],
    }

    for (const module of this._registry.getActiveModules()) {
      const contrib = module.getContributions?.()
      if (!contrib) continue
      if (contrib.toolbarItems) result.toolbarItems.push(...contrib.toolbarItems)
      if (contrib.panels) result.panels.push(...contrib.panels)
      if (contrib.shortcuts) result.shortcuts.push(...contrib.shortcuts)
      if (contrib.menuItems) result.menuItems.push(...contrib.menuItems)
      if (contrib.statusBarItems) result.statusBarItems.push(...contrib.statusBarItems)
    }

    result.toolbarItems.sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    return result
  }

  async dispose(): Promise<void> {
    this._disposed = true
    await this._registry.disposeAll()
    this._services = null
    log.info('FeatureHost disposed')
  }

  private _createServices(): FeatureServices {
    const engine = this._engine

    if (!engine.renderer) {
      throw new Error('Renderer must be set before mounting FeatureHost')
    }

    return {
      renderer: engine.renderer,
      physics: engine.physics,
      sceneGraph: engine.sceneGraph,
      eventBus: engine.eventBus,
      input: engine.input,
      assets: engine.assets,
      commandStack: new CommandStack(engine.eventBus),
      selection: new SelectionModel(engine.eventBus),
      toolState: new ToolState(engine.eventBus),
    }
  }
}
