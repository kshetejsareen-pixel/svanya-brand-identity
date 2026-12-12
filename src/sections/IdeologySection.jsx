import { Fragment, useEffect, useRef, useState } from 'react'
import { animate, motion, useInView, useMotionValue, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { landRipple } from '../components/useBeatProgress.js'
import { useRewind, useSceneDone } from '../components/sceneMemory.js'
import { CUSPED_DIAMOND_D, PatternFrieze } from '../components/PatternSystem.jsx'
import { smoothstep } from '../components/cinemaGrade.js'
import SceneAmbient from '../components/SceneAmbient.jsx'

const STATEMENT_WORDS =
  'Built from finished interiors outward\u00A0— turning architecture into identity so physical space and screen speak as one.'.split(
    ' ',
  )

// The statement is said in three phrases; each takes a breath before the next.
const phraseOf = (i) => (i < 5 ? 0 : i < 9 ? 1 : 2)

const RING_COUNT = 12
const RAY_COUNT = 28

function IdeologyOpticalCanvas({ scrollYProgress, pointerRef, reduce }) {
  const canvasRef = useRef(null)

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

    const smoothPtr = { nx: 0, ny: 0, gain: 0 }
    const cuspedPath = new Path2D(CUSPED_DIAMOND_D)

    const resize = () => {
      const host = canvas.parentElement
      w = (host ? host.clientWidth : canvas.clientWidth) || window.innerWidth
      h = (host ? host.clientHeight : canvas.clientHeight) || window.innerHeight
      dpr = 1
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
      const travel = p * 1.1 + simMs * 0.000018
      const rotBase = p * 0.32 + simMs * 0.000045

      const minDim = Math.min(w, h)
      const minR = Math.max(28, minDim * 0.055)
      const maxR = Math.hypot(w, h) * 0.58
      const ratio = maxR / minR

      const cx0 = w * 0.5 + smoothPtr.nx * 10 * smoothPtr.gain
      const cy0 = h * 0.5 + smoothPtr.ny * 7 * smoothPtr.gain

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
        ctx.lineWidth = 0.6
        ctx.strokeStyle =
          fan === 0 ? 'rgba(212, 175, 55, 0.032)' : 'rgba(227, 196, 106, 0.022)'
        ctx.stroke()
      }

      // 12 gentle log-perspective counter-rotating Star & Fretwork tunnel rings
      for (let i = 0; i < RING_COUNT; i += 1) {
        const u = (i / RING_COUNT + travel) % 1
        const r = minR * Math.pow(ratio, u)
        const fadeIn = smoothstep(0.0, 0.18, u)
        const fadeOut = 1 - smoothstep(0.76, 1.0, u)
        const alpha = fadeIn * fadeOut * (0.045 + 0.095 * u)
        if (alpha < 0.005) continue

        const depthShift = (1 - u) * 0.92
        const rx = w * 0.5 + smoothPtr.nx * 18 * depthShift * smoothPtr.gain
        const ry = h * 0.5 + smoothPtr.ny * 12 * depthShift * smoothPtr.gain
        const dir = i % 2 === 0 ? 1 : -1
        const ang = dir * (rotBase + u * 0.48) + i * 0.1963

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
      const elapsed = now - prev
      if (elapsed < 32) {
        raf = requestAnimationFrame(tick)
        return
      }
      const dt = Math.min(48, Math.max(1, elapsed))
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
  const phrase = phraseOf(index)
  const enterStart = 0.1 + t * 0.24 + phrase * 0.04
  const enterEnd = enterStart + 0.1
  const settleAt = Math.min(0.6, enterEnd + 0.08)
  const exitStart = 0.68 + t * 0.1
  const exitEnd = exitStart + 0.12

  const waveSin = Math.sin(index * 0.72)
  const waveCos = Math.cos(index * 0.48)
  const enterY = 20 + Math.round(waveSin * 10)
  const exitY = -18 - Math.round(waveSin * 9)
  const enterScale = 0.89 + 0.03 * waveCos

  const opacity = useTransform(
    scrollYProgress,
    [0, enterStart, enterEnd, exitStart, exitEnd, 1],
    [0.06, 0.06, 1, 1, 0.06, 0.06],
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
  const color = useTransform(
    scrollYProgress,
    [0, enterStart, enterEnd, settleAt, exitStart, exitEnd, 1],
    [
      'rgba(236, 229, 216, 0.42)',
      'rgba(236, 229, 216, 0.42)',
      '#FFF3C4',
      '#ECE5D8',
      '#ECE5D8',
      'rgba(236, 229, 216, 0.42)',
      'rgba(236, 229, 216, 0.42)',
    ],
  )

  return (
    <motion.span
      ref={setSlotRef}
      className="ideology-word"
      data-phrase={phrase}
      style={reduce ? undefined : { opacity, y, scale, color }}
    >
      <span ref={setGlyphRef} className="ideology-word-glyph">
        {word}
      </span>
    </motion.span>
  )
}

export default function IdeologySection() {
  const reduce = useReducedMotion()

  const trackRef = useRef(null)
  const stageRef = useRef(null)
  const statementRef = useRef(null)
  const slotRefs = useRef([])
  const glyphRefs = useRef([])
  const pointerRef = useRef({ x: 0, y: 0, nx: 0, ny: 0, active: false })
  const kickWaveRef = useRef(null)

  // Staged like the Opening: the entrance plays once on arrival (0 to 0.6), the lit statement holds,
  // and only the exit (0.6 to 1) is tied to the scroll. One scroll is enough to move on.
  const entry = useMotionValue(reduce ? 0.6 : 0)
  const [isSet, setIsSet] = useState(false)
  const arrived = useInView(trackRef, { margin: '0px 0px -62% 0px' })
  const done = useSceneDone(trackRef)
  const { scrollYProgress: leave } = useScroll({
    target: trackRef,
    offset: ['end 108%', 'end 36%'],
  })
  const smoothProgress = useTransform([entry, leave], ([a, e]) => (reduce || done ? 0.6 : a + (1 - a) * e))

  useEffect(() => {
    if (reduce || done || !arrived || entry.get() >= 0.6) return undefined
    const run = animate(entry, 0.6, {
      delay: 0.2,
      duration: 4.6 * (1 - entry.get() / 0.6),
      ease: [0.3, 0, 0.3, 1],
      onComplete: () => {
        setIsSet(true)
        landRipple()
      },
    })
    return () => run.stop()
  }, [arrived, done, entry, reduce])

  // Played: it waits assembled for the way back. Only a return to the opening starts it over.
  useEffect(() => {
    if (!done) return
    entry.set(0.6)
    setIsSet(true)
  }, [done, entry])
  useRewind(() => {
    entry.set(reduce ? 0.6 : 0)
    setIsSet(false)
  })

  const outerRotate = useTransform(smoothProgress, [0, 1], [-12, 18])
  const outerScale = useTransform(smoothProgress, [0, 0.5, 1], [0.95, 1.02, 0.96])
  const innerRotate = useTransform(smoothProgress, [0, 1], [14, -16])
  const innerScale = useTransform(smoothProgress, [0, 0.5, 1], [1.03, 0.99, 1.02])
  const portalScale = useTransform(smoothProgress, [0.08, 0.48, 0.9], [0.92, 1.03, 0.95])
  // The rings build alone first, then the words.
  const portalOpacity = useTransform(smoothProgress, [0, 0.14, 0.64, 0.92], [0, 0.65, 0.65, 0.25])
  const ruleDraw = useTransform(smoothProgress, [0.5, 0.6, 0.66, 0.8], [0, 1, 1, 0])
  const dollyScale = useTransform(smoothProgress, [0, 0.5, 1], [0.9, 1.0, 1.12])
  const dollyTracking = useTransform(smoothProgress, [0, 0.5, 1], ['-0.024em', '-0.008em', '0.012em'])
  const rackFocus = useTransform(
    smoothProgress,
    [0, 0.32, 0.68, 0.92],
    ['blur(8px)', 'blur(0px)', 'blur(0px)', 'blur(7px)'],
  )

  useEffect(() => {
    const statementEl = statementRef.current
    if (!statementEl) return undefined

    const clearAllGlyphs = () => {
      for (let i = 0; i < glyphRefs.current.length; i += 1) {
        const glyph = glyphRefs.current[i]
        if (glyph) {
          glyph.style.color = ''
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
      const elapsed = now - prev
      if (elapsed < 32) {
        raf = requestAnimationFrame(tick)
        return
      }
      const dt = Math.min(48, Math.max(1, elapsed))
      prev = now
      simMs += dt

      const ptr = pointerRef.current
      const ptrEase = 1 - Math.exp(-dt / 95)
      const gainEase = 1 - Math.exp(-dt / 190)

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
      const sx = statementEl.offsetWidth / Math.max(1, sRect.width)
      const sy = statementEl.offsetHeight / Math.max(1, sRect.height)
      const localX = (smoothPtr.x - sRect.left) * sx
      const localY = (smoothPtr.y - sRect.top) * sy
      const radius = Math.min(230, Math.max(145, statementEl.offsetWidth * 0.26))

      for (let i = 0; i < centers.length; i += 1) {
        const c = centers[i]
        const glyph = glyphRefs.current[i]
        if (!c || !glyph) continue

        const dx = c.cx - localX
        const dy = c.cy - localY
        const dist = Math.hypot(dx, dy)

        if (dist >= radius) {
          if (dirty[i]) {
            glyph.style.color = ''
            glyph.style.textShadow = ''
            dirty[i] = 0
          }
          continue
        }

        const u = 1 - dist / radius
        const falloff = u * u * (3 - 2 * u) * smoothPtr.gain
        if (falloff <= 0.004) {
          if (dirty[i]) {
            glyph.style.color = ''
            glyph.style.textShadow = ''
            dirty[i] = 0
          }
          continue
        }

        const breath = 0.86 + 0.14 * Math.sin(simMs * 0.0028 - dist * 0.014)
        const glow = Math.min(1, falloff * breath * 1.05)
        const r = Math.min(255, Math.round(236 + 19 * glow))
        const g = Math.min(255, Math.round(229 + 16 * glow))
        const b = Math.max(0, Math.round(216 - 12 * glow))

        glyph.style.color = `rgb(${r}, ${g}, ${b})`
        glyph.style.textShadow = `0 0 ${(13 * glow).toFixed(1)}px rgba(255, 244, 206, ${(0.4 * glow).toFixed(3)}), 0 0 ${(28 * glow).toFixed(1)}px rgba(212, 175, 55, ${(0.255 * glow).toFixed(3)})`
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

  return (
    <section id="ideology" ref={trackRef} className="ideology-section" data-set={isSet || undefined}>
      <div className="ideology-obsidian-bg" aria-hidden="true" />
      <PatternFrieze pattern="p01" className="ideology-frieze" />

      <div
        ref={stageRef}
        className="ideology-stage"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <SceneAmbient variant="dust" />
        <IdeologyOpticalCanvas
          scrollYProgress={smoothProgress}
          pointerRef={pointerRef}
          reduce={reduce}
        />

        {/* Delicate counter-rotating optical hairline rings */}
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
            <circle
              cx="360"
              cy="360"
              r="342"
              fill="none"
              stroke="rgba(212, 175, 55, 0.14)"
              strokeWidth="0.85"
              strokeDasharray="2 12"
            />
            <circle
              cx="360"
              cy="360"
              r="286"
              fill="none"
              stroke="rgba(227, 196, 106, 0.1)"
              strokeWidth="0.7"
            />
          </motion.svg>

          <motion.svg
            className="ideology-ring-svg is-inner"
            viewBox="0 0 560 560"
            style={reduce ? undefined : { rotate: innerRotate, scale: innerScale }}
          >
            <g transform="translate(280 280) scale(5.6) translate(-50 -50)">
              <path
                d={CUSPED_DIAMOND_D}
                fill="none"
                stroke="rgba(227, 196, 106, 0.14)"
                strokeWidth="0.8"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          </motion.svg>
        </motion.div>

        <div className="ideology-focus-veil" aria-hidden="true" />

        <motion.div
          className="ideology-inner"
          style={
            reduce
              ? undefined
              : {
                  scale: dollyScale,
                  letterSpacing: dollyTracking,
                  filter: rackFocus,
                }
          }
        >
          <p ref={statementRef} className="ideology-statement">
            {STATEMENT_WORDS.map((word, idx) => (
              <Fragment key={idx}>
                <IdeologyWord
                  word={word}
                  index={idx}
                  total={STATEMENT_WORDS.length}
                  scrollYProgress={smoothProgress}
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
          <motion.span
            className="ideology-rule"
            style={reduce ? undefined : { scaleX: ruleDraw, opacity: ruleDraw }}
            aria-hidden="true"
          />
        </motion.div>
      </div>
    </section>
  )
}
