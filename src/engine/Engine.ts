import { EventBus } from '@/engine/scene/EventBus.ts'
import { SceneGraph } from '@/engine/scene/SceneGraph.ts'
import { ComponentRegistry } from '@/engine/scene/ComponentRegistry.ts'
import type { IRenderer } from '@/engine/renderer/IRenderer.ts'
import type { IPhysicsEngine } from '@/engine/physics/IPhysicsEngine.ts'
import type { IInputManager } from '@/engine/input/IInputManager.ts'
import type { IAssetManager } from '@/engine/assets/IAssetManager.ts'
import type { IEngineExtension } from '@/engine/extensions/IEngineExtension.ts'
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
    renderer.connectSceneGraph(this.eventBus)
    for (const ext of this._extensions) {
      ext.onRendererReady?.(renderer)
    }
    log.info('Renderer set')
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
    if (!this._renderer) {
      throw new Error('Renderer must be set before starting Engine')
    }
    this._renderer.start()
    this._running = true
    log.info('Engine started')
  }

  stop(): void {
    if (!this._running) return
    this._renderer?.stop()
    this._running = false
    log.info('Engine stopped')
  }

  get isRunning(): boolean {
    return this._running
  }

  resize(width: number, height: number): void {
    this._renderer?.resize(width, height)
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
    this._renderer = null
    this._physics = null
    this._input = null
    this._assets = null
    this.sceneGraph.dispose()
    this.eventBus.dispose()
    log.info('Engine disposed')
  }
}
