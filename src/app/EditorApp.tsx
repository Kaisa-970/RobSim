import { useEffect, useRef, useState } from 'react'
import { Engine } from '@/engine/Engine.ts'
import { ThreeRenderer } from '@/engine/renderer/ThreeRenderer.ts'
import type { RenderLoop } from '@/engine/renderer/RenderLoop.ts'
import { ComponentAdapterRegistry } from '@/engine/renderer/adapters/ComponentAdapterRegistry.ts'
import { ComponentType } from '@/engine/scene/IComponent.ts'
import { MeshComponentAdapter } from '@/engine/renderer/adapters/MeshComponentAdapter.ts'
import { SplatComponentAdapter } from '@/engine/renderer/adapters/SplatComponentAdapter.ts'
import { FeatureHost } from '@/features/core/FeatureHost.ts'
import type { ModuleContributions } from '@/features/core/IModule.ts'
import { SceneModule } from '@/features/modules/scene/SceneModule.ts'
import { MarkerModule } from '@/features/modules/marker/MarkerModule.ts'
import { MarkerAdapter } from '@/features/modules/marker/MarkerAdapter.ts'
import { MarkerComponentType } from '@/features/modules/marker/MarkerComponent.ts'
import { Shell } from './ui/Shell.tsx'
import { Toolbar } from './ui/Toolbar.tsx'
import { Viewport } from './ui/Viewport.tsx'
import { StatusBar } from './ui/StatusBar.tsx'

const EMPTY_CONTRIBUTIONS: ModuleContributions = {}

export default function EditorApp() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [engine, setEngine] = useState<Engine | null>(null)
  const [renderLoop, setRenderLoop] = useState<RenderLoop | null>(null)
  const [contributions, setContributions] = useState<ModuleContributions>(EMPTY_CONTRIBUTIONS)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let aborted = false

    const adapterRegistry = new ComponentAdapterRegistry()
    adapterRegistry.register(ComponentType.MESH, new MeshComponentAdapter())
    adapterRegistry.register(ComponentType.SPLAT, new SplatComponentAdapter())
    adapterRegistry.register(MarkerComponentType, new MarkerAdapter())

    const eng = new Engine({ canvas })
    const renderer = new ThreeRenderer(adapterRegistry)
    renderer.initialize(canvas)
    eng.setRenderer(renderer)

    const featureHost = new FeatureHost(eng)
    featureHost.use(new SceneModule())
    featureHost.use(new MarkerModule())

    setEngine(eng)
    setRenderLoop(renderer.renderLoop)

    const bootstrap = async () => {
      await featureHost.mount()
      if (aborted) return
      setContributions(featureHost.getActiveContributions())
      eng.start()
    }
    bootstrap()

    return () => {
      aborted = true
      void featureHost.dispose()
      eng.dispose()
      setEngine(null)
      setRenderLoop(null)
      setContributions(EMPTY_CONTRIBUTIONS)
    }
  }, [])

  return (
    <Shell
      panels={contributions.panels}
      toolbar={<Toolbar items={contributions.toolbarItems} />}
      viewport={<Viewport canvasRef={canvasRef} engine={engine} />}
      statusBar={<StatusBar renderLoop={renderLoop} items={contributions.statusBarItems} />}
    />
  )
}
