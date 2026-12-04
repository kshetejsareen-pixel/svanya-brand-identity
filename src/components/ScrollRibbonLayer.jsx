import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

/**
 * Full-Document Unbroken Golden Brushstroke Ribbon:
 * Invisible on Hero at initial load so it never clashes with the hero logo mark.
 * As the user scrolls down from Hero, it fades in smoothly at the hero exit
 * and threads directly into each segment's main-body text / headline anchor.
 */
export default function ScrollRibbonLayer() {
  const reduce = useReducedMotion()
  const layerRef = useRef(null)
  const pathRef = useRef(null)
  const ghostRef = useRef(null)
  const tipRef = useRef(null)
  const tipOuterRef = useRef(null)
  const [dims, setDims] = useState({ w: 1440, h: 6000, d: 'M 720 900 L 720 5600', startY: 850 })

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

      // Anchor 0: strictly at Hero bottom scroll cue exit (below hero mark & buttons)
      const pts = [{ x: w * 0.5, y: Math.max(heroBottom - 26, window.innerHeight * 0.88) }]

      for (const id of sectionIds) {
        const el = document.getElementById(id)
        if (!el) continue

        const anchorEl =
          el.querySelector('[data-ribbon-target]') ||
          el.querySelector('h2') ||
          el.querySelector('.eyebrow') ||
          el

        const aRect = anchorEl.getBoundingClientRect()
        const rawY = aRect.top + scrollY + Math.min(28, aRect.height * 0.35)
        const prev = pts[pts.length - 1]
        // Enforce strictly descending vertical trajectory so stroke never loops back upward
        const y = Math.max(prev.y + 90, rawY)

        // Offset slightly to the leading edge of the text block so it points into copy without obscuring words
        let x
        if (id === 'close') {
          x = w * 0.5
        } else if (w < 820) {
          x = Math.max(22, aRect.left - 14)
        } else {
          const nearLeft = aRect.left < w * 0.32
          x = nearLeft
            ? Math.max(28, aRect.left - 34)
            : Math.min(w - 36, Math.max(36, aRect.left - 42))
        }

        pts.push({ x, y })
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

      setDims({ w, h, d, startY: p0.y })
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
    let raf = 0

    const tick = () => {
      const path = pathRef.current
      const layer = layerRef.current
      const sy = window.scrollY

      // Remain completely hidden while sitting at top of Hero; fade in only on scroll
      const targetAlpha = Math.max(0, Math.min(1, (sy - 36) / 140))
      smoothAlpha += (targetAlpha - smoothAlpha) * 0.14
      if (layer) {
        layer.style.opacity = smoothAlpha.toFixed(3)
      }

      if (path) {
        const len = path.getTotalLength()
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
        const targetP = Math.max(0, Math.min(1, (sy - 20) / Math.max(1, maxScroll - 20)))
        smoothP += (targetP - smoothP) * 0.1

        const drawLen = len * smoothP
        path.style.strokeDasharray = `${len}`
        path.style.strokeDashoffset = `${Math.max(0, len - drawLen)}`

        const pt = path.getPointAtLength(Math.min(len - 1, Math.max(0, drawLen)))
        if (tipRef.current && tipOuterRef.current) {
          tipRef.current.setAttribute('cx', pt.x)
          tipRef.current.setAttribute('cy', pt.y)
          tipOuterRef.current.setAttribute('cx', pt.x)
          tipOuterRef.current.setAttribute('cy', pt.y)
        }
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
            <stop offset="0%" stopColor="#FFF3C4" />
            <stop offset="22%" stopColor="#C9A227" />
            <stop offset="52%" stopColor="#E3C46A" />
            <stop offset="82%" stopColor="#9C6F1C" />
            <stop offset="100%" stopColor="#FFF3C4" />
          </linearGradient>
          <radialGradient id="scroll-tip-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF6D2" stopOpacity="0.95" />
            <stop offset="35%" stopColor="#E3C46A" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#C9A227" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ghost hairline trajectory leading into next section copy */}
        <path
          ref={ghostRef}
          d={dims.d}
          fill="none"
          stroke="rgba(201, 162, 39, 0.08)"
          strokeWidth="1.4"
          strokeDasharray="3 9"
        />

        {/* Active painted brushstroke */}
        <path
          ref={pathRef}
          d={dims.d}
          fill="none"
          stroke="url(#scroll-ribbon-grad)"
          strokeWidth="4.5"
          strokeLinecap="round"
          opacity="0.52"
        />

        {/* Moving Brush Tip Glow */}
        {!reduce && (
          <>
            <circle ref={tipOuterRef} cx={dims.w / 2} cy={dims.startY} r="32" fill="url(#scroll-tip-glow)" />
            <circle ref={tipRef} cx={dims.w / 2} cy={dims.startY} r="4.5" fill="#FFF6D2" />
          </>
        )}
      </svg>
    </div>
  )
}
