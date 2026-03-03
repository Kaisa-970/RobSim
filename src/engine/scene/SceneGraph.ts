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

  createNode(name: string, parentId?: string): SceneNode {
    const node = new SceneNode(name)
    const parent = parentId ? this._nodesById.get(parentId) : this.root
    if (!parent) {
      throw new Error(`Parent node not found: ${parentId}`)
    }

    parent.addChild(node)
    this._nodesById.set(node.id, node)
    this._eventBus.emit(SceneEvents.NODE_ADDED, { node })

    return node
  }

  removeNode(nodeId: string): void {
    const node = this._nodesById.get(nodeId)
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
