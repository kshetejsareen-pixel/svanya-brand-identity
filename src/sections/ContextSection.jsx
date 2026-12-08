import { useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import { CUSPED_DIAMOND_D, PATTERNS, PatternFrieze } from '../components/PatternSystem.jsx'
import { COLOUR_PROPORTIONS, HANDSHAKE_BRIDGES, TYPE_ON_DARK } from '../data/brandData.js'
import {
  Cue,
  FilmChapterEnvelope,
  GoldHairline,
  LUX_EASE,
  ParallaxBleed,
  SpecularSweep,
  SplitLineReveal,
  TiltCard,
} from '../components/MotionPrimitives.jsx'
import { smoothstep } from '../components/cinemaGrade.js'

const AUTO_CYCLE_MS = 4800
const NODE_COUNT = 22
const CONDUIT_BRANCHES = [
  'M 0 150 C 46 150, 56 76, 112 76',
  'M 0 150 L 112 150',
  'M 0 150 C 46 150, 56 224, 112 224',
]

const RIBBON_ITEMS = [
  { code: 'P01', patternId: 'p01', hex: '#D4AF37', title: 'P01 Fretwork', detail: 'Pierced Brass Screens' },
  { code: '50%', patternId: 'p01', hex: '#000000', title: '50% Jet Black', detail: 'Fluted Timber Ground' },
  { code: '20%', patternId: 'p02', hex: '#0B2E20', title: '20% Forest Green', detail: 'Calm Folio Field' },
  { code: '15%', patternId: 'p01', hex: '#D4AF37', title: '15% Champagne Gold', detail: 'Specular Foil & Rules' },
  { code: 'P02', patternId: 'p02', hex: '#E3C46A', title: 'P02 Circle Lattice', detail: 'Concentric Plaster Rings' },
  { code: '10%', patternId: 'p02', hex: '#390517', title: '10% Burgundy', detail: 'Bar & Reserve Seal' },
  { code: '5%', patternId: 'p01', hex: '#3E3A1D', title: '5% Antique Gold', detail: 'Patina Shadow Depth' },
  { code: 'Ink', patternId: 'p02', hex: '#ECE5D8', title: 'Warm White #ECE5D8', detail: 'Candlelight Reading Ink' },
]

function DesignThinkingCanvas({ activeBridge, pointerRef, reduce }) {
  const canvasRef = useRef(null)
  const targetRef = useRef({
    auraRgb: activeBridge.auraRgb || [36, 30, 18],
    accentRgb: activeBridge.accentRgb || [212, 175, 55],
    patternMix: activeBridge.patternId === 'p02' ? 1 : 0,
  })
  const staticRedrawRef = useRef(null)

  useEffect(() => {
    targetRef.current = {
      auraRgb: activeBridge.auraRgb || [36, 30, 18],
      accentRgb: activeBridge.accentRgb || [212, 175, 55],
      patternMix: activeBridge.patternId === 'p02' ? 1 : 0,
    }
    if (reduce && staticRedrawRef.current) {
      staticRedrawRef.current()
    }
  }, [activeBridge, reduce])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    let w = canvas.clientWidth || window.innerWidth
    let h = canvas.clientHeight || window.innerHeight
    let dpr = Math.min(1.5, window.devicePixelRatio || 1)
    let isVisible = false
    let raf = 0
    let prev = performance.now()
    let simMs = 0

    const cuspedPath = new Path2D(CUSPED_DIAMOND_D)
    const smoothPtr = { nx: 0, ny: 0, gain: 0 }
    const smoothState = {
      r: targetRef.current.auraRgb[0],
      g: targetRef.current.auraRgb[1],
      b: targetRef.current.auraRgb[2],
      accR: targetRef.current.accentRgb[0],
      accG: targetRef.current.accentRgb[1],
      accB: targetRef.current.accentRgb[2],
      patternMix: targetRef.current.patternMix,
    }

    const nodes = Array.from({ length: NODE_COUNT }, (_, idx) => ({
      x: ((idx * 0.6180339887) % 1) * w,
      y: (((idx * 0.3819660113) + 0.13 * idx) % 1) * h,
      vx: Math.cos(idx * 1.9) * 0.24,
      vy: Math.sin(idx * 1.4) * 0.22,
      r: 1.2 + (idx % 3) * 0.55,
      phase: idx * 0.72,
      isAccent: idx % 3 === 0,
    }))

    const drawFrame = (dt, isStatic = false) => {
      const target = targetRef.current
      if (!isStatic) {
        simMs += dt
        const auraEase = 1 - Math.exp(-dt / 440)
        smoothState.r += (target.auraRgb[0] - smoothState.r) * auraEase
        smoothState.g += (target.auraRgb[1] - smoothState.g) * auraEase
        smoothState.b += (target.auraRgb[2] - smoothState.b) * auraEase
        smoothState.accR += (target.accentRgb[0] - smoothState.accR) * auraEase
        smoothState.accG += (target.accentRgb[1] - smoothState.accG) * auraEase
        smoothState.accB += (target.accentRgb[2] - smoothState.accB) * auraEase
        smoothState.patternMix += (target.patternMix - smoothState.patternMix) * auraEase

        const ptr = pointerRef.current
        const ptrEase = 1 - Math.exp(-dt / 110)
        const gainEase = 1 - Math.exp(-dt / 180)
        if (ptr.active) {
          smoothPtr.nx += (ptr.nx - smoothPtr.nx) * ptrEase
          smoothPtr.ny += (ptr.ny - smoothPtr.ny) * ptrEase
          smoothPtr.gain += (1 - smoothPtr.gain) * gainEase
        } else {
          smoothPtr.gain += (0 - smoothPtr.gain) * gainEase
        }
      } else {
        smoothState.r = target.auraRgb[0]
        smoothState.g = target.auraRgb[1]
        smoothState.b = target.auraRgb[2]
        smoothState.accR = target.accentRgb[0]
        smoothState.accG = target.accentRgb[1]
        smoothState.accB = target.accentRgb[2]
        smoothState.patternMix = target.patternMix
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const t = isStatic ? 2400 : simMs
      const ar = Math.round(smoothState.r)
      const ag = Math.round(smoothState.g)
      const ab = Math.round(smoothState.b)
      const cr = Math.round(smoothState.accR)
      const cg = Math.round(smoothState.accG)
      const cb = Math.round(smoothState.accB)

      // 1. Volumetric drifting chromatic aura orbs keyed to the active room material
      const orb1X = w * (0.28 + Math.cos(t * 0.00024) * 0.1) + smoothPtr.nx * 36 * smoothPtr.gain
      const orb1Y = h * (0.44 + Math.sin(t * 0.0002) * 0.08) + smoothPtr.ny * 26 * smoothPtr.gain
      const orb1R = Math.max(w, h) * 0.56
      const g1 = ctx.createRadialGradient(orb1X, orb1Y, 0, orb1X, orb1Y, orb1R)
      g1.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, 0.28)`)
      g1.addColorStop(0.45, `rgba(${ar}, ${ag}, ${ab}, 0.09)`)
      g1.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = g1
      ctx.fillRect(0, 0, w, h)

      const orb2X = w * (0.74 + Math.sin(t * 0.00021) * 0.09) - smoothPtr.nx * 28 * smoothPtr.gain
      const orb2Y = h * (0.56 + Math.cos(t * 0.00027) * 0.09) - smoothPtr.ny * 20 * smoothPtr.gain
      const orb2R = Math.max(w, h) * 0.48
      const g2 = ctx.createRadialGradient(orb2X, orb2Y, 0, orb2X, orb2Y, orb2R)
      g2.addColorStop(0, `rgba(${cr}, ${cg}, ${cb}, 0.14)`)
      g2.addColorStop(0.5, `rgba(${cr}, ${cg}, ${cb}, 0.04)`)
      g2.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = g2
      ctx.fillRect(0, 0, w, h)

      if (!isStatic && smoothPtr.gain > 0.01) {
        const px = (smoothPtr.nx * 0.5 + 0.5) * w
        const py = (smoothPtr.ny * 0.5 + 0.5) * h
        const pr = Math.min(460, w * 0.42)
        const pg = ctx.createRadialGradient(px, py, 0, px, py, pr)
        pg.addColorStop(0, `rgba(${cr}, ${cg}, ${cb}, ${(0.12 * smoothPtr.gain).toFixed(3)})`)
        pg.addColorStop(1, 'rgba(0, 0, 0, 0)')
        ctx.fillStyle = pg
        ctx.fillRect(0, 0, w, h)
      }

      // 2. 3D perspective architectural vanishing rays + morphing P01/P02 sacred geometry field
      const fx = w * 0.5 + smoothPtr.nx * 54 * smoothPtr.gain
      const fy = h * 0.46 + smoothPtr.ny * 34 * smoothPtr.gain
      const maxR = Math.hypot(w, h) * 0.62
      const minR = Math.max(40, Math.min(w, h) * 0.07)
      const ratio = maxR / minR

      const rayCount = 16
      const raySpin = t * 0.000055
      ctx.beginPath()
      for (let i = 0; i < rayCount; i += 1) {
        const a = raySpin + (Math.PI * 2 * i) / rayCount
        ctx.moveTo(fx + Math.cos(a) * minR * 0.9, fy + Math.sin(a) * minR * 0.9)
        ctx.lineTo(fx + Math.cos(a) * maxR, fy + Math.sin(a) * maxR)
      }
      ctx.lineWidth = 0.65
      ctx.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, 0.07)`
      ctx.stroke()

      const p01Weight = 1 - smoothState.patternMix
      const p02Weight = smoothState.patternMix
      const ringCount = 9
      for (let i = 0; i < ringCount; i += 1) {
        const u = (i / ringCount + t * 0.000046) % 1
        const r = minR * Math.pow(ratio, u)
        const fade = smoothstep(0.0, 0.2, u) * (1 - smoothstep(0.74, 1.0, u))
        const alpha = fade * (0.06 + 0.14 * u)
        if (alpha < 0.006) continue

        const dir = i % 2 === 0 ? 1 : -1
        const rot = dir * (t * 0.00012 + u * 0.55) + i * 0.2618

        ctx.save()
        ctx.translate(
          fx + smoothPtr.nx * (1 - u) * 28 * smoothPtr.gain,
          fy + smoothPtr.ny * (1 - u) * 18 * smoothPtr.gain,
        )
        ctx.rotate(rot)

        if (p01Weight > 0.04) {
          const s = r / 36.1
          ctx.save()
          ctx.scale(s, s)
          ctx.translate(-50, -50)
          ctx.lineWidth = 0.9 / s
          ctx.strokeStyle = `rgba(212, 175, 55, ${(alpha * p01Weight).toFixed(4)})`
          ctx.stroke(cuspedPath)
          ctx.restore()
        }

        if (p02Weight > 0.04) {
          ctx.beginPath()
          ctx.arc(0, 0, r, 0, Math.PI * 2)
          ctx.lineWidth = 0.85
          ctx.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, ${(alpha * p02Weight).toFixed(4)})`
          ctx.stroke()

          ctx.beginPath()
          ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2)
          ctx.lineWidth = 0.65
          ctx.strokeStyle = `rgba(227, 196, 106, ${(alpha * 0.65 * p02Weight).toFixed(4)})`
          ctx.stroke()
        }

        ctx.restore()
      }

      // 3. Harmonic constellation motes & proximity optical filaments
      const ptrX = (smoothPtr.nx * 0.5 + 0.5) * w
      const ptrY = (smoothPtr.ny * 0.5 + 0.5) * h
      const dtFactor = isStatic ? 0 : dt / 16

      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i]
        if (!isStatic) {
          n.x += n.vx * dtFactor + Math.cos(t * 0.0007 + n.phase) * 0.16
          n.y += n.vy * dtFactor + Math.sin(t * 0.0006 + n.phase) * 0.14
          if (smoothPtr.gain > 0.02) {
            const dx = ptrX - n.x
            const dy = ptrY - n.y
            const d = Math.hypot(dx, dy)
            if (d < 185 && d > 8) {
              const pull = (1 - d / 185) * 0.42 * smoothPtr.gain
              n.x += (-dy / d) * pull + (dx / d) * pull * 0.18
              n.y += (dx / d) * pull + (dy / d) * pull * 0.18
            }
          }
          if (n.x < -20) n.x = w + 18
          if (n.x > w + 20) n.x = -18
          if (n.y < -20) n.y = h + 18
          if (n.y > h + 20) n.y = -18
        }
      }

      const maxLink = w < 720 ? 115 : 165
      ctx.lineWidth = 0.65
      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i]
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j]
          const dist = Math.hypot(a.x - b.x, a.y - b.y)
          if (dist < maxLink) {
            const lineAlpha = (1 - dist / maxLink) * 0.14
            ctx.strokeStyle = `rgba(227, 196, 106, ${lineAlpha.toFixed(3)})`
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
      }

      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i]
        const pulse = 0.55 + 0.45 * Math.sin(t * 0.0018 + n.phase)
        ctx.fillStyle = n.isAccent
          ? `rgba(${cr}, ${cg}, ${cb}, ${(0.22 * pulse).toFixed(3)})`
          : `rgba(212, 175, 55, ${(0.18 * pulse).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.r * 3.2, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = n.isAccent
          ? `rgba(${cr}, ${cg}, ${cb}, ${(0.76 * pulse).toFixed(3)})`
          : `rgba(255, 243, 196, ${(0.68 * pulse).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    staticRedrawRef.current = () => drawFrame(16, true)

    const resize = () => {
      const host = canvas.parentElement
      w = (host ? host.clientWidth : canvas.clientWidth) || window.innerWidth
      h = (host ? host.clientHeight : canvas.clientHeight) || window.innerHeight
      dpr = Math.min(1.5, window.devicePixelRatio || 1)
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
      if (reduce) drawFrame(16, true)
    }

    const tick = (now) => {
      raf = 0
      if (reduce || !isVisible || document.hidden) return
      const dt = Math.min(48, Math.max(1, now - prev))
      prev = now
      drawFrame(dt, false)
      raf = requestAnimationFrame(tick)
    }

    const startLoop = () => {
      if (reduce || raf || !isVisible || document.hidden) return
      prev = performance.now()
      raf = requestAnimationFrame(tick)
    }

    const stopLoop = () => {
      if (raf) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    }

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting)
        if (isVisible) {
          if (reduce) drawFrame(16, true)
          else startLoop()
        } else {
          stopLoop()
        }
      },
      { rootMargin: '220px 0px' },
    )
    io.observe(canvas)

    const ro = new ResizeObserver(resize)
    if (canvas.parentElement) ro.observe(canvas.parentElement)

    const onVisibility = () => {
      if (document.hidden) stopLoop()
      else startLoop()
    }
    document.addEventListener('visibilitychange', onVisibility)

    resize()

    return () => {
      stopLoop()
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      staticRedrawRef.current = null
    }
  }, [pointerRef, reduce])

  return <canvas ref={canvasRef} className="dt-optical-canvas" aria-hidden="true" />
}

/**
 * Pure GPU-composited seamless SVG pattern weave (1 SVG tile period = 1px-accurate CSS translate3d).
 */
function PatternTileLoom({
  patternObj,
  tileSize = 64,
  stroke = '#E3C46A',
  strokeWidth = 1.05,
  strokeOpacity = 0.78,
  className = '',
  idPrefix = 'dt',
}) {
  const uid = useId().replace(/:/g, '')
  const patId = `${idPrefix}-${patternObj.id}-${uid}`
  const scale = tileSize / 100

  return (
    <div
      className={`dt-tile-plane ${className}`.trim()}
      style={{ '--dt-tile': `${tileSize}px` }}
      aria-hidden="true"
    >
      <svg width="100%" height="100%">
        <defs>
          <pattern id={patId} width={tileSize} height={tileSize} patternUnits="userSpaceOnUse">
            <g transform={`scale(${scale})`}>
              <path
                d={patternObj.d}
                fill="none"
                stroke={stroke}
                strokeWidth={strokeWidth}
                strokeOpacity={strokeOpacity}
                vectorEffect="non-scaling-stroke"
              />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patId})`} />
      </svg>
    </div>
  )
}

function PatternGlyphBadge({ patternObj, size = 28, className = '' }) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={`dt-glyph-badge ${className}`.trim()}
      aria-hidden="true"
    >
      <path
        d={patternObj.d}
        fill="none"
        stroke="currentColor"
        strokeWidth="3.2"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

export default function ContextSection({ onNext }) {
  const reduce = useReducedMotion()
  const sectionRef = useRef(null)
  const prismRef = useRef(null)
  const pointerRef = useRef({ nx: 0, ny: 0, active: false })

  const inView = useInView(sectionRef, { amount: 0.15 })
  const [activeBridgeId, setActiveBridgeId] = useState(HANDSHAKE_BRIDGES[0].id)
  const [autoCycle, setAutoCycle] = useState(true)
  const [cycleNonce, setCycleNonce] = useState(0)

  // 3D aperture perspective spring for the Room Source prism
  const prismRx = useMotionValue(0)
  const prismRy = useMotionValue(0)
  const springRx = useSpring(prismRx, { stiffness: 180, damping: 24 })
  const springRy = useSpring(prismRy, { stiffness: 180, damping: 24 })

  const activeIndex = Math.max(
    0,
    HANDSHAKE_BRIDGES.findIndex((b) => b.id === activeBridgeId),
  )
  const activeBridge = HANDSHAKE_BRIDGES[activeIndex] || HANDSHAKE_BRIDGES[0]
  const baseZoom = activeBridge.thumbZoom || 1
  const activePattern = useMemo(
    () => PATTERNS.find((p) => p.id === activeBridge.patternId) || PATTERNS[0],
    [activeBridge.patternId],
  )

  // Deterministic Auto-Cycle locked to viewport presence + tab visibility
  useEffect(() => {
    if (reduce || !autoCycle || !inView) return undefined
    let timer = 0

    const scheduleNext = () => {
      window.clearTimeout(timer)
      if (document.hidden) return
      timer = window.setTimeout(() => {
        if (document.hidden) return
        setActiveBridgeId((prev) => {
          const idx = HANDSHAKE_BRIDGES.findIndex((b) => b.id === prev)
          return HANDSHAKE_BRIDGES[(idx + 1) % HANDSHAKE_BRIDGES.length].id
        })
      }, AUTO_CYCLE_MS)
    }

    const onVisibility = () => {
      if (document.hidden) window.clearTimeout(timer)
      else scheduleNext()
    }

    scheduleNext()
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [activeBridgeId, autoCycle, inView, reduce, cycleNonce])

  const handleSelectThread = (id) => {
    setActiveBridgeId(id)
    setAutoCycle(false)
    setCycleNonce((n) => n + 1)
  }

  const handleToggleAuto = () => {
    setAutoCycle((prev) => !prev)
    setCycleNonce((n) => n + 1)
  }

  const handleSectionMove = (e) => {
    if (reduce || !sectionRef.current) return
    const r = sectionRef.current.getBoundingClientRect()
    if (!r.width || !r.height) return
    pointerRef.current.nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2))
    pointerRef.current.ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2))
    pointerRef.current.active = true
  }

  const handleSectionLeave = () => {
    pointerRef.current.active = false
  }

  const handlePrismMove = (e) => {
    if (reduce || !prismRef.current) return
    const r = prismRef.current.getBoundingClientRect()
    const px = (e.clientX - r.left) / Math.max(1, r.width)
    const py = (e.clientY - r.top) / Math.max(1, r.height)
    prismRx.set((0.5 - py) * 7)
    prismRy.set((px - 0.5) * 9)
    prismRef.current.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`)
    prismRef.current.style.setProperty('--my', `${(py * 100).toFixed(1)}%`)
  }

  const handlePrismLeave = () => {
    prismRx.set(0)
    prismRy.set(0)
  }

  const primarySwatchBg =
    activeBridge.id === 'brass' ? 'var(--metal)' : activeBridge.hex
  const secondarySwatchBg =
    activeBridge.secondaryHex === '#D4AF37' ? 'var(--metal)' : activeBridge.secondaryHex
  const accentStroke =
    activeBridge.id === 'brass' || activeBridge.id === 'timber'
      ? '#E3C46A'
      : activeBridge.id === 'limestone'
        ? '#ECE5D8'
        : '#D4AF37'

  return (
    <section
      id="context"
      ref={sectionRef}
      className="chapter-section dt-section"
      onPointerMove={handleSectionMove}
      onPointerLeave={handleSectionLeave}
    >
      <ParallaxBleed src="./img/r-hall.jpg" alt="" />
      <div className="dt-backdrop-veil" aria-hidden="true" />
      <DesignThinkingCanvas
        activeBridge={activeBridge}
        pointerRef={pointerRef}
        reduce={reduce}
      />
      <PatternFrieze pattern={activeBridge.patternId || 'p01'} className="dt-top-frieze" />

      <FilmChapterEnvelope className="chapter-inner">
        <header className="context-chapter-header">
          <Cue delay={0.04} y={14}>
            <ChapterCrest label="Design Thinking · Room to Brand System" />
          </Cue>
          <SplitLineReveal
            as="h2"
            className="display-h1"
            style={{ fontSize: 'clamp(40px, 5.2vw, 76px)', maxWidth: '17ch' }}
            delay={0.12}
          >
            The room is the <em className="gold-word">blueprint.</em>
          </SplitLineReveal>
          <Cue delay={0.18} y={12}>
            <p className="context-header-kicker">
              Every Svanya pattern, colour ratio, and surface starts with physical stone, brass, plaster, and timber.
            </p>
          </Cue>
        </header>

        <GoldHairline flush delay={0.22} style={{ margin: '24px 0 8px' }} />

        <Cue delay={0.16} y={18} className="handshake-bridge dt-console">
          {/* Interactive Console Head & Auto-Cycle Controls */}
          <div className="handshake-bridge-head dt-console-head">
            <div className="dt-head-meta">
              <span className="eyebrow">Design Alchemy · Material to System</span>
              <div className="dt-telemetry-strip">
                <span className="dt-telemetry-pill">
                  Thread {String(activeIndex + 1).padStart(2, '0')} / {String(HANDSHAKE_BRIDGES.length).padStart(2, '0')}
                </span>
                <span className="dt-telemetry-pill is-gold">
                  {activeBridge.patternCode} · {activeBridge.patternName}
                </span>
                <span className="dt-telemetry-pill">
                  {activeBridge.colourName} · {activeBridge.colourPct}
                </span>
              </div>
            </div>

            <div className="dt-controls-cluster">
              <div className="chip-tabs" role="tablist" aria-label="Room to brand system material threads">
                {HANDSHAKE_BRIDGES.map((bridge) => {
                  const isOn = activeBridge.id === bridge.id
                  const dotBg = bridge.id === 'brass' ? 'var(--metal)' : bridge.hex
                  return (
                    <button
                      key={bridge.id}
                      type="button"
                      role="tab"
                      aria-selected={isOn}
                      className={`chip-tab ${isOn ? 'on' : ''}`}
                      onClick={() => handleSelectThread(bridge.id)}
                      data-cursor="Thread"
                    >
                      {isOn && (
                        <motion.span
                          layoutId="handshake-tab-pill"
                          className="chip-tab-bg"
                          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                        />
                      )}
                      <span className="dt-tab-label-wrap">
                        <span className="dt-tab-dot" style={{ background: dotBg }} aria-hidden="true" />
                        <span>{bridge.label}</span>
                      </span>
                      {isOn && autoCycle && inView && !reduce && (
                        <motion.span
                          key={`prog-${bridge.id}-${cycleNonce}`}
                          className="chip-tab-progress"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: AUTO_CYCLE_MS / 1000, ease: 'linear' }}
                        />
                      )}
                    </button>
                  )
                })}
              </div>

              {!reduce && (
                <button
                  type="button"
                  className={`dt-cycle-toggle ${autoCycle ? 'is-running' : 'is-paused'}`}
                  onClick={handleToggleAuto}
                  data-cursor="Cycle"
                  aria-pressed={autoCycle}
                >
                  <span className="dt-cycle-orbit" aria-hidden="true" />
                  <span>{autoCycle ? 'Auto-Cycle' : 'Paused · Resume'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Center Kinetic Architectural Alchemy Stage */}
          <div className="dt-alchemy-stage">
            {/* Zone 1: 3D Tilting Room Aperture + Live Pattern Wireframe Extraction */}
            <motion.div
              ref={prismRef}
              className="dt-room-prism"
              style={
                reduce
                  ? undefined
                  : {
                      perspective: 1100,
                      rotateX: springRx,
                      rotateY: springRy,
                    }
              }
              onPointerMove={handlePrismMove}
              onPointerLeave={handlePrismLeave}
              data-cursor="Inspect"
            >
              <div className="dt-prism-glare" aria-hidden="true" />

              <div className="dt-prism-hud-top">
                <span className="eyebrow">01 · Room Source</span>
                <span className="dt-surface-badge">{activeBridge.surface}</span>
              </div>

              <div className="dt-prism-frame">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeBridge.id}
                    className="dt-prism-media"
                    initial={
                      reduce
                        ? false
                        : { opacity: 0, clipPath: 'circle(14% at 50% 50%)', scale: 1.04 }
                    }
                    animate={{
                      opacity: 1,
                      clipPath: reduce ? undefined : 'circle(80% at 50% 50%)',
                      scale: 1,
                    }}
                    exit={
                      reduce
                        ? undefined
                        : { opacity: 0, clipPath: 'circle(18% at 50% 50%)' }
                    }
                    transition={
                      reduce ? { duration: 0 } : { duration: 0.62, ease: LUX_EASE }
                    }
                  >
                    <motion.img
                      src={activeBridge.img}
                      alt={activeBridge.surface}
                      initial={reduce ? false : { scale: baseZoom * 1.12 }}
                      animate={{ scale: baseZoom }}
                      transition={
                        reduce ? { duration: 0 } : { duration: 1.05, ease: LUX_EASE }
                      }
                      style={{
                        transformOrigin: activeBridge.thumbFocus || '50% 50%',
                      }}
                    />
                    <SpecularSweep active={!reduce} delay={0.12} />
                  </motion.div>
                </AnimatePresence>

                {/* Live Animated Pattern Wireframe Extraction Directly Over the Room Render */}
                <div className="dt-wireframe-overlay" aria-hidden="true">
                  <PatternTileLoom
                    patternObj={activePattern}
                    tileSize={72}
                    stroke={accentStroke}
                    strokeWidth={1.05}
                    strokeOpacity={0.34}
                    className={reduce ? '' : 'dt-drift-wire'}
                    idPrefix={`dt-extract-${activeBridge.id}`}
                  />
                  {!reduce && <div className="dt-scan-beam" />}
                </div>

                {/* Rotating Optical Calibration Reticle */}
                <div className="dt-reticle-overlay" aria-hidden="true">
                  <svg viewBox="0 0 220 220" className="dt-reticle-svg">
                    <g className="dt-reticle-outer">
                      <circle
                        cx="110"
                        cy="110"
                        r="96"
                        fill="none"
                        stroke="rgba(227, 196, 106, 0.36)"
                        strokeWidth="1"
                        strokeDasharray="3 9"
                      />
                    </g>
                    <g className="dt-reticle-inner">
                      <circle
                        cx="110"
                        cy="110"
                        r="68"
                        fill="none"
                        stroke="rgba(255, 243, 196, 0.42)"
                        strokeWidth="0.9"
                        strokeDasharray="18 12"
                      />
                      <g transform="translate(110 110) scale(0.76) translate(-50 -50)">
                        <path
                          d={CUSPED_DIAMOND_D}
                          fill="none"
                          stroke="rgba(212, 175, 55, 0.65)"
                          strokeWidth="1.5"
                          vectorEffect="non-scaling-stroke"
                        />
                      </g>
                    </g>
                  </svg>
                  <span className="dt-corner tl" />
                  <span className="dt-corner tr" />
                  <span className="dt-corner bl" />
                  <span className="dt-corner br" />
                </div>
              </div>

              <div className="handshake-active-caption dt-room-caption">
                <div className="handshake-active-meta">
                  <span
                    className="handshake-active-dot"
                    style={{ background: primarySwatchBg }}
                  />
                  <div className="handshake-active-title">{activeBridge.motif}</div>
                </div>
                <span className="handshake-active-code">
                  {activeBridge.tones.join(' · ')} · {activeBridge.hex}
                </span>
              </div>
            </motion.div>

            {/* Zone 2: Animated Optical Conduit Bridge */}
            <div className="dt-conduit-bridge" aria-hidden="true">
              <svg
                viewBox="0 0 112 300"
                preserveAspectRatio="none"
                className="dt-conduit-svg is-desktop"
              >
                {CONDUIT_BRANCHES.map((d, idx) => (
                  <g key={idx}>
                    <path
                      d={d}
                      fill="none"
                      stroke="rgba(212, 175, 55, 0.18)"
                      strokeWidth="1"
                      vectorEffect="non-scaling-stroke"
                    />
                    <path
                      d={d}
                      fill="none"
                      stroke={accentStroke}
                      strokeWidth="1.25"
                      strokeDasharray="6 10"
                      className="dt-fiber-stream"
                      vectorEffect="non-scaling-stroke"
                    />
                    <path
                      d={d}
                      fill="none"
                      stroke="#FFF3C4"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeDasharray="18 114"
                      className={`dt-fiber-pulse delay-${idx}`}
                      vectorEffect="non-scaling-stroke"
                    />
                  </g>
                ))}
              </svg>

              <svg
                viewBox="0 0 260 44"
                preserveAspectRatio="none"
                className="dt-conduit-svg is-mobile"
              >
                <path
                  d="M 10 22 L 250 22"
                  fill="none"
                  stroke="rgba(212, 175, 55, 0.22)"
                  strokeWidth="1"
                />
                <path
                  d="M 10 22 L 250 22"
                  fill="none"
                  stroke={accentStroke}
                  strokeWidth="1.4"
                  strokeDasharray="6 10"
                  className="dt-fiber-stream"
                />
                <path
                  d="M 10 22 L 250 22"
                  fill="none"
                  stroke="#FFF3C4"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeDasharray="20 96"
                  className="dt-fiber-pulse delay-0"
                />
              </svg>

              <div
                className="dt-conduit-core"
                style={{ '--dt-core-accent': activeBridge.id === 'timber' ? '#D4AF37' : activeBridge.hex }}
              >
                <svg viewBox="0 0 100 100" className="dt-core-diamond">
                  <path
                    d={CUSPED_DIAMOND_D}
                    fill="rgba(10, 9, 8, 0.92)"
                    stroke="#E3C46A"
                    strokeWidth="4.2"
                  />
                  <circle cx="50" cy="50" r="10" fill={activeBridge.id === 'timber' ? '#D4AF37' : activeBridge.hex} />
                </svg>
              </div>
            </div>

            {/* Zone 3: Morphing Pattern Loom + Living 50/20/15/10/5 Chroma Spectrum */}
            <div className="dt-synthesis-console">
              {/* Instrument A: Dual-Weave Counter-Drifting Pattern Loom */}
              <div className="dt-instrument-card dt-loom-card">
                <div className="dt-instrument-head">
                  <span className="eyebrow">02 · Brand Pattern Loom</span>
                  <div className="dt-pattern-pills">
                    {PATTERNS.map((pat) => {
                      const active = pat.id === activePattern.id
                      return (
                        <span
                          key={pat.id}
                          className={`dt-pat-pill ${active ? 'is-active' : ''}`}
                        >
                          <span className="dt-pat-pip" />
                          {pat.code} {pat.name}
                        </span>
                      )
                    })}
                  </div>
                </div>

                <div className="dt-loom-viewport">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${activeBridge.id}-${activePattern.id}`}
                      className="dt-loom-layers"
                      initial={reduce ? false : { opacity: 0, scale: 1.06 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reduce ? undefined : { opacity: 0, scale: 0.95 }}
                      transition={
                        reduce ? { duration: 0 } : { duration: 0.48, ease: LUX_EASE }
                      }
                    >
                      <PatternTileLoom
                        patternObj={activePattern}
                        tileSize={96}
                        stroke={activeBridge.id === 'timber' ? '#D4AF37' : activeBridge.secondaryHex}
                        strokeWidth={1}
                        strokeOpacity={0.34}
                        className={reduce ? '' : 'dt-drift-counter'}
                        idPrefix={`dt-loom-bg-${activeBridge.id}`}
                      />
                      <PatternTileLoom
                        patternObj={activePattern}
                        tileSize={64}
                        stroke="#E3C46A"
                        strokeWidth={1.15}
                        strokeOpacity={0.86}
                        className={reduce ? '' : 'dt-drift-diag'}
                        idPrefix={`dt-loom-fg-${activeBridge.id}`}
                      />

                      {/* Kaleidoscope Central Geometry Medallion */}
                      <div className="dt-loom-kaleidoscope" aria-hidden="true">
                        <svg viewBox="0 0 180 180" className="dt-kaleido-ring is-cw">
                          <circle
                            cx="90"
                            cy="90"
                            r="74"
                            fill="none"
                            stroke="rgba(212, 175, 55, 0.36)"
                            strokeWidth="0.9"
                            strokeDasharray="3 7"
                          />
                          <g transform="translate(90 90) scale(1.18) translate(-50 -50)">
                            <path
                              d={activePattern.d}
                              fill="none"
                              stroke="rgba(255, 243, 196, 0.72)"
                              strokeWidth="1.2"
                              vectorEffect="non-scaling-stroke"
                            />
                          </g>
                        </svg>
                        <svg viewBox="0 0 180 180" className="dt-kaleido-ring is-ccw">
                          <circle
                            cx="90"
                            cy="90"
                            r="48"
                            fill="rgba(7, 7, 7, 0.78)"
                            stroke="rgba(227, 196, 106, 0.52)"
                            strokeWidth="1"
                          />
                          <g transform="translate(90 90) scale(0.74) translate(-50 -50)">
                            <path
                              d={CUSPED_DIAMOND_D}
                              fill="rgba(212, 175, 55, 0.14)"
                              stroke="#FFF3C4"
                              strokeWidth="1.5"
                              vectorEffect="non-scaling-stroke"
                            />
                          </g>
                        </svg>
                      </div>

                      {!reduce && <div className="dt-loom-sheen" aria-hidden="true" />}
                      <SpecularSweep active={!reduce} delay={0.14} />
                    </motion.div>
                  </AnimatePresence>

                  <div className="dt-loom-footer">
                    <span>{activePattern.code} · {activePattern.name}</span>
                    <span>{activePattern.sub}</span>
                  </div>
                </div>
              </div>

              {/* Instrument B: Living Brand Colour Extractor & 50/20/15/10/5 Matrix */}
              <div className="dt-instrument-card dt-chroma-card">
                <div className="dt-instrument-head">
                  <span className="eyebrow">03 · Extracted Colour &amp; Ratio</span>
                  <span className="dt-chroma-tag">
                    {activeBridge.colourName} · {activeBridge.colourPct}
                  </span>
                </div>

                <div className="dt-chroma-hero">
                  <div className="dt-chroma-orb-wrap" aria-hidden="true">
                    <span className="dt-chroma-orbit" />
                    <motion.span
                      key={`orb-${activeBridge.id}`}
                      className="dt-chroma-orb"
                      style={{ background: primarySwatchBg }}
                      initial={reduce ? false : { scale: 0.78, opacity: 0.4 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={reduce ? { duration: 0 } : { duration: 0.45, ease: LUX_EASE }}
                    />
                    <span
                      className="dt-chroma-sat"
                      style={{ background: secondarySwatchBg }}
                    />
                  </div>

                  <div className="dt-chroma-meta">
                    <div className="dt-chroma-title-row">
                      <span className="dt-chroma-name">{activeBridge.colourName}</span>
                      <span className="dt-chroma-hex">{activeBridge.hex}</span>
                    </div>
                    <div className="dt-chroma-pair">
                      Pairs with {activeBridge.secondaryName} ({activeBridge.secondaryHex} · {activeBridge.secondaryPct})
                    </div>
                    <div className="dt-chroma-role">{activeBridge.colourRole}</div>
                  </div>
                </div>

                {/* Exact 50 / 20 / 15 / 10 / 5 Proportional Ribbon */}
                <div
                  className="dt-spectrum-bar"
                  aria-label="Svanya 50 20 15 10 5 colour allocation spectrum"
                >
                  {COLOUR_PROPORTIONS.map((c) => {
                    const lit = activeBridge.highlightColours?.includes(c.id)
                    return (
                      <div
                        key={c.id}
                        className={`dt-spectrum-seg is-${c.cls} ${lit ? 'is-lit' : ''}`}
                        style={{ flex: c.pct }}
                        title={`${c.name} · ${c.pct}% (${c.hex})`}
                      >
                        {c.pct >= 20 ? (
                          <span className="dt-seg-label">{c.pct}% {c.short}</span>
                        ) : c.pct >= 10 ? (
                          <span className="dt-seg-label is-compact">{c.pct}%</span>
                        ) : null}
                      </div>
                    )
                  })}
                </div>

                {/* 5 Approved Brand Tones + Warm White Reading Ink */}
                <div className="dt-ratio-matrix">
                  {COLOUR_PROPORTIONS.map((c) => {
                    const lit = activeBridge.highlightColours?.includes(c.id)
                    return (
                      <div key={c.id} className={`dt-ratio-chip ${lit ? 'is-lit' : ''}`}>
                        <span
                          className="dt-ratio-dot"
                          style={{ background: c.id === 'champagne' ? 'var(--metal)' : c.hex }}
                        />
                        <span className="dt-ratio-name">{c.short}</span>
                        <span className="dt-ratio-pct">{c.pct}%</span>
                        <motion.span
                          className="dt-ratio-bar"
                          initial={false}
                          animate={{ scaleX: lit ? 1 : 0.28, opacity: lit ? 1 : 0.25 }}
                          transition={reduce ? { duration: 0 } : { duration: 0.45, ease: LUX_EASE }}
                        />
                      </div>
                    )
                  })}

                  <div className={`dt-ratio-chip ${activeBridge.highlightInk ? 'is-lit' : ''}`}>
                    <span
                      className="dt-ratio-dot"
                      style={{ background: TYPE_ON_DARK.hex }}
                    />
                    <span className="dt-ratio-name">{TYPE_ON_DARK.name}</span>
                    <span className="dt-ratio-pct">Ink</span>
                    <motion.span
                      className="dt-ratio-bar"
                      initial={false}
                      animate={{
                        scaleX: activeBridge.highlightInk ? 1 : 0.28,
                        opacity: activeBridge.highlightInk ? 1 : 0.25,
                      }}
                      transition={reduce ? { duration: 0 } : { duration: 0.45, ease: LUX_EASE }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Layer C: Three Staggered Kinetic Output Dossier Cards */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`dossier-${activeBridge.id}`}
              className="dt-dossier-grid"
              initial={reduce ? false : { opacity: 0.99 }}
              animate={{ opacity: 1 }}
              exit={reduce ? undefined : { opacity: 0 }}
              transition={{ duration: 0.22, ease: LUX_EASE }}
            >
              {[
                {
                  eyebrow: '01 · Pattern Incorporation',
                  title: `${activeBridge.patternCode} · ${activeBridge.patternName}`,
                  copy: activeBridge.patternRule,
                  meta: `Room Origin · ${activeBridge.physical}`,
                  glyph: <PatternGlyphBadge patternObj={activePattern} size={26} />,
                },
                {
                  eyebrow: '02 · Colour Ratio & Ink',
                  title: `${activeBridge.colourName} · ${activeBridge.colourPct}`,
                  copy: activeBridge.tactile,
                  meta: `System Role · ${activeBridge.colourRole}`,
                  glyph: (
                    <span className="dt-card-swatch" aria-hidden="true">
                      <span style={{ background: primarySwatchBg }} />
                      <span style={{ background: secondarySwatchBg }} />
                    </span>
                  ),
                },
                {
                  eyebrow: '03 · Table & Digital System',
                  title: activeBridge.surface,
                  copy: activeBridge.digital,
                  meta: `Material Thread · ${activeBridge.label}`,
                  glyph: (
                    <svg viewBox="0 0 36 36" width="26" height="26" className="dt-card-reticle" aria-hidden="true">
                      <circle cx="18" cy="18" r="14" fill="none" stroke="rgba(227,196,106,0.55)" strokeWidth="1.1" strokeDasharray="3 5" />
                      <circle cx="18" cy="18" r="5" fill="none" stroke="#FFF3C4" strokeWidth="1.2" />
                    </svg>
                  ),
                },
              ].map((card, idx) => (
                <motion.div
                  key={card.eyebrow}
                  className="dt-dossier-item"
                  initial={
                    reduce
                      ? false
                      : { opacity: 0, y: 18, clipPath: 'inset(0 0 100% 0)' }
                  }
                  animate={{
                    opacity: 1,
                    y: 0,
                    clipPath: reduce ? undefined : 'inset(0 0 0% 0)',
                  }}
                  transition={
                    reduce
                      ? { duration: 0 }
                      : { duration: 0.52, delay: idx * 0.06, ease: LUX_EASE }
                  }
                >
                  <TiltCard className="dt-dossier-card" jaliGlare maxTilt={5}>
                    <SpecularSweep active={!reduce} delay={0.1 + idx * 0.09} />
                    <div className="dt-dossier-card-head">
                      <span className="eyebrow">{card.eyebrow}</span>
                      {card.glyph}
                    </div>
                    <h3 className="dt-dossier-title">{card.title}</h3>
                    <p className="dt-dossier-copy">{card.copy}</p>
                    <div className="dt-dossier-meta">{card.meta}</div>
                  </TiltCard>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>

          {/* Layer D: Kinetic Architectural Incorporation Ribbon */}
          <div className="dt-incorporation-ribbon" aria-label="Brand pattern and colour incorporation ticker">
            <div className="dt-ribbon-track">
              {[0, 1].map((dup) => (
                <div key={dup} className="dt-ribbon-chunk" aria-hidden={dup > 0}>
                  {RIBBON_ITEMS.map((item) => {
                    const pat = PATTERNS.find((p) => p.id === item.patternId) || PATTERNS[0]
                    return (
                      <span key={`${dup}-${item.title}`} className="dt-ribbon-item">
                        <PatternGlyphBadge patternObj={pat} size={18} className="dt-ribbon-glyph" />
                        <span
                          className="dt-ribbon-dot"
                          style={{ background: item.code === '15%' ? 'var(--metal)' : item.hex }}
                        />
                        <span className="dt-ribbon-title">{item.title}</span>
                        <span className="dt-ribbon-detail">{item.detail}</span>
                      </span>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        </Cue>

        {onNext && (
          <Cue delay={0.2} y={12} className="stage-next-row">
            <button type="button" className="stage-sun-next" onClick={onNext} data-cursor="Next Act">
              <span className="stage-cue-pin" />
              <span>Follow to Purpose, Mission &amp; Vision ↓</span>
            </button>
          </Cue>
        )}
      </FilmChapterEnvelope>
    </section>
  )
}
