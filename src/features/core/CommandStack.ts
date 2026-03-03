import type { IEventBus } from '@/engine/scene/EventBus.ts'
import { CommandEvents } from '@/shared/types/EventTypes.ts'

export interface ICommand {
  readonly label: string
  execute(): void
  undo(): void
  merge?(other: ICommand): ICommand | null
}

export class CommandStack {
  private readonly _undoStack: ICommand[] = []
  private readonly _redoStack: ICommand[] = []
  private readonly _eventBus: IEventBus

  constructor(eventBus: IEventBus) {
    this._eventBus = eventBus
  }

  execute(cmd: ICommand): void {
    cmd.execute()
    this._undoStack.push(cmd)
    this._redoStack.length = 0
    this._eventBus.emit(CommandEvents.EXECUTED, { command: cmd })
  }

  undo(): void {
    const cmd = this._undoStack.pop()
    if (!cmd) return
    cmd.undo()
    this._redoStack.push(cmd)
    this._eventBus.emit(CommandEvents.UNDONE, { command: cmd })
  }

  redo(): void {
    const cmd = this._redoStack.pop()
    if (!cmd) return
    cmd.execute()
    this._undoStack.push(cmd)
    this._eventBus.emit(CommandEvents.REDONE, { command: cmd })
  }

  canUndo(): boolean {
    return this._undoStack.length > 0
  }

  canRedo(): boolean {
    return this._redoStack.length > 0
  }

  clear(): void {
    this._undoStack.length = 0
    this._redoStack.length = 0
  }
}
