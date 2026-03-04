import type { IModule, ModuleContributions } from '@/features/core/IModule.ts'
import type { FeatureServices } from '@/features/core/FeatureServices.ts'
import { SceneNode } from '@/engine/scene/SceneNode.ts'
import { MarkerComponent } from './MarkerComponent.ts'
import { createLogger } from '@/shared/utils/logger.ts'

const log = createLogger('MarkerModule')

let _markerCounter = 0

/**
 * 示例模块：演示自定义组件 + 自定义 Adapter 的完整扩展流程。
 *
 * 功能：
 * - 通过 toolbar 按钮添加红色球体标记点
 * - 再次点击按钮移除所有标记点
 */
export class MarkerModule implements IModule {
  readonly id = 'marker'

  private _services!: FeatureServices
  private _markerNodeIds: string[] = []

  install(services: FeatureServices): void {
    this._services = services
  }

  activate(): void {
    log.info('MarkerModule activated')
  }

  deactivate(): void {
    this._removeAllMarkers()
  }

  dispose(): void {}

  getContributions(): ModuleContributions {
    return {
      toolbarItems: [
        {
          id: 'marker:add',
          label: '+ Marker',
          order: 20,
          onClick: () => this._addMarker(),
        },
        {
          id: 'marker:clear',
          label: 'Clear Markers',
          order: 21,
          onClick: () => this._removeAllMarkers(),
        },
      ],
    }
  }

  private _addMarker(): void {
    const { sceneGraph } = this._services
    const idx = ++_markerCounter

    const node = new SceneNode(`marker-${idx}`)
      .addComponent(new MarkerComponent({ color: 0xff0000, radius: 0.3 }))

    const spread = 3
    node.transform.position = {
      x: (Math.random() - 0.5) * spread * 2,
      y: 0.3 + Math.random() * 2,
      z: (Math.random() - 0.5) * spread * 2,
    }

    sceneGraph.addNode(node)
    this._markerNodeIds.push(node.id)
    log.info(`Marker added: ${node.name} at (${node.transform.position.x.toFixed(1)}, ${node.transform.position.y.toFixed(1)}, ${node.transform.position.z.toFixed(1)})`)
  }

  private _removeAllMarkers(): void {
    const { sceneGraph } = this._services
    for (const id of this._markerNodeIds) {
      sceneGraph.removeNode(id)
    }
    const count = this._markerNodeIds.length
    this._markerNodeIds = []
    if (count > 0) {
      log.info(`Cleared ${count} markers`)
    }
  }
}
