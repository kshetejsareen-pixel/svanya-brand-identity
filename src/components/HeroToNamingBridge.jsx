import { useEffect, useId, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useFoilSync } from './foilSync.js'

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
  const wnameRef = useRef(null)
  const hiRef = useRef(null)
  const teRef = useRef(null)
  const foilSync = useFoilSync()

  useEffect(() => {
    let baseW = 0
    const sync = () => {
      const bridge = bridgeRef.current
      const heroEl = document.getElementById('hero-stage-mark')
      // Only the mark art hands over; the orbit ring stays home and dims with scroll.
      const heroArt = document.getElementById('hero-stage-art') || heroEl
      const heroRing = document.getElementById('hero-orbit-fade')
      const namingDock = document.getElementById('naming-stage-dock')
      const namingMark = document.getElementById('naming-docked-mark')

      if (!bridge || !heroEl || !namingDock || !namingMark) return

      const desktop = window.innerWidth >= 960 && !reduce
      if (!desktop) {
        bridge.style.visibility = 'hidden'
        bridge.style.opacity = '0'
        heroArt.style.opacity = '1'
        if (heroRing) heroRing.style.opacity = '1'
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
        heroArt.style.opacity = '1'
        if (heroRing) heroRing.style.opacity = '1'
        namingMark.style.opacity = '0'
        return
      }

      const t = Math.max(0, Math.min(1, (sy - 8) / Math.max(120, handoffScrollY - 8)))

      // 2) Settled inside Naming (& everything below Naming down to Close)
      if (t >= 1) {
        bridge.style.visibility = 'hidden'
        bridge.style.opacity = '0'
        heroArt.style.opacity = '0'
        if (heroRing) heroRing.style.opacity = '0'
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

      heroArt.style.opacity = '0'
      if (heroRing) heroRing.style.opacity = Math.max(0, 1 - s * 1.6).toFixed(3)
      namingMark.style.opacity = '0'

      // Carry whichever script the hero was showing, easing to the wordmark by landing.
      const beat = heroEl.dataset.beat || 'en'
      const scriptOn = beat === 'en' ? 0 : Math.max(0, 1 - s * 1.4)
      if (wnameRef.current) wnameRef.current.style.opacity = (1 - scriptOn).toFixed(3)
      if (hiRef.current) hiRef.current.style.opacity = beat === 'hi' ? scriptOn.toFixed(3) : '0'
      if (teRef.current) teRef.current.style.opacity = beat === 'te' ? scriptOn.toFixed(3) : '0'

      // Transform-only flight: the bridge is laid out ONCE at the larger of the two
      // sizes and only scaled down, so a scroll frame never re-lays-out, re-masks or
      // re-blurs anything — it just moves a composited layer (no sub-pixel snapping).
      const base = Math.round(Math.max(rH.width, rN.width))
      if (base !== baseW) {
        baseW = base
        bridge.style.width = `${base}px`
        bridge.style.height = `${(base * (1007 / 1020)).toFixed(2)}px`
      }
      const k = size / baseW
      bridge.style.visibility = 'visible'
      bridge.style.opacity = '1'
      bridge.style.transform = `translate3d(${(cx - size * 0.5).toFixed(2)}px, ${(cy - size * (1007 / 1020) * 0.5).toFixed(2)}px, 0) scale(${k.toFixed(5)})`

      if (descRef.current) {
        descRef.current.style.opacity = Math.max(0, 1 - s * 1.45).toFixed(3)
      }
      if (dialRef.current) {
        dialRef.current.style.opacity = Math.min(1, s * 1.35).toFixed(3)
      }
      if (auraRef.current) {
        // starts from nothing, so the hand-over from the hero shows no halo pop
        auraRef.current.style.opacity = s.toFixed(3)
      }
    }

    let raf = 0
    const onScrollOrResize = (e) => {
      if (e && e.type === 'resize') baseW = 0
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        sync()
      })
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
      <div ref={auraRef} className="travelling-aura" style={{ opacity: 0 }} />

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
            stroke="rgba(212, 175, 55, 0.45)"
            strokeWidth="0.8"
          />
          <path
            d="M 100 188 A 88 88 0 0 1 12 100"
            fill="none"
            stroke="rgba(212, 175, 55, 0.25)"
            strokeWidth="0.8"
          />
        </svg>
      </div>

      <div className="travelling-mark-art">
        <div className="pa-layer">
          <div className="mask-el m-mark lus-surface foil-sync" style={foilSync} />
        </div>
        <div ref={wnameRef} className="pa-inner-fit">
          <div className="mask-el m-wname lus-surface foil-sync" style={foilSync} />
        </div>
        <div ref={hiRef} className="pa-layer" style={{ opacity: 0 }}>
          <p className="hero-script-word lus-text foil-sync hi" lang="hi" style={foilSync}>स्वान्या</p>
        </div>
        <div ref={teRef} className="pa-layer" style={{ opacity: 0 }}>
          <p className="hero-script-word lus-text foil-sync te" lang="te" style={foilSync}>స్వాన్య</p>
        </div>
        <div ref={descRef} className="pa-inner-fit">
          <div className="mask-el m-desc lus-surface foil-sync" style={foilSync} />
        </div>
      </div>
    </div>
  )
}
