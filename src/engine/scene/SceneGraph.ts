import { SceneNode } from './SceneNode.ts'
import type { IEventBus } from './EventBus.ts'
import { SceneEvents } from '@/shared/types/EventTypes.ts'

export class SceneGraph {
  readonly root: SceneNode
  private readonly _nodesById = new Map<string, SceneNode>()

  private readonly _eventBus: IEventBus

  constructor(eventBus: IEventBus) {
    this._eventBus = eventBus
    this.root = new SceneNode('__root__', '__root__')
    this._nodesById.set(this.root.id, this.root)
  }

  createNode(name: string, parent?: SceneNode | string): SceneNode {
    const node = new SceneNode(name)
    this._attachNode(node, parent)
    return node
  }

  /** 将已配置好组件/变换的节点加入场景，事件在挂载后才发出。 */
  addNode(node: SceneNode, parent?: SceneNode | string): void {
    this._attachNode(node, parent)
  }

  private _resolveParent(parent?: SceneNode | string): SceneNode {
    if (!parent) return this.root
    if (parent instanceof SceneNode) return parent
    const found = this._nodesById.get(parent)
    if (!found) throw new Error(`Parent node not found: ${parent}`)
    return found
  }

  private _attachNode(node: SceneNode, parent?: SceneNode | string): void {
    const parentNode = this._resolveParent(parent)
    parentNode.addChild(node)
    this._nodesById.set(node.id, node)
    this._eventBus.emit(SceneEvents.NODE_ADDED, { node })
  }

  removeNode(target: SceneNode | string): void {
    const node = target instanceof SceneNode ? target : this._nodesById.get(target)
    if (!node || node === this.root) return

    if (node.parent) {
      node.parent.removeChild(node)
    }

    const removedNodes: SceneNode[] = []
    node.traverse((n) => {
      removedNodes.push(n)
      this._nodesById.delete(n.id)
    })

    for (const n of removedNodes) {
      this._eventBus.emit(SceneEvents.NODE_REMOVED, { node: n })
    }

    node.dispose()
  }

  findById(id: string): SceneNode | undefined {
    return this._nodesById.get(id)
  }

  notifyChanged(node: SceneNode, property: string): void {
    this._eventBus.emit(SceneEvents.NODE_CHANGED, { node, property })
  }

  traverse(callback: (node: SceneNode) => void): void {
    this.root.traverse(callback)
  }

  dispose(): void {
    this.root.dispose()
    this._nodesById.clear()
  }
}
