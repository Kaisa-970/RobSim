import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import type { ICameraController } from './IRenderer.ts'

/**
 * 封装 Three.js OrbitControls，对外暴露 ICameraController 接口。
 *
 * 内部持有 PerspectiveCamera，外部通过接口方法操作，不接触 THREE 类型。
 */
export class ThreeCameraController implements ICameraController {
  readonly camera: THREE.PerspectiveCamera
  private readonly _controls: OrbitControls

  constructor(canvas: HTMLCanvasElement, aspect: number) {
    this.camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 2000)
    this.camera.position.set(5, 5, 5)

    this._controls = new OrbitControls(this.camera, canvas)
    this._controls.enableDamping = true
    this._controls.dampingFactor = 0.08
    this._controls.minDistance = 0.5
    this._controls.maxDistance = 500
  }

  setTarget(x: number, y: number, z: number): void {
    this._controls.target.set(x, y, z)
    this._controls.update()
  }

  setPosition(x: number, y: number, z: number): void {
    this.camera.position.set(x, y, z)
    this._controls.update()
  }

  setEnabled(enabled: boolean): void {
    this._controls.enabled = enabled
  }

  update(): void {
    this._controls.update()
  }

  resize(aspect: number): void {
    this.camera.aspect = aspect
    this.camera.updateProjectionMatrix()
  }

  dispose(): void {
    this._controls.dispose()
  }
}
