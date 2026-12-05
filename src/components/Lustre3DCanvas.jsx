import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { motion } from 'framer-motion'

const FORMS = [
  { id: 'lockup', label: 'Primary Lockup', src: './img/m-lockup.png', aspect: 1020 / 1007 },
  { id: 'mark', label: 'Arc Mark', src: './img/m-mark.png', aspect: 1020 / 1007 },
  { id: 'word', label: 'Wordmark', src: './img/m-word.png', aspect: 1280 / 477 },
]

const MOODS = [
  { id: 'sconce', label: '3000K Sconce', rake: '#fff1cc', rim: '#D4AF37', bg: '#060606', intensity: 95 },
  { id: 'candle', label: 'Oxblood Candle', rake: '#ffd99e', rim: '#8f1a1d', bg: '#090304', intensity: 110 },
  { id: 'brass', label: 'Gallery Brass', rake: '#ffffff', rim: '#f5dc8c', bg: '#0a0907', intensity: 85 },
]

function maskTexture(img, blur = 0) {
  const c = document.createElement('canvas')
  c.width = img.naturalWidth
  c.height = img.naturalHeight
  const g = c.getContext('2d')
  if (blur) g.filter = `blur(${blur}px)`
  g.drawImage(img, 0, 0)
  const d = g.getImageData(0, 0, c.width, c.height)
  for (let i = 0; i < d.data.length; i += 4) {
    const a = d.data[i + 3]
    d.data[i] = d.data[i + 1] = d.data[i + 2] = a
    d.data[i + 3] = 255
  }
  g.putImageData(d, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.anisotropy = 8
  return t
}

export default function Lustre3DCanvas() {
  const hostRef = useRef(null)
  const [form, setForm] = useState('lockup')
  const [mood, setMood] = useState('sconce')
  const stateRef = useRef({ form: 'lockup', mood: 'sconce' })

  useEffect(() => {
    stateRef.current = { form, mood }
  }, [form, mood])

  useEffect(() => {
    const el = hostRef.current
    if (!el) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.1
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
    camera.position.set(0, 0, 7.2)

    const ambient = new THREE.AmbientLight('#4a3c19', 0.85)
    scene.add(ambient)

    const rake = new THREE.PointLight('#fff1cc', 95, 22, 1.5)
    rake.position.set(-3, 1.5, 2.4)
    scene.add(rake)

    const rimLight = new THREE.PointLight('#D4AF37', 42, 18, 1.4)
    rimLight.position.set(2.8, -1.6, -1.8)
    scene.add(rimLight)

    const group = new THREE.Group()
    scene.add(group)

    // Orbiting 3D gold embers around the sculpture
    const emberCount = 90
    const emberGeo = new THREE.BufferGeometry()
    const emberPos = new Float32Array(emberCount * 3)
    const emberAngles = new Float32Array(emberCount)
    const emberRadii = new Float32Array(emberCount)
    const emberSpeeds = new Float32Array(emberCount)
    for (let i = 0; i < emberCount; i++) {
      const ang = Math.random() * Math.PI * 2
      const rad = 1.65 + Math.random() * 1.45
      emberAngles[i] = ang
      emberRadii[i] = rad
      emberSpeeds[i] = (Math.random() * 0.18 + 0.06) * (i % 2 ? 1 : -1)
      emberPos[i * 3] = Math.cos(ang) * rad
      emberPos[i * 3 + 1] = (Math.random() - 0.5) * 2.8
      emberPos[i * 3 + 2] = Math.sin(ang) * rad * 0.55
    }
    emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3))
    const emberMat = new THREE.PointsMaterial({
      color: '#f5dc8c',
      size: 0.036,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
    })
    const embers = new THREE.Points(emberGeo, emberMat)
    scene.add(embers)

    let currentMesh = null
    let currentMat = null
    const cache = new Map()

    const loadForm = (formId) => {
      const spec = FORMS.find((f) => f.id === formId) || FORMS[0]
      const applyTexture = (alpha, bump) => {
        if (currentMesh) {
          group.remove(currentMesh)
          currentMesh.geometry.dispose()
          currentMat.dispose()
        }
        currentMat = new THREE.MeshPhysicalMaterial({
          color: '#CE9F2D',
          metalness: 1,
          roughness: 0.22,
          alphaMap: alpha,
          alphaTest: 0.42,
          bumpMap: bump,
          bumpScale: 3.4,
          clearcoat: 0.4,
          clearcoatRoughness: 0.22,
          envMapIntensity: 0.42,
          side: THREE.DoubleSide,
        })
        const h = formId === 'word' ? 1.55 : 2.75
        currentMesh = new THREE.Mesh(new THREE.PlaneGeometry(h * spec.aspect, h), currentMat)
        group.add(currentMesh)
      }

      if (cache.has(formId)) {
        const { alpha, bump } = cache.get(formId)
        applyTexture(alpha, bump)
        return
      }

      const img = new Image()
      img.src = spec.src
      img.onload = () => {
        const alpha = maskTexture(img)
        const bump = maskTexture(img, 6)
        cache.set(formId, { alpha, bump })
        if (stateRef.current.form === formId) {
          applyTexture(alpha, bump)
        }
      }
    }

    loadForm(form)

    const size = () => {
      const w = el.clientWidth || 1
      const hh = el.clientHeight || 1
      renderer.setSize(w, hh, false)
      camera.aspect = w / hh
      camera.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(size)
    ro.observe(el)
    size()

    const target = { x: 0, y: 0, hover: false }
    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      target.x = ((e.clientX - r.left) / r.width - 0.5) * 2
      target.y = ((e.clientY - r.top) / r.height - 0.5) * 2
      target.hover = true
    }
    const onLeave = () => {
      target.x = 0
      target.y = 0
      target.hover = false
    }
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)

    let activeForm = form
    let activeMood = mood
    const clock = new THREE.Clock()
    let raf = 0

    const tick = () => {
      const t = clock.getElapsedTime()

      if (stateRef.current.form !== activeForm) {
        activeForm = stateRef.current.form
        loadForm(activeForm)
      }

      if (stateRef.current.mood !== activeMood) {
        activeMood = stateRef.current.mood
        const m = MOODS.find((x) => x.id === activeMood) || MOODS[0]
        rake.color.set(m.rake)
        rake.intensity = m.intensity
        rimLight.color.set(m.rim)
      }

      if (!still) {
        rake.position.x = Math.sin(t * 0.55) * 3.5 + target.x * 1.4
        rake.position.y = 1.1 + Math.cos(t * 0.35) * 0.9 - target.y * 0.9
        const autoYaw = Math.sin(t * 0.42) * 0.16
        group.rotation.y += (target.x * 0.55 + autoYaw - group.rotation.y) * 0.065
        group.rotation.x += (target.y * 0.36 - group.rotation.x) * 0.065
        group.position.y = Math.sin(t * 0.9) * 0.05

        const pos = emberGeo.attributes.position.array
        for (let i = 0; i < emberCount; i++) {
          emberAngles[i] += emberSpeeds[i] * 0.012
          pos[i * 3] = Math.cos(emberAngles[i]) * emberRadii[i]
          pos[i * 3 + 2] = Math.sin(emberAngles[i]) * emberRadii[i] * 0.55
        }
        emberGeo.attributes.position.needsUpdate = true
      }

      renderer.render(scene, camera)
      raf = requestAnimationFrame(tick)
    }
    tick()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      if (currentMesh) {
        currentMesh.geometry.dispose()
        currentMat.dispose()
      }
      cache.forEach(({ alpha, bump }) => {
        alpha.dispose()
        bump.dispose()
      })
      emberGeo.dispose()
      emberMat.dispose()
      env.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  const currentMood = MOODS.find((m) => m.id === mood) || MOODS[0]

  return (
    <div
      className="lustre-stage"
      ref={hostRef}
      data-cursor="TURN 3D"
      style={{
        background: `radial-gradient(circle at 50% 45%, ${
          mood === 'candle' ? 'rgba(57, 5, 23, 0.38)' : 'rgba(62, 58, 29, 0.28)'
        }, ${currentMood.bg} 74%)`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 16,
          left: 18,
          right: 18,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pointerEvents: 'none',
          zIndex: 4,
        }}
      >
        <span className="eyebrow">Real-Time WebGL Lustre Study</span>
        <span style={{ fontSize: 11, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--mute)' }}>
          Move cursor to tilt metal
        </span>
      </div>

      <div className="lustre-hud">
        <div className="chip-tabs" role="tablist" aria-label="3D Sculpture Form">
          {FORMS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`chip-tab ${form === f.id ? 'on' : ''}`}
              onClick={() => setForm(f.id)}
            >
              {form === f.id && <motion.span layoutId="lustre-form-pill" className="chip-tab-bg" />}
              {f.label}
            </button>
          ))}
        </div>

        <div className="chip-tabs" role="tablist" aria-label="Lighting Mood">
          {MOODS.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`chip-tab ${mood === m.id ? 'on' : ''}`}
              onClick={() => setMood(m.id)}
            >
              {mood === m.id && <motion.span layoutId="lustre-mood-pill" className="chip-tab-bg" />}
              {m.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
