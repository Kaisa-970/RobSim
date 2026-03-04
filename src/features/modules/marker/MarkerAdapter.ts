import * as THREE from 'three'
import type { IComponent } from '@/engine/scene/IComponent.ts'
import type { SceneNode } from '@/engine/scene/SceneNode.ts'
import type { IComponentAdapter } from '@/engine/renderer/adapters/IComponentAdapter.ts'
import { disposeObject3D } from '@/engine/renderer/adapters/IComponentAdapter.ts'
import type { MarkerComponent } from './MarkerComponent.ts'

/**
 * MarkerComponent 的渲染适配器。
 * 将 MarkerComponent 数据转换为一个带颜色的球体 THREE.Mesh。
 */
export class MarkerAdapter implements IComponentAdapter {
  create(component: IComponent, _node: SceneNode): THREE.Object3D {
    const marker = component as MarkerComponent
    const geometry = new THREE.SphereGeometry(marker.radius, 32, 32)
    const material = new THREE.MeshStandardMaterial({ color: marker.color })
    return new THREE.Mesh(geometry, material)
  }

  dispose(object: THREE.Object3D): void {
    disposeObject3D(object)
  }
}
