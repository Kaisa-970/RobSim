import type { SceneNode } from '@/engine/scene/SceneNode.ts'

export const SceneEvents = {
  NODE_ADDED: 'scene:node-added',
  NODE_REMOVED: 'scene:node-removed',
  NODE_CHANGED: 'scene:node-changed',
} as const

export const CommandEvents = {
  EXECUTED: 'command:executed',
  UNDONE: 'command:undone',
  REDONE: 'command:redone',
} as const

export const SelectionEvents = {
  CHANGED: 'selection:changed',
} as const

export const ToolEvents = {
  CHANGED: 'tool:changed',
} as const

export const ModuleEvents = {
  ERROR: 'module:error',
} as const

export interface EventMap {
  [SceneEvents.NODE_ADDED]: { node: SceneNode }
  [SceneEvents.NODE_REMOVED]: { node: SceneNode }
  [SceneEvents.NODE_CHANGED]: { node: SceneNode; property: string }
  [CommandEvents.EXECUTED]: { command: { readonly label: string } }
  [CommandEvents.UNDONE]: { command: { readonly label: string } }
  [CommandEvents.REDONE]: { command: { readonly label: string } }
  [SelectionEvents.CHANGED]: { selected: ReadonlySet<string>; added: string[]; removed: string[] }
  [ToolEvents.CHANGED]: { previousTool: string | null; currentTool: string }
  [ModuleEvents.ERROR]: { moduleId: string; error: Error }
}
