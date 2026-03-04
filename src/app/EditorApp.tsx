import { useEffect, useRef, useState } from 'react'
import { Engine } from '@/engine/Engine.ts'
import { ThreeRenderer } from '@/engine/renderer/ThreeRenderer.ts'
import type { RenderLoop } from '@/engine/renderer/RenderLoop.ts'
import { FeatureHost } from '@/features/core/FeatureHost.ts'
import type { ModuleContributions } from '@/features/core/IModule.ts'
import { SceneModule } from '@/features/modules/scene/SceneModule.ts'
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

    const eng = new Engine({ canvas })
    const renderer = new ThreeRenderer()
    renderer.initialize(canvas)
    eng.setRenderer(renderer)

    const featureHost = new FeatureHost(eng)
    featureHost.use(new SceneModule())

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
