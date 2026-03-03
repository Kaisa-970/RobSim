import type { IEventBus } from '@/engine/scene/EventBus.ts'
import { ToolEvents } from '@/shared/types/EventTypes.ts'

export class ToolState {
  private _activeTool: string | null = null
  private readonly _eventBus: IEventBus

  constructor(eventBus: IEventBus) {
    this._eventBus = eventBus
  }

  get activeTool(): string | null {
    return this._activeTool
  }

  setTool(toolId: string): void {
    const previous = this._activeTool
    this._activeTool = toolId
    this._eventBus.emit(ToolEvents.CHANGED, {
      previousTool: previous,
      currentTool: toolId,
    })
  }
}
