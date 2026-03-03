import type { Transform } from '@/shared/types/SceneTypes.ts'
import { createDefaultTransform } from '@/shared/types/SceneTypes.ts'
import type { IComponent } from './IComponent.ts'

let _nodeIdCounter = 0

function generateNodeId(): string {
  return `node_${++_nodeIdCounter}`
}

export class SceneNode {
  readonly id: string
  name: string
  transform: Transform
  parent: SceneNode | null = null
  readonly children: SceneNode[] = []
  readonly components = new Map<string, IComponent>()
  metadata: Record<string, unknown> = {}
  visible = true
  locked = false

  constructor(name: string, id?: string) {
    this.id = id ?? generateNodeId()
    this.name = name
    this.transform = createDefaultTransform()
  }

  /** @internal 由 SceneGraph 调用，外部请使用 SceneGraph.addNode(node, parentId)。 */
  addChild(child: SceneNode): void {
    if (child.parent) {
      child.parent.removeChild(child)
    }
    child.parent = this
    this.children.push(child)
  }

  /** @internal 由 SceneGraph 调用，外部请使用 SceneGraph.removeNode(nodeId)。 */
  removeChild(child: SceneNode): void {
    const index = this.children.indexOf(child)
    if (index !== -1) {
      this.children.splice(index, 1)
      child.parent = null
    }
  }

  addComponent(component: IComponent): this {
    this.components.set(component.type, component)
    return this
  }

  removeComponent(type: string): void {
    const comp = this.components.get(type)
    if (comp) {
      comp.dispose()
      this.components.delete(type)
    }
  }

  getComponent<T extends IComponent>(type: string): T | undefined {
    return this.components.get(type) as T | undefined
  }

  traverse(callback: (node: SceneNode) => void): void {
    callback(this)
    for (const child of [...this.children]) {
      child.traverse(callback)
    }
  }

  dispose(): void {
    for (const component of this.components.values()) {
      component.dispose()
    }
    this.components.clear()
    for (const child of [...this.children]) {
      child.dispose()
    }
    this.children.length = 0
    this.parent = null
  }
}
