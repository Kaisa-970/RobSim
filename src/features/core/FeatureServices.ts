import type { IRenderer } from '@/engine/renderer/IRenderer.ts'
import type { IPhysicsEngine } from '@/engine/physics/IPhysicsEngine.ts'
import type { SceneGraph } from '@/engine/scene/SceneGraph.ts'
import type { IEventBus } from '@/engine/scene/EventBus.ts'
import type { IInputManager } from '@/engine/input/IInputManager.ts'
import type { IAssetManager } from '@/engine/assets/IAssetManager.ts'
import type { CommandStack } from './CommandStack.ts'
import type { SelectionModel } from './SelectionModel.ts'
import type { ToolState } from './ToolState.ts'

/** 注入给模块的服务集合，聚合 Engine 能力和 Feature 层基础设施。 */
export interface FeatureServices {
  readonly renderer: IRenderer
  readonly physics: IPhysicsEngine | null
  readonly sceneGraph: SceneGraph
  readonly eventBus: IEventBus
  readonly input: IInputManager | null
  readonly assets: IAssetManager | null
  readonly commandStack: CommandStack
  readonly selection: SelectionModel
  readonly toolState: ToolState
}
