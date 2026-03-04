import type { IComponentAdapter } from './IComponentAdapter.ts'

/**
 * 组件渲染适配器注册表。
 *
 * 独立于 ThreeRenderer 和 ThreeSceneAdapter，在 Composition Root 创建，
 * 注册所有内置和自定义的适配器后，通过构造注入传给 ThreeRenderer。
 * ThreeSceneAdapter 按引用查询，运行时注册也立即生效。
 */
export class ComponentAdapterRegistry {
  private readonly _adapters = new Map<string, IComponentAdapter>()

  /** 注册组件渲染适配器。同一 componentType 重复注册会覆盖。 */
  register(componentType: string, adapter: IComponentAdapter): void {
    this._adapters.set(componentType, adapter)
  }

  get(componentType: string): IComponentAdapter | undefined {
    return this._adapters.get(componentType)
  }

  has(componentType: string): boolean {
    return this._adapters.has(componentType)
  }
}
