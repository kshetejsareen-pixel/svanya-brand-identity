import { useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import { CUSPED_DIAMOND_D, PATTERNS, PatternFrieze } from '../components/PatternSystem.jsx'
import { COLOUR_PROPORTIONS, HANDSHAKE_BRIDGES } from '../data/brandData.js'
import {
  Cue,
  FilmChapterEnvelope,
  GoldHairline,
  LUX_EASE,
  ParallaxBleed,
  SpecularSweep,
  SplitLineReveal,
} from '../components/MotionPrimitives.jsx'
import { smoothstep } from '../components/cinemaGrade.js'

const MOTE_COUNT = 14

const CASCADE_ROOMS = {
  timber: {
    num: '01',
    tabLabel: 'Fluted Lobby',
    focus: '32% 48%',
    vellumBg:
      'linear-gradient(135deg, rgba(6, 6, 5, 0.84) 0%, rgba(22, 19, 12, 0.72) 55%, rgba(62, 58, 29, 0.44) 100%)',
    patternStroke: '#D4AF37',
    allocTag: 'P01 Fretwork · 50% Jet Black · 5% Antique Gold',
    headline: 'Charred timber reeds become quiet black stock.',
    copy:
      'Vertical fluted oak and inlaid brass at the billing desk anchor our 50% Jet Black ground and P01 fretwork geometry.',
    artifactImg: './img/c-bill-a.jpg',
    artifactAlt: 'Stitched matte black check presenter with brushed gold arc on walnut table',
    artifactTag: 'On the Table',
    artifactTitle: 'Stitched Check Presenter',
  },
  brass: {
    num: '02',
    tabLabel: 'Brass & Sculpture',
    focus: '50% 48%',
    vellumBg:
      'linear-gradient(135deg, rgba(22, 17, 7, 0.78) 0%, rgba(66, 52, 18, 0.58) 54%, rgba(212, 175, 55, 0.28) 100%)',
    patternStroke: '#FFF3C4',
    allocTag: 'P01 Fretwork · 15% Champagne Gold · Specular Foil',
    headline: 'Pierced lobby brass strikes straight into foil.',
    copy:
      'Backlit architectural fretwork and the brushed bronze centerpiece lift directly into hot-stamped gold marks on dyed black paper.',
    artifactImg: './img/b-foil.jpg',
    artifactAlt: 'Hot-stamped Champagne Gold open brushstroke mark on dyed black cotton card',
    artifactTag: 'In the Hand',
    artifactTitle: 'Hot-Stamped Cotton Stock',
  },
  limestone: {
    num: '03',
    tabLabel: 'Arched Dining',
    focus: '50% 50%',
    vellumBg:
      'linear-gradient(135deg, rgba(6, 26, 18, 0.84) 0%, rgba(11, 46, 32, 0.74) 56%, rgba(236, 229, 216, 0.16) 100%)',
    patternStroke: '#E3C46A',
    allocTag: 'P02 Circle Lattice · 20% Forest Green · Warm White Ink',
    headline: 'Emerald banquettes and plaster arches set dining warmth.',
    copy:
      'Hand-trowelled bay reveals and deep green seating govern the 20% Forest Green field, P02 medallion lattice, and candlelight typography.',
    artifactImg: './img/m-d4-cover.jpg',
    artifactAlt: 'Candlelit dining table with hammered brass vessels, clay handis, and dark stone',
    artifactTag: 'Service Ritual',
    artifactTitle: 'Candlelight & Brass Vessels',
  },
  lacquer: {
    num: '04',
    tabLabel: 'Private Reserve',
    focus: '50% 52%',
    vellumBg:
      'linear-gradient(135deg, rgba(32, 3, 13, 0.86) 0%, rgba(57, 5, 23, 0.78) 56%, rgba(212, 175, 55, 0.20) 100%)',
    patternStroke: '#E3C46A',
    allocTag: 'P02 Circle Lattice · 10% Burgundy · Bar & Reserve',
    headline: 'Wine-red reserve coves compress into bar craft.',
    copy:
      'Curved private-dining plaster coves and oxblood leather reserve 10% Burgundy strictly for cocktail menus, seals, and heavy coasters.',
    artifactImg: './img/c-coa-a.jpg',
    artifactAlt: 'Cut-crystal whiskey glass resting on matte black coaster with brushed gold arc',
    artifactTag: 'At the Bar',
    artifactTitle: 'Weighted Arc Coaster',
  },
}

const clamp = (v, min, max) => Math.max(min, Math.min(max, v))

function CascadeAmbientCanvas({ activeBridge, pointerRef, reduce }) {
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
    if (reduce && staticRedrawRef.current) staticRedrawRef.current()
  }, [activeBridge, reduce])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    let w = canvas.clientWidth || window.innerWidth
    let h = canvas.clientHeight || window.innerHeight
    let dpr = 1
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

    const motes = Array.from({ length: MOTE_COUNT }, (_, idx) => ({
      x: ((idx * 0.6180339887) % 1) * w,
      y: (((idx * 0.3819660113) + 0.17 * idx) % 1) * h,
      vx: Math.cos(idx * 2.1) * 0.16,
      vy: Math.sin(idx * 1.5) * 0.14,
      r: 0.9 + (idx % 3) * 0.45,
      phase: idx * 0.85,
    }))

    const drawFrame = (dt, isStatic = false) => {
      const target = targetRef.current
      if (!isStatic) {
        simMs += dt
        const ease = 1 - Math.exp(-dt / 420)
        smoothState.r += (target.auraRgb[0] - smoothState.r) * ease
        smoothState.g += (target.auraRgb[1] - smoothState.g) * ease
        smoothState.b += (target.auraRgb[2] - smoothState.b) * ease
        smoothState.accR += (target.accentRgb[0] - smoothState.accR) * ease
        smoothState.accG += (target.accentRgb[1] - smoothState.accG) * ease
        smoothState.accB += (target.accentRgb[2] - smoothState.accB) * ease
        smoothState.patternMix += (target.patternMix - smoothState.patternMix) * ease

        const ptr = pointerRef.current
        const ptrEase = 1 - Math.exp(-dt / 120)
        const gainEase = 1 - Math.exp(-dt / 200)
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

      const orbX = w * (0.64 + Math.cos(t * 0.00022) * 0.08) + smoothPtr.nx * 32 * smoothPtr.gain
      const orbY = h * (0.48 + Math.sin(t * 0.00018) * 0.06) + smoothPtr.ny * 24 * smoothPtr.gain
      const orbR = Math.max(w, h) * 0.56
      const g1 = ctx.createRadialGradient(orbX, orbY, 0, orbX, orbY, orbR)
      g1.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, 0.28)`)
      g1.addColorStop(0.5, `rgba(${ar}, ${ag}, ${ab}, 0.09)`)
      g1.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = g1
      ctx.fillRect(0, 0, w, h)

      const fx = w * 0.64 + smoothPtr.nx * 36 * smoothPtr.gain
      const fy = h * 0.48 + smoothPtr.ny * 26 * smoothPtr.gain
      const maxR = Math.hypot(w, h) * 0.52
      const minR = Math.max(46, Math.min(w, h) * 0.08)
      const ratio = maxR / minR
      const p01Weight = 1 - smoothState.patternMix
      const p02Weight = smoothState.patternMix

      const ringCount = 6
      for (let i = 0; i < ringCount; i += 1) {
        const u = (i / ringCount + t * 0.000042) % 1
        const r = minR * Math.pow(ratio, u)
        const fade = smoothstep(0.0, 0.2, u) * (1 - smoothstep(0.72, 1.0, u))
        const alpha = fade * (0.045 + 0.095 * u)
        if (alpha < 0.005) continue

        ctx.save()
        ctx.translate(fx, fy)
        ctx.rotate((i % 2 === 0 ? 1 : -1) * (t * 0.00009 + u * 0.35))

        if (p01Weight > 0.04) {
          const s = r / 36.1
          ctx.save()
          ctx.scale(s, s)
          ctx.translate(-50, -50)
          ctx.lineWidth = 0.85 / s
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
        }

        ctx.restore()
      }

      const dtFactor = isStatic ? 0 : dt / 16
      for (let i = 0; i < motes.length; i += 1) {
        const m = motes[i]
        if (!isStatic) {
          m.x += m.vx * dtFactor + Math.cos(t * 0.0005 + m.phase) * 0.1
          m.y += m.vy * dtFactor + Math.sin(t * 0.00045 + m.phase) * 0.08
          if (m.x < -16) m.x = w + 14
          if (m.x > w + 16) m.x = -14
          if (m.y < -16) m.y = h + 14
          if (m.y > h + 16) m.y = -14
        }
        const pulse = 0.45 + 0.55 * Math.sin(t * 0.0014 + m.phase)
        ctx.fillStyle = `rgba(255, 243, 196, ${(0.34 * pulse).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    staticRedrawRef.current = () => drawFrame(16, true)

    const resize = () => {
      const host = canvas.parentElement
      w = (host ? host.clientWidth : canvas.clientWidth) || window.innerWidth
      h = (host ? host.clientHeight : canvas.clientHeight) || window.innerHeight
      dpr = 1
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
      if (reduce) drawFrame(16, true)
    }

    const tick = (now) => {
      raf = 0
      if (reduce || !isVisible || document.hidden) return
      const elapsed = now - prev
      if (elapsed < 40) {
        raf = requestAnimationFrame(tick)
        return
      }
      const dt = Math.min(64, Math.max(1, elapsed))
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
        } else stopLoop()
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

  return <canvas ref={canvasRef} className="ec-ambient-canvas" aria-hidden="true" />
}

function PatternTileWeave({ patternObj, tileSize = 66, stroke = '#E3C46A', className = '', idPrefix = 'ec' }) {
  const uid = useId().replace(/:/g, '')
  const patId = `${idPrefix}-${patternObj.id}-${uid}`
  const scale = tileSize / 100

  return (
    <div
      className={`ec-tile-plane ${className}`.trim()}
      style={{ '--ec-tile': `${tileSize}px` }}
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
                strokeWidth="1.2"
                strokeOpacity="0.62"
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

function PatternGlyph({ patternObj, size = 16 }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className="ec-glyph" aria-hidden="true">
      <path d={patternObj.d} fill="none" stroke="currentColor" strokeWidth="4.2" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export default function ContextSection({ onNext }) {
  const reduce = useReducedMotion()
  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const pointerRef = useRef({ nx: 0, ny: 0, active: false })
  const stageHoverRef = useRef(false)

  const [activeBridgeId, setActiveBridgeId] = useState(HANDSHAKE_BRIDGES[0].id)
  const [viewMode, setViewMode] = useState('exploded') // 'exploded' | 'assembled'
  const [spotLayer, setSpotLayer] = useState(null) // null | 1 | 2 | 3

  // 3D Stage pointer parallax driven via motion values (0 React re-renders per frame)
  const tiltX = useMotionValue(0)
  const tiltY = useMotionValue(0)
  const panX = useMotionValue(0)
  const panY = useMotionValue(0)
  const sTiltX = useSpring(tiltX, { stiffness: 150, damping: 24, mass: 0.7 })
  const sTiltY = useSpring(tiltY, { stiffness: 150, damping: 24, mass: 0.7 })
  const sPanX = useSpring(panX, { stiffness: 150, damping: 24, mass: 0.7 })
  const sPanY = useSpring(panY, { stiffness: 150, damping: 24, mass: 0.7 })

  const activeIndex = Math.max(
    0,
    HANDSHAKE_BRIDGES.findIndex((b) => b.id === activeBridgeId),
  )
  const activeBridge = HANDSHAKE_BRIDGES[activeIndex] || HANDSHAKE_BRIDGES[0]
  const roomMeta = CASCADE_ROOMS[activeBridge.id] || CASCADE_ROOMS.timber
  const activePattern = useMemo(
    () => PATTERNS.find((p) => p.id === activeBridge.patternId) || PATTERNS[0],
    [activeBridge.patternId],
  )

  // Write CSS custom properties cleanly to stage container
  useEffect(() => {
    const sync = () => {
      if (!stageRef.current) return
      stageRef.current.style.setProperty('--ec-rx', `${sTiltX.get().toFixed(2)}deg`)
      stageRef.current.style.setProperty('--ec-ry', `${sTiltY.get().toFixed(2)}deg`)
      stageRef.current.style.setProperty('--ec-px', `${sPanX.get().toFixed(2)}px`)
      stageRef.current.style.setProperty('--ec-py', `${sPanY.get().toFixed(2)}px`)
    }
    if (reduce) {
      if (stageRef.current) {
        stageRef.current.style.setProperty('--ec-rx', '0deg')
        stageRef.current.style.setProperty('--ec-ry', '0deg')
        stageRef.current.style.setProperty('--ec-px', '0px')
        stageRef.current.style.setProperty('--ec-py', '0px')
      }
      return undefined
    }
    sync()
    const u1 = sTiltX.on('change', sync)
    const u2 = sTiltY.on('change', sync)
    const u3 = sPanX.on('change', sync)
    const u4 = sPanY.on('change', sync)
    return () => {
      u1()
      u2()
      u3()
      u4()
    }
  }, [reduce, sPanX, sPanY, sTiltX, sTiltY])

  const handleSectionMove = (e) => {
    if (reduce || !sectionRef.current) return
    const r = sectionRef.current.getBoundingClientRect()
    if (!r.width || !r.height) return
    pointerRef.current.nx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1)
    pointerRef.current.ny = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1)
    pointerRef.current.active = true
  }

  const handleSectionLeave = () => {
    pointerRef.current.active = false
  }

  const handleStageEnter = (e) => {
    if (reduce || e.pointerType !== 'mouse') return
    stageHoverRef.current = true
  }

  const handleStageMove = (e) => {
    if (reduce || !stageRef.current || e.pointerType !== 'mouse') return
    const r = stageRef.current.getBoundingClientRect()
    const nx = clamp(((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2, -1, 1)
    const ny = clamp(((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2, -1, 1)
    tiltX.set(-ny * 6.5)
    tiltY.set(nx * 8.5)
    panX.set(nx * 20)
    panY.set(ny * 14)
  }

  const handleStageLeave = () => {
    stageHoverRef.current = false
    tiltX.set(0)
    tiltY.set(0)
    panX.set(0)
    panY.set(0)
  }

  const toggleSpot = (idx) => {
    setSpotLayer((prev) => (prev === idx ? null : idx))
  }

  const isExploded = viewMode === 'exploded'

  return (
    <section
      id="context"
      ref={sectionRef}
      className="chapter-section ec-section"
      onPointerMove={handleSectionMove}
      onPointerLeave={handleSectionLeave}
    >
      <ParallaxBleed src="./img/r-hall.jpg" alt="" />
      <div className="ec-backdrop-veil" aria-hidden="true" />
      <CascadeAmbientCanvas activeBridge={activeBridge} pointerRef={pointerRef} reduce={reduce} />
      <PatternFrieze pattern={activeBridge.patternId || 'p01'} className="ec-top-frieze" />

      <FilmChapterEnvelope className="chapter-inner ec-inner">
        <div className="ec-grid">
          {/* Left Editorial Index Column */}
          <div className="ec-left-col">
            <header className="ec-header">
              <Cue delay={0.04} y={14}>
                <ChapterCrest label="Design Thinking · Room to Table" />
              </Cue>
              <SplitLineReveal
                as="h2"
                className="display-h1"
                style={{ fontSize: 'clamp(38px, 4.4vw, 64px)', maxWidth: '10ch' }}
                delay={0.1}
              >
                Room to <em className="gold-word">table.</em>
              </SplitLineReveal>
            </header>

            <GoldHairline flush delay={0.16} style={{ margin: '18px 0 14px' }} />

            <div className="ec-view-bar">
              <span className="ec-view-caption">Three physical strata</span>
              <button
                type="button"
                className={`ec-view-toggle ${isExploded ? 'is-exploded' : 'is-assembled'}`}
                onClick={() => setViewMode((v) => (v === 'exploded' ? 'assembled' : 'exploded'))}
                aria-pressed={isExploded}
                data-cursor="Stack"
              >
                <span className="ec-view-pip" aria-hidden="true" />
                <span>{isExploded ? 'View: Exploded' : 'View: Assembled'}</span>
              </button>
            </div>

            <div className="ec-beats-list" role="tablist" aria-label="Architectural to tactile cascade moments">
              {HANDSHAKE_BRIDGES.map((bridge) => {
                const meta = CASCADE_ROOMS[bridge.id] || CASCADE_ROOMS.timber
                const isOn = activeBridge.id === bridge.id
                const dotColor = bridge.id === 'brass' ? 'var(--metal)' : bridge.hex
                return (
                  <button
                    key={bridge.id}
                    type="button"
                    role="tab"
                    aria-selected={isOn}
                    className={`ec-beat-item ${isOn ? 'is-active' : ''}`}
                    onClick={() => {
                      setActiveBridgeId(bridge.id)
                      setSpotLayer(null)
                    }}
                    data-cursor="Material"
                  >
                    <div className="ec-beat-row">
                      <span className="ec-beat-dot" style={{ background: dotColor }} aria-hidden="true" />
                      <span className="ec-beat-num">{meta.num}</span>
                      <span className="ec-beat-title">{meta.tabLabel}</span>
                      <span className="ec-beat-pattern">
                        {bridge.patternCode} · {bridge.colourPct}
                      </span>
                    </div>

                    {isOn && (
                      <motion.div
                        initial={reduce ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={reduce ? { duration: 0 } : { duration: 0.36, ease: LUX_EASE }}
                        className="ec-beat-detail"
                      >
                        <div className="ec-beat-spec">
                          <PatternGlyph patternObj={activePattern} size={15} />
                          <span>{meta.allocTag}</span>
                        </div>
                        <div className="ec-beat-headline">{meta.headline}</div>
                        <p className="ec-beat-copy">{meta.copy}</p>
                      </motion.div>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Right Exploded 3D Physical-to-Tactile Cascade */}
          <div className="ec-right-col">
            <div
              ref={stageRef}
              className={`ec-stage ${isExploded ? 'is-exploded' : 'is-assembled'} ${
                spotLayer ? `spot-${spotLayer}` : ''
              }`}
              onPointerEnter={handleStageEnter}
              onPointerMove={handleStageMove}
              onPointerLeave={handleStageLeave}
              data-cursor="Orbit"
            >
              {/* Subtle 3D Axis Datum Hairline behind stack */}
              <div className="ec-axis-line" aria-hidden="true" />

              {/* Stratum 01 (Back Plane): Physical Architectural Space */}
              <div
                role="button"
                tabIndex={0}
                className={`ec-stratum is-back ${spotLayer === 1 ? 'is-spot' : ''}`}
                onClick={() => toggleSpot(1)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    toggleSpot(1)
                  }
                }}
                aria-label="Inspect architectural source stratum"
              >
                <div className="ec-stratum-bar">
                  <span>01 · Physical Space</span>
                  <span>{activeBridge.surface}</span>
                </div>
                <div className="ec-back-media">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={`room-${activeBridge.id}`}
                      src={activeBridge.img}
                      alt={activeBridge.surface}
                      className={reduce ? '' : 'ec-ken-burns'}
                      style={{ objectPosition: roomMeta.focus }}
                      initial={reduce ? false : { opacity: 0.2 }}
                      animate={{ opacity: 1 }}
                      exit={reduce ? undefined : { opacity: 0.2 }}
                      transition={reduce ? { duration: 0 } : { duration: 0.48, ease: LUX_EASE }}
                    />
                  </AnimatePresence>
                </div>
              </div>

              {/* Stratum 02 (Suspended Mid Plane): Extracted Pattern & Colour Vellum */}
              <div
                role="button"
                tabIndex={0}
                className={`ec-stratum is-mid ${spotLayer === 2 ? 'is-spot' : ''}`}
                onClick={() => toggleSpot(2)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    toggleSpot(2)
                  }
                }}
                aria-label="Inspect extracted pattern and colour vellum stratum"
              >
                <div className="ec-stratum-bar">
                  <span>02 · Extracted Vellum</span>
                  <span>
                    {activeBridge.patternCode} {activeBridge.patternName}
                  </span>
                </div>

                <div className="ec-mid-vellum" style={{ background: roomMeta.vellumBg }}>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`vellum-${activeBridge.id}`}
                      className="ec-mid-inner"
                      initial={reduce ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={reduce ? undefined : { opacity: 0 }}
                      transition={reduce ? { duration: 0 } : { duration: 0.45, ease: LUX_EASE }}
                    >
                      <PatternTileWeave
                        patternObj={activePattern}
                        tileSize={64}
                        stroke={roomMeta.patternStroke}
                        className={reduce ? '' : 'ec-tile-drift-a'}
                        idPrefix={`ec-a-${activeBridge.id}`}
                      />
                      <PatternTileWeave
                        patternObj={activePattern}
                        tileSize={96}
                        stroke="rgba(255, 243, 196, 0.24)"
                        className={reduce ? '' : 'ec-tile-drift-b'}
                        idPrefix={`ec-b-${activeBridge.id}`}
                      />

                      <div className="ec-vellum-seal" aria-hidden="true">
                        <svg viewBox="0 0 140 140" className="ec-seal-ring is-cw">
                          <circle
                            cx="70"
                            cy="70"
                            r="60"
                            fill="none"
                            stroke="rgba(227, 196, 106, 0.54)"
                            strokeWidth="0.9"
                            strokeDasharray="4 7"
                          />
                        </svg>
                        <svg viewBox="0 0 140 140" className="ec-seal-ring is-ccw">
                          <g transform="translate(70 70) scale(0.76) translate(-50 -50)">
                            <path
                              d={CUSPED_DIAMOND_D}
                              fill="rgba(7, 7, 7, 0.65)"
                              stroke="#FFF3C4"
                              strokeWidth="1.7"
                              vectorEffect="non-scaling-stroke"
                            />
                          </g>
                        </svg>
                      </div>

                      {!reduce && <div className="ec-vellum-glare" aria-hidden="true" />}

                      <div className="ec-vellum-ratio" aria-label="Brand colour ratio bar">
                        {COLOUR_PROPORTIONS.map((c) => {
                          const lit = activeBridge.highlightColours?.includes(c.id)
                          return (
                            <span
                              key={c.id}
                              className={`ec-ratio-seg is-${c.cls} ${lit ? 'is-lit' : ''}`}
                              style={{ flex: c.pct }}
                              title={`${c.name} · ${c.pct}%`}
                            >
                              {c.pct >= 15 ? `${c.pct}%` : null}
                            </span>
                          )
                        })}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* Stratum 03 (Front Plane): Physical Crafted Object on the Table */}
              <div
                role="button"
                tabIndex={0}
                className={`ec-stratum is-front ${spotLayer === 3 ? 'is-spot' : ''}`}
                onClick={() => toggleSpot(3)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    toggleSpot(3)
                  }
                }}
                aria-label="Inspect finished table artifact stratum"
              >
                <div className="ec-stratum-bar">
                  <span>03 · {roomMeta.artifactTag}</span>
                  <span>{activeBridge.colourName}</span>
                </div>
                <div className="ec-front-media">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={`art-${activeBridge.id}`}
                      src={roomMeta.artifactImg}
                      alt={roomMeta.artifactAlt}
                      initial={reduce ? false : { opacity: 0.25, scale: 1.05 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reduce ? undefined : { opacity: 0.2 }}
                      transition={reduce ? { duration: 0 } : { duration: 0.48, ease: LUX_EASE }}
                    />
                  </AnimatePresence>
                  <SpecularSweep active={!reduce} delay={0.14} />
                </div>
                <div className="ec-front-footer">
                  <span className="ec-front-title">{roomMeta.artifactTitle}</span>
                  <span className="ec-front-hex">{activeBridge.hex}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {onNext && (
          <Cue delay={0.18} y={12} className="stage-next-row ec-next-row">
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
