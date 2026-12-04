import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

/**
 * Full-Document Golden Solar Guide & Unbroken Brushstroke Ribbon:
 * - Invisible on Hero at initial load (never clashes with Hero mark).
 * - Fades in as scrolling begins, gliding a layered solar flare & rotating sun-ray dial
 *   along the narrative curve straight into each segment's reading waypoint.
 * - Lights up a directional horizon ray right beside the headline where reading begins.
 */
export default function ScrollRibbonLayer() {
  const reduce = useReducedMotion()
  const layerRef = useRef(null)
  const pathRef = useRef(null)
  const ghostRef = useRef(null)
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

      const sectionIds = [
        'naming',
        'purpose',
        'positioning',
        'mark',
        'context',
        'colour',
        'typography',
        'collateral',
        'uniforms',
        'close',
      ]

      const startPt = { x: w * 0.5, y: Math.max(heroBottom - 24, window.innerHeight * 0.88) }
      const pts = [startPt]
      const waypoints = []

      for (const id of sectionIds) {
        const el = document.getElementById(id)
        if (!el) continue

        const anchorEl =
          el.querySelector('[data-ribbon-target]') ||
          el.querySelector('h2') ||
          el.querySelector('.eyebrow') ||
          el

        const aRect = anchorEl.getBoundingClientRect()
        const rawY = aRect.top + scrollY + Math.min(26, aRect.height * 0.34)
        const prev = pts[pts.length - 1]
        const y = Math.max(prev.y + 90, rawY)

        let x
        if (id === 'close') {
          x = w * 0.5
        } else if (w < 820) {
          x = Math.max(20, aRect.left - 12)
        } else {
          x = Math.min(w - 36, Math.max(30, aRect.left - 34))
        }

        const pt = { id, x, y, targetX: Math.max(x + 18, aRect.left - 8) }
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
        const c1y = prev.y + dy * 0.44
        const c2x = cur.x
        const c2y = cur.y - dy * 0.44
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
      const path = pathRef.current
      const layer = layerRef.current
      const sy = window.scrollY

      // Remain completely hidden at Hero top; ignite gently on scroll
      const targetAlpha = Math.max(0, Math.min(1, (sy - 32) / 130))
      smoothAlpha += (targetAlpha - smoothAlpha) * 0.14
      if (layer) {
        layer.style.opacity = smoothAlpha.toFixed(3)
      }

      if (path) {
        const len = path.getTotalLength()
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
        const targetP = Math.max(0, Math.min(1, (sy - 16) / Math.max(1, maxScroll - 16)))
        smoothP += (targetP - smoothP) * 0.11

        const drawLen = len * smoothP
        path.style.strokeDasharray = `${len}`
        path.style.strokeDashoffset = `${Math.max(0, len - drawLen)}`

        const pt = path.getPointAtLength(Math.min(len - 1, Math.max(0, drawLen)))
        rayAngle = (rayAngle + 0.45) % 360

        if (sunGroupRef.current) {
          sunGroupRef.current.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`)
        }
        if (sunRaysRef.current) {
          sunRaysRef.current.setAttribute('transform', `rotate(${rayAngle.toFixed(1)})`)
        }

        // Pulse the reading-start solar waypoint nearest to the active Sun Guide
        waypointRefs.current.forEach((wpEl, idx) => {
          const wp = dims.waypoints[idx]
          if (!wpEl || !wp) return
          const dist = Math.abs(pt.y - wp.y)
          const glow = Math.max(0, Math.min(1, 1 - dist / 240))
          wpEl.style.opacity = (0.28 + glow * 0.72).toFixed(3)
          wpEl.setAttribute('data-active', glow > 0.42 ? 'true' : 'false')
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
          <linearGradient id="scroll-ribbon-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFF6D2" />
            <stop offset="22%" stopColor="#E3C46A" />
            <stop offset="50%" stopColor="#C9A227" />
            <stop offset="78%" stopColor="#8A5327" />
            <stop offset="100%" stopColor="#FFF3C4" />
          </linearGradient>
          <radialGradient id="scroll-sun-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF9E2" stopOpacity="1" />
            <stop offset="28%" stopColor="#F2DA8C" stopOpacity="0.72" />
            <stop offset="62%" stopColor="#C9A227" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#C9A227" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Subtle trajectory hairline */}
        <path
          ref={ghostRef}
          d={dims.d}
          fill="none"
          stroke="rgba(201, 162, 39, 0.1)"
          strokeWidth="1.2"
          strokeDasharray="3 8"
        />

        {/* Active painted brushstroke path */}
        <path
          ref={pathRef}
          d={dims.d}
          fill="none"
          stroke="url(#scroll-ribbon-grad)"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.58"
        />

        {/* Segment Reading Waypoints: point eyes directly to each headline start */}
        {dims.waypoints.map((wp, idx) => (
          <g
            key={wp.id}
            ref={(el) => {
              waypointRefs.current[idx] = el
            }}
            className="sun-waypoint"
            transform={`translate(${wp.x.toFixed(1)}, ${wp.y.toFixed(1)})`}
          >
            <circle cx="0" cy="0" r="10" fill="none" stroke="rgba(227,196,106,0.42)" strokeWidth="1" />
            <line
              x1="10"
              y1="0"
              x2="28"
              y2="0"
              stroke="rgba(255, 243, 196, 0.72)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <circle cx="0" cy="0" r="3" fill="#FFF3C4" />
          </g>
        ))}

        {/* Moving Solar Astrolabe Reading Guide */}
        {!reduce && (
          <g ref={sunGroupRef} transform={`translate(${dims.w / 2}, ${dims.startY})`}>
            <circle cx="0" cy="0" r="38" fill="url(#scroll-sun-halo)" />
            <g ref={sunRaysRef}>
              <circle
                cx="0"
                cy="0"
                r="16"
                fill="none"
                stroke="rgba(255, 243, 196, 0.55)"
                strokeWidth="0.9"
                strokeDasharray="2 4"
              />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <line
                  key={deg}
                  x1="0"
                  y1="-11"
                  x2="0"
                  y2="-21"
                  stroke="rgba(255, 243, 196, 0.85)"
                  strokeWidth="1.15"
                  strokeLinecap="round"
                  transform={`rotate(${deg})`}
                />
              ))}
            </g>
            <circle cx="0" cy="0" r="6" fill="#FFF8DC" />
          </g>
        )}
      </svg>
    </div>
  )
}
