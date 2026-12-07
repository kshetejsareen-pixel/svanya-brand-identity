import { useEffect, useId, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useFoilSync, useOrbitSync } from './foilSync.js'

const quintic = (t) => t * t * t * (t * (t * 6 - 15) + 10)
const clamp01 = (v) => Math.max(0, Math.min(1, v))
const smoothstep = (edge0, edge1, x) => {
  const u = clamp01((x - edge0) / Math.max(1e-5, edge1 - edge0))
  return u * u * (3 - 2 * u)
}

/**
 * Unbroken Multi-Scene Logo Journey:
 * Opening -> Naming -> Roots -> Context (Physical-Digital Ethos) -> Purpose -> Positioning -> Mark -> Colour -> Type -> Brand World -> Close
 * - Keeps cy linearly coupled between departure viewport Y and arrival viewport Y so the emblem stays visibly in-frame even across tall sections.
 * - Uses quintic horizontal easing & corridor envelope so copy and interactive cards remain unobstructed.
 * - Keeps every dock vitrine hidden (.is-locked OFF) until the logo physically locks into place.
 */
const DOCK_STOPS = [
  { key: 'hero', dockId: 'hero-stage-mark', markId: 'hero-stage-art', sectionId: 'opening', mode: 'full', isHero: true },
  { key: 'naming', dockId: 'naming-stage-dock', markId: 'naming-docked-mark', sectionId: 'naming', mode: 'word' },
  { key: 'context', dockId: 'context-stage-dock', markId: 'context-docked-mark', sectionId: 'context', mode: 'arc', steerRight: true },
  { key: 'purpose', dockId: 'purpose-stage-dock', markId: 'purpose-docked-mark', sectionId: 'purpose', mode: 'arc', alignTop: true, steerRight: true },
  { key: 'positioning', dockId: 'positioning-stage-dock', markId: 'positioning-docked-mark', sectionId: 'positioning', mode: 'full', alignTop: true },
  { key: 'mark', dockId: 'mark-stage-dock', markId: 'mark-docked-mark', sectionId: 'mark', mode: 'full', isStudio: true, alignTop: true, steerRight: true },
  { key: 'colour', dockId: 'colour-stage-dock', markId: 'colour-docked-mark', sectionId: 'colour', mode: 'full' },
  { key: 'typography', dockId: 'typography-stage-dock', markId: 'typography-docked-mark', sectionId: 'typography', mode: 'word' },
  { key: 'brand-world', dockId: 'brand-world-stage-dock', markId: 'brand-world-docked-mark', sectionId: 'brand-world', mode: 'full' },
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
  useOrbitSync(dialRef, !reduce)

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

      if (reduce) {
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

      const quietRects = Array.from(document.querySelectorAll('.designer-interlude, #bw-showcase-body')).map((el) =>
        el.getBoundingClientRect()
      )
      let quietOverlap = 0
      for (const qr of quietRects) {
        const enterQ = smoothstep(vh * 0.86, vh * 0.45, qr.top)
        const exitQ = smoothstep(vh * 0.14, vh * 0.55, qr.bottom)
        quietOverlap = Math.max(quietOverlap, enterQ * exitQ)
      }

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
        if (st.key === 'naming') {
          const secTop = st.sec ? st.sec.getBoundingClientRect().top + sy : docCenter
          targetArr = Math.min(secTop - 6, docCenter - vh * 0.48, r.top + sy - 100)
        } else if (st.alignTop && st.sec) {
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

          const span = Math.max(120, endY - startY)
          const t = clamp01((sy - startY) / span)
          const s = quintic(t)

          const cx0 = rA.left + rA.width * 0.5
          const cx1 = rB.left + rB.width * 0.5

          // Exact viewport-locked Y: stays visible inside the frame across ANY section height
          const cyAtStart = docCenterAtSy(from, rA, startY) - sy
          const cyAtEnd = docCenterAtSy(to, rB, endY) - sy
          const cy = cyAtStart * (1 - t) + cyAtEnd * t - Math.sin(t * Math.PI) * 14

          const effectiveQuiet = from.isHero ? 0 : quietOverlap
          const breath = from.isHero ? 1 : 1 - 0.20 * Math.sin(t * Math.PI)
          const size = (rA.width + (rB.width - rA.width) * s) * (1 - 0.22 * effectiveQuiet)

          const steerAmp = vw >= 960 ? 0.42 : 0.18
          const corridorAmp = vw >= 960 ? 0.72 : 0.42
          const safePad = vw >= 960 ? 28 : 14
          const rightMarginX = Math.min(vw - size * 0.52 - safePad, Math.max(cx0, cx1) + (vw >= 960 ? 120 : 48))
          let cx = cx0 + (cx1 - cx0) * s
          if (to.steerRight) {
            // Sweep gracefully out to the open right flank mid-journey so left-column body copy stays unoccluded
            cx = cx * (1 - Math.sin(s * Math.PI) * steerAmp) + rightMarginX * (Math.sin(s * Math.PI) * steerAmp)
          }
          if (effectiveQuiet > 0.001) {
            const corridorRightX = vw - size * 0.5 - safePad
            cx = cx * (1 - effectiveQuiet * corridorAmp) + corridorRightX * (effectiveQuiet * corridorAmp)
          }
          cx = Math.max(size * 0.5 + 8, Math.min(vw - size * 0.5 - 8, cx))

          const baseOp = from.isHero ? 1 - 0.06 * s : to.isStudio ? 0.94 + 0.06 * s : 0.94
          const op = baseOp * breath * (1 - 0.78 * effectiveQuiet)

          resetAllExcept(-1, -1)
          from.mark.style.opacity = '0'
          to.mark.style.opacity = '0'
          if (from.cap) from.cap.style.opacity = clamp01(1 - s * 4).toFixed(3)
          if (to.cap) to.cap.style.opacity = clamp01((s - 0.84) / 0.16).toFixed(3)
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
            // Shed orbital dials cleanly when merging into Scene 07's flat 2D studio structure, then regrow upon lifting off
            const dialOp = to.isStudio
              ? clamp01(1 - s * 1.4)
              : from.isStudio
                ? clamp01(s * 1.35)
                : 1
            if (dialRef.current) dialRef.current.style.opacity = dialOp.toFixed(3)
            if (auraRef.current) auraRef.current.style.opacity = dialOp.toFixed(3)
          }

          // Keep mid-flight strictly behind foreground prose (z=6), stepping cleanly into dock foreground on takeoff & landing
          const highZ =
            s <= 0.08 ||
            (to.key === 'colour' ? s >= 0.68 : to.key === 'mark' ? s >= 0.76 : s >= 0.88)
          placeBridge(cx, cy, size, op, highZ ? '12' : '6')
          return
        }
      }

      // Final stop (Brand World) -> Closing Finale handoff
      const lastIdx = resolved.length - 1
      const last = resolved[lastIdx]
      const rLast = rects[lastIdx]
      const closeDock = document.querySelector('[data-mark-dock="close"]')
      const showcaseEl = document.getElementById('bw-showcase-body')
      const launchY = showcaseEl
        ? Math.max(depY[lastIdx], showcaseEl.getBoundingClientRect().bottom + sy - vh * 0.62)
        : depY[lastIdx]

      if (!closeDock || sy <= launchY) {
        hideBridge()
        if (sy <= depY[lastIdx]) {
          resetAllExcept(lastIdx, -1)
          last.mark.style.opacity = '0.94'
          if (last.cap) last.cap.style.opacity = '1'
        } else {
          // Keep the Brand World interactive explorer completely clear while browsing showcase works
          resetAllExcept(-1, -1)
        }
        if (heroRing) heroRing.style.opacity = '0'
        return
      }

      const rClose = closeDock.getBoundingClientRect()
      const closeArrY = Math.max(launchY + 180, rClose.top + sy + rClose.height * 0.5 - vh * 0.52)

      if (sy < closeArrY && rLast.width > 0 && rClose.width > 0) {
        const span = Math.max(140, closeArrY - launchY)
        const t = clamp01((sy - launchY) / span)
        const s = quintic(t)

        const fromHeader = launchY <= depY[lastIdx] + 2
        const cx0 = fromHeader ? rLast.left + rLast.width * 0.5 : vw - rLast.width * 0.5 - 44
        const cx1 = rClose.left + rClose.width * 0.5
        const cyAtStart = fromHeader ? docCenterAtSy(last, rLast, depY[lastIdx]) - sy : Math.min(vh * 0.24, 180)
        const cyAtEnd = rClose.top + rClose.height * 0.5
        const cy = cyAtStart * (1 - t) + cyAtEnd * t - Math.sin(t * Math.PI) * 14

        const size = (rLast.width + (rClose.width - rLast.width) * s) * (1 - 0.16 * quietOverlap)
        const rightEdge = Math.min(vw - 86, cx0 + 70)
        let cx = cx0 + (cx1 - cx0) * s + Math.sin(s * Math.PI) * (rightEdge - cx0) * 0.45
        if (quietOverlap > 0.001) {
          const corridorRightX = vw - size * 0.5 - 32
          cx = cx * (1 - quietOverlap * 0.72) + corridorRightX * (quietOverlap * 0.72)
        }
        const fadeIn = fromHeader ? 1 : smoothstep(0, 0.22, t)
        const breath = 1 - 0.18 * Math.sin(t * Math.PI)
        const closeHandOff = clamp01(1 - (s - 0.84) / 0.16)
        const op = 0.94 * fadeIn * breath * (1 - 0.65 * quietOverlap) * closeHandOff

        resetAllExcept(-1, -1)
        last.mark.style.opacity = '0'
        if (last.cap) last.cap.style.opacity = '0'
        if (heroRing) heroRing.style.opacity = '0'

        if (op <= 0.001) {
          hideBridge()
          return
        }

        if (hiRef.current) hiRef.current.style.opacity = '0'
        if (teRef.current) teRef.current.style.opacity = '0'
        if (wnameRef.current) wnameRef.current.style.opacity = (1 - s).toFixed(3)
        if (descRef.current) descRef.current.style.opacity = (1 - s).toFixed(3)
        if (dialRef.current) dialRef.current.style.opacity = clamp01(1 - s * 1.15).toFixed(3)
        if (auraRef.current) auraRef.current.style.opacity = clamp01(1 - s).toFixed(3)

        placeBridge(cx, cy, size, op, s <= 0.08 ? '12' : '6')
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
    window.addEventListener('load', sync)
    const pageShell = document.querySelector('.page-shell')
    const ro =
      pageShell && typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => onScrollOrResize())
        : null
    if (ro && pageShell) ro.observe(pageShell)
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(sync)
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScrollOrResize)
      window.removeEventListener('resize', onScrollOrResize)
      window.removeEventListener('load', sync)
      if (ro) ro.disconnect()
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
              d="M 224.42 109.02 A 105 105 0 1 1 181.72 35.05"
            />
          </defs>
          <path
            d="M 236.36 107.77 A 117 117 0 1 1 188.77 25.35"
            fill="none"
            stroke="rgba(227, 196, 106, 0.28)"
            strokeWidth="0.7"
            strokeDasharray="1.5 6"
            strokeLinecap="round"
          />
          <text fill="rgba(227, 196, 106, 0.56)" fontSize="8.6" letterSpacing="2.4">
            <textPath href={`#${orbitId}`} startOffset="50%" textAnchor="middle">
              Svanya · Modern Indian Kitchen · The Kitchen Keeps Its Promise · Est. 2026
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
