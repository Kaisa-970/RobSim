import { useEffect, useRef } from 'react'
import { runSparkSpike } from './spike/spark-test.ts'

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let dispose: (() => void) | undefined

    runSparkSpike({
      canvas,
      // 如有 .ply 文件放到 public/assets/ 下，取消注释以下行：
      splatUrl: '/assets/point_cloud.ply',
    }).then((cleanup) => {
      dispose = cleanup
    })

    return () => {
      dispose?.()
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  )
}

export default App
