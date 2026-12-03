import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

type Props = {
  src: string
  label: string
  filename?: string
  compact?: boolean
}

export default function ModelViewer3D({ src, label, filename, compact = false }: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const resetViewRef = useRef<(() => void) | null>(null)
  const autoRotateRef = useRef(true)

  const [autoRotate, setAutoRotate] = useState(true)
  const [loadState, setLoadState] = useState<{
    src: string
    status: 'loading' | 'ready' | 'error'
    error?: string
  }>(() => ({ src, status: 'loading' }))

  const loading = loadState.src !== src || loadState.status === 'loading'
  const error = loadState.src === src && loadState.status === 'error' ? (loadState.error ?? 'Could not load 3D model.') : null

  useEffect(() => {
    autoRotateRef.current = autoRotate
  }, [autoRotate])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    let disposed = false
    let rafId = 0
    let loadedRoot: THREE.Object3D | null = null

    const width = Math.max(240, host.clientWidth || 380)
    const height = Math.max(180, host.clientHeight || (compact ? 220 : 320))

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      rafId = window.requestAnimationFrame(() => {
        if (!disposed) {
          setLoadState({ src, status: 'error', error: '3D preview unavailable in this browser.' })
        }
      })
      return () => {
        disposed = true
        if (rafId) window.cancelAnimationFrame(rafId)
      }
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.08
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.05, 100)
    camera.position.set(2.4, 1.8, 2.9)

    const ambientLight = new THREE.AmbientLight(0xfffaf0, 1.35)
    const hemiLight = new THREE.HemisphereLight(0xf2f8ff, 0xe8d5b7, 1.15)
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.85)
    keyLight.position.set(4, 6, 5)
    const fillLight = new THREE.DirectionalLight(0xdbeaff, 0.85)
    fillLight.position.set(-4, 2, -3)

    scene.add(ambientLight, hemiLight, keyLight, fillLight)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enablePan = false
    controls.minDistance = 1.2
    controls.maxDistance = 7.5
    controls.autoRotate = autoRotateRef.current
    controls.autoRotateSpeed = 1.9

    const applyDefaultCamera = () => {
      camera.position.set(2.2, 1.45, 2.75)
      controls.target.set(0, 0, 0)
      controls.update()
    }
    resetViewRef.current = applyDefaultCamera

    const loader = new GLTFLoader()
    loader.load(
      src,
      (gltf) => {
        if (disposed) return
        const root = gltf.scene
        const box = new THREE.Box3().setFromObject(root)
        const size = box.getSize(new THREE.Vector3())
        const center = box.getCenter(new THREE.Vector3())
        const maxDim = Math.max(size.x, size.y, size.z, 0.001)
        const scale = 2.05 / maxDim

        root.scale.setScalar(scale)
        root.position.set(-center.x * scale, -center.y * scale, -center.z * scale)
        scene.add(root)
        loadedRoot = root

        applyDefaultCamera()
        setLoadState({ src, status: 'ready' })
      },
      undefined,
      () => {
        if (disposed) return
        setLoadState({ src, status: 'error', error: 'Could not load 3D model.' })
      },
    )

    const resize = () => {
      if (disposed || !host) return
      const w = Math.max(200, host.clientWidth)
      const h = Math.max(160, host.clientHeight)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }

    const observer = new ResizeObserver(resize)
    observer.observe(host)

    const animate = () => {
      if (disposed) return
      controls.autoRotate = autoRotateRef.current
      controls.update()
      renderer.render(scene, camera)
      rafId = window.requestAnimationFrame(animate)
    }
    rafId = window.requestAnimationFrame(animate)

    return () => {
      disposed = true
      resetViewRef.current = null
      if (rafId) window.cancelAnimationFrame(rafId)
      observer.disconnect()
      controls.dispose()
      if (loadedRoot) {
        loadedRoot.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.geometry.dispose()
            const mats = Array.isArray(child.material) ? child.material : [child.material]
            mats.forEach((mat) => mat.dispose())
          }
        })
      }
      renderer.dispose()
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement)
      }
    }
  }, [src, compact])

  return (
    <div className={`model3d-card${compact ? ' is-compact' : ''}`}>
      <div className="model3d-head">
        <div className="model3d-title">
          <span aria-hidden="true">📦</span>
          <span>{label}</span>
        </div>
        <div className="model3d-actions">
          <button
            type="button"
            className={`pw-inline-btn${autoRotate ? ' is-active' : ''}`}
            onClick={() => setAutoRotate((v) => !v)}
          >
            {autoRotate ? 'Pause Spin' : 'Auto Spin'}
          </button>
          <button
            type="button"
            className="pw-inline-btn"
            onClick={() => resetViewRef.current?.()}
          >
            Reset View
          </button>
          {filename && (
            <a className="pw-inline-btn" href={src} download={filename}>
              Download (.glb)
            </a>
          )}
        </div>
      </div>

      <div className="model3d-viewport" ref={hostRef} aria-label={`Interactive 3D viewer for ${label}`}>
        {loading && !error && (
          <div className="model3d-overlay">
            <span>Loading 3D mascot...</span>
          </div>
        )}
        {error && (
          <div className="model3d-overlay is-error">
            <span>{error}</span>
          </div>
        )}
      </div>

      <p className="model3d-hint">Drag to rotate 360° · Scroll to zoom</p>
    </div>
  )
}
