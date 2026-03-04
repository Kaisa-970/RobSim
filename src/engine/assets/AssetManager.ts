import type { IAssetManager, AssetType, LoadOptions, CachedAsset } from './IAssetManager.ts'
import type { Disposable } from '@/shared/utils/disposable.ts'
import { loadGLTF } from './loaders/GLTFLoaderWrapper.ts'
import { createLogger } from '@/shared/utils/logger.ts'

const log = createLogger('AssetManager')

/**
 * 简化版资产管理器。
 * - 按 AssetType 分发到对应 loader
 * - 内存缓存 + 引用计数，同一 URL 不重复加载
 * - 相同 URL 并发请求自动去重（共享同一个 Promise）
 */
export class AssetManager implements IAssetManager {
  private readonly _cache = new Map<string, CachedAsset>()
  private readonly _loading = new Map<string, Promise<unknown>>()
  private readonly _progressHandlers = new Map<string, Set<(progress: number) => void>>()

  async load<T>(uri: string, type: AssetType, options?: LoadOptions): Promise<T> {
    const cached = this._cache.get(uri)
    if (cached) {
      cached.refCount++
      log.info(`Cache hit: ${uri} (refCount: ${cached.refCount})`)
      return cached.data as T
    }

    const existing = this._loading.get(uri)
    if (existing) {
      log.info(`Dedup: ${uri}`)
      return existing as Promise<T>
    }

    const promise = this._loadByType(uri, type, options)
    this._loading.set(uri, promise)

    try {
      const data = await promise
      this._cache.set(uri, { uri, type, data, refCount: 1 })
      log.info(`Loaded: ${uri}`)
      return data as T
    } finally {
      this._loading.delete(uri)
      this._progressHandlers.delete(uri)
    }
  }

  unload(uri: string): void {
    const cached = this._cache.get(uri)
    if (!cached) return

    cached.refCount--
    if (cached.refCount <= 0) {
      this._cache.delete(uri)
      log.info(`Unloaded: ${uri}`)
    }
  }

  getCache(uri: string): CachedAsset | null {
    return this._cache.get(uri) ?? null
  }

  onProgress(uri: string, handler: (progress: number) => void): Disposable {
    let handlers = this._progressHandlers.get(uri)
    if (!handlers) {
      handlers = new Set()
      this._progressHandlers.set(uri, handlers)
    }
    handlers.add(handler)
    return { dispose: () => { handlers.delete(handler) } }
  }

  dispose(): void {
    this._cache.clear()
    this._loading.clear()
    this._progressHandlers.clear()
    log.info('AssetManager disposed')
  }

  private async _loadByType(uri: string, type: AssetType, options?: LoadOptions): Promise<unknown> {
    const url = options?.baseUrl ? `${options.baseUrl}/${uri}` : uri

    switch (type) {
      case 'gltf':
        return loadGLTF(url, (progress) => this._emitProgress(uri, progress))
      default:
        throw new Error(`Unsupported asset type: ${type}`)
    }
  }

  private _emitProgress(uri: string, progress: number): void {
    const handlers = this._progressHandlers.get(uri)
    if (handlers) {
      for (const handler of handlers) {
        handler(progress)
      }
    }
  }
}
