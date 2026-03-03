import { type IComponent, ComponentType } from '@/engine/scene/IComponent.ts'
import type { SerializedComponent } from '@/shared/types/SceneTypes.ts'

export const MeshType = {
  PRIMITIVE: 'primitive',
  GLTF: 'gltf',
  URDF: 'urdf',
} as const

export type MeshType = typeof MeshType[keyof typeof MeshType]

export const PrimitiveShape = {
  BOX: 'box',
  SPHERE: 'sphere',
  CYLINDER: 'cylinder',
  PLANE: 'plane',
} as const

export type PrimitiveShape = typeof PrimitiveShape[keyof typeof PrimitiveShape]

export interface MeshComponentData {
  meshType: MeshType
  url?: string
  primitive?: {
    shape: PrimitiveShape
    color?: number
    width?: number
    height?: number
    depth?: number
    radius?: number
  }
}

/** 通用网格组件，支持基础几何体和外部模型（glTF / URDF）。 */
export class MeshComponent implements IComponent {
  readonly type = ComponentType.MESH
  meshType: MeshType
  url?: string
  primitive?: MeshComponentData['primitive']

  constructor(data: MeshComponentData) {
    this.meshType = data.meshType
    this.url = data.url
    this.primitive = data.primitive
  }

  serialize(): SerializedComponent {
    const data: Record<string, unknown> = { meshType: this.meshType }
    if (this.url) {
      data.url = this.url
      return { type: this.type, data, assetRefs: [this.url] }
    }
    if (this.primitive) {
      data.primitive = this.primitive
    }
    return { type: this.type, data }
  }

  deserialize(source: SerializedComponent): void {
    this.meshType = source.data.meshType as MeshType
    this.url = source.data.url as string | undefined
    this.primitive = source.data.primitive as MeshComponentData['primitive']
  }

  dispose(): void {
    // GPU 资源由 ThreeSceneAdapter 管理
  }
}
