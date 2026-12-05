import { useEffect, useId, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useFoilSync } from './foilSync.js'

const quintic = (t) => t * t * t * (t * (t * 6 - 15) + 10)
const clamp01 = (v) => Math.max(0, Math.min(1, v))

/**
 * Unbroken Multi-Scene Logo Journey (Hero -> Naming -> Purpose -> Positioning -> Context -> Colour -> Type -> Collateral -> Uniforms -> Close):
 * - Zero-inertia quintic curves locked 1:1 to scrollY.
 * - Crossfades emblem layers smoothly across modes (full lockup <-> wordmark+arc <-> pure open arc).
 * - Keeps every dock's circular vitrine ring hidden (.is-locked OFF) until the logo actually locks into place.
 */
const DOCK_STOPS = [
  { key: 'hero', dockId: 'hero-stage-mark', markId: 'hero-stage-art', sectionId: 'opening', mode: 'full', isHero: true },
  { key: 'naming', dockId: 'naming-stage-dock', markId: 'naming-docked-mark', sectionId: 'naming', mode: 'word', alignTop: true },
  { key: 'purpose', dockId: 'purpose-stage-dock', markId: 'purpose-docked-mark', sectionId: 'purpose', mode: 'arc', alignTop: true, steerRight: true },
  { key: 'positioning', dockId: 'positioning-stage-dock', markId: 'positioning-docked-mark', sectionId: 'positioning', mode: 'full', sticky: true, alignTop: true },
  { key: 'context', dockId: 'context-stage-dock', markId: 'context-docked-mark', sectionId: 'context', mode: 'arc', sticky: true, alignTop: true, quietMid: true },
  { key: 'colour', dockId: 'colour-stage-dock', markId: 'colour-docked-mark', sectionId: 'colour', mode: 'full', sticky: true, alignTop: true },
  { key: 'typography', dockId: 'typography-stage-dock', markId: 'typography-docked-mark', sectionId: 'typography', mode: 'word' },
  { key: 'collateral', dockId: 'collateral-stage-dock', markId: 'collateral-docked-mark', sectionId: 'collateral', mode: 'arc' },
  { key: 'uniforms', dockId: 'uniforms-stage-dock', markId: 'uniforms-docked-mark', sectionId: 'uniforms', mode: 'full' },
]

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

    const ensureBaseWidth = (rects) => {
      const bridge = bridgeRef.current
      if (!bridge) return
      const maxW = rects.reduce((acc, r) => Math.max(acc, r ? r.width : 0), 0)
      const base = Math.round(maxW)
      if (base !== baseW && base > 0) {
        baseW = base
        bridge.style.width = `${base}px`
        bridge.style.height = `${(base * (1007 / 1020)).toFixed(2)}px`
      }
    }

    const sync = () => {
      const bridge = bridgeRef.current
      const heroRing = document.getElementById('hero-orbit-fade')
      if (!bridge) return

      const resolved = DOCK_STOPS.map((spec) => {
        const dock = document.getElementById(spec.dockId)
        const mark = document.getElementById(spec.markId)
        const cap = spec.isHero ? null : document.getElementById(`${spec.markId}-caption`)
        const sec = document.getElementById(spec.sectionId)
        const stickyParent = spec.sticky && dock ? dock.closest('.sticky-split, .pos-top-runway') : null
        return { ...spec, dock, mark, cap, sec, stickyParent }
      }).filter((s) => s.dock && s.mark)

      if (resolved.length < 2) return

      const desktop = window.innerWidth >= 960 && !reduce
      if (!desktop) {
        hideBridge()
        if (heroRing) heroRing.style.opacity = '1'
        resolved.forEach((s) => {
          s.mark.style.opacity = s.isHero ? '1' : '0.94'
          if (s.cap) s.cap.style.opacity = '1'
          if (!s.isHero) s.dock.classList.add('is-locked')
        })
        return
      }

      const sy = window.scrollY
      const vh = window.innerHeight
      const vw = window.innerWidth

      const rects = resolved.map((s) => s.dock.getBoundingClientRect())
      if (rects[0].width === 0) return
      ensureBaseWidth(rects)

      // Build invariant document-scroll windows [depY[k], arrY[k+1]] for every stop transition
      const arrY = [0]
      const depY = []

      for (let i = 0; i < resolved.length; i += 1) {
        const st = resolved[i]
        const r = rects[i]
        const docCenter = r.top + sy + r.height * 0.5

        if (i === 0) {
          depY.push(8)
          continue
        }

        const prevDep = depY[i - 1]
        let targetArr
        if (st.alignTop && st.sec) {
          targetArr = st.sec.getBoundingClientRect().top + sy
        } else if (st.sticky && st.stickyParent) {
          const spR = st.stickyParent.getBoundingClientRect()
          targetArr = spR.top + sy - vh * 0.28
        } else {
          targetArr = docCenter - vh * 0.54
        }
        const safeArr = Math.max(prevDep + 240, targetArr)
        arrY.push(safeArr)

        if (i < resolved.length - 1) {
          let targetDep
          if (st.sticky && st.stickyParent) {
            const spR = st.stickyParent.getBoundingClientRect()
            targetDep = spR.bottom + sy - vh * 0.62
          } else {
            targetDep = docCenter - vh * 0.16
          }
          depY.push(Math.max(safeArr + 140, targetDep))
        } else {
          // Final stop departure toward Closing Finale
          depY.push(Math.max(safeArr + 160, docCenter - vh * 0.16))
        }
      }

      // Reset all stop marks/docks cleanly, then illuminate only active or transitioning stop(s)
      const resetAllExcept = (activeIdxA = -1, activeIdxB = -1) => {
        resolved.forEach((st, idx) => {
          const isLocked = idx === activeIdxA && activeIdxB === -1
          if (idx !== activeIdxA && idx !== activeIdxB) {
            st.mark.style.opacity = '0'
            if (st.cap) st.cap.style.opacity = '0'
          }
          if (!st.isHero) {
            st.dock.classList.toggle('is-locked', isLocked)
          }
        })
      }

      // Phase 0: Resting cleanly at Hero (#opening)
      if (sy <= depY[0]) {
        hideBridge()
        resetAllExcept(0, -1)
        resolved[0].mark.style.opacity = '1'
        if (heroRing) heroRing.style.opacity = '1'
        return
      }

      // Check transitions between consecutive waypoints (0..N-1)
      for (let k = 0; k < resolved.length - 1; k += 1) {
        const startY = depY[k]
        const endY = arrY[k + 1]

        // Settled cleanly inside stop k before leg k starts
        if (sy <= startY) {
          hideBridge()
          resetAllExcept(k, -1)
          resolved[k].mark.style.opacity = resolved[k].isHero ? '1' : '0.94'
          if (resolved[k].cap) resolved[k].cap.style.opacity = '1'
          if (heroRing) heroRing.style.opacity = '0'
          return
        }

        // Flying smoothly from stop k -> stop k+1
        if (sy < endY) {
          const from = resolved[k]
          const to = resolved[k + 1]
          const rA = rects[k]
          const rB = rects[k + 1]
          if (rA.width === 0 || rB.width === 0) break

          const t = clamp01((sy - startY) / Math.max(120, endY - startY))
          const s = quintic(t)

          const cx0 = rA.left + rA.width * 0.5
          const cy0 = rA.top + rA.height * 0.5
          const cx1 = rB.left + rB.width * 0.5
          const cy1 = rB.top + rB.height * 0.5

          const rightMarginX = Math.min(vw - 90, Math.max(cx0, cx1) + 74)
          let cx = cx0 + (cx1 - cx0) * s
          if (to.steerRight) {
            cx = cx + Math.sin(s * Math.PI) * 70
          } else if (to.quietMid) {
            cx = cx * (1 - Math.sin(s * Math.PI) * 0.5) + rightMarginX * (Math.sin(s * Math.PI) * 0.5)
          }
          const cy = cy0 + (cy1 - cy0) * s - (k === 0 ? Math.sin(s * Math.PI) * 16 : 0)

          const size = rA.width + (rB.width - rA.width) * s
          const baseOp = from.isHero ? 1 - 0.06 * s : 0.94
          const op = to.quietMid ? baseOp * (1 - 0.42 * Math.sin(s * Math.PI)) : baseOp

          resetAllExcept(-1, -1)
          from.mark.style.opacity = '0'
          to.mark.style.opacity = '0'
          if (from.cap) from.cap.style.opacity = clamp01(1 - s * 4).toFixed(3)
          if (to.cap) to.cap.style.opacity = clamp01((s - 0.65) / 0.35).toFixed(3)
          if (heroRing) heroRing.style.opacity = from.isHero ? clamp01(1 - s * 1.6).toFixed(3) : '0'

          const hasWordA = from.mode === 'full' || from.mode === 'word' ? 1 : 0
          const hasWordB = to.mode === 'full' || to.mode === 'word' ? 1 : 0
          const hasDescA = from.mode === 'full' ? 1 : 0
          const hasDescB = to.mode === 'full' ? 1 : 0

          if (from.isHero) {
            const beat = from.dock.dataset.beat || 'en'
            const scriptOn = beat === 'en' ? 0 : clamp01(1 - s * 1.45)
            if (wnameRef.current) wnameRef.current.style.opacity = (1 - scriptOn).toFixed(3)
            if (hiRef.current) hiRef.current.style.opacity = beat === 'hi' ? scriptOn.toFixed(3) : '0'
            if (teRef.current) teRef.current.style.opacity = beat === 'te' ? scriptOn.toFixed(3) : '0'
            if (descRef.current) descRef.current.style.opacity = clamp01(1 - s * 1.5).toFixed(3)
            if (dialRef.current) dialRef.current.style.opacity = clamp01(s * 1.35).toFixed(3)
            if (auraRef.current) auraRef.current.style.opacity = s.toFixed(3)
          } else {
            if (hiRef.current) hiRef.current.style.opacity = '0'
            if (teRef.current) teRef.current.style.opacity = '0'
            if (wnameRef.current) wnameRef.current.style.opacity = (hasWordA * (1 - s) + hasWordB * s).toFixed(3)
            if (descRef.current) descRef.current.style.opacity = (hasDescA * (1 - s) + hasDescB * s).toFixed(3)
            if (dialRef.current) dialRef.current.style.opacity = '1'
            if (auraRef.current) auraRef.current.style.opacity = '1'
          }

          placeBridge(cx, cy, size, op)
          return
        }
      }

      // Final stop (Uniforms) -> Closing Finale handoff
      const lastIdx = resolved.length - 1
      const last = resolved[lastIdx]
      const rLast = rects[lastIdx]
      const closeDock = document.querySelector('[data-mark-dock="close"]')

      if (!closeDock || sy <= depY[lastIdx]) {
        hideBridge()
        resetAllExcept(lastIdx, -1)
        last.mark.style.opacity = '0.94'
        if (last.cap) last.cap.style.opacity = '1'
        if (heroRing) heroRing.style.opacity = '0'
        return
      }

      const rClose = closeDock.getBoundingClientRect()
      const closeArrY = Math.max(depY[lastIdx] + 240, rClose.top + sy + rClose.height * 0.5 - vh * 0.52)

      if (sy < closeArrY && rLast.width > 0 && rClose.width > 0) {
        const t = clamp01((sy - depY[lastIdx]) / Math.max(140, closeArrY - depY[lastIdx]))
        const s = quintic(t)

        const cx0 = rLast.left + rLast.width * 0.5
        const cy0 = rLast.top + rLast.height * 0.5
        const cx1 = rClose.left + rClose.width * 0.5
        const cy1 = rClose.top + rClose.height * 0.5

        const rightEdge = Math.min(vw - 86, cx0 + 70)
        const cx = cx0 + (cx1 - cx0) * s + Math.sin(s * Math.PI) * (rightEdge - cx0) * 0.55
        const cy = cy0 + (cy1 - cy0) * s
        const size = rLast.width + (rClose.width - rLast.width) * s
        // Soften gently across Brand World archive, fading seamlessly before Close's PaintArc signature draws
        const op = 0.94 * (1 - 0.52 * Math.sin(s * Math.PI)) * clamp01(1 - (s - 0.82) / 0.18)

        resetAllExcept(-1, -1)
        last.mark.style.opacity = '0'
        if (last.cap) last.cap.style.opacity = clamp01(1 - s * 4).toFixed(3)
        if (heroRing) heroRing.style.opacity = '0'
        if (hiRef.current) hiRef.current.style.opacity = '0'
        if (teRef.current) teRef.current.style.opacity = '0'
        if (wnameRef.current) wnameRef.current.style.opacity = (1 - s).toFixed(3)
        if (descRef.current) descRef.current.style.opacity = (1 - s).toFixed(3)
        if (dialRef.current) dialRef.current.style.opacity = clamp01(1 - s * 1.15).toFixed(3)
        if (auraRef.current) auraRef.current.style.opacity = clamp01(1 - s).toFixed(3)

        placeBridge(cx, cy, size, op)
        return
      }

      // Past closing finale: PaintArc handles closing mark
      hideBridge()
      resetAllExcept(-1, -1)
      if (heroRing) heroRing.style.opacity = '0'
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
              SVANYA · MODERN INDIAN KITCHEN · THE KITCHEN KEEPS ITS PROMISE ·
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
