import { useEffect, useRef, useState } from 'react'
import type { RenderLoop } from '@/engine/renderer/RenderLoop.ts'
import type { StatusBarItem } from '@/features/core/IModule.ts'

const styles = {
  bar: {
    display: 'flex',
    alignItems: 'center',
    height: '24px',
    minHeight: '24px',
    padding: '0 12px',
    background: '#007acc',
    color: '#ffffff',
    fontSize: '12px',
    gap: '16px',
  },
  left: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flex: 1,
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
}

interface StatusBarProps {
  renderLoop: RenderLoop | null
  items?: StatusBarItem[]
}

export function StatusBar({ renderLoop, items = [] }: StatusBarProps) {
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

  const leftItems = items.filter((i) => i.position === 'left')
  const rightItems = items.filter((i) => i.position === 'right')

  return (
    <div style={styles.bar}>
      <div style={styles.left}>
        {leftItems.map((item) => (
          <span key={item.id}>{item.render()}</span>
        ))}
      </div>
      <div style={styles.right}>
        {rightItems.map((item) => (
          <span key={item.id}>{item.render()}</span>
        ))}
        <span>{fps} FPS</span>
      </div>
    </div>
  )
}
