import type { IRenderer } from '../renderer/IRenderer.ts'
import type { IPhysicsEngine } from '../physics/IPhysicsEngine.ts'

/** Engine 扩展点 — 用于扩展渲染管线或底层能力，不用于业务功能。 */
export interface IEngineExtension {
  readonly id: string
  onRendererReady?(renderer: IRenderer): void
  onPhysicsReady?(physics: IPhysicsEngine): void
  onDispose?(): void
}
