import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from 'framer-motion'
import { lvhPx, onStableResize } from './viewport.js'

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`

const FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform float uTime;
  uniform float uScroll;
  uniform float uVel;
  uniform vec2 uMouse;
  uniform vec2 uRes;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 aspect = vec2(uRes.x / max(uRes.y, 1.0), 1.0);
    vec2 p = (vUv - 0.5) * aspect;
    vec2 m = (uMouse - 0.5) * aspect;

    float t = uTime * 0.14 + uScroll * 1.8;
    float distMouse = length(p - m);
    float mouseRipple = exp(-distMouse * 2.15) * 0.30 * smoothstep(0.75, 0.0, distMouse);

    vec2 q = vec2(
      fbm(p * 1.9 + vec2(t * 0.4, -t * 0.25)),
      fbm(p * 2.1 + vec2(-t * 0.3, t * 0.35))
    );
    float f = fbm(p * 2.4 + q * 1.65 + vec2(0.0, uVel * 0.25) + mouseRipple);

    // Liquid gold caustic ridges
    float ridge = smoothstep(0.58, 0.86, f);
    float fineSheen = smoothstep(0.72, 0.94, f) * (0.6 + 0.4 * sin(p.x * 5.0 + uTime * 0.7));

    vec3 obsidian = vec3(0.032, 0.030, 0.028);
    vec3 oxblood = vec3(0.18, 0.012, 0.020);
    vec3 antiqueGold = vec3(0.45, 0.33, 0.10);
    vec3 brightGold = vec3(0.89, 0.76, 0.41);

    vec3 col = obsidian;

    // Subtle oxblood undertone shifting with scroll chapter
    float oxWave = smoothstep(0.35, 0.75, sin(uScroll * 6.283 + p.y * 2.2) * 0.5 + 0.5);
    col = mix(col, oxblood, oxWave * 0.16 * (1.0 - ridge));

    // Unified A4 + Dust caustic silk & wide feathered pointer ripple
    col = mix(col, antiqueGold, ridge * 0.135);
    col += brightGold * fineSheen * 0.055;
    col += brightGold * mouseRipple * 0.095;

    // Gentle edge vignette
    float vig = smoothstep(1.25, 0.28, length(p));
    col *= mix(0.45, 1.0, vig);

    gl_FragColor = vec4(col, 1.0);
  }
`

export default function FoilShaderCanvas() {
  const hostRef = useRef(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const el = hostRef.current
    if (!el) return

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'low-power',
      })
    } catch {
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 0.45))
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

    const uniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uVel: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uRes: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    }

    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms,
      depthWrite: false,
      depthTest: false,
    })

    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat)
    scene.add(quad)

    const targetMouse = { x: 0.5, y: 0.5 }
    let simTime = 0
    let prevScrollY = window.scrollY
    const IDLE_SLEEP_MS = 2200
    let lastActivity = performance.now()
    let raf = 0
    let lastTime = performance.now()

    // Document height is cached (read on resize only): reading scrollHeight inside the
    // frame loop forced a synchronous layout on every frame the page had pending changes.
    let maxDoc = 1
    const measureDoc = () => {
      maxDoc = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    }
    measureDoc()
    const docRO = new ResizeObserver(measureDoc)
    docRO.observe(document.body)

    const renderStatic = () => {
      uniforms.uTime.value = 0.5
      uniforms.uScroll.value = window.scrollY / maxDoc
      uniforms.uVel.value = 0
      renderer.render(scene, camera)
    }

    const tick = (now) => {
      raf = 0
      if (document.hidden || document.documentElement.classList.contains('scene-04-quiet-bg')) return

      const elapsedMs = now - lastTime
      if (elapsedMs < 34) {
        if (!reduce) raf = requestAnimationFrame(tick)
        return
      }

      const dt = Math.min(0.05, Math.max(0.001, elapsedMs / 1000))
      lastTime = now
      simTime += dt

      const sy = window.scrollY
      const velTarget = Math.max(-1.4, Math.min(1.4, ((sy - prevScrollY) / (dt * 1000)) * 0.55))
      prevScrollY = sy

      uniforms.uTime.value = reduce ? 0.5 : simTime
      uniforms.uScroll.value = sy / maxDoc
      uniforms.uVel.value += (velTarget - uniforms.uVel.value) * 0.14
      uniforms.uMouse.value.x += (targetMouse.x - uniforms.uMouse.value.x) * 0.09
      uniforms.uMouse.value.y += (targetMouse.y - uniforms.uMouse.value.y) * 0.09

      renderer.render(scene, camera)

      if (now - lastActivity >= IDLE_SLEEP_MS && Math.abs(uniforms.uVel.value) < 0.01) {
        uniforms.uVel.value = 0
        renderer.render(scene, camera)
        return
      }

      if (!reduce && !document.hidden) {
        raf = requestAnimationFrame(tick)
      }
    }

    const kick = () => {
      lastActivity = performance.now()
      if (reduce || raf || document.hidden || document.documentElement.classList.contains('scene-04-quiet-bg')) return
      lastTime = lastActivity
      raf = requestAnimationFrame(tick)
    }

    const resize = () => {
      const w = window.innerWidth
      const h = lvhPx()
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 0.45))
      renderer.setSize(w, h, false)
      uniforms.uRes.value.set(w, h)
      if (reduce) renderStatic()
      else kick()
    }

    const onMove = (e) => {
      targetMouse.x = e.clientX / Math.max(window.innerWidth, 1)
      targetMouse.y = 1 - e.clientY / Math.max(window.innerHeight, 1)
      kick()
    }

    const onWake = () => kick()

    const onVisibility = () => {
      const quiet = document.documentElement.classList.contains('scene-04-quiet-bg')
      if (document.hidden || quiet) {
        if (raf) {
          cancelAnimationFrame(raf)
          raf = 0
        }
      } else if (!reduce) {
        kick()
      }
    }

    const mo = new MutationObserver(onVisibility)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    resize()
    const offResize = onStableResize(resize)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onWake, { passive: true })
    window.addEventListener('scroll', onWake, { passive: true })
    window.addEventListener('focus', onWake)
    document.addEventListener('visibilitychange', onVisibility)

    if (reduce) {
      renderStatic()
    } else if (!document.hidden && !document.documentElement.classList.contains('scene-04-quiet-bg')) {
      kick()
    }

    return () => {
      cancelAnimationFrame(raf)
      mo.disconnect()
      docRO.disconnect()
      offResize()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onWake)
      window.removeEventListener('scroll', onWake)
      window.removeEventListener('focus', onWake)
      document.removeEventListener('visibilitychange', onVisibility)
      quad.geometry.dispose()
      mat.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [reduce])

  return <div ref={hostRef} className="foil-shader-bg" aria-hidden="true" />
}
