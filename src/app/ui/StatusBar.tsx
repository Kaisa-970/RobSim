import { useEffect, useRef, useState } from 'react'
import type { RenderLoop } from '@/engine/renderer/RenderLoop.ts'

const styles = {
  bar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: '24px',
    minHeight: '24px',
    padding: '0 12px',
    background: '#007acc',
    color: '#ffffff',
    fontSize: '12px',
    gap: '16px',
  },
}

export function StatusBar({ renderLoop }: { renderLoop: RenderLoop | null }) {
  const [fps, setFps] = useState(0)
  const framesRef = useRef(0)
  const lastTimeRef = useRef(performance.now())

  useEffect(() => {
    if (!renderLoop) return

    const disposable = renderLoop.onAfterRender(() => {
      framesRef.current++
      const now = performance.now()
      const elapsed = now - lastTimeRef.current
      if (elapsed >= 1000) {
        setFps(Math.round((framesRef.current * 1000) / elapsed))
        framesRef.current = 0
        lastTimeRef.current = now
      }
    })

    return () => disposable.dispose()
  }, [renderLoop])

  return (
    <div style={styles.bar}>
      <span>{fps} FPS</span>
    </div>
  )
}
