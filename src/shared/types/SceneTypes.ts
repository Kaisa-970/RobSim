import type { Disposable } from '@/shared/utils/disposable.ts'

export interface Vector3 {
  x: number
  y: number
  z: number
}

export interface Quaternion {
  x: number
  y: number
  z: number
  w: number
}

export interface Transform {
  position: Vector3
  rotation: Quaternion
  scale: Vector3
}

export function createDefaultTransform(): Transform {
  return {
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
  }
}

export interface SerializedComponent {
  type: string
  data: Record<string, unknown>
  assetRefs?: string[]
}

export interface SerializedNode {
  id: string
  name: string
  parentId: string | null
  transform: Transform
  metadata: Record<string, unknown>
  components: SerializedComponent[]
}

export interface SceneDocument {
  version: number
  meta: {
    name: string
    createdAt: string
    updatedAt: string
    thumbnail?: string
  }
  nodes: SerializedNode[]
  settings: {
    physics?: Record<string, unknown>
    rendering?: Record<string, unknown>
    environment?: Record<string, unknown>
  }
}

export type { Disposable }
