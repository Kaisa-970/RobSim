import type { Disposable } from '@/shared/utils/disposable.ts'

/** 输入上下文，栈顶优先级最高。handler 返回 true 表示事件已消费。 */
export interface InputContext {
  readonly id: string
  readonly priority: number
  handlePointer?(event: PointerEvent): boolean
  handleKey?(event: KeyboardEvent): boolean
}

/** 统一输入管理，支持上下文栈和优先级拦截。 */
export interface IInputManager {
  pushContext(ctx: InputContext): void
  popContext(): void
  attach(element: HTMLElement): void
  detach(): void
  onPointerDown(handler: (e: PointerEvent) => void): Disposable
  onPointerMove(handler: (e: PointerEvent) => void): Disposable
  onPointerUp(handler: (e: PointerEvent) => void): Disposable
  onKeyDown(handler: (e: KeyboardEvent) => void): Disposable
  onWheel(handler: (e: WheelEvent) => void): Disposable
  dispose(): void
}
