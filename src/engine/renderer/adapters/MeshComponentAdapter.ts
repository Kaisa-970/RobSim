import * as THREE from 'three'
import type { IComponent } from '@/engine/scene/IComponent.ts'
import type { SceneNode } from '@/engine/scene/SceneNode.ts'
import type { IComponentAdapter } from './IComponentAdapter.ts'
import { disposeObject3D } from './IComponentAdapter.ts'
import { type MeshComponent, MeshType, PrimitiveShape } from '../components/MeshComponent.ts'
import { loadGLTF } from '@/engine/assets/loaders/GLTFLoaderWrapper.ts'
import { createLogger } from '@/shared/utils/logger.ts'

const log = createLogger('MeshComponentAdapter')

export class MeshComponentAdapter implements IComponentAdapter {
  create(
    component: IComponent,
    node: SceneNode,
    onReplace: (nodeId: string, newObj: THREE.Object3D) => void,
  ): THREE.Object3D {
    const comp = component as MeshComponent

    if (comp.meshType === MeshType.GLTF && comp.url) {
      return this._createGLTF(comp.url, node, onReplace)
    }

    if (comp.meshType === MeshType.PRIMITIVE) {
      const obj = this._createPrimitive(comp)
      log.info(`Primitive created: ${node.name}`)
      return obj
    }

    log.warn(`Unsupported mesh type: ${comp.meshType} for node: ${node.name}`)
    return this._createPlaceholder()
  }

  dispose(object: THREE.Object3D): void {
    disposeObject3D(object)
  }

  private _createGLTF(
    url: string,
    node: SceneNode,
    onReplace: (nodeId: string, newObj: THREE.Object3D) => void,
  ): THREE.Object3D {
    const placeholder = this._createPlaceholder()
    log.info(`Loading GLTF: ${node.name} (${url})`)

    loadGLTF(url).then((result) => {
      onReplace(node.id, result.scene)
      log.info(`GLTF loaded: ${node.name}`)
    }).catch((e) => {
      log.error(`GLTF load failed: ${node.name} (${url})`, e)
    })

    return placeholder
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

  private _createPlaceholder(): THREE.Mesh {
    return new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.5, 0.5),
      new THREE.MeshStandardMaterial({ color: 0x888888, wireframe: true }),
    )
  }
}
