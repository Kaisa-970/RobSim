import { useEffect, useRef, type RefObject } from 'react'
import type { Engine } from '@/engine/Engine.ts'

const styles = {
  container: {
    flex: 1,
    position: 'relative' as const,
    overflow: 'hidden',
  },
  canvas: {
    display: 'block',
    width: '100%',
    height: '100%',
  },
}

interface ViewportProps {
  canvasRef: RefObject<HTMLCanvasElement | null>
  engine: Engine | null
}

export function Viewport({ canvasRef, engine }: ViewportProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container || !engine) return

    engine.resize(container.clientWidth, container.clientHeight)

    const observer = new ResizeObserver(() => {
      engine.resize(container.clientWidth, container.clientHeight)
    })
    observer.observe(container)

    return () => observer.disconnect()
  }, [engine])

  return (
    <div ref={containerRef} style={styles.container}>
      <canvas ref={canvasRef} style={styles.canvas} />
    </div>
  )
}
