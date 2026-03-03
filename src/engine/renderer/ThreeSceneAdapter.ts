import * as THREE from 'three'
import { SplatMesh } from '@sparkjsdev/spark'
import type { IEventBus } from '@/engine/scene/EventBus.ts'
import type { SceneNode } from '@/engine/scene/SceneNode.ts'
import { SceneEvents } from '@/shared/types/EventTypes.ts'
import { DisposableStore } from '@/shared/utils/disposable.ts'
import { ComponentType } from '@/engine/scene/IComponent.ts'
import { SplatComponent } from './components/SplatComponent.ts'
import { MeshComponent, MeshType, PrimitiveShape } from './components/MeshComponent.ts'
import { loadGLTF } from '@/engine/assets/loaders/GLTFLoaderWrapper.ts'
import { createLogger } from '@/shared/utils/logger.ts'

const log = createLogger('ThreeSceneAdapter')

/**
 * SceneGraph → THREE.Scene 的桥接层。
 *
 * 监听 SceneGraph 事件，根据 SceneNode 上的 Component 自动创建/更新/移除
 * 对应的 THREE.Object3D，维护 nodeId → Object3D 的映射。
 */
export class ThreeSceneAdapter {
  private readonly _threeScene: THREE.Scene
  private readonly _objectMap = new Map<string, THREE.Object3D>()
  private readonly _disposables = new DisposableStore()

  constructor(threeScene: THREE.Scene, eventBus: IEventBus) {
    this._threeScene = threeScene

    this._disposables.add(
      eventBus.on(SceneEvents.NODE_ADDED, (e) => this._onNodeAdded(e.node))
    )
    this._disposables.add(
      eventBus.on(SceneEvents.NODE_REMOVED, (e) => this._onNodeRemoved(e.node))
    )
    this._disposables.add(
      eventBus.on(SceneEvents.NODE_CHANGED, (e) => this._onNodeChanged(e.node, e.property))
    )
  }

  getObject3D(nodeId: string): THREE.Object3D | undefined {
    return this._objectMap.get(nodeId)
  }

  private _onNodeAdded(node: SceneNode): void {
    if (node.id === '__root__') return

    const splatComp = node.getComponent<SplatComponent>(ComponentType.SPLAT)
    if (splatComp) {
      this._createSplat(node, splatComp)
      return
    }

    const meshComp = node.getComponent<MeshComponent>(ComponentType.MESH)
    if (meshComp) {
      this._createMesh(node, meshComp)
      return
    }
  }

  private _onNodeRemoved(node: SceneNode): void {
    const obj = this._objectMap.get(node.id)
    if (!obj) return

    this._threeScene.remove(obj)
    this._disposeObject3D(obj)
    this._objectMap.delete(node.id)
    log.info(`Removed object: ${node.name}`)
  }

  private _onNodeChanged(node: SceneNode, property: string): void {
    if (property !== 'transform') return

    const obj = this._objectMap.get(node.id)
    if (!obj) return

    const t = node.transform
    obj.position.set(t.position.x, t.position.y, t.position.z)
    obj.quaternion.set(t.rotation.x, t.rotation.y, t.rotation.z, t.rotation.w)
    obj.scale.set(t.scale.x, t.scale.y, t.scale.z)
  }

  private _createSplat(node: SceneNode, comp: SplatComponent): void {
    const splatMesh = new SplatMesh({ url: comp.url })
    this._applyTransform(splatMesh, node)
    this._threeScene.add(splatMesh)
    this._objectMap.set(node.id, splatMesh)

    splatMesh.initialized.then(() => {
      log.info(`Splat loaded: ${node.name}`)
    }).catch((e) => {
      log.error(`Splat load failed: ${node.name}`, e)
    })
  }

  private _createMesh(node: SceneNode, comp: MeshComponent): void {
    if (comp.meshType === MeshType.PRIMITIVE) {
      const obj = this._createPrimitive(comp)
      this._applyTransform(obj, node)
      this._threeScene.add(obj)
      this._objectMap.set(node.id, obj)
      log.info(`Primitive created: ${node.name}`)
      return
    }

    if (comp.meshType === MeshType.GLTF && comp.url) {
      this._createGLTF(node, comp.url)
      return
    }

    log.warn(`Unsupported mesh type: ${comp.meshType} for node: ${node.name}`)
  }

  private _createGLTF(node: SceneNode, url: string): void {
    const placeholder = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.5, 0.5),
      new THREE.MeshStandardMaterial({ color: 0x888888, wireframe: true }),
    )
    this._applyTransform(placeholder, node)
    this._threeScene.add(placeholder)
    this._objectMap.set(node.id, placeholder)
    log.info(`Loading GLTF: ${node.name} (${url})`)

    loadGLTF(url).then((result) => {
      // 节点可能在加载期间被移除
      if (!this._objectMap.has(node.id)) {
        this._disposeObject3D(result.scene)
        return
      }

      this._threeScene.remove(placeholder)
      this._disposeObject3D(placeholder)

      this._applyTransform(result.scene, node)
      this._threeScene.add(result.scene)
      this._objectMap.set(node.id, result.scene)
      log.info(`GLTF loaded: ${node.name}`)
    }).catch((e) => {
      log.error(`GLTF load failed: ${node.name} (${url})`, e)
    })
  }

  private _createPrimitive(comp: MeshComponent): THREE.Mesh {
    const p = comp.primitive
    const color = p?.color ?? 0xcccccc

    let geometry: THREE.BufferGeometry

    switch (p?.shape) {
      case PrimitiveShape.SPHERE:
        geometry = new THREE.SphereGeometry(p.radius ?? 0.5, 32, 32)
        break
      case PrimitiveShape.CYLINDER:
        geometry = new THREE.CylinderGeometry(
          p.radius ?? 0.5, p.radius ?? 0.5, p.height ?? 1, 32,
        )
        break
      case PrimitiveShape.PLANE:
        geometry = new THREE.PlaneGeometry(p.width ?? 10, p.height ?? 10)
        break
      case PrimitiveShape.BOX:
      default:
        geometry = new THREE.BoxGeometry(
          p?.width ?? 1, p?.height ?? 1, p?.depth ?? 1,
        )
        break
    }

    return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color }))
  }

  private _applyTransform(obj: THREE.Object3D, node: SceneNode): void {
    const t = node.transform
    obj.position.set(t.position.x, t.position.y, t.position.z)
    obj.quaternion.set(t.rotation.x, t.rotation.y, t.rotation.z, t.rotation.w)
    obj.scale.set(t.scale.x, t.scale.y, t.scale.z)
  }

  private _disposeObject3D(obj: THREE.Object3D): void {
    obj.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.geometry?.dispose()
        if (child.material instanceof THREE.Material) {
          child.material.dispose()
        } else if (Array.isArray(child.material)) {
          child.material.forEach((m) => m.dispose())
        }
      }
    })
  }

  dispose(): void {
    this._disposables.dispose()
    for (const [, obj] of this._objectMap) {
      this._threeScene.remove(obj)
      this._disposeObject3D(obj)
    }
    this._objectMap.clear()
    log.info('ThreeSceneAdapter disposed')
  }
}
