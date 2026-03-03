import type { IComponent } from './IComponent.ts'
import type { SerializedComponent } from '@/shared/types/SceneTypes.ts'

type ComponentFactory = (data: SerializedComponent) => IComponent

export class ComponentRegistry {
  private readonly _factories = new Map<string, ComponentFactory>()

  register(type: string, factory: ComponentFactory): void {
    if (this._factories.has(type)) {
      throw new Error(`Component type "${type}" is already registered`)
    }
    this._factories.set(type, factory)
  }

  create(data: SerializedComponent): IComponent {
    const factory = this._factories.get(data.type)
    if (!factory) {
      throw new Error(`Unknown component type: "${data.type}"`)
    }
    return factory(data)
  }

  has(type: string): boolean {
    return this._factories.has(type)
  }

  getRegisteredTypes(): string[] {
    return Array.from(this._factories.keys())
  }
}
