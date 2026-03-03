export class AppError extends Error {
  readonly code: string
  readonly details?: Record<string, unknown>

  constructor(message: string, code: string, details?: Record<string, unknown>) {
    super(message)
    this.name = 'AppError'
    this.code = code
    this.details = details
  }
}

export class EngineError extends AppError {
  constructor(message: string, code: string, details?: Record<string, unknown>) {
    super(message, code, details)
    this.name = 'EngineError'
  }
}

export class ModuleError extends AppError {
  readonly moduleId: string

  constructor(message: string, moduleId: string, details?: Record<string, unknown>) {
    super(message, `MODULE_${moduleId.toUpperCase()}`, details)
    this.name = 'ModuleError'
    this.moduleId = moduleId
  }
}
