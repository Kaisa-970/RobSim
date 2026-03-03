import { type IComponent, ComponentType } from '@/engine/scene/IComponent.ts'
import type { SerializedComponent } from '@/shared/types/SceneTypes.ts'

export interface SplatComponentData {
  url: string
}

/** 3DGS 高斯泼溅组件，持有 splat 资产 URL。 */
export class SplatComponent implements IComponent {
  readonly type = ComponentType.SPLAT
  url: string

  constructor(data: SplatComponentData) {
    this.url = data.url
  }

  serialize(): SerializedComponent {
    return {
      type: this.type,
      data: { url: this.url },
      assetRefs: [this.url],
    }
  }

  deserialize(data: SerializedComponent): void {
    this.url = data.data.url as string
  }

  dispose(): void {
    // GPU 资源由 ThreeSceneAdapter 管理
  }
}
