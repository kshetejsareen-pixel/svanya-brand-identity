import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

/**
 * Full-Document Unbroken Golden Brushstroke Ribbon:
 * Measures the real positions of chapter sections in the document and generates
 * one continuous sinuous brushstroke path from Hero to Close.
 * As the user scrolls, the stroke paints live in lockstep with scroll progress,
 * led by a glowing ember brush tip.
 */
export default function ScrollRibbonLayer() {
  const reduce = useReducedMotion()
  const pathRef = useRef(null)
  const ghostRef = useRef(null)
  const tipRef = useRef(null)
  const tipOuterRef = useRef(null)
  const [dims, setDims] = useState({ w: 1440, h: 6000, d: 'M 720 300 L 720 5600' })

  useEffect(() => {
    const buildPath = () => {
      const w = window.innerWidth
      const h = Math.max(document.documentElement.scrollHeight, window.innerHeight * 2)
      const sections = [
        { id: 'opening', side: 0.5 },
        { id: 'strategy', side: 0.19 },
        { id: 'mark', side: 0.78 },
        { id: 'context', side: 0.81 },
        { id: 'colour', side: 0.19 },
        { id: 'typography', side: 0.52 },
        { id: 'collateral', side: 0.82 },
        { id: 'uniforms', side: 0.22 },
        { id: 'close', side: 0.5 },
      ]

      const pts = []
      for (const s of sections) {
        const el = document.getElementById(s.id)
        if (!el) continue
        const rect = el.getBoundingClientRect()
        const y =
          s.id === 'opening'
            ? rect.top + window.scrollY + rect.height * 0.86
            : rect.top + window.scrollY + Math.min(rect.height * 0.36, 360)
        const x = w * s.side
        pts.push({ x, y })
      }

      if (pts.length < 2) return

      // Start smoothly from the bottom Scroll cue below Hero CTA buttons, then sweep through every chapter
      const p0 = pts[0]
      let d = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)}`

      for (let i = 1; i < pts.length; i++) {
        const prev = pts[i - 1]
        const cur = pts[i]
        const dy = cur.y - prev.y
        const c1x = prev.x
        const c1y = prev.y + dy * 0.45
        const c2x = cur.x
        const c2y = cur.y - dy * 0.45
        d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${cur.x.toFixed(1)} ${cur.y.toFixed(1)}`
      }

      // Closing arc flourish at the finale
      const last = pts[pts.length - 1]
      d += ` A 120 120 0 1 1 ${last.x + 85} ${last.y - 85}`

      setDims({ w, h, d })
    }

    buildPath()
    const ro = new ResizeObserver(() => buildPath())
    ro.observe(document.body)
    window.addEventListener('resize', buildPath)
    const t = setTimeout(buildPath, 600)

    return () => {
      clearTimeout(t)
      ro.disconnect()
      window.removeEventListener('resize', buildPath)
    }
  }, [])

  useEffect(() => {
    if (reduce) return
    let smoothP = 0
    let raf = 0

    const tick = () => {
      const path = pathRef.current
      if (path) {
        const len = path.getTotalLength()
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
        const targetP = Math.max(0.02, Math.min(1, window.scrollY / maxScroll))
        smoothP += (targetP - smoothP) * 0.1

        const drawLen = len * (0.045 + smoothP * 0.955)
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
    <div className="scroll-ribbon-layer" aria-hidden="true">
      <svg
        width={dims.w}
        height={dims.h}
        viewBox={`0 0 ${dims.w} ${dims.h}`}
        className="scroll-ribbon-svg"
      >
        <defs>
          <linearGradient id="scroll-ribbon-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFF3C4" />
            <stop offset="20%" stopColor="#C9A227" />
            <stop offset="50%" stopColor="#E3C46A" />
            <stop offset="80%" stopColor="#9C6F1C" />
            <stop offset="100%" stopColor="#FFF3C4" />
          </linearGradient>
          <radialGradient id="scroll-tip-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF6D2" stopOpacity="0.95" />
            <stop offset="35%" stopColor="#E3C46A" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#C9A227" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ghost hairline trajectory */}
        <path
          ref={ghostRef}
          d={dims.d}
          fill="none"
          stroke="rgba(201, 162, 39, 0.08)"
          strokeWidth="1.5"
          strokeDasharray="3 9"
        />

        {/* Active painted brushstroke */}
        <path
          ref={pathRef}
          d={dims.d}
          fill="none"
          stroke="url(#scroll-ribbon-grad)"
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.46"
        />

        {/* Moving Brush Tip Glow */}
        {!reduce && (
          <>
            <circle ref={tipOuterRef} cx={dims.w / 2} cy="300" r="36" fill="url(#scroll-tip-glow)" />
            <circle ref={tipRef} cx={dims.w / 2} cy="300" r="5" fill="#FFF6D2" />
          </>
        )}
      </svg>
    </div>
  )
}
