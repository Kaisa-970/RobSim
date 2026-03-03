import * as THREE from 'three'
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js'
import { createLogger } from '@/shared/utils/logger.ts'

const log = createLogger('GLTFLoaderWrapper')

export interface GLTFLoadResult {
  scene: THREE.Group
  animations: THREE.AnimationClip[]
}

const loader = new GLTFLoader()

export function loadGLTF(
  url: string,
  onProgress?: (progress: number) => void,
): Promise<GLTFLoadResult> {
  return new Promise((resolve, reject) => {
    loader.load(
      url,
      (gltf: GLTF) => {
        log.info(`Loaded: ${url}`)
        resolve({
          scene: gltf.scene,
          animations: gltf.animations,
        })
      },
      (event: ProgressEvent) => {
        if (event.lengthComputable && onProgress) {
          onProgress(event.loaded / event.total)
        }
      },
      (error: unknown) => {
        log.error(`Failed to load: ${url}`, error)
        reject(error)
      },
    )
  })
}
