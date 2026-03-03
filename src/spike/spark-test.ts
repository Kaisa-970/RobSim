import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { SparkRenderer, SplatMesh } from '@sparkjsdev/spark'

export interface SpikeOptions {
  canvas: HTMLCanvasElement
  splatUrl?: string
}

export async function runSparkSpike(options: SpikeOptions): Promise<() => void> {
  const { canvas, splatUrl } = options

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false })
  renderer.setPixelRatio(window.devicePixelRatio)
  renderer.setSize(canvas.clientWidth, canvas.clientHeight)

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x1a1a2e)

  const camera = new THREE.PerspectiveCamera(
    75,
    canvas.clientWidth / canvas.clientHeight,
    0.1,
    1000,
  )
  camera.position.set(3, 3, 3)

  const spark = new SparkRenderer({ renderer })
  camera.add(spark)
  scene.add(camera)

  const controls = new OrbitControls(camera, canvas)
  controls.enableDamping = true
  controls.dampingFactor = 0.05

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
  scene.add(ambientLight)

  const dirLight = new THREE.DirectionalLight(0xffffff, 0.8)
  dirLight.position.set(5, 10, 5)
  scene.add(dirLight)

  const gridHelper = new THREE.GridHelper(20, 20, 0x444444, 0x333333)
  scene.add(gridHelper)

  const cubeGeometry = new THREE.BoxGeometry(1, 1, 1)
  const cubeMaterial = new THREE.MeshStandardMaterial({ color: 0x4a9eff })
  const cube = new THREE.Mesh(cubeGeometry, cubeMaterial)
  cube.position.set(0, 0.5, 0)
  scene.add(cube)

  const sphereGeometry = new THREE.SphereGeometry(0.4, 32, 32)
  const sphereMaterial = new THREE.MeshStandardMaterial({ color: 0xff6b6b })
  const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial)
  sphere.position.set(2, 0.4, 1)
  scene.add(sphere)

  let splatMesh: SplatMesh | null = null
  if (splatUrl) {
    try {
      splatMesh = new SplatMesh({ url: splatUrl })
      scene.add(splatMesh)
      await splatMesh.initialized
      console.info('[Spike] SplatMesh loaded successfully')
    } catch (e) {
      console.warn('[Spike] Failed to load SplatMesh:', e)
    }
  } else {
    console.info('[Spike] No splatUrl provided, rendering Mesh-only scene')
  }

  let running = true
  let frameId = 0

  function animate() {
    if (!running) return
    frameId = requestAnimationFrame(animate)
    controls.update()
    renderer.render(scene, camera)
  }

  function onResize() {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h)
  }
  window.addEventListener('resize', onResize)

  animate()
  console.info('[Spike] Spark test running')

  return () => {
    running = false
    cancelAnimationFrame(frameId)
    window.removeEventListener('resize', onResize)
    controls.dispose()
    splatMesh?.dispose()
    cubeGeometry.dispose()
    cubeMaterial.dispose()
    sphereGeometry.dispose()
    sphereMaterial.dispose()
    renderer.dispose()
    console.info('[Spike] Spark test disposed')
  }
}
