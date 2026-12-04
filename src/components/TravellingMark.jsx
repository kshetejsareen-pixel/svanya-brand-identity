import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

const BASE_SIZE = 340

/**
 * DOM-Measured Sticky Dock Travelling Mark:
 * Measures real [data-mark-dock] placeholders across the page and
 * continuously spring-glides the Svanya mark from dock to dock on scroll —
 * banking subtly with scroll velocity, tilting in 3D with the pointer,
 * and morphing between Full Lockup and Cropped Open Arc.
 */
export default function TravellingMark() {
  const reduce = useReducedMotion()
  const rigRef = useRef(null)
  const wordRef = useRef(null)
  const descRef = useRef(null)
  const dialRef = useRef(null)
  const dialInnerRef = useRef(null)
  const captionRef = useRef(null)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    const check = () => setHidden(window.innerWidth < 960 || !!reduce)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [reduce])

  useEffect(() => {
    if (hidden) return

    const pointer = { x: 0, y: 0 }
    let lastScrollY = window.scrollY
    let scrollVel = 0

    // Spring state
    const cur = {
      x: window.innerWidth * 0.5,
      y: window.innerHeight * 0.45,
      scale: 0.9,
      opacity: 0,
      wordOp: 1,
      descOp: 1,
      rotZ: 0,
      rx: 0,
      ry: 0,
      dialAngle: 0,
    }

    const onMove = (e) => {
      pointer.x = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2
      pointer.y = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2
    }

    const onScroll = () => {
      const y = window.scrollY
      scrollVel += (y - lastScrollY) * 0.18
      scrollVel = Math.max(-28, Math.min(28, scrollVel))
      lastScrollY = y
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })

    let raf = 0
    let prev = performance.now()
    let activeCap = ''

    const tick = (now) => {
      const dt = Math.min(48, now - prev)
      prev = now
      const k = 1 - Math.pow(0.86, dt / 16)
      scrollVel *= Math.pow(0.9, dt / 16)

      const vw = window.innerWidth
      const vh = window.innerHeight
      const centerScreenY = vh * 0.48

      const docks = Array.from(document.querySelectorAll('[data-mark-dock]'))
      let best = null
      let bestDist = Infinity

      for (const el of docks) {
        const r = el.getBoundingClientRect()
        if (r.width === 0 || r.height === 0) continue
        const cy = r.top + r.height * 0.5
        const dist = Math.abs(cy - centerScreenY)
        if (dist < bestDist) {
          bestDist = dist
          best = { el, r, cx: r.left + r.width * 0.5, cy }
        }
      }

      let tx = vw * 0.5
      let ty = vh * 0.45
      let tScale = 0.8
      let tOpacity = 0
      let tWordOp = 1
      let tDescOp = 1
      let tRotZ = 0
      let nextCap = ''

      if (best) {
        const mode = best.el.dataset.dockMode || 'full'
        nextCap = best.el.dataset.dockCaption || ''
        const baseOp = parseFloat(best.el.dataset.dockOpacity || '0.94')

        // Hero & Finale hand-off: fade out cleanly so PaintArc owns center stage
        if (mode === 'handoff') {
          tx = best.cx
          ty = best.cy
          tScale = Math.min(best.r.width, best.r.height) / BASE_SIZE
          tOpacity = 0
        } else {
          tx = best.cx
          ty = best.cy
          tScale = Math.min(best.r.width, best.r.height) / BASE_SIZE
          // Smooth fade if dock is far off-screen
          const edgeFade = Math.max(0, Math.min(1, 1.35 - bestDist / (vh * 0.95)))
          tOpacity = baseOp * edgeFade

          if (mode === 'arc') {
            tWordOp = 0
            tDescOp = 0
          } else if (mode === 'word') {
            tWordOp = 1
            tDescOp = 0
          } else {
            tWordOp = 1
            tDescOp = 1
          }
          tRotZ = parseFloat(best.el.dataset.dockRot || '0')
        }
      }

      cur.x += (tx - cur.x) * k
      cur.y += (ty - cur.y) * k
      cur.scale += (tScale - cur.scale) * k
      cur.opacity += (tOpacity - cur.opacity) * (k * 1.15)
      cur.wordOp += (tWordOp - cur.wordOp) * k
      cur.descOp += (tDescOp - cur.descOp) * k
      cur.rotZ += (tRotZ - cur.rotZ) * k

      const targetRx = -pointer.y * 9 + Math.max(-10, Math.min(10, scrollVel * 0.45))
      const targetRy = pointer.x * 11
      cur.rx += (targetRx - cur.rx) * 0.1
      cur.ry += (targetRy - cur.ry) * 0.1
      cur.dialAngle += (0.015 + Math.abs(scrollVel) * 0.025) * (dt / 16) * 18

      if (rigRef.current) {
        const breath = 1 + Math.sin(now * 0.0014) * 0.014
        rigRef.current.style.opacity = cur.opacity.toFixed(3)
        rigRef.current.style.transform = `translate3d(${(cur.x - BASE_SIZE / 2).toFixed(1)}px, ${(
          cur.y -
          BASE_SIZE / 2
        ).toFixed(1)}px, 0) scale(${(cur.scale * breath).toFixed(4)}) rotateX(${cur.rx.toFixed(
          2
        )}deg) rotateY(${cur.ry.toFixed(2)}deg) rotateZ(${cur.rotZ.toFixed(2)}deg)`
      }

      if (wordRef.current) wordRef.current.style.opacity = cur.wordOp.toFixed(3)
      if (descRef.current) descRef.current.style.opacity = cur.descOp.toFixed(3)
      if (dialRef.current) dialRef.current.style.transform = `rotate(${cur.dialAngle.toFixed(1)}deg)`
      if (dialInnerRef.current) dialInnerRef.current.style.transform = `rotate(${(-cur.dialAngle * 0.65).toFixed(1)}deg)`

      if (captionRef.current && nextCap !== activeCap) {
        activeCap = nextCap
        captionRef.current.textContent = nextCap
        captionRef.current.style.opacity = nextCap ? '1' : '0'
      }

      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
    }
  }, [hidden])

  if (hidden) return null

  return (
    <div className="travelling-mark-layer" aria-hidden="true">
      <div ref={rigRef} className="travelling-mark-rig-abs">
        <div className="travelling-aura" />

        <svg ref={dialRef} viewBox="0 0 240 240" className="travelling-dial">
          <defs>
            <path id="travelling-orbit-txt" d="M 120,120 m -102,0 a 102,102 0 1,1 204,0 a 102,102 0 1,1 -204,0" />
          </defs>
          <circle
            cx="120"
            cy="120"
            r="114"
            fill="none"
            stroke="rgba(227, 196, 106, 0.3)"
            strokeWidth="0.7"
            strokeDasharray="1.5 6"
          />
          <text fill="rgba(227, 196, 106, 0.48)" fontSize="6.5" letterSpacing="3.4">
            <textPath href="#travelling-orbit-txt">
              SVANYA · MODERN INDIAN KITCHEN · THE KITCHEN KEEPS ITS WORD ·
            </textPath>
          </text>
          <circle cx="120" cy="6" r="2.6" fill="#FFF3C4" />
        </svg>

        <svg ref={dialInnerRef} viewBox="0 0 200 200" className="travelling-dial-inner">
          <path
            d="M 100 12 A 88 88 0 0 1 188 100"
            fill="none"
            stroke="rgba(201, 162, 39, 0.45)"
            strokeWidth="0.8"
          />
          <path
            d="M 100 188 A 88 88 0 0 1 12 100"
            fill="none"
            stroke="rgba(201, 162, 39, 0.25)"
            strokeWidth="0.8"
          />
        </svg>

        <div className="travelling-mark-art">
          <div className="pa-layer">
            <div className="mask-el m-mark lus-surface" />
          </div>
          <div ref={wordRef} className="pa-layer">
            <div className="mask-el m-wname lus-surface" />
          </div>
          <div ref={descRef} className="pa-layer">
            <div className="mask-el m-desc lus-surface" />
          </div>
        </div>

        <div ref={captionRef} className="travelling-dock-caption" />
      </div>
    </div>
  )
}
