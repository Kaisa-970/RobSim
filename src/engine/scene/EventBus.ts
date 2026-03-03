import type { Disposable } from '@/shared/utils/disposable.ts'
import type { EventMap } from '@/shared/types/EventTypes.ts'

type EventHandler<T = unknown> = (data: T) => void

/**
 * 强类型事件总线。
 *
 * 已知事件通过 `EventMap` 提供编译期类型推导，
 * 未知事件回退到 `unknown`。Feature 模块可通过声明合并扩展 `EventMap`。
 */
export interface IEventBus {
  on<K extends keyof EventMap & string>(event: K, handler: (data: EventMap[K]) => void): Disposable
  on(event: string, handler: (data: unknown) => void): Disposable

  once<K extends keyof EventMap & string>(event: K, handler: (data: EventMap[K]) => void): Disposable
  once(event: string, handler: (data: unknown) => void): Disposable

  emit<K extends keyof EventMap & string>(event: K, data: EventMap[K]): void
  emit(event: string, data: unknown): void

  off(event: string, handler: EventHandler): void
}

export class EventBus implements IEventBus {
  private readonly _handlers = new Map<string, Set<EventHandler>>()

  on(event: string, handler: EventHandler): Disposable {
    if (!this._handlers.has(event)) {
      this._handlers.set(event, new Set())
    }
    const handlers = this._handlers.get(event)!
    handlers.add(handler)
    return {
      dispose: () => {
        handlers.delete(handler)
        if (handlers.size === 0) {
          this._handlers.delete(event)
        }
      },
    }
  }

  once(event: string, handler: EventHandler): Disposable {
    const disposable = this.on(event, (data) => {
      disposable.dispose()
      handler(data)
    })
    return disposable
  }

  emit(event: string, data: unknown): void {
    const handlers = this._handlers.get(event)
    if (!handlers) return
    for (const handler of [...handlers]) {
      try {
        handler(data)
      } catch (e) {
        console.error(`[EventBus] Handler error on "${event}":`, e)
      }
    }
  }

  off(event: string, handler: EventHandler): void {
    const handlers = this._handlers.get(event)
    if (!handlers) return
    handlers.delete(handler)
    if (handlers.size === 0) {
      this._handlers.delete(event)
    }
  }

  dispose(): void {
    this._handlers.clear()
  }
}
