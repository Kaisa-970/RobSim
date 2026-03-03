import type { Disposable } from '@/shared/utils/disposable.ts'

export type AssetType = 'splat' | 'urdf' | 'gltf' | 'texture' | 'json'

export interface LoadOptions {
  baseUrl?: string
}

export interface CachedAsset {
  uri: string
  type: AssetType
  data: unknown
  refCount: number
}

/** 资产管理器。支持引用计数、加载进度回调、按类型分发到对应 loader。 */
export interface IAssetManager {
  load<T>(uri: string, type: AssetType, options?: LoadOptions): Promise<T>
  unload(uri: string): void
  getCache(uri: string): CachedAsset | null
  onProgress(uri: string, handler: (progress: number) => void): Disposable
  dispose(): void
}
