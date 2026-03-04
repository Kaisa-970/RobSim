import type { IModule } from '@/features/core/IModule.ts'
import type { FeatureServices } from '@/features/core/FeatureServices.ts'
import { SceneNode } from '@/engine/scene/SceneNode.ts'
import { SplatComponent } from '@/engine/renderer/components/SplatComponent.ts'
import { MeshComponent, MeshType, PrimitiveShape } from '@/engine/renderer/components/MeshComponent.ts'
import { createLogger } from '@/shared/utils/logger.ts'

const log = createLogger('SceneModule')

/**
 * 场景管理模块。负责加载和管理当前场景内容。
 *
 * 当前为最小版本：activate 时加载硬编码的默认场景（3DGS 工厂 + 测试模型）。
 * 后续迭代将改为从 .robsim.json 加载场景文件。
 */
export class SceneModule implements IModule {
  readonly id = 'scene'

  private _services!: FeatureServices
  private _rootNodeIds: string[] = []

  install(services: FeatureServices): void {
    this._services = services
  }

  activate(): void {
    this._loadDefaultScene()
  }

  deactivate(): void {
    const { sceneGraph } = this._services
    for (const id of this._rootNodeIds) {
      sceneGraph.removeNode(id)
    }
    this._rootNodeIds = []
    log.info('Scene cleared')
  }

  dispose(): void {
    // deactivate 已清理场景节点，无额外资源
  }

  private _loadDefaultScene(): void {
    const { sceneGraph } = this._services

    const factory = new SceneNode('factory')
      .addComponent(new SplatComponent({ url: '/assets/point_cloud.ply' }))
    sceneGraph.addNode(factory)
    this._rootNodeIds.push(factory.id)

    const cube = new SceneNode('cube')
      .addComponent(new MeshComponent({
        meshType: MeshType.PRIMITIVE,
        primitive: { shape: PrimitiveShape.BOX, color: 0x4a9eff },
      }))
    cube.transform.position = { x: 0, y: 0.5, z: 0 }
    sceneGraph.addNode(cube)
    this._rootNodeIds.push(cube.id)

    const sphere = new SceneNode('sphere')
      .addComponent(new MeshComponent({
        meshType: MeshType.PRIMITIVE,
        primitive: { shape: PrimitiveShape.SPHERE, color: 0xff6b6b, radius: 0.4 },
      }))
    sphere.transform.position = { x: 2, y: 0.4, z: 1 }
    sceneGraph.addNode(sphere, cube)

    const robot = new SceneNode('robot')
      .addComponent(new MeshComponent({
        meshType: MeshType.GLTF,
        url: 'https://threejs.org/examples/models/gltf/RobotExpressive/RobotExpressive.glb',
      }))
    robot.transform.position = { x: -2, y: 0, z: 0 }
    sceneGraph.addNode(robot)
    this._rootNodeIds.push(robot.id)

    log.info('Default scene loaded')
  }
}
