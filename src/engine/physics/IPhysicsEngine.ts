export interface IPhysicsEngine {
  initialize(): Promise<void>
  step(dt: number): void
  dispose(): void
}
