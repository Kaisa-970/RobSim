import type { SerializedComponent } from '@/shared/types/SceneTypes.ts'

export const ComponentType = {
  SPLAT: 'splat',
  MESH: 'mesh',
} as const

export type ComponentType = typeof ComponentType[keyof typeof ComponentType]

/** ECS 组件接口。Engine 提供通用组件，Feature 层通过 ComponentRegistry 注册业务组件。 */
export interface IComponent {
  readonly type: string
  serialize(): SerializedComponent
  deserialize(data: SerializedComponent): void
  dispose(): void
}
