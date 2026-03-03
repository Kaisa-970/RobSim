export interface Disposable {
  dispose(): void
}

export class DisposableStore implements Disposable {
  private readonly _disposables: Disposable[] = []
  private _isDisposed = false

  get isDisposed(): boolean {
    return this._isDisposed
  }

  add<T extends Disposable>(disposable: T): T {
    if (this._isDisposed) {
      disposable.dispose()
      return disposable
    }
    this._disposables.push(disposable)
    return disposable
  }

  dispose(): void {
    if (this._isDisposed) return
    this._isDisposed = true
    for (const d of this._disposables) {
      d.dispose()
    }
    this._disposables.length = 0
  }
}

export function toDisposable(fn: () => void): Disposable {
  return { dispose: fn }
}
