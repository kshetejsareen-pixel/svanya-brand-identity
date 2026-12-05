import { useEffect, useId, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useFoilSync } from './foilSync.js'

const quintic = (t) => t * t * t * (t * (t * 6 - 15) + 10)

/**
 * Hero -> Naming -> Purpose Choreographed Mark Carrier (Zero-Inertia 1:1 Sync):
 * - Leg 1 (Scene 1 -> Scene 2): glides the Hero lockup smoothly along a quintic curve into #naming-stage-dock,
 *   crossfading any active Indic script to the English wordmark and softening the descriptor out on landing.
 * - Dwell (Scene 2): hands off silently to phase-locked #naming-docked-mark with 0px jump.
 * - Leg 2 (Scene 2 -> Scene 3): lifts off cleanly when leaving #naming, gently arcs inward, fades out the
 *   wordmark, and lands seamlessly as the open gold brushstroke arc in #purpose-stage-dock.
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

    const placeBridge = (cx, cy, size, opacity) => {
      const bridge = bridgeRef.current
      if (!bridge) return
      const ratio = 1007 / 1020
      const targetH = size * ratio
      const scale = size / Math.max(1, baseW)
      bridge.style.visibility = 'visible'
      bridge.style.opacity = opacity.toFixed(3)
      bridge.style.transform = `translate3d(${(cx - size * 0.5).toFixed(2)}px, ${(cy - targetH * 0.5).toFixed(2)}px, 0) scale(${scale.toFixed(5)})`
    }

    const hideBridge = () => {
      const bridge = bridgeRef.current
      if (!bridge) return
      bridge.style.visibility = 'hidden'
      bridge.style.opacity = '0'
    }

    const ensureBaseWidth = (rA, rB, rC) => {
      const bridge = bridgeRef.current
      if (!bridge) return
      const base = Math.round(Math.max(rA.width, rB.width, rC ? rC.width : 0))
      if (base !== baseW && base > 0) {
        baseW = base
        bridge.style.width = `${base}px`
        bridge.style.height = `${(base * (1007 / 1020)).toFixed(2)}px`
      }
    }

    const sync = () => {
      const bridge = bridgeRef.current
      const heroEl = document.getElementById('hero-stage-mark')
      const heroArt = document.getElementById('hero-stage-art') || heroEl
      const heroRing = document.getElementById('hero-orbit-fade')
      const namingSec = document.getElementById('naming')
      const namingDock = document.getElementById('naming-stage-dock')
      const namingMark = document.getElementById('naming-docked-mark')
      const namingCap = document.getElementById('naming-docked-mark-caption')
      const purposeSec = document.getElementById('purpose')
      const purposeDock = document.getElementById('purpose-stage-dock')
      const purposeMark = document.getElementById('purpose-docked-mark')
      const purposeCap = document.getElementById('purpose-docked-mark-caption')

      if (!bridge || !heroEl || !namingDock || !namingMark) return

      const desktop = window.innerWidth >= 960 && !reduce
      if (!desktop) {
        hideBridge()
        heroArt.style.opacity = '1'
        if (heroRing) heroRing.style.opacity = '1'
        namingMark.style.opacity = '0.94'
        if (namingCap) namingCap.style.opacity = '1'
        if (purposeMark) purposeMark.style.opacity = '0.94'
        if (purposeCap) purposeCap.style.opacity = '1'
        return
      }

      const sy = window.scrollY
      const vh = window.innerHeight
      const rH = heroEl.getBoundingClientRect()
      const rN = namingDock.getBoundingClientRect()
      const rP = purposeDock ? purposeDock.getBoundingClientRect() : null

      if (rH.width === 0 || rN.width === 0) return

      ensureBaseWidth(rH, rN, rP)

      const namingDocCenterY = rN.top + sy + rN.height * 0.5
      const leg1Start = 8
      const leg1End = namingSec
        ? Math.max(260, namingSec.getBoundingClientRect().top + sy)
        : Math.max(260, namingDocCenterY - vh * 0.38)

      const hasScene3 = !!(purposeDock && purposeMark && rP && rP.width > 0)
      const purposeDocCenterY = hasScene3 ? rP.top + sy + rP.height * 0.5 : Infinity
      // Hold docked inside #naming while the reader views the emblem, dictionary plate & philosophy
      const leg2Start = Math.max(leg1End + 160, namingDocCenterY - vh * 0.14)
      const leg2End = hasScene3
        ? Math.max(leg2Start + 240, purposeSec ? purposeSec.getBoundingClientRect().top + sy : purposeDocCenterY - vh * 0.24)
        : Infinity

      // 1) Resting at Home (#opening)
      if (sy <= leg1Start) {
        hideBridge()
        heroArt.style.opacity = '1'
        if (heroRing) heroRing.style.opacity = '1'
        namingMark.style.opacity = '0'
        if (namingCap) namingCap.style.opacity = '0'
        if (purposeMark) purposeMark.style.opacity = '0'
        if (purposeCap) purposeCap.style.opacity = '0'
        return
      }

      // 2) Leg 1: Hero (#opening) -> Scene 2 (#naming)
      if (sy < leg1End) {
        const t = Math.max(0, Math.min(1, (sy - leg1Start) / Math.max(120, leg1End - leg1Start)))
        const s = quintic(t)

        const cx0 = rH.left + rH.width * 0.5
        const cy0 = rH.top + rH.height * 0.5
        const cx1 = rN.left + rN.width * 0.5
        const cy1 = rN.top + rN.height * 0.5

        const cx = cx0 + (cx1 - cx0) * s
        const cy = cy0 + (cy1 - cy0) * s - Math.sin(s * Math.PI) * 16
        const size = rH.width + (rN.width - rH.width) * s
        const op = 1 - 0.06 * s

        heroArt.style.opacity = '0'
        if (heroRing) heroRing.style.opacity = Math.max(0, 1 - s * 1.6).toFixed(3)
        namingMark.style.opacity = '0'
        if (namingCap) namingCap.style.opacity = Math.max(0, Math.min(1, (s - 0.65) / 0.35)).toFixed(3)
        if (purposeMark) purposeMark.style.opacity = '0'
        if (purposeCap) purposeCap.style.opacity = '0'

        const beat = heroEl.dataset.beat || 'en'
        const scriptOn = beat === 'en' ? 0 : Math.max(0, 1 - s * 1.45)
        if (wnameRef.current) wnameRef.current.style.opacity = (1 - scriptOn).toFixed(3)
        if (hiRef.current) hiRef.current.style.opacity = beat === 'hi' ? scriptOn.toFixed(3) : '0'
        if (teRef.current) teRef.current.style.opacity = beat === 'te' ? scriptOn.toFixed(3) : '0'
        if (descRef.current) descRef.current.style.opacity = Math.max(0, 1 - s * 1.5).toFixed(3)
        if (dialRef.current) dialRef.current.style.opacity = Math.min(1, s * 1.35).toFixed(3)
        if (auraRef.current) auraRef.current.style.opacity = s.toFixed(3)

        placeBridge(cx, cy, size, op)
        return
      }

      // 3) Dwell cleanly inside Scene 2 (#naming)
      if (!hasScene3 || sy <= leg2Start) {
        hideBridge()
        heroArt.style.opacity = '0'
        if (heroRing) heroRing.style.opacity = '0'
        namingMark.style.opacity = '0.94'
        if (namingCap) namingCap.style.opacity = '1'
        if (purposeMark) purposeMark.style.opacity = '0'
        if (purposeCap) purposeCap.style.opacity = '0'
        return
      }

      // 4) Leg 2: Scene 2 (#naming) -> Scene 3 (#purpose)
      if (sy < leg2End) {
        const t2 = Math.max(0, Math.min(1, (sy - leg2Start) / Math.max(120, leg2End - leg2Start)))
        const s2 = quintic(t2)

        const cx2 = rN.left + rN.width * 0.5
        const cy2 = rN.top + rN.height * 0.5
        const cx3 = rP.left + rP.width * 0.5
        const cy3 = rP.top + rP.height * 0.5

        // Graceful rightward perimeter curve across #roots so text remains clear while landing in #purpose
        const cx = cx2 + (cx3 - cx2) * s2 + Math.sin(s2 * Math.PI) * 64
        const cy = cy2 + (cy3 - cy2) * s2
        const size = rN.width + (rP.width - rN.width) * s2

        heroArt.style.opacity = '0'
        if (heroRing) heroRing.style.opacity = '0'
        namingMark.style.opacity = '0'
        if (namingCap) namingCap.style.opacity = Math.max(0, 1 - s2 * 4).toFixed(3)
        purposeMark.style.opacity = '0'
        if (purposeCap) purposeCap.style.opacity = Math.max(0, Math.min(1, (s2 - 0.65) / 0.35)).toFixed(3)

        if (wnameRef.current) wnameRef.current.style.opacity = Math.max(0, 1 - s2 * 1.45).toFixed(3)
        if (hiRef.current) hiRef.current.style.opacity = '0'
        if (teRef.current) teRef.current.style.opacity = '0'
        if (descRef.current) descRef.current.style.opacity = '0'
        if (dialRef.current) dialRef.current.style.opacity = '1'
        if (auraRef.current) auraRef.current.style.opacity = '1'

        placeBridge(cx, cy, size, 0.94)
        return
      }

      // 5) Settled inside Scene 3 (#purpose) and below
      hideBridge()
      heroArt.style.opacity = '0'
      if (heroRing) heroRing.style.opacity = '0'
      namingMark.style.opacity = '0'
      if (namingCap) namingCap.style.opacity = '0'
      purposeMark.style.opacity = '0.94'
      if (purposeCap) purposeCap.style.opacity = '1'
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
    <div ref={bridgeRef} className="hero-naming-bridge" style={foilSync} aria-hidden="true">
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
