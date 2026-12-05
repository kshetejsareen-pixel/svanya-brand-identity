import { useEffect, useId, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'

/**
 * Hero-to-Naming Mark Bridge (1:1 Synchronous Scroll Handoff):
 * Moves the Hero mark smoothly from centered #opening into #naming's right vitrine
 * strictly proportional to scrollY with zero exponential inertia or overshoot.
 * Hides silently once settled inside #naming or below.
 */
export default function HeroToNamingBridge() {
  const reduce = useReducedMotion()
  const orbitId = useId()
  const bridgeRef = useRef(null)
  const descRef = useRef(null)
  const dialRef = useRef(null)
  const auraRef = useRef(null)

  useEffect(() => {
    const sync = () => {
      const bridge = bridgeRef.current
      const heroEl = document.getElementById('hero-stage-mark')
      const namingDock = document.getElementById('naming-stage-dock')
      const namingMark = document.getElementById('naming-docked-mark')

      if (!bridge || !heroEl || !namingDock || !namingMark) return

      const desktop = window.innerWidth >= 960 && !reduce
      if (!desktop) {
        bridge.style.visibility = 'hidden'
        bridge.style.opacity = '0'
        heroEl.style.opacity = '1'
        namingMark.style.opacity = '0.94'
        return
      }

      const sy = window.scrollY
      const vh = window.innerHeight
      const rH = heroEl.getBoundingClientRect()
      const rN = namingDock.getBoundingClientRect()

      if (rH.width === 0 || rN.width === 0) return

      // Document Y coordinate where the Naming vitrine settles at comfortable reading height
      const namingDocCenterY = rN.top + sy + rN.height * 0.5
      const handoffScrollY = Math.max(260, namingDocCenterY - vh * 0.42)

      // 1) Resting on Hero before scroll begins
      if (sy <= 8) {
        bridge.style.visibility = 'hidden'
        bridge.style.opacity = '0'
        heroEl.style.opacity = '1'
        namingMark.style.opacity = '0'
        return
      }

      const t = Math.max(0, Math.min(1, (sy - 8) / Math.max(120, handoffScrollY - 8)))

      // 2) Settled inside Naming (& everything below Naming down to Close)
      if (t >= 1) {
        bridge.style.visibility = 'hidden'
        bridge.style.opacity = '0'
        heroEl.style.opacity = '0'
        namingMark.style.opacity = '0.94'
        return
      }

      // 3) Synchronized 1:1 flight from Hero center into Naming's vitrine (zero inertia lag)
      const s = t * t * (3 - 2 * t)
      const cx0 = rH.left + rH.width * 0.5
      const cy0 = rH.top + rH.height * 0.5
      const cx1 = rN.left + rN.width * 0.5
      const cy1 = rN.top + rN.height * 0.5

      const cx = cx0 + (cx1 - cx0) * s
      const cy = cy0 + (cy1 - cy0) * s - Math.sin(s * Math.PI) * 18
      const size = rH.width + (rN.width - rH.width) * s

      heroEl.style.opacity = '0'
      namingMark.style.opacity = '0'

      bridge.style.visibility = 'visible'
      bridge.style.opacity = '1'
      bridge.style.width = `${size.toFixed(1)}px`
      bridge.style.height = `${(size * (1007 / 1020)).toFixed(1)}px`
      bridge.style.transform = `translate3d(${(cx - size * 0.5).toFixed(1)}px, ${(cy - size * (1007 / 1020) * 0.5).toFixed(1)}px, 0)`

      if (descRef.current) {
        descRef.current.style.opacity = Math.max(0, 1 - s * 1.45).toFixed(3)
      }
      if (dialRef.current) {
        dialRef.current.style.opacity = Math.min(1, s * 1.35).toFixed(3)
      }
      if (auraRef.current) {
        auraRef.current.style.opacity = (0.3 + s * 0.7).toFixed(3)
      }
    }

    let raf = 0
    const onScrollOrResize = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(sync)
    }

    sync()
    window.addEventListener('scroll', onScrollOrResize, { passive: true })
    window.addEventListener('resize', onScrollOrResize)
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(sync)
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScrollOrResize)
      window.removeEventListener('resize', onScrollOrResize)
    }
  }, [reduce])

  return (
    <div ref={bridgeRef} className="hero-naming-bridge" aria-hidden="true">
      <div ref={auraRef} className="travelling-aura" />

      <div ref={dialRef} className="pa-layer" style={{ opacity: 0, pointerEvents: 'none' }}>
        <svg viewBox="0 0 240 240" className="travelling-dial docked-dial-cw">
          <defs>
            <path
              id={orbitId}
              d="M 120,120 m -102,0 a 102,102 0 1,1 204,0 a 102,102 0 1,1 -204,0"
            />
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
          <text fill="rgba(227, 196, 106, 0.56)" fontSize="8.2" letterSpacing="2.8">
            <textPath href={`#${orbitId}`}>
              SVANYA · MODERN INDIAN KITCHEN · THE KITCHEN KEEPS ITS WORD ·
            </textPath>
          </text>
          <circle cx="120" cy="6" r="2.6" fill="#E5C773" />
        </svg>

        <svg viewBox="0 0 200 200" className="travelling-dial-inner docked-dial-ccw">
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
      </div>

      <div className="travelling-mark-art">
        <div className="pa-layer">
          <div className="mask-el m-mark lus-surface" />
        </div>
        <div className="pa-inner-fit">
          <div className="mask-el m-wname lus-surface" />
        </div>
        <div ref={descRef} className="pa-inner-fit">
          <div className="mask-el m-desc lus-surface" />
        </div>
      </div>
    </div>
  )
}
