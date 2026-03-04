import type { IComponent } from '@/engine/scene/IComponent.ts'
import type { SerializedComponent } from '@/shared/types/SceneTypes.ts'

export const MarkerComponentType = 'marker'

export interface MarkerComponentData {
  color?: number
  radius?: number
}

/** 自定义标记组件：在场景中放置一个彩色球体标记点。 */
export class MarkerComponent implements IComponent {
  readonly type = MarkerComponentType
  color: number
  radius: number

  constructor(data: MarkerComponentData = {}) {
    this.color = data.color ?? 0xff0000
    this.radius = data.radius ?? 0.3
  }

  serialize(): SerializedComponent {
    return {
      type: this.type,
      data: { color: this.color, radius: this.radius },
      assetRefs: [],
    }
  }

  deserialize(data: SerializedComponent): void {
    this.color = (data.data.color as number) ?? 0xff0000
    this.radius = (data.data.radius as number) ?? 0.3
  }

  dispose(): void {}
}
