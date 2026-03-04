import type { ReactNode } from 'react'
import type { FeatureServices } from './FeatureServices.ts'

export interface ToolbarItem {
  id: string
  label: string
  icon?: string
  order?: number
  onClick: () => void
}

export interface PanelItem {
  id: string
  label: string
  position: 'left' | 'right' | 'bottom'
  render: () => ReactNode
}

export interface ShortcutItem {
  id: string
  keys: string
  action: () => void
}

export interface MenuItem {
  id: string
  label: string
  path: string[]
  onClick: () => void
}

export interface StatusBarItem {
  id: string
  render: () => ReactNode
  position: 'left' | 'right'
}

/** 模块向 UI Shell 声明的贡献点，Shell 统一渲染，模块不关心样式。 */
export interface ModuleContributions {
  toolbarItems?: ToolbarItem[]
  panels?: PanelItem[]
  shortcuts?: ShortcutItem[]
  menuItems?: MenuItem[]
  statusBarItems?: StatusBarItem[]
}

/**
 * Feature 模块统一接口。
 *
 * 生命周期：registered → installed → active ⇄ inactive → disposed
 *
 * 所有生命周期方法支持异步（返回 `Promise<void> | void`），
 * 便于在 install/activate 中执行资产加载、Worker 初始化等操作。
 *
 * **资源清理契约：**
 * - `deactivate()`：必须释放 EventBus 订阅、InputContext、定时器、UI 贡献点
 * - `dispose()`：释放上述全部 + Worker、GPU 资源、WebSocket、IndexedDB 句柄
 */
export interface IModule {
  readonly id: string
  install(services: FeatureServices): Promise<void> | void
  activate(): Promise<void> | void
  deactivate(): Promise<void> | void
  dispose(): Promise<void> | void
  getContributions?(): ModuleContributions
  /** 返回 true 表示错误已处理，false 则由 ModuleRegistry 标记为 error 状态。 */
  onError?(error: Error): boolean
}
