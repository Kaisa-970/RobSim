import * as THREE from 'three'
import { SplatMesh } from '@sparkjsdev/spark'
import type { IComponent } from '@/engine/scene/IComponent.ts'
import type { SceneNode } from '@/engine/scene/SceneNode.ts'
import type { IComponentAdapter } from './IComponentAdapter.ts'
import { disposeObject3D } from './IComponentAdapter.ts'
import type { SplatComponent } from '../components/SplatComponent.ts'
import { createLogger } from '@/shared/utils/logger.ts'

const log = createLogger('SplatComponentAdapter')

export class SplatComponentAdapter implements IComponentAdapter {
  create(component: IComponent, node: SceneNode): THREE.Object3D {
    const comp = component as SplatComponent
    const splatMesh = new SplatMesh({ url: comp.url })

    splatMesh.initialized.then(() => {
      log.info(`Splat loaded: ${node.name}`)
    }).catch((e) => {
      log.error(`Splat load failed: ${node.name}`, e)
    })

    return splatMesh
  }

  dispose(object: THREE.Object3D): void {
    disposeObject3D(object)
  }
}
