export interface Disposable {
  dispose(): void
}

export class DisposableStore implements Disposable {
  private readonly _disposables: Disposable[] = []

  add<T extends Disposable>(disposable: T): T {
    this._disposables.push(disposable)
    return disposable
  }

  dispose(): void {
    for (const d of this._disposables) {
      d.dispose()
    }
    this._disposables.length = 0
  }
}

export function toDisposable(fn: () => void): Disposable {
  return { dispose: fn }
}
