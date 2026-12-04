import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

const TAIL_LENGTH = 760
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
    let smoothP = 0
    let smoothAlpha = 0
    let rayAngle = 0
    let raf = 0

    const tick = () => {
      const master = masterPathRef.current
      const layer = layerRef.current
      const sy = window.scrollY

      // Remain invisible at top of Hero; smoothly emerge into the background base layer on scroll
      const targetAlpha = Math.max(0, Math.min(1, (sy - 30) / 140))
      smoothAlpha += (targetAlpha - smoothAlpha) * 0.14
      if (layer) {
        layer.style.opacity = smoothAlpha.toFixed(3)
      }

      if (master) {
        const totalLen = master.getTotalLength()
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
        const targetP = Math.max(0, Math.min(1, (sy - 16) / Math.max(1, maxScroll - 16)))
        smoothP += (targetP - smoothP) * 0.1

        const headDist = Math.max(18, totalLen * smoothP)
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
          // Svanya brush profile: razor-thin feathered dry tip (t=0) -> swells to full loaded belly (t~0.76) -> neck behind Sun (t=1)
          const swell = Math.pow(Math.sin(t * Math.PI * 0.78), 1.4) * (0.24 + 0.76 * t)
          const neck = Math.pow(t, 3) * 4.5
          const halfW = 0.35 + 17.0 * swell + neck

          leftSide.push(`${(samples[i].x + nx * halfW).toFixed(1)} ${(samples[i].y + ny * halfW).toFixed(1)}`)
          rightSide.push(`${(samples[i].x - nx * halfW).toFixed(1)} ${(samples[i].y - ny * halfW).toFixed(1)}`)

          // Dry separated bristle strands trailing inside rear 62% of stroke
          if (t >= 0.04 && t <= 0.68) {
            const spread = (1 - t) * 9.5 + 3.5
            b1Pts.push(`${(samples[i].x + nx * spread).toFixed(1)} ${(samples[i].y + ny * spread).toFixed(1)}`)
            b2Pts.push(`${(samples[i].x - nx * (spread * 0.88)).toFixed(1)} ${(samples[i].y - ny * (spread * 0.88)).toFixed(1)}`)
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

        rayAngle = (rayAngle + 0.42) % 360
        if (sunGroupRef.current) {
          sunGroupRef.current.setAttribute('transform', `translate(${headPt.x.toFixed(1)}, ${headPt.y.toFixed(1)})`)
        }
        if (sunRaysRef.current) {
          sunRaysRef.current.setAttribute('transform', `rotate(${rayAngle.toFixed(1)})`)
        }

        // Glow underlying reading-start halo softly behind the active headline
        waypointRefs.current.forEach((wpEl, idx) => {
          const wp = dims.waypoints[idx]
          if (!wpEl || !wp) return
          const dist = Math.abs(headPt.y - wp.y)
          const glow = Math.max(0, Math.min(1, 1 - dist / 260))
          wpEl.style.opacity = (0.14 + glow * 0.64).toFixed(3)
        })
      }

      raf = requestAnimationFrame(tick)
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
          {/* Organic bristle displacement filter echoing hand-loaded Svanya brushwork */}
          <filter id="svanya-brush-grain" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.032 0.085" numOctaves="2" seed="7" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="5.5" xChannelSelector="R" yChannelSelector="G" />
          </filter>

          {/* Dynamic userSpaceOnUse tail-to-head fade gradient (fades seamlessly to 0 at tail end) */}
          <linearGradient id="brush-tail-grad" ref={tailGradRef} gradientUnits="userSpaceOnUse" x1="720" y1="300" x2="720" y2="900">
            <stop offset="0%" stopColor="#8A5327" stopOpacity="0" />
            <stop offset="26%" stopColor="#A6751E" stopOpacity="0.22" />
            <stop offset="62%" stopColor="#C9A227" stopOpacity="0.46" />
            <stop offset="88%" stopColor="#E9CD7A" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#FFF6D2" stopOpacity="0.82" />
          </linearGradient>

          <linearGradient id="bristle-tail-grad" ref={bristleGradRef} gradientUnits="userSpaceOnUse" x1="720" y1="300" x2="720" y2="900">
            <stop offset="0%" stopColor="#A6751E" stopOpacity="0" />
            <stop offset="32%" stopColor="#C9A227" stopOpacity="0.32" />
            <stop offset="82%" stopColor="#F2DA8C" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#FFF6D2" stopOpacity="0" />
          </linearGradient>

          <radialGradient id="scroll-sun-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF9E2" stopOpacity="0.88" />
            <stop offset="28%" stopColor="#F2DA8C" stopOpacity="0.52" />
            <stop offset="62%" stopColor="#C9A227" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#C9A227" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Master trajectory curve (faint base thread across background) */}
        <path
          ref={masterPathRef}
          d={dims.d}
          fill="none"
          stroke="rgba(201, 162, 39, 0.08)"
          strokeWidth="1.2"
          strokeDasharray="3 10"
        />

        {/* Behind-headline ambient solar reading waypoints */}
        {dims.waypoints.map((wp, idx) => (
          <g
            key={wp.id}
            ref={(el) => {
              waypointRefs.current[idx] = el
            }}
            transform={`translate(${wp.x.toFixed(1)}, ${wp.y.toFixed(1)})`}
            style={{ opacity: 0.14 }}
          >
            <circle cx="0" cy="0" r="68" fill="url(#scroll-sun-halo)" opacity="0.38" />
            <circle cx="0" cy="0" r="18" fill="none" stroke="rgba(201,162,39,0.28)" strokeWidth="0.9" strokeDasharray="2 5" />
          </g>
        ))}

        {/* Tapered Svanya brush body & dry feathered bristle tails fading cleanly behind headlines */}
        <g filter="url(#svanya-brush-grain)">
          <path ref={brushBodyRef} d="" fill="url(#brush-tail-grad)" />
        </g>
        <path
          ref={bristle1Ref}
          d=""
          fill="none"
          stroke="url(#bristle-tail-grad)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          ref={bristle2Ref}
          d=""
          fill="none"
          stroke="url(#bristle-tail-grad)"
          strokeWidth="1.3"
          strokeLinecap="round"
        />

        {/* Atmospheric Base-Layer Sun Head leading the brush tail */}
        {!reduce && (
          <g ref={sunGroupRef} transform={`translate(${dims.w / 2}, ${dims.startY})`}>
            <circle cx="0" cy="0" r="56" fill="url(#scroll-sun-halo)" />
            <g ref={sunRaysRef}>
              <circle
                cx="0"
                cy="0"
                r="22"
                fill="none"
                stroke="rgba(227, 196, 106, 0.42)"
                strokeWidth="0.9"
                strokeDasharray="2 5"
              />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <line
                  key={deg}
                  x1="0"
                  y1="-14"
                  x2="0"
                  y2="-28"
                  stroke="rgba(255, 243, 196, 0.58)"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  transform={`rotate(${deg})`}
                />
              ))}
            </g>
            <circle cx="0" cy="0" r="6.5" fill="#FFF8DC" opacity="0.88" />
          </g>
        )}
      </svg>
    </div>
  )
}
