import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from 'framer-motion'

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
    float mouseRipple = exp(-distMouse * 3.2) * 0.35;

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
    col = mix(col, oxblood, oxWave * 0.22 * (1.0 - ridge));

    // Gold caustic silk
    col = mix(col, antiqueGold, ridge * 0.19);
    col += brightGold * fineSheen * 0.09;
    col += brightGold * mouseRipple * 0.14;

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
      renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' })
    } catch {
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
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

    const resize = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      renderer.setSize(w, h, false)
      uniforms.uRes.value.set(w, h)
    }

    let lastY = window.scrollY
    let smoothScroll = 0
    let vel = 0
    const targetMouse = { x: 0.5, y: 0.5 }

    const onScroll = () => {
      const y = window.scrollY
      vel += (y - lastY) * 0.0025
      vel = Math.max(-1.2, Math.min(1.2, vel))
      lastY = y
    }

    const onMove = (e) => {
      targetMouse.x = e.clientX / Math.max(window.innerWidth, 1)
      targetMouse.y = 1 - e.clientY / Math.max(window.innerHeight, 1)
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onMove, { passive: true })

    const clock = new THREE.Clock()
    let raf = 0

    const tick = () => {
      const t = clock.getElapsedTime()
      const maxDoc = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const targetScroll = window.scrollY / maxDoc
      smoothScroll += (targetScroll - smoothScroll) * 0.08
      vel *= 0.92

      uniforms.uTime.value = reduce ? 0.5 : t
      uniforms.uScroll.value = smoothScroll
      uniforms.uVel.value = vel
      uniforms.uMouse.value.x += (targetMouse.x - uniforms.uMouse.value.x) * 0.07
      uniforms.uMouse.value.y += (targetMouse.y - uniforms.uMouse.value.y) * 0.07

      renderer.render(scene, camera)
      if (!reduce) raf = requestAnimationFrame(tick)
    }

    tick()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onMove)
      quad.geometry.dispose()
      mat.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [reduce])

  return <div ref={hostRef} className="foil-shader-bg" aria-hidden="true" />
}
