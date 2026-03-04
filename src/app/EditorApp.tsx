import { useEffect, useRef } from 'react'
import { Engine } from '@/engine/Engine.ts'
import { ThreeRenderer } from '@/engine/renderer/ThreeRenderer.ts'
import { FeatureHost } from '@/features/core/FeatureHost.ts'
import { SceneModule } from '@/features/modules/scene/SceneModule.ts'

export default function EditorApp() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<Engine | null>(null)
  const featureHostRef = useRef<FeatureHost | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let aborted = false

    const bootstrap = async () => {
      const engine = new Engine({ canvas })
      engineRef.current = engine

      const renderer = new ThreeRenderer()
      renderer.initialize(canvas)
      engine.setRenderer(renderer)

      const featureHost = new FeatureHost(engine)
      featureHostRef.current = featureHost

      featureHost.use(new SceneModule())

      await featureHost.mount()
      if (aborted) return

      engine.start()
    }

    const onResize = () => {
      if (canvasRef.current) {
        engineRef.current?.resize(canvasRef.current.clientWidth, canvasRef.current.clientHeight)
      }
    }
    window.addEventListener('resize', onResize)

    bootstrap()

    return () => {
      aborted = true
      window.removeEventListener('resize', onResize)
      void featureHostRef.current?.dispose()
      featureHostRef.current = null
      engineRef.current?.dispose()
      engineRef.current = null
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  )
}
