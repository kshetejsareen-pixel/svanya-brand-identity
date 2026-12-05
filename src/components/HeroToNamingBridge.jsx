import { useEffect, useId, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useFoilSync } from './foilSync.js'

const quintic = (t) => t * t * t * (t * (t * 6 - 15) + 10)
const clamp01 = (v) => Math.max(0, Math.min(1, v))

/**
 * Unbroken Multi-Scene Logo Journey:
 * Opening -> Naming -> Purpose -> Positioning -> The Mark (2D Studio Merge) -> Context -> Colour (Black Ground) -> Type -> Collateral -> Uniforms -> Close
 * - Keeps cy linearly coupled between departure viewport Y and arrival viewport Y so the emblem stays visibly in-frame even across tall sections.
 * - Uses quintic horizontal easing & soft margin deflection so copy and interactive cards remain unobstructed.
 * - Keeps every dock vitrine hidden (.is-locked OFF) until the logo physically locks into place.
 */
const DOCK_STOPS = [
  { key: 'hero', dockId: 'hero-stage-mark', markId: 'hero-stage-art', sectionId: 'opening', mode: 'full', isHero: true },
  { key: 'naming', dockId: 'naming-stage-dock', markId: 'naming-docked-mark', sectionId: 'naming', mode: 'word', alignTop: true },
  { key: 'purpose', dockId: 'purpose-stage-dock', markId: 'purpose-docked-mark', sectionId: 'purpose', mode: 'arc', alignTop: true, steerRight: true },
  { key: 'positioning', dockId: 'positioning-stage-dock', markId: 'positioning-docked-mark', sectionId: 'positioning', mode: 'full', alignTop: true },
  { key: 'mark', dockId: 'mark-stage-dock', markId: 'mark-docked-mark', sectionId: 'mark', mode: 'full', isStudio: true, alignTop: true, steerRight: true },
  { key: 'context', dockId: 'context-stage-dock', markId: 'context-docked-mark', sectionId: 'context', mode: 'arc', sticky: true, alignTop: true, steerRight: true },
  { key: 'colour', dockId: 'colour-stage-dock', markId: 'colour-docked-mark', sectionId: 'colour', mode: 'full', alignTop: true },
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

    const placeBridge = (cx, cy, size, opacity, z = '12') => {
      const bridge = bridgeRef.current
      if (!bridge) return
      const ratio = 1007 / 1020
      const targetH = size * ratio
      const scale = size / Math.max(1, baseW)
      bridge.style.visibility = 'visible'
      bridge.style.zIndex = z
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
        const cap = spec.isHero || spec.isStudio ? null : document.getElementById(`${spec.markId}-caption`)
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
          s.mark.style.opacity = s.isHero || s.isStudio ? '1' : '0.94'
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

      // Exact piecewise document center of a dock evaluated at arbitrary scroll sySample
      const docCenterAtSy = (st, r, sySample) => {
        if (st.sticky && st.stickyParent) {
          const spR = st.stickyParent.getBoundingClientRect()
          const spTopDoc = spR.top + sy
          const spBotDoc = spR.bottom + sy
          const stickH = 410
          const stickyTopPx = 118
          const stickyMinSy = spTopDoc - stickyTopPx
          const stickyMaxSy = Math.max(stickyMinSy, spBotDoc - stickH - stickyTopPx)
          const innerOffset = Math.max(0, r.height * 0.5)
          const dockOffsetInCol = Math.max(0, (stickH - r.height) * 0.5)
          if (sySample <= stickyMinSy) return spTopDoc + dockOffsetInCol + innerOffset
          if (sySample >= stickyMaxSy) return spBotDoc - stickH + dockOffsetInCol + innerOffset
          return sySample + stickyTopPx + dockOffsetInCol + innerOffset
        }
        return r.top + sy + r.height * 0.5
      }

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
          targetArr = docCenter - vh * 0.52
        }
        const safeArr = Math.max(prevDep + 220, targetArr - 6)
        arrY.push(safeArr)

        if (i < resolved.length - 1) {
          let targetDep
          if (st.sticky && st.stickyParent) {
            const spR = st.stickyParent.getBoundingClientRect()
            targetDep = spR.bottom + sy - vh * 0.62
          } else {
            targetDep = docCenter - vh * 0.18
          }
          depY.push(Math.max(safeArr + 140, targetDep))
        } else {
          depY.push(Math.max(safeArr + 160, docCenter - vh * 0.18))
        }
      }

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

      // Flight & dwell across Stops 0..N-1
      for (let k = 0; k < resolved.length - 1; k += 1) {
        const startY = depY[k]
        const endY = arrY[k + 1]

        if (sy <= startY) {
          hideBridge()
          resetAllExcept(k, -1)
          resolved[k].mark.style.opacity = resolved[k].isHero || resolved[k].isStudio ? '1' : '0.94'
          if (resolved[k].cap) resolved[k].cap.style.opacity = '1'
          if (heroRing) heroRing.style.opacity = '0'
          return
        }

        if (sy < endY) {
          const from = resolved[k]
          const to = resolved[k + 1]
          const rA = rects[k]
          const rB = rects[k + 1]
          if (rA.width === 0 || rB.width === 0) break

          const t = clamp01((sy - startY) / Math.max(120, endY - startY))
          const s = quintic(t)

          const cx0 = rA.left + rA.width * 0.5
          const cx1 = rB.left + rB.width * 0.5

          // Exact viewport-locked Y: stays visible inside the frame across ANY section height
          const cyAtStart = docCenterAtSy(from, rA, startY) - sy
          const cyAtEnd = docCenterAtSy(to, rB, endY) - sy
          const cy = cyAtStart * (1 - t) + cyAtEnd * t - Math.sin(t * Math.PI) * 14

          const rightMarginX = Math.min(vw - rA.width * 0.52 - 28, Math.max(cx0, cx1) + 120)
          let cx = cx0 + (cx1 - cx0) * s
          if (to.steerRight) {
            // Sweep gracefully out to the open right flank mid-journey so left-column body copy stays unoccluded
            cx = cx * (1 - Math.sin(s * Math.PI) * 0.42) + rightMarginX * (Math.sin(s * Math.PI) * 0.42)
          }

          const size = rA.width + (rB.width - rA.width) * s
          const baseOp = from.isHero || to.isStudio ? 1 - 0.04 * (1 - s) : 0.94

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
            // Shed orbital dials cleanly when merging into Scene 06's flat 2D studio structure, then regrow upon lifting off
            const dialOp = to.isStudio
              ? clamp01(1 - s * 1.4)
              : from.isStudio
                ? clamp01(s * 1.35)
                : 1
            if (dialRef.current) dialRef.current.style.opacity = dialOp.toFixed(3)
            if (auraRef.current) auraRef.current.style.opacity = dialOp.toFixed(3)
          }

          // Keep mid-flight strictly behind foreground prose (z=6), stepping cleanly into dock foreground on takeoff & landing
          const highZ = to.key === 'colour' ? (s <= 0.12 || s >= 0.68) : (s <= 0.08 || s >= 0.90)
          placeBridge(cx, cy, size, baseOp, highZ ? '12' : '6')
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
        const cx1 = rClose.left + rClose.width * 0.5
        const cyAtStart = docCenterAtSy(last, rLast, depY[lastIdx]) - sy
        const cyAtEnd = rClose.top + rClose.height * 0.5
        const cy = cyAtStart * (1 - t) + cyAtEnd * t - Math.sin(t * Math.PI) * 14

        const rightEdge = Math.min(vw - 86, cx0 + 70)
        const cx = cx0 + (cx1 - cx0) * s + Math.sin(s * Math.PI) * (rightEdge - cx0) * 0.55
        const size = rLast.width + (rClose.width - rLast.width) * s
        const op = 0.94 * (1 - 0.5 * Math.sin(s * Math.PI)) * clamp01(1 - (s - 0.82) / 0.18)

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

        placeBridge(cx, cy, size, op, s <= 0.15 || s >= 0.65 ? '12' : '6')
        return
      }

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
              d="M 120,120 m -105,0 a 105,105 0 1,1 210,0 a 105,105 0 1,1 -210,0"
            />
          </defs>
          <circle
            cx="120"
            cy="120"
            r="117"
            fill="none"
            stroke="rgba(227, 196, 106, 0.28)"
            strokeWidth="0.7"
            strokeDasharray="1.5 6"
          />
          <text fill="rgba(227, 196, 106, 0.56)" fontSize="7.4" letterSpacing="2.4">
            <textPath href={`#${orbitId}`}>
              SVANYA · MODERN INDIAN KITCHEN · THE KITCHEN KEEPS ITS PROMISE ·
            </textPath>
          </text>
          <circle cx="120" cy="3" r="2.5" fill="#E5C773" />
        </svg>

        <svg viewBox="0 0 200 200" className="travelling-dial-inner docked-dial-ccw">
          <path
            d="M 100 24 A 76 76 0 0 1 176 100"
            fill="none"
            stroke="rgba(212, 175, 55, 0.42)"
            strokeWidth="0.8"
          />
          <path
            d="M 100 176 A 76 76 0 0 1 24 100"
            fill="none"
            stroke="rgba(212, 175, 55, 0.24)"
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
