import type { IEventBus } from '@/engine/scene/EventBus.ts'
import { SelectionEvents } from '@/shared/types/EventTypes.ts'

export class SelectionModel {
  private readonly _selected = new Set<string>()
  private readonly _eventBus: IEventBus

  constructor(eventBus: IEventBus) {
    this._eventBus = eventBus
  }

  get selected(): ReadonlySet<string> {
    return this._selected
  }

  get isEmpty(): boolean {
    return this._selected.size === 0
  }

  select(nodeId: string): void {
    if (this._selected.size === 1 && this._selected.has(nodeId)) return
    const removed = [...this._selected]
    this._selected.clear()
    this._selected.add(nodeId)
    this._notify([nodeId], removed)
  }

  toggle(nodeId: string): void {
    if (this._selected.has(nodeId)) {
      this._selected.delete(nodeId)
      this._notify([], [nodeId])
    } else {
      this._selected.add(nodeId)
      this._notify([nodeId], [])
    }
  }

  addToSelection(nodeId: string): void {
    if (this._selected.has(nodeId)) return
    this._selected.add(nodeId)
    this._notify([nodeId], [])
  }

  clear(): void {
    if (this._selected.size === 0) return
    const removed = [...this._selected]
    this._selected.clear()
    this._notify([], removed)
  }

  isSelected(nodeId: string): boolean {
    return this._selected.has(nodeId)
  }

  private _notify(added: string[], removed: string[]): void {
    this._eventBus.emit(SelectionEvents.CHANGED, {
      selected: new Set(this._selected),
      added,
      removed,
    })
  }
}
