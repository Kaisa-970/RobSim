import type { IEventBus } from '@/engine/scene/EventBus.ts'

/** 相机控制器，提供旋转/缩放/平移控制。 */
export interface ICameraController {
  setTarget(x: number, y: number, z: number): void
  setPosition(x: number, y: number, z: number): void
  setEnabled(enabled: boolean): void
  update(): void
  dispose(): void
}

/** 渲染器接口，上层唯一依赖的渲染能力抽象。 */
export interface IRenderer {
  initialize(canvas: HTMLCanvasElement): void
  /** 将渲染器内部场景与 SceneGraph 事件总线连接，实现数据驱动渲染。 */
  connectSceneGraph(eventBus: IEventBus): void
  start(): void
  stop(): void
  resize(width: number, height: number): void
  render(): void
  dispose(): void
  getCamera(): ICameraController
}
