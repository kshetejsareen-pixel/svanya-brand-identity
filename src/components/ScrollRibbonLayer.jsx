import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

const TAIL_LENGTH = 580
const SAMPLES = 46

/**
 * Base-Layer Solar Brush Choreography:
 * - Lives on the atmospheric background layer (z-index: 3), strictly behind all text, cards, and UI (z-index: 10).
 * - Sweeps sinuously across the stage directly behind each segment's main headline to guide reading flow.
 * - Renders a loaded tapered Svanya brush body + feathered dry bristles behind the glowing Sun head,
 *   dynamically aligned with userSpaceOnUse gradients so the tail dissolves cleanly like a hand brush stroke.
 */
export default function ScrollRibbonLayer() {
  const reduce = useReducedMotion()
  const layerRef = useRef(null)
  const masterPathRef = useRef(null)
  const brushBodyRef = useRef(null)
  const bristle1Ref = useRef(null)
  const bristle2Ref = useRef(null)
  const tailGradRef = useRef(null)
  const bristleGradRef = useRef(null)
  const sunGroupRef = useRef(null)
  const sunRaysRef = useRef(null)
  const waypointRefs = useRef([])
  const [dims, setDims] = useState({
    w: 1440,
    h: 6000,
    d: 'M 720 900 L 720 5600',
    startY: 850,
    waypoints: [],
  })

  useEffect(() => {
    const buildPath = () => {
      const w = window.innerWidth
      const h = Math.max(document.documentElement.scrollHeight, window.innerHeight * 2)
      const scrollY = window.scrollY

      const openingEl = document.getElementById('opening')
      const heroBottom = openingEl
        ? openingEl.getBoundingClientRect().bottom + scrollY
        : window.innerHeight * 0.92

      const sectionSpecs = [
        { id: 'naming', sweepX: 0.28 },
        { id: 'roots', sweepX: 0.48 },
        { id: 'purpose', sweepX: 0.46 },
        { id: 'positioning', sweepX: 0.30 },
        { id: 'mark', sweepX: 0.74 },
        { id: 'context', sweepX: 0.32 },
        { id: 'colour', sweepX: 0.74 },
        { id: 'typography', sweepX: 0.36 },
        { id: 'collateral', sweepX: 0.56 },
        { id: 'uniforms', sweepX: 0.34 },
        { id: 'brand-world', sweepX: 0.56 },
        { id: 'close', sweepX: 0.50 },
      ]

      const startPt = { x: w * 0.5, y: Math.max(heroBottom - 26, window.innerHeight * 0.88) }
      const pts = [startPt]
      const waypoints = []

      for (const spec of sectionSpecs) {
        const el = document.getElementById(spec.id)
        if (!el) continue

        const anchorEl =
          el.querySelector('[data-ribbon-target]') ||
          el.querySelector('h2') ||
          el.querySelector('.eyebrow') ||
          el

        const aRect = anchorEl.getBoundingClientRect()
        // Aim directly behind the middle of the opening headline so the sun sweeps under the first line of copy
        const rawY = aRect.top + scrollY + Math.min(44, Math.max(20, aRect.height * 0.44))
        const prev = pts[pts.length - 1]
        const y = Math.max(prev.y + 110, rawY)

        // Blend screen sweep coordinate cleanly inside the headline's visual band (so it passes behind typography!)
        const minHeadX = Math.max(40, aRect.left + Math.min(80, aRect.width * 0.14))
        const maxHeadX = Math.min(w - 40, aRect.left + Math.max(200, aRect.width * 0.72))
        const desiredX =
          spec.id === 'close'
            ? w * 0.5
            : Math.max(minHeadX, Math.min(maxHeadX, w * spec.sweepX))

        const pt = { id: spec.id, x: desiredX, y }
        pts.push(pt)
        waypoints.push(pt)
      }

      if (pts.length < 2) return

      const p0 = pts[0]
      let d = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)}`

      for (let i = 1; i < pts.length; i++) {
        const prev = pts[i - 1]
        const cur = pts[i]
        const dy = cur.y - prev.y
        const c1x = prev.x
        const c1y = prev.y + dy * 0.46
        const c2x = cur.x
        const c2y = cur.y - dy * 0.46
        d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${cur.x.toFixed(1)} ${cur.y.toFixed(1)}`
      }

      setDims({ w, h, d, startY: p0.y, waypoints })
    }

    buildPath()
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(buildPath)
    }

    const ro = new ResizeObserver(() => buildPath())
    ro.observe(document.body)
    window.addEventListener('resize', buildPath)
    const t = setTimeout(buildPath, 650)

    return () => {
      clearTimeout(t)
      ro.disconnect()
      window.removeEventListener('resize', buildPath)
    }
  }, [])

  useEffect(() => {
    if (reduce) return
    const endY = dims.waypoints.length
      ? dims.waypoints[dims.waypoints.length - 1].y
      : dims.startY + 2000
    let rayAngle = 0
    let raf = 0
    let lastKey = ''
    let lastAlpha = ''

    const tick = () => {
      raf = requestAnimationFrame(tick)
      const master = masterPathRef.current
      const layer = layerRef.current
      const sy = window.scrollY

      // Remain invisible at top of Hero; track scroll directly with zero inertia lag
      const targetAlpha = Math.max(0, Math.min(0.68, ((sy - 30) / 140) * 0.68))
      const alpha = targetAlpha.toFixed(3)
      if (layer && alpha !== lastAlpha) {
        layer.style.opacity = alpha
        lastAlpha = alpha
      }
      // Invisible: do no drawing at all (the hero's opening runs on an idle main thread).
      if (targetAlpha === 0) return

      // The rays turn gently every frame; that is the only per-frame write.
      rayAngle = (rayAngle + 0.42) % 360
      if (sunRaysRef.current) {
        sunRaysRef.current.setAttribute('transform', `rotate(${rayAngle.toFixed(1)})`)
      }

      // The stroke, its grain filter and the halos only change when the scroll does.
      const key = `${sy}|${window.innerHeight}`
      if (key === lastKey) return
      lastKey = key

      if (master) {
        const totalLen = master.getTotalLength()
        const focusY = sy + window.innerHeight * 0.34
        const targetY = Math.max(dims.startY, Math.min(endY, focusY))

        // Binary-search exact spline distance matching viewport scroll Y directly (no inertia)
        let lo = 18
        let hi = totalLen
        for (let k = 0; k < 13; k++) {
          const mid = (lo + hi) * 0.5
          if (master.getPointAtLength(mid).y < targetY) {
            lo = mid
          } else {
            hi = mid
          }
        }
        const headDist = Math.max(18, hi)
        const tailSpan = Math.min(TAIL_LENGTH, headDist)
        const tailStartDist = Math.max(0, headDist - tailSpan)

        // Sample spline points from tail -> sun head
        const samples = []
        for (let i = 0; i < SAMPLES; i++) {
          const t = i / (SAMPLES - 1)
          const d = tailStartDist + t * tailSpan
          const p = master.getPointAtLength(Math.min(totalLen - 0.5, d))
          samples.push({ x: p.x, y: p.y, t, d })
        }

        const leftSide = []
        const rightSide = []
        const b1Pts = []
        const b2Pts = []

        for (let i = 0; i < SAMPLES; i++) {
          const prev = samples[Math.max(0, i - 1)]
          const next = samples[Math.min(SAMPLES - 1, i + 1)]
          const dx = next.x - prev.x
          const dy = next.y - prev.y
          const mag = Math.hypot(dx, dy) || 1
          const nx = -dy / mag
          const ny = dx / mag

          const t = samples[i].t
          // Delicate thin Svanya calligraphy filament: needle-fine tip -> ~6.8px slim belly -> slender neck
          const swell = Math.pow(Math.sin(t * Math.PI * 0.78), 1.45) * (0.22 + 0.78 * t)
          const neck = Math.pow(t, 3) * 0.7
          const halfW = 0.18 + 3.2 * swell + neck

          leftSide.push(`${(samples[i].x + nx * halfW).toFixed(1)} ${(samples[i].y + ny * halfW).toFixed(1)}`)
          rightSide.push(`${(samples[i].x - nx * halfW).toFixed(1)} ${(samples[i].y - ny * halfW).toFixed(1)}`)

          // Subtle dry bristle strands trailing inside rear 58% of stroke
          if (t >= 0.04 && t <= 0.64) {
            const spread = (1 - t) * 2.4 + 0.9
            b1Pts.push(`${(samples[i].x + nx * spread).toFixed(1)} ${(samples[i].y + ny * spread).toFixed(1)}`)
            b2Pts.push(`${(samples[i].x - nx * (spread * 0.85)).toFixed(1)} ${(samples[i].y - ny * (spread * 0.85)).toFixed(1)}`)
          }
        }

        const tailPt = samples[0]
        const headPt = samples[SAMPLES - 1]

        if (brushBodyRef.current) {
          const poly = `M ${leftSide[0]} L ${leftSide.join(' L ')} L ${rightSide.reverse().join(' L ')} Z`
          brushBodyRef.current.setAttribute('d', poly)
        }
        if (bristle1Ref.current) {
          bristle1Ref.current.setAttribute('d', b1Pts.length > 1 ? `M ${b1Pts.join(' L ')}` : '')
        }
        if (bristle2Ref.current) {
          bristle2Ref.current.setAttribute('d', b2Pts.length > 1 ? `M ${b2Pts.join(' L ')}` : '')
        }

        // Align gradient along the live spline from vanishing tail tip -> glowing sun head
        if (tailGradRef.current && bristleGradRef.current) {
          for (const g of [tailGradRef.current, bristleGradRef.current]) {
            g.setAttribute('x1', tailPt.x.toFixed(1))
            g.setAttribute('y1', tailPt.y.toFixed(1))
            g.setAttribute('x2', headPt.x.toFixed(1))
            g.setAttribute('y2', headPt.y.toFixed(1))
          }
        }

        if (sunGroupRef.current) {
          sunGroupRef.current.setAttribute('transform', `translate(${headPt.x.toFixed(1)}, ${headPt.y.toFixed(1)})`)
        }

        // Whisper-soft halo behind active headline so typography always stays crisp
        waypointRefs.current.forEach((wpEl, idx) => {
          const wp = dims.waypoints[idx]
          if (!wpEl || !wp) return
          const dist = Math.abs(headPt.y - wp.y)
          const glow = Math.max(0, Math.min(1, 1 - dist / 260))
          wpEl.style.opacity = (0.06 + glow * 0.22).toFixed(3)
        })
      }
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [dims, reduce])

  return (
    <div ref={layerRef} className="scroll-ribbon-layer" style={{ opacity: 0 }} aria-hidden="true">
      <svg
        width={dims.w}
        height={dims.h}
        viewBox={`0 0 ${dims.w} ${dims.h}`}
        className="scroll-ribbon-svg"
      >
        <defs>
          {/* Delicate bristle texture filter echoing thin hand brushwork */}
          <filter id="svanya-brush-grain" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.036 0.09" numOctaves="2" seed="7" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.9" xChannelSelector="R" yChannelSelector="G" />
          </filter>

          {/* Muted antique gold gradient fading cleanly to 0 at tail tip */}
          <linearGradient id="brush-tail-grad" ref={tailGradRef} gradientUnits="userSpaceOnUse" x1="720" y1="300" x2="720" y2="900">
            <stop offset="0%" stopColor="#8A5327" stopOpacity="0" />
            <stop offset="28%" stopColor="#8A5327" stopOpacity="0.11" />
            <stop offset="66%" stopColor="#B48924" stopOpacity="0.22" />
            <stop offset="90%" stopColor="#D4AF37" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#D8BA68" stopOpacity="0.38" />
          </linearGradient>

          <linearGradient id="bristle-tail-grad" ref={bristleGradRef} gradientUnits="userSpaceOnUse" x1="720" y1="300" x2="720" y2="900">
            <stop offset="0%" stopColor="#8A5327" stopOpacity="0" />
            <stop offset="35%" stopColor="#B48924" stopOpacity="0.14" />
            <stop offset="82%" stopColor="#D4AF37" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#D8BA68" stopOpacity="0" />
          </linearGradient>

          <radialGradient id="scroll-sun-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#DFC26D" stopOpacity="0.36" />
            <stop offset="32%" stopColor="#D4AF37" stopOpacity="0.20" />
            <stop offset="68%" stopColor="#9A711D" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#8A5327" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Master trajectory curve (faint base thread across background) */}
        <path
          ref={masterPathRef}
          d={dims.d}
          fill="none"
          stroke="rgba(212, 175, 55, 0.045)"
          strokeWidth="0.8"
          strokeDasharray="3 10"
        />

        {/* Behind-headline subtle solar reading waypoints */}
        {dims.waypoints.map((wp, idx) => (
          <g
            key={wp.id}
            ref={(el) => {
              waypointRefs.current[idx] = el
            }}
            transform={`translate(${wp.x.toFixed(1)}, ${wp.y.toFixed(1)})`}
            style={{ opacity: 0.06 }}
          >
            <circle cx="0" cy="0" r="26" fill="url(#scroll-sun-halo)" opacity="0.22" />
            <circle cx="0" cy="0" r="9.5" fill="none" stroke="rgba(212, 175, 55,0.20)" strokeWidth="0.65" strokeDasharray="2 4" />
          </g>
        ))}

        {/* Tapered slim Svanya brush body & dry feathered bristle tails */}
        <g filter="url(#svanya-brush-grain)">
          <path ref={brushBodyRef} d="" fill="url(#brush-tail-grad)" />
        </g>
        <path
          ref={bristle1Ref}
          d=""
          fill="none"
          stroke="url(#bristle-tail-grad)"
          strokeWidth="0.85"
          strokeLinecap="round"
        />
        <path
          ref={bristle2Ref}
          d=""
          fill="none"
          stroke="url(#bristle-tail-grad)"
          strokeWidth="0.6"
          strokeLinecap="round"
        />

        {/* Restraint Base-Layer Sun Head leading the thin brush tail */}
        {!reduce && (
          <g ref={sunGroupRef} transform={`translate(${dims.w / 2}, ${dims.startY})`}>
            <circle cx="0" cy="0" r="24" fill="url(#scroll-sun-halo)" />
            <g ref={sunRaysRef}>
              <circle
                cx="0"
                cy="0"
                r="10.5"
                fill="none"
                stroke="rgba(212, 175, 55, 0.24)"
                strokeWidth="0.65"
                strokeDasharray="1.8 4"
              />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <line
                  key={deg}
                  x1="0"
                  y1="-6.5"
                  x2="0"
                  y2="-12.5"
                  stroke="rgba(227, 196, 106, 0.34)"
                  strokeWidth="0.75"
                  strokeLinecap="round"
                  transform={`rotate(${deg})`}
                />
              ))}
            </g>
            <circle cx="0" cy="0" r="2.8" fill="#E5C773" opacity="0.50" />
          </g>
        )}
      </svg>
    </div>
  )
}
