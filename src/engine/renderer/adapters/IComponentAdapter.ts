import * as THREE from 'three'
import type { IComponent } from '@/engine/scene/IComponent.ts'
import type { SceneNode } from '@/engine/scene/SceneNode.ts'

/**
 * 组件渲染适配器：将 SceneNode 上的 IComponent 转换为 THREE.Object3D。
 *
 * 每种组件类型注册一个 Adapter，ThreeSceneAdapter 通过注册表查找，
 * 避免硬编码组件类型判断。新增组件类型只需实现此接口并注册。
 */
export interface IComponentAdapter {
  /**
   * 根据组件数据创建 THREE.Object3D。
   *
   * 对于异步加载的资产（如 GLTF），应立即返回 placeholder，
   * 加载完成后通过 onReplace 回调通知 ThreeSceneAdapter 替换。
   */
  create(
    component: IComponent,
    node: SceneNode,
    onReplace: (nodeId: string, newObj: THREE.Object3D) => void,
  ): THREE.Object3D

  /** 释放 THREE.Object3D 占用的 GPU 资源。 */
  dispose(object: THREE.Object3D): void
}

/** 通用的 Object3D 资源释放：遍历子树，dispose 所有 Mesh 的 geometry 和 material。 */
export function disposeObject3D(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.geometry?.dispose()
      if (child.material instanceof THREE.Material) {
        child.material.dispose()
      } else if (Array.isArray(child.material)) {
        child.material.forEach((m) => m.dispose())
      }
    }
  })
}
