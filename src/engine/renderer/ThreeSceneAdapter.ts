import * as THREE from 'three'
import type { IEventBus } from '@/engine/scene/EventBus.ts'
import type { SceneNode } from '@/engine/scene/SceneNode.ts'
import { SceneEvents } from '@/shared/types/EventTypes.ts'
import { DisposableStore } from '@/shared/utils/disposable.ts'
import { ComponentType } from '@/engine/scene/IComponent.ts'
import type { IComponentAdapter } from './adapters/IComponentAdapter.ts'
import { disposeObject3D } from './adapters/IComponentAdapter.ts'
import { MeshComponentAdapter } from './adapters/MeshComponentAdapter.ts'
import { SplatComponentAdapter } from './adapters/SplatComponentAdapter.ts'
import { createLogger } from '@/shared/utils/logger.ts'

const log = createLogger('ThreeSceneAdapter')

/**
 * SceneGraph → THREE.Scene 的桥接层。
 *
 * 监听 SceneGraph 事件，通过组件适配器注册表将 SceneNode 上的 Component
 * 自动转换为对应的 THREE.Object3D，维护 nodeId → Object3D 的映射。
 *
 * 新增组件类型只需实现 IComponentAdapter 并调用 registerAdapter 注册，
 * 无需修改此类的核心逻辑。
 */
export class ThreeSceneAdapter {
  private readonly _threeScene: THREE.Scene
  private readonly _objectMap = new Map<string, THREE.Object3D>()
  private readonly _nodeAdapterTypes = new Map<string, string>()
  private readonly _adapters = new Map<string, IComponentAdapter>()
  private readonly _disposables = new DisposableStore()

  constructor(threeScene: THREE.Scene, eventBus: IEventBus) {
    this._threeScene = threeScene

    this.registerAdapter(ComponentType.MESH, new MeshComponentAdapter())
    this.registerAdapter(ComponentType.SPLAT, new SplatComponentAdapter())

    this._disposables.add(
      eventBus.on(SceneEvents.NODE_ADDED, (e) => this._onNodeAdded(e.node))
    )
    this._disposables.add(
      eventBus.on(SceneEvents.NODE_REMOVED, (e) => this._onNodeRemoved(e.node))
    )
    this._disposables.add(
      eventBus.on(SceneEvents.NODE_CHANGED, (e) => this._onNodeChanged(e.node, e.property))
    )
  }

  /** 注册组件渲染适配器。同一 componentType 重复注册会覆盖。 */
  registerAdapter(componentType: string, adapter: IComponentAdapter): void {
    this._adapters.set(componentType, adapter)
  }

  getObject3D(nodeId: string): THREE.Object3D | undefined {
    return this._objectMap.get(nodeId)
  }

  private _onNodeAdded(node: SceneNode): void {
    if (node.id === '__root__') return

    for (const [type, component] of node.components) {
      const adapter = this._adapters.get(type)
      if (adapter) {
        const obj = adapter.create(component, node, (nodeId, newObj) => {
          this._replaceObject(nodeId, newObj, node)
        })
        this._applyTransform(obj, node)
        this._threeScene.add(obj)
        this._objectMap.set(node.id, obj)
        this._nodeAdapterTypes.set(node.id, type)
        return
      }
    }
  }

  /**
   * 异步加载完成后替换 placeholder。
   * 处理加载期间节点已被移除的边界情况。
   */
  private _replaceObject(nodeId: string, newObj: THREE.Object3D, node: SceneNode): void {
    const oldObj = this._objectMap.get(nodeId)
    if (!oldObj) {
      disposeObject3D(newObj)
      return
    }

    const adapterType = this._nodeAdapterTypes.get(nodeId)
    const adapter = adapterType ? this._adapters.get(adapterType) : undefined
    if (adapter) {
      adapter.dispose(oldObj)
    } else {
      disposeObject3D(oldObj)
    }

    this._threeScene.remove(oldObj)
    this._applyTransform(newObj, node)
    this._threeScene.add(newObj)
    this._objectMap.set(nodeId, newObj)
  }

  private _onNodeRemoved(node: SceneNode): void {
    const obj = this._objectMap.get(node.id)
    if (!obj) return

    const adapterType = this._nodeAdapterTypes.get(node.id)
    const adapter = adapterType ? this._adapters.get(adapterType) : undefined
    if (adapter) {
      adapter.dispose(obj)
    } else {
      disposeObject3D(obj)
    }

    this._threeScene.remove(obj)
    this._objectMap.delete(node.id)
    this._nodeAdapterTypes.delete(node.id)
    log.info(`Removed object: ${node.name}`)
  }

  private _onNodeChanged(node: SceneNode, property: string): void {
    if (property !== 'transform') return

    const obj = this._objectMap.get(node.id)
    if (!obj) return

    const t = node.transform
    obj.position.set(t.position.x, t.position.y, t.position.z)
    obj.quaternion.set(t.rotation.x, t.rotation.y, t.rotation.z, t.rotation.w)
    obj.scale.set(t.scale.x, t.scale.y, t.scale.z)
  }

  private _applyTransform(obj: THREE.Object3D, node: SceneNode): void {
    const t = node.transform
    obj.position.set(t.position.x, t.position.y, t.position.z)
    obj.quaternion.set(t.rotation.x, t.rotation.y, t.rotation.z, t.rotation.w)
    obj.scale.set(t.scale.x, t.scale.y, t.scale.z)
  }

  dispose(): void {
    this._disposables.dispose()
    for (const [nodeId, obj] of this._objectMap) {
      const adapterType = this._nodeAdapterTypes.get(nodeId)
      const adapter = adapterType ? this._adapters.get(adapterType) : undefined
      if (adapter) {
        adapter.dispose(obj)
      } else {
        disposeObject3D(obj)
      }
      this._threeScene.remove(obj)
    }
    this._objectMap.clear()
    this._nodeAdapterTypes.clear()
    log.info('ThreeSceneAdapter disposed')
  }
}
