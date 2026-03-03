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

  addChild(child: SceneNode): void {
    if (child.parent) {
      child.parent.removeChild(child)
    }
    child.parent = this
    this.children.push(child)
  }

  removeChild(child: SceneNode): void {
    const index = this.children.indexOf(child)
    if (index !== -1) {
      this.children.splice(index, 1)
      child.parent = null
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
