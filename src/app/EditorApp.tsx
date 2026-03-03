import { useEffect, useRef } from 'react'
import { Engine } from '@/engine/Engine.ts'
import { ThreeRenderer } from '@/engine/renderer/ThreeRenderer.ts'
import { SceneNode } from '@/engine/scene/SceneNode.ts'
import { SplatComponent } from '@/engine/renderer/components/SplatComponent.ts'
import { MeshComponent, MeshType, PrimitiveShape } from '@/engine/renderer/components/MeshComponent.ts'

export default function EditorApp() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const engine = new Engine({ canvas })

    const renderer = new ThreeRenderer()
    renderer.initialize(canvas)
    engine.setRenderer(renderer)

    engine.start()

    // 3DGS 工厂场景
    const factory = new SceneNode('factory')
      .addComponent(new SplatComponent({ url: '/assets/point_cloud.ply' }))
    engine.sceneGraph.addNode(factory)

    // 测试立方体
    const cube = new SceneNode('cube')
      .addComponent(new MeshComponent({
        meshType: MeshType.PRIMITIVE,
        primitive: { shape: PrimitiveShape.BOX, color: 0x4a9eff },
      }))
    cube.transform.position = { x: 0, y: 0.5, z: 0 }
    engine.sceneGraph.addNode(cube)

    // 测试球体
    const sphere = new SceneNode('sphere')
      .addComponent(new MeshComponent({
        meshType: MeshType.PRIMITIVE,
        primitive: { shape: PrimitiveShape.SPHERE, color: 0xff6b6b, radius: 0.4 },
      }))
    sphere.transform.position = { x: 2, y: 0.4, z: 1 }
    engine.sceneGraph.addNode(sphere, cube)

    // GLB 模型测试（公开测试资源）
    const robot = new SceneNode('robot')
      .addComponent(new MeshComponent({
        meshType: MeshType.GLTF,
        url: 'https://threejs.org/examples/models/gltf/RobotExpressive/RobotExpressive.glb',
      }))
    robot.transform.position = { x: -2, y: 0, z: 0 }
    engine.sceneGraph.addNode(robot)

    const onResize = () => {
      engine.resize(canvas.clientWidth, canvas.clientHeight)
    }
    window.addEventListener('resize', onResize)

    return () => {
      window.removeEventListener('resize', onResize)
      engine.dispose()
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  )
}
