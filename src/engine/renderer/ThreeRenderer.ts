import * as THREE from 'three'
import { SparkRenderer } from '@sparkjsdev/spark'
import type { IRenderer, ICameraController } from './IRenderer.ts'
import type { IEventBus } from '@/engine/scene/EventBus.ts'
import { ThreeCameraController } from './ThreeCameraController.ts'
import { ThreeSceneAdapter } from './ThreeSceneAdapter.ts'
import type { ComponentAdapterRegistry } from './adapters/ComponentAdapterRegistry.ts'
import { RenderLoop } from './RenderLoop.ts'
import { createLogger } from '@/shared/utils/logger.ts'

const log = createLogger('ThreeRenderer')

/** 渲染器实现，组装 WebGLRenderer + SparkRenderer + Camera + RenderLoop。 */
export class ThreeRenderer implements IRenderer {
  private _webglRenderer!: THREE.WebGLRenderer
  private _spark!: SparkRenderer
  private _cameraController!: ThreeCameraController
  private _sceneAdapter: ThreeSceneAdapter | null = null
  private readonly _adapterRegistry: ComponentAdapterRegistry
  private _renderLoop: RenderLoop

  readonly scene = new THREE.Scene()

  constructor(adapterRegistry: ComponentAdapterRegistry) {
    this._adapterRegistry = adapterRegistry
    this._renderLoop = new RenderLoop()
  }

  get threeScene(): THREE.Scene {
    return this.scene
  }

  get renderLoop(): RenderLoop {
    return this._renderLoop
  }

  initialize(canvas: HTMLCanvasElement): void {
    const width = canvas.clientWidth
    const height = canvas.clientHeight

    this._webglRenderer = new THREE.WebGLRenderer({ canvas, antialias: false })
    this._webglRenderer.setPixelRatio(window.devicePixelRatio)
    this._webglRenderer.setSize(width, height)

    this._cameraController = new ThreeCameraController(canvas, width / height)

    this._spark = new SparkRenderer({ renderer: this._webglRenderer })
    this._cameraController.camera.add(this._spark)
    this.scene.add(this._cameraController.camera)

    this.scene.add(new THREE.AmbientLight(0xffffff, 0.6))
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8)
    dirLight.position.set(5, 10, 5)
    this.scene.add(dirLight)

    this._renderLoop.setRenderFunction(() => this.render())
    this._renderLoop.onBeforeRender(() => this._cameraController.update())

    log.info('Renderer initialized')
  }

  connectSceneGraph(eventBus: IEventBus): void {
    this._sceneAdapter?.dispose()
    this._sceneAdapter = new ThreeSceneAdapter(this.scene, eventBus, this._adapterRegistry)
    log.info('SceneGraph connected')
  }

  start(): void {
    this._renderLoop.start()
  }

  stop(): void {
    this._renderLoop.stop()
  }

  resize(width: number, height: number): void {
    this._webglRenderer.setSize(width, height)
    this._cameraController.resize(width / height)
  }

  render(): void {
    this._webglRenderer.render(this.scene, this._cameraController.camera)
  }

  getCamera(): ICameraController {
    return this._cameraController
  }

  dispose(): void {
    this._renderLoop.dispose()
    this._sceneAdapter?.dispose()
    this._sceneAdapter = null
    this._spark?.material?.dispose()
    this._spark?.geometry?.dispose()
    this._cameraController?.dispose()
    this._webglRenderer?.dispose()
    log.info('Renderer disposed')
  }
}
