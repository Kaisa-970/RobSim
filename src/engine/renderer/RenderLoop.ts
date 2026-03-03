import type { Disposable } from '@/shared/utils/disposable.ts'

type FrameCallback = (dt: number) => void

/**
 * rAF 驱动的渲染循环。
 *
 * 提供 onBeforeRender / onAfterRender 帧钩子，
 * 后续阶段扩展物理步进钩子（onBeforePhysics / onAfterPhysics）。
 */
export class RenderLoop {
  private _running = false
  private _frameId = 0
  private _lastTime = 0
  private readonly _beforeRender: Set<FrameCallback> = new Set()
  private readonly _afterRender: Set<FrameCallback> = new Set()
  private _renderFn: (() => void) | null = null

  get isRunning(): boolean {
    return this._running
  }

  setRenderFunction(fn: () => void): void {
    this._renderFn = fn
  }

  onBeforeRender(callback: FrameCallback): Disposable {
    this._beforeRender.add(callback)
    return { dispose: () => { this._beforeRender.delete(callback) } }
  }

  onAfterRender(callback: FrameCallback): Disposable {
    this._afterRender.add(callback)
    return { dispose: () => { this._afterRender.delete(callback) } }
  }

  start(): void {
    if (this._running) return
    this._running = true
    this._lastTime = performance.now()
    this._tick()
  }

  stop(): void {
    if (!this._running) return
    this._running = false
    cancelAnimationFrame(this._frameId)
  }

  private _tick(): void {
    if (!this._running) return
    this._frameId = requestAnimationFrame(() => this._tick())

    const now = performance.now()
    const dt = (now - this._lastTime) / 1000
    this._lastTime = now

    for (const cb of this._beforeRender) {
      cb(dt)
    }

    this._renderFn?.()

    for (const cb of this._afterRender) {
      cb(dt)
    }
  }

  dispose(): void {
    this.stop()
    this._beforeRender.clear()
    this._afterRender.clear()
    this._renderFn = null
  }
}
