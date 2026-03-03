import { EventBus } from './scene/EventBus.ts'
import { SceneGraph } from './scene/SceneGraph.ts'
import { ComponentRegistry } from './scene/ComponentRegistry.ts'
import type { IRenderer } from './renderer/IRenderer.ts'
import type { IPhysicsEngine } from './physics/IPhysicsEngine.ts'
import type { IInputManager } from './input/IInputManager.ts'
import type { IAssetManager } from './assets/IAssetManager.ts'
import type { IEngineExtension } from './extensions/IEngineExtension.ts'
import { createLogger } from '@/shared/utils/logger.ts'

const log = createLogger('Engine')

export interface EngineOptions {
  canvas: HTMLCanvasElement
  physics?: {
    workerUrl: string
    hz: number
  }
}

export class Engine {
  readonly eventBus: EventBus
  readonly sceneGraph: SceneGraph
  readonly componentRegistry: ComponentRegistry

  private _renderer: IRenderer | null = null
  private _physics: IPhysicsEngine | null = null
  private _input: IInputManager | null = null
  private _assets: IAssetManager | null = null
  private readonly _extensions: IEngineExtension[] = []
  private _running = false

  private readonly _options: EngineOptions

  constructor(options: EngineOptions) {
    this._options = options
    this.eventBus = new EventBus()
    this.sceneGraph = new SceneGraph(this.eventBus)
    this.componentRegistry = new ComponentRegistry()
    log.info('Engine created')
  }

  get renderer(): IRenderer | null { return this._renderer }
  get physics(): IPhysicsEngine | null { return this._physics }
  get input(): IInputManager | null { return this._input }
  get assets(): IAssetManager | null { return this._assets }
  get canvas(): HTMLCanvasElement { return this._options.canvas }

  setRenderer(renderer: IRenderer): void {
    this._renderer = renderer
    for (const ext of this._extensions) {
      ext.onRendererReady?.(renderer)
    }
  }

  setPhysics(physics: IPhysicsEngine): void {
    this._physics = physics
    for (const ext of this._extensions) {
      ext.onPhysicsReady?.(physics)
    }
  }

  setInput(input: IInputManager): void {
    this._input = input
  }

  setAssets(assets: IAssetManager): void {
    this._assets = assets
  }

  addExtension(extension: IEngineExtension): void {
    this._extensions.push(extension)
    if (this._renderer) extension.onRendererReady?.(this._renderer)
    if (this._physics) extension.onPhysicsReady?.(this._physics)
    log.info(`Extension added: ${extension.id}`)
  }

  start(): void {
    if (this._running) return
    this._running = true
    log.info('Engine started')
  }

  stop(): void {
    if (!this._running) return
    this._running = false
    log.info('Engine stopped')
  }

  get isRunning(): boolean {
    return this._running
  }

  dispose(): void {
    this.stop()
    for (const ext of this._extensions) {
      ext.onDispose?.()
    }
    this._extensions.length = 0
    this._renderer?.dispose()
    this._physics?.dispose()
    this._input?.dispose()
    this._assets?.dispose()
    this.sceneGraph.dispose()
    this.eventBus.dispose()
    log.info('Engine disposed')
  }
}
