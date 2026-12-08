import { Fragment, useEffect, useId, useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { CUSPED_DIAMOND_D, PATTERNS, PatternFrieze } from '../components/PatternSystem.jsx'
import { smoothstep } from '../components/cinemaGrade.js'

const STATEMENT_WORDS =
  'Svanya arrived with finished floor plans and 3D interior renders in hand. Every colour, texture, and brushstroke flows from that space\u00A0— so room and screen shake hands as one house.'.split(
    ' ',
  )

const RING_COUNT = 18
const RAY_COUNT = 44

function IdeologyOpticalCanvas({ scrollYProgress, pointerRef, reduce }) {
  const canvasRef = useRef(null)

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

    const smoothPtr = { nx: 0, ny: 0, gain: 0 }
    const cuspedPath = new Path2D(CUSPED_DIAMOND_D)

    const resize = () => {
      const host = canvas.parentElement
      w = (host ? host.clientWidth : canvas.clientWidth) || window.innerWidth
      h = (host ? host.clientHeight : canvas.clientHeight) || window.innerHeight
      dpr = Math.min(1.5, window.devicePixelRatio || 1)
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
      if (reduce) drawFrame(16, true)
    }

    const drawFrame = (dt, isStatic = false) => {
      if (!isStatic) {
        simMs += dt
        const ptr = pointerRef.current
        const ptrEase = 1 - Math.exp(-dt / 120)
        const gainEase = 1 - Math.exp(-dt / 180)
        if (ptr.active) {
          smoothPtr.nx += (ptr.nx - smoothPtr.nx) * ptrEase
          smoothPtr.ny += (ptr.ny - smoothPtr.ny) * ptrEase
          smoothPtr.gain += (1 - smoothPtr.gain) * gainEase
        } else {
          smoothPtr.gain += (0 - smoothPtr.gain) * gainEase
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const p = isStatic ? 0.5 : scrollYProgress.get()
      const travel = p * 2.2 + simMs * 0.000042
      const rotBase = p * 0.65 + simMs * 0.00011

      const minDim = Math.min(w, h)
      const minR = Math.max(28, minDim * 0.055)
      const maxR = Math.hypot(w, h) * 0.58
      const ratio = maxR / minR

      const cx0 = w * 0.5 + smoothPtr.nx * 24 * smoothPtr.gain
      const cy0 = h * 0.5 + smoothPtr.ny * 16 * smoothPtr.gain

      // Dual counter-rotating radial guilloche moire rays
      const rayInner = minR * 1.45
      const rayOuter = maxR * 0.96
      for (let fan = 0; fan < 2; fan += 1) {
        const fanAngle = fan === 0 ? rotBase * 0.55 : -rotBase * 0.68 + 0.036
        ctx.beginPath()
        for (let rIdx = 0; rIdx < RAY_COUNT; rIdx += 1) {
          const a = fanAngle + (Math.PI * 2 * rIdx) / RAY_COUNT
          const cos = Math.cos(a)
          const sin = Math.sin(a)
          ctx.moveTo(cx0 + cos * rayInner, cy0 + sin * rayInner)
          ctx.lineTo(cx0 + cos * rayOuter, cy0 + sin * rayOuter)
        }
        ctx.lineWidth = 0.65
        ctx.strokeStyle =
          fan === 0 ? 'rgba(212, 175, 55, 0.065)' : 'rgba(227, 196, 106, 0.045)'
        ctx.stroke()
      }

      // 18 log-perspective counter-rotating P02 & cusped-diamond tunnel rings
      for (let i = 0; i < RING_COUNT; i += 1) {
        const u = (i / RING_COUNT + travel) % 1
        const r = minR * Math.pow(ratio, u)
        const fadeIn = smoothstep(0.0, 0.18, u)
        const fadeOut = 1 - smoothstep(0.76, 1.0, u)
        const alpha = fadeIn * fadeOut * (0.075 + 0.175 * u)
        if (alpha < 0.006) continue

        const depthShift = (1 - u) * 0.92
        const rx = w * 0.5 + smoothPtr.nx * 44 * depthShift * smoothPtr.gain
        const ry = h * 0.5 + smoothPtr.ny * 30 * depthShift * smoothPtr.gain
        const dir = i % 2 === 0 ? 1 : -1
        const ang = dir * (rotBase + u * 0.72) + i * 0.1963

        ctx.save()
        ctx.translate(rx, ry)
        ctx.rotate(ang)

        if (i % 2 === 0) {
          const s = r / 36.1
          ctx.scale(s, s)
          ctx.translate(-50, -50)
          ctx.lineWidth = 0.95 / s
          ctx.strokeStyle = `rgba(212, 175, 55, ${alpha.toFixed(4)})`
          ctx.stroke(cuspedPath)
        } else {
          ctx.beginPath()
          ctx.arc(0, 0, r, 0, Math.PI * 2)
          ctx.lineWidth = 0.8
          ctx.strokeStyle = `rgba(227, 196, 106, ${(alpha * 0.85).toFixed(4)})`
          ctx.stroke()

          const octR = r * 0.88
          ctx.beginPath()
          for (let v = 0; v < 8; v += 1) {
            const va = (Math.PI * 2 * v) / 8 + Math.PI / 8
            const vx = Math.cos(va) * octR
            const vy = Math.sin(va) * octR
            if (v === 0) ctx.moveTo(vx, vy)
            else ctx.lineTo(vx, vy)
          }
          ctx.closePath()
          ctx.lineWidth = 0.65
          ctx.strokeStyle = `rgba(168, 132, 90, ${(alpha * 0.55).toFixed(4)})`
          ctx.stroke()
        }

        ctx.restore()
      }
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
      { rootMargin: '200px 0px' },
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
    }
  }, [pointerRef, reduce, scrollYProgress])

  return <canvas ref={canvasRef} className="ideology-optical-canvas" aria-hidden="true" />
}

function IdeologyWord({ word, index, total, scrollYProgress, reduce, setSlotRef, setGlyphRef }) {
  const denom = Math.max(1, total - 1)
  const t = index / denom
  const enterStart = 0.08 + t * 0.14
  const enterEnd = enterStart + 0.12
  const exitStart = 0.66 + t * 0.1
  const exitEnd = exitStart + 0.12

  const waveSin = Math.sin(index * 0.72)
  const waveCos = Math.cos(index * 0.48)
  const enterY = 18 + Math.round(waveSin * 11)
  const exitY = -18 - Math.round(waveSin * 10)
  const enterScale = 0.9 + 0.04 * waveCos

  const opacity = useTransform(
    scrollYProgress,
    [0, enterStart, enterEnd, exitStart, exitEnd, 1],
    [0.12, 0.12, 1, 1, 0.1, 0.1],
  )
  const y = useTransform(
    scrollYProgress,
    [0, enterStart, enterEnd, exitStart, exitEnd, 1],
    [enterY, enterY, 0, 0, exitY, exitY],
  )
  const scale = useTransform(
    scrollYProgress,
    [0, enterStart, enterEnd, exitStart, exitEnd, 1],
    [enterScale, enterScale, 1, 1, 0.94, 0.94],
  )

  return (
    <motion.span
      ref={setSlotRef}
      className="ideology-word"
      style={reduce ? undefined : { opacity, y, scale }}
    >
      <span ref={setGlyphRef} className="ideology-word-glyph">
        {word}
      </span>
    </motion.span>
  )
}

export default function IdeologySection() {
  const uid = useId().replace(/:/g, '')
  const reduce = useReducedMotion()

  const trackRef = useRef(null)
  const stageRef = useRef(null)
  const statementRef = useRef(null)
  const slotRefs = useRef([])
  const glyphRefs = useRef([])
  const pointerRef = useRef({ x: 0, y: 0, nx: 0, ny: 0, active: false })
  const kickWaveRef = useRef(null)

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start end', 'end start'],
  })

  const outerRotate = useTransform(scrollYProgress, [0, 1], [-26, 40])
  const outerScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.92, 1.04, 0.95])
  const innerRotate = useTransform(scrollYProgress, [0, 1], [32, -36])
  const innerScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.06, 0.98, 1.05])
  const portalScale = useTransform(scrollYProgress, [0.08, 0.48, 0.9], [0.88, 1.06, 0.92])
  const portalOpacity = useTransform(scrollYProgress, [0.06, 0.36, 0.64, 0.92], [0.35, 1, 1, 0.35])

  useEffect(() => {
    const statementEl = statementRef.current
    if (!statementEl) return undefined

    const clearAllGlyphs = () => {
      for (let i = 0; i < glyphRefs.current.length; i += 1) {
        const glyph = glyphRefs.current[i]
        if (glyph) {
          glyph.style.transform = ''
          glyph.style.textShadow = ''
        }
      }
    }

    const isFinePointer = window.matchMedia('(pointer: fine)').matches
    if (reduce || !isFinePointer) {
      clearAllGlyphs()
      return undefined
    }

    let centers = []
    const dirty = new Uint8Array(STATEMENT_WORDS.length)

    const measureCenters = () => {
      centers = slotRefs.current.map((slot) =>
        slot
          ? {
              cx: slot.offsetLeft + slot.offsetWidth * 0.5,
              cy: slot.offsetTop + slot.offsetHeight * 0.5,
            }
          : null,
      )
    }

    measureCenters()
    const ro = new ResizeObserver(measureCenters)
    ro.observe(statementEl)
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measureCenters).catch(() => {})
    }

    let raf = 0
    let prev = performance.now()
    let simMs = 0
    const smoothPtr = { x: 0, y: 0, gain: 0 }

    const tick = (now) => {
      raf = 0
      if (document.hidden) return
      const dt = Math.min(48, Math.max(1, now - prev))
      prev = now
      simMs += dt

      const ptr = pointerRef.current
      const ptrEase = 1 - Math.exp(-dt / 85)
      const gainEase = 1 - Math.exp(-dt / 170)

      if (ptr.active) {
        if (smoothPtr.gain < 0.01) {
          smoothPtr.x = ptr.x
          smoothPtr.y = ptr.y
        } else {
          smoothPtr.x += (ptr.x - smoothPtr.x) * ptrEase
          smoothPtr.y += (ptr.y - smoothPtr.y) * ptrEase
        }
        smoothPtr.gain += (1 - smoothPtr.gain) * gainEase
      } else {
        smoothPtr.gain += (0 - smoothPtr.gain) * gainEase
      }

      if (smoothPtr.gain <= 0.003 && !ptr.active) {
        clearAllGlyphs()
        dirty.fill(0)
        return
      }

      const sRect = statementEl.getBoundingClientRect()
      const localX = smoothPtr.x - sRect.left
      const localY = smoothPtr.y - sRect.top
      const radius = Math.min(215, Math.max(135, sRect.width * 0.25))

      for (let i = 0; i < centers.length; i += 1) {
        const c = centers[i]
        const glyph = glyphRefs.current[i]
        if (!c || !glyph) continue

        const dx = c.cx - localX
        const dy = c.cy - localY
        const dist = Math.hypot(dx, dy)

        if (dist >= radius) {
          if (dirty[i]) {
            glyph.style.transform = ''
            glyph.style.textShadow = ''
            dirty[i] = 0
          }
          continue
        }

        const u = 1 - dist / radius
        const w = u * u * (3 - 2 * u) * smoothPtr.gain
        if (w <= 0.004) {
          if (dirty[i]) {
            glyph.style.transform = ''
            glyph.style.textShadow = ''
            dirty[i] = 0
          }
          continue
        }

        const nx = dist > 1 ? dx / dist : 0
        const ny = dist > 1 ? dy / dist : 0
        const wave = Math.sin(dist * 0.052 - simMs * 0.0036) * 4.2 * w
        const tx = nx * w * 5.5
        const ty = ny * w * 4.5 + wave
        const sc = 1 + w * 0.055

        glyph.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`
        glyph.style.textShadow = `0 0 ${(18 * w).toFixed(1)}px rgba(236, 229, 216, ${(0.3 * w).toFixed(3)})`
        dirty[i] = 1
      }

      raf = requestAnimationFrame(tick)
    }

    const kick = () => {
      if (!raf && !document.hidden) {
        prev = performance.now()
        raf = requestAnimationFrame(tick)
      }
    }
    kickWaveRef.current = kick

    const onVisibility = () => {
      if (document.hidden && raf) {
        cancelAnimationFrame(raf)
        raf = 0
      } else if (pointerRef.current.active) {
        kick()
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      kickWaveRef.current = null
      if (raf) cancelAnimationFrame(raf)
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      clearAllGlyphs()
    }
  }, [reduce])

  const handlePointerMove = (e) => {
    if (reduce || !stageRef.current) return
    const r = stageRef.current.getBoundingClientRect()
    if (!r.width || !r.height) return
    pointerRef.current.x = e.clientX
    pointerRef.current.y = e.clientY
    pointerRef.current.nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2))
    pointerRef.current.ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2))
    pointerRef.current.active = true
    kickWaveRef.current?.()
  }

  const handlePointerLeave = () => {
    pointerRef.current.active = false
  }

  const p01Id = `ideology-p01-${uid}`
  const p02Id = `ideology-p02-${uid}`

  return (
    <section id="ideology" ref={trackRef} className="ideology-section">
      <div className="ideology-obsidian-bg" aria-hidden="true" />
      <PatternFrieze pattern="p01" className="ideology-frieze" />

      <div
        ref={stageRef}
        className="ideology-stage"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <IdeologyOpticalCanvas
          scrollYProgress={scrollYProgress}
          pointerRef={pointerRef}
          reduce={reduce}
        />

        {/* Dual counter-rotating P02 & P01 architectural moire rings */}
        <motion.div
          className="ideology-portal-pulse"
          style={reduce ? undefined : { scale: portalScale, opacity: portalOpacity }}
          aria-hidden="true"
        >
          <motion.svg
            className="ideology-ring-svg is-outer"
            viewBox="0 0 720 720"
            style={reduce ? undefined : { rotate: outerRotate, scale: outerScale }}
          >
            <defs>
              <pattern id={p02Id} width="90" height="90" patternUnits="userSpaceOnUse">
                <g transform="scale(0.9)">
                  <path
                    d={PATTERNS[1].d}
                    fill="none"
                    stroke="#D4AF37"
                    strokeWidth={0.95}
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              </pattern>
            </defs>
            <rect width="720" height="720" fill={`url(#${p02Id})`} opacity="0.14" />
            <circle
              cx="360"
              cy="360"
              r="342"
              fill="none"
              stroke="rgba(212, 175, 55, 0.24)"
              strokeWidth="0.9"
              strokeDasharray="2 10"
            />
            <circle
              cx="360"
              cy="360"
              r="286"
              fill="none"
              stroke="rgba(227, 196, 106, 0.16)"
              strokeWidth="0.75"
            />
          </motion.svg>

          <motion.svg
            className="ideology-ring-svg is-inner"
            viewBox="0 0 560 560"
            style={reduce ? undefined : { rotate: innerRotate, scale: innerScale }}
          >
            <defs>
              <pattern id={p01Id} width="80" height="80" patternUnits="userSpaceOnUse">
                <g transform="scale(0.8)">
                  <path
                    d={PATTERNS[0].d}
                    fill="none"
                    stroke="#E3C46A"
                    strokeWidth={0.9}
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              </pattern>
            </defs>
            <rect width="560" height="560" fill={`url(#${p01Id})`} opacity="0.11" />
            <g transform="translate(280 280) scale(5.6) translate(-50 -50)">
              <path
                d={CUSPED_DIAMOND_D}
                fill="none"
                stroke="rgba(227, 196, 106, 0.24)"
                strokeWidth="0.9"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          </motion.svg>
        </motion.div>

        <div className="ideology-focus-veil" aria-hidden="true" />

        <div className="ideology-inner">
          <p ref={statementRef} className="ideology-statement">
            {STATEMENT_WORDS.map((word, idx) => (
              <Fragment key={idx}>
                <IdeologyWord
                  word={word}
                  index={idx}
                  total={STATEMENT_WORDS.length}
                  scrollYProgress={scrollYProgress}
                  reduce={reduce}
                  setSlotRef={(el) => {
                    slotRefs.current[idx] = el
                  }}
                  setGlyphRef={(el) => {
                    glyphRefs.current[idx] = el
                  }}
                />
                {idx < STATEMENT_WORDS.length - 1 ? ' ' : null}
              </Fragment>
            ))}
          </p>
        </div>
      </div>
    </section>
  )
}
