import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useInView, useReducedMotion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import Lustre2DStudy from '../components/Lustre2DStudy.jsx'
import { MARK_PARTS } from '../data/brandData.js'
import { Cue, LUX_EASE, SplitLineReveal, TiltCard } from '../components/MotionPrimitives.jsx'

const SURFACES = [
  // The logo is always metal: gold lustre on every approved ground.
  { id: 'black', label: 'Jet Black #000000', bg: '#000000', fg: 'gold', border: 'rgba(236, 229, 216, 0.16)' },
  { id: 'forest', label: 'Forest Green #0B2E20', bg: '#0B2E20', fg: 'gold', border: 'rgba(212, 175, 55, 0.25)' },
  { id: 'burgundy', label: 'Burgundy #390517', bg: '#390517', fg: 'gold', border: 'rgba(227, 196, 106, 0.25)' },
]

export default function MarkSection() {
  const [activePart, setActivePart] = useState(MARK_PARTS[0])
  const [surface, setSurface] = useState(SURFACES[0])
  const [groundsLocked, setGroundsLocked] = useState(false)
  const [logoPx, setLogoPx] = useState(180)
  const [stageSize, setStageSize] = useState({ width: 540, height: 490 })

  const groundsRef = useRef(null)
  const blueprintStageRef = useRef(null)
  const groundsInView = useInView(groundsRef, { amount: 0.2 })
  const reduce = useReducedMotion()
  const isGroundsCycling = groundsInView && !reduce && !groundsLocked

  useEffect(() => {
    if (!isGroundsCycling) return undefined
    const timer = window.setInterval(() => {
      setSurface((prev) => {
        const idx = SURFACES.findIndex((s) => s.id === prev.id)
        return SURFACES[(idx + 1) % SURFACES.length]
      })
    }, 3600)
    return () => window.clearInterval(timer)
  }, [isGroundsCycling])

  useEffect(() => {
    const el = blueprintStageRef.current
    if (!el) return undefined
    const update = () => {
      const r = el.getBoundingClientRect()
      if (r.width > 0 && r.height > 0) {
        setStageSize({ width: r.width, height: r.height })
      }
    }
    update()
    if (typeof ResizeObserver === 'undefined') return undefined
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const belowMinimum = logoPx < 120

  const logoW = logoPx
  const logoH = logoPx * (1007 / 1020)
  const pad = logoPx * 0.25
  const xPx = Math.round(logoPx * 0.5)
  const padPx = Math.round(pad)
  const outerW = logoW + pad * 2
  const outerH = logoH + pad * 2

  const W = outerW + 200
  const H = outerH + 140
  const fitScale = Math.min(
    1,
    Math.max(0.46, Math.min((stageSize.width - 24) / W, (stageSize.height - 76) / H)),
  )
  const cx = W / 2
  const cy = H / 2
  const mx0 = cx - logoW / 2
  const mx1 = cx + logoW / 2
  const my0 = cy - logoH / 2
  const my1 = cy + logoH / 2
  const ox0 = cx - outerW / 2
  const ox1 = cx + outerW / 2
  const oy0 = cy - outerH / 2
  const oy1 = cy + outerH / 2

  const degToRad = (deg) => (deg * Math.PI) / 180
  const rayA = degToRad(-46)
  const rayB = degToRad(2)
  const rayMid = degToRad(-22)
  const rRay = logoW * 0.54
  const rArc = logoW * 0.485
  const rAx = cx + Math.cos(rayA) * rRay
  const rAy = cy + Math.sin(rayA) * rRay
  const rBx = cx + Math.cos(rayB) * rRay
  const rBy = cy + Math.sin(rayB) * rRay
  const arcStartX = cx + Math.cos(rayA) * rArc
  const arcStartY = cy + Math.sin(rayA) * rArc
  const arcEndX = cx + Math.cos(rayB) * rArc
  const arcEndY = cy + Math.sin(rayB) * rArc
  const bisX = cx + Math.cos(rayMid) * rArc
  const bisY = cy + Math.sin(rayMid) * rArc
  const elbowX = ox1 + 16
  const elbowY = oy0 + 18

  const accentStroke = belowMinimum ? 'rgba(255, 138, 138, 0.85)' : 'rgba(212, 175, 55, 0.78)'
  const accentText = belowMinimum ? '#ff8a8a' : '#E3C46A'

  return (
    <section id="mark" className="chapter-section">
      <div className="chapter-inner">
        <div className="section-header-grid">
          <div>
            <Cue delay={0.04} y={14}>
              <ChapterCrest label="The Mark" />
            </Cue>
            <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 72px)' }} delay={0.12}>
              One brushstroke, left open.
            </SplitLineReveal>
          </div>
          <Cue delay={0.22} y={16}>
            <p className="lead-copy" style={{ marginTop: 0 }}>
              Drawn by hand so its dry-brush edges retain real bristle texture. Inspect the flat 2D foil study,
              anatomy, and clear-space rules below.
            </p>
          </Cue>
        </div>

        {/* Pure 2D Lustre Study + Mark Philosophy */}
        <Cue delay={0.14} y={24} className="mark-grid">
          <div data-mark-dock="mark" data-dock-mode="handoff">
            <Lustre2DStudy />
          </div>

          <div>
            <span className="eyebrow">Interactive 2D Lustre Study</span>
            <h3 className="display-h2" style={{ fontSize: 'clamp(30px, 3.4vw, 48px)' }}>
              Real metal reacts to light.
            </h3>
            <p className="lead-copy">
              Brushed brass at the lobby door or hot-stamped foil on black board — the mark catches warm 3000K light
              across its uneven edge.
            </p>
            <p className="lead-copy">
              Move across the 2D sheet to preview grazing sheen, toggle lockup forms, or replay the single-pass stroke.
            </p>
            <div className="mark-specs-row">
              {[
                { k: 'Aspect', v: '1020 : 1007' },
                { k: 'Gap Angle', v: '2 o’clock' },
                { k: 'Clear Space', v: 'x = ½ mark' },
              ].map((s) => (
                <div key={s.k} className="mark-spec-cell">
                  <div style={{ fontSize: 13.5, letterSpacing: '0.03em', textTransform: 'none', color: 'var(--label-stone)' }}>
                    {s.k}
                  </div>
                  <div style={{ fontFamily: 'var(--serif)', fontSize: 22, color: 'var(--bone)', marginTop: 4 }}>
                    {s.v}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Cue>

        {/* 4-Part Anatomy Inspector */}
        <Cue delay={0.12} y={24} className="anatomy-grid">
          <div className="anatomy-visual" data-cursor="Anatomy">
            <div style={{ position: 'relative', width: '100%', height: '100%' }}>
              {/* Arc layer */}
              <motion.div
                className="pa-layer"
                animate={{ opacity: activePart.maskFilter[0] }}
                transition={{ duration: 0.45, ease: LUX_EASE }}
              >
                <div className="mask-el m-mark lus-surface" />
              </motion.div>
              {/* Wordmark layer (exact 900x887 inner proportions) */}
              <motion.div
                className="pa-inner-fit"
                animate={{ opacity: activePart.maskFilter[1] }}
                transition={{ duration: 0.45, ease: LUX_EASE }}
              >
                <div className="mask-el m-wname lus-surface lus-surface-crisp" />
              </motion.div>
              {/* Descriptor layer */}
              <motion.div
                className="pa-inner-fit"
                animate={{ opacity: activePart.maskFilter[2] }}
                transition={{ duration: 0.45, ease: LUX_EASE }}
              >
                <div className="mask-el m-desc lus-surface lus-surface-crisp" />
              </motion.div>

              {/* Animated Callout Pin */}
              <div
                className="anatomy-pin"
                data-dir={activePart.pin.dir}
                style={{ left: `${activePart.pin.x}%`, top: `${activePart.pin.y}%` }}
              >
                <div className="anatomy-pin-ring" />
                <motion.div
                  key={activePart.id}
                  className="anatomy-pin-tag"
                  initial={{ opacity: 0, x: activePart.pin.dir === 'l' ? 10 : -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35 }}
                >
                  {activePart.pin.label}
                </motion.div>
              </div>
            </div>
          </div>

          <div>
            <span className="eyebrow">Four Parts · Anatomy &amp; Protection</span>
            <h3 className="display-h2" style={{ fontSize: 'clamp(30px, 3.2vw, 44px)', marginBottom: 20 }}>
              Click a part to isolate it
            </h3>

            <div className="parts-selector">
              {MARK_PARTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`part-btn ${activePart.id === p.id ? 'on' : ''}`}
                  data-cursor="Isolate"
                  onClick={() => setActivePart(p)}
                >
                  <span>{p.title}</span>
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activePart.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: LUX_EASE }}
              >
                <div style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', color: 'var(--gold-light)', fontSize: 22 }}>
                  {activePart.title} — {activePart.subtitle}
                </div>
                <p className="lead-copy" style={{ marginTop: 10 }}>
                  {activePart.copy}
                </p>
                <ul style={{ listStyle: 'none', padding: 0, margin: '20px 0 0', borderTop: '1px solid var(--line)' }}>
                  {activePart.rules.map((r, idx) => (
                    <li
                      key={idx}
                      style={{
                        display: 'flex',
                        gap: 12,
                        padding: '10px 0',
                        borderBottom: '1px solid var(--line)',
                        fontSize: 13.5,
                        color: 'var(--bone)',
                      }}
                    >
                      <span style={{ color: 'var(--gold)', minWidth: 12 }}>·</span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </Cue>

        {/* Three Approved Forms + Surface Colourway Switcher */}
        <div ref={groundsRef} style={{ marginTop: 64, paddingTop: 52, borderTop: '1px solid var(--line)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20 }}>
            <div>
              <span className="eyebrow">Three Approved Forms &amp; Colourways</span>
              <h3 className="display-h2" style={{ fontSize: 'clamp(30px, 3.2vw, 46px)' }}>
                Preview on brand grounds
              </h3>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
              {groundsLocked && !reduce ? (
                <button
                  type="button"
                  className="pos-resume-btn"
                  onClick={() => setGroundsLocked(false)}
                >
                  Resume cycle
                </button>
              ) : isGroundsCycling ? (
                <span className="pos-cycle-cue">
                  <i className="pos-cycle-dot" aria-hidden="true" />
                  Cycling grounds
                </span>
              ) : null}
              <div className="chip-tabs" role="tablist" aria-label="Brand ground surfaces">
                {SURFACES.map((s) => {
                  const isOn = surface.id === s.id
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="tab"
                      aria-selected={isOn}
                      className={`chip-tab ${isOn ? 'on' : ''}`}
                      onClick={() => {
                        setSurface(s)
                        setGroundsLocked(true)
                      }}
                    >
                      {isOn && <motion.span layoutId="surface-pill" className="chip-tab-bg" />}
                      {s.label}
                      {isOn && isGroundsCycling && (
                        <motion.span
                          key={`ground-prog-${s.id}`}
                          className="chip-tab-progress"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 3.6, ease: 'linear' }}
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="forms-cards">
            {[
              {
                num: 'Primary Lockup',
                title: 'Arc, name and descriptor',
                spec: 'Covers, signage, menus · Min 25 mm / 120 px.',
                maskClass: 'm-lockup',
                boxStyle: { width: 176, aspectRatio: '1020 / 1007' },
              },
              {
                num: 'Standalone Mark',
                title: 'The arc alone',
                spec: 'Only where Svanya is already named · Min 25 mm.',
                maskClass: 'm-mark',
                boxStyle: { width: 176, aspectRatio: '1020 / 1007' },
              },
              {
                num: 'Wordmark Lockup',
                title: 'Name and descriptor',
                spec: 'Horizontal trims & headers · Min 30 mm / 140 px.',
                maskClass: 'm-word',
                boxStyle: { width: '86%', maxWidth: 264, aspectRatio: '1280 / 477' },
              },
            ].map((item) => (
              <TiltCard
                key={item.num}
                cursor="Preview"
                style={{
                  background: surface.bg,
                  borderColor: surface.border,
                  color: surface.id === 'bone' ? '#0B0B0B' : 'var(--bone)',
                  transition: 'background 0.55s ease, color 0.55s ease',
                }}
              >
                <div
                  style={{
                    height: 236,
                    display: 'grid',
                    placeItems: 'center',
                    padding: '24px 28px',
                    borderBottom: `1px solid ${surface.border}`,
                    overflow: 'hidden',
                  }}
                >
                  <motion.div
                    key={`${item.num}-${surface.fg}`}
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4 }}
                    style={{ ...item.boxStyle, display: 'grid', placeItems: 'center' }}
                  >
                    <div
                      className={`mask-el ${item.maskClass} ${surface.fg === 'gold' ? 'lus-surface' : ''}`}
                      style={
                        surface.fg === 'gold'
                          ? undefined
                          : { background: surface.fg === 'black' ? '#0B0B0B' : '#ECE5D8' }
                      }
                      role="img"
                      aria-label={`${item.title} on ${surface.label}`}
                    />
                  </motion.div>
                </div>
                <div style={{ padding: '18px 22px' }}>
                  <div
                    style={{
                      fontSize: 13.5,
                      fontWeight: 600,
                      letterSpacing: '0.03em',
                      textTransform: 'none',
                      color: surface.id === 'bone' ? '#8A5327' : 'var(--label-stone)',
                    }}
                  >
                    {item.num}
                  </div>
                  <div style={{ fontFamily: 'var(--serif)', fontSize: 24, marginTop: 4 }}>{item.title}</div>
                  <div style={{ fontSize: 12.5, opacity: 0.72, marginTop: 4 }}>{item.spec}</div>
                </div>
              </TiltCard>
            ))}
          </div>
        </div>

        {/* Interactive Clear Space & Minimum Size Simulator */}
        <Cue delay={0.12} y={22} className="clearspace-lab">
          <div>
            <span className="eyebrow">Interactive Clear Space &amp; Scale Lab</span>
            <h3 className="display-h3" style={{ marginTop: 10 }}>
              Room to breathe: x = ½ mark
            </h3>
            <p className="lead-copy" style={{ fontSize: 14 }}>
              Drag the scale slider below to watch the protective <b>x</b> perimeter expand dynamically, and see what
              happens when the primary lockup crosses below its <b>120 px</b> digital floor.
            </p>

            <div style={{ marginTop: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, marginBottom: 10 }}>
                <span style={{ color: 'var(--label-stone)', letterSpacing: '0.03em', textTransform: 'none' }}>
                  Rendered Width: {logoPx} px
                </span>
                <span style={{ color: belowMinimum ? '#ff8a8a' : 'var(--mute)' }}>
                  {belowMinimum ? 'Below 120 px — Switch to Mark / Wordmark' : 'Approved Primary Range'}
                </span>
              </div>
              <input
                className="range-gold"
                type="range"
                min={64}
                max={240}
                value={logoPx}
                onChange={(e) => setLogoPx(Number(e.target.value))}
                aria-label="Logo size simulator"
              />
            </div>
          </div>

          <div
            ref={blueprintStageRef}
            className={`clearspace-blueprint ${belowMinimum ? 'is-floor' : ''}`}
          >
            <div className="clearspace-grid" aria-hidden="true" />
            {/* 4-Corner Blueprint HUD Labels */}
            <div className="cs-hud-corner is-tl">Fig. 07 · Clear Space Blueprint</div>
            <div className="cs-hud-corner is-tr">Ratio 1020 : 1007 · Axis 2 o’clock</div>
            <div className="cs-hud-corner is-bl">
              <span className={`cs-status-dot ${belowMinimum ? 'is-alert' : ''}`} aria-hidden="true" />
              <span>{belowMinimum ? 'Below 120 px Floor — Switch Form' : 'Approved Primary Lockup Scale'}</span>
            </div>
            <div className="cs-hud-corner is-br" style={{ fontVariantNumeric: 'tabular-nums' }}>
              Frame {Math.round(outerW)} × {Math.round(outerH)} px
            </div>

            <div
              className="cs-blueprint-stage"
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: W,
                height: H,
                transform: `translate(-50%, -50%) scale(${fitScale})`,
                transformOrigin: 'center center',
                pointerEvents: 'none',
              }}
            >
              {/* Subpixel-aligned mark inside protective blueprint */}
              <div
                style={{
                  position: 'absolute',
                  left: mx0,
                  top: my0,
                  width: logoW,
                  height: logoH,
                }}
              >
                <div
                  className={`mask-el ${belowMinimum ? 'm-mark' : 'm-lockup'} lus-surface foil-static`}
                  role="img"
                  aria-label={
                    belowMinimum
                      ? 'Svanya standalone arc mark clear space preview'
                      : 'Svanya primary lockup clear space preview'
                  }
                />
              </div>

              {/* Architectural CAD / Engineering Overlay */}
              <svg
                width={W}
                height={H}
                viewBox={`0 0 ${W} ${H}`}
                style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}
                aria-hidden="true"
              >
                {/* Optical centerlines (20px overshoot) + reticle dot */}
                <line
                  x1={ox0 - 20}
                  y1={cy}
                  x2={ox1 + 20}
                  y2={cy}
                  stroke="rgba(236, 229, 216, 0.14)"
                  strokeWidth="0.75"
                  strokeDasharray="3 4"
                />
                <line
                  x1={cx}
                  y1={oy0 - 20}
                  x2={cx}
                  y2={oy1 + 20}
                  stroke="rgba(236, 229, 216, 0.14)"
                  strokeWidth="0.75"
                  strokeDasharray="3 4"
                />
                <circle cx={cx} cy={cy} r={2.2} fill="rgba(227, 196, 106, 0.65)" />

                {/* Inscribed outer arc guide circle & inner wordmark sanctuary circle */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={logoW * 0.4442}
                  fill="none"
                  stroke="rgba(212, 175, 55, 0.24)"
                  strokeWidth="0.8"
                  strokeDasharray="2 3"
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r={logoW * 0.285}
                  fill="none"
                  stroke="rgba(236, 229, 216, 0.16)"
                  strokeWidth="0.75"
                  strokeDasharray="2 4"
                />

                {/* Inner bounding tangent box */}
                <rect
                  x={mx0}
                  y={my0}
                  width={logoW}
                  height={logoH}
                  fill="none"
                  stroke="rgba(236, 229, 216, 0.24)"
                  strokeWidth="0.85"
                />

                {/* Outer protective boundary rect */}
                <rect
                  x={ox0}
                  y={oy0}
                  width={outerW}
                  height={outerH}
                  fill="none"
                  stroke={accentStroke}
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />

                {/* 4 Corner [L] Registration Crop Brackets (10px legs + 10px hairlines) */}
                <g stroke={accentText} strokeWidth="1.2" fill="none">
                  <path d={`M ${ox0} ${oy0 + 10} L ${ox0} ${oy0} L ${ox0 + 10} ${oy0}`} />
                  <path d={`M ${ox1 - 10} ${oy0} L ${ox1} ${oy0} L ${ox1} ${oy0 + 10}`} />
                  <path d={`M ${ox0} ${oy1 - 10} L ${ox0} ${oy1} L ${ox0 + 10} ${oy1}`} />
                  <path d={`M ${ox1 - 10} ${oy1} L ${ox1} ${oy1} L ${ox1} ${oy1 - 10}`} />
                </g>
                <g stroke="rgba(236, 229, 216, 0.28)" strokeWidth="0.75" fill="none">
                  <path d={`M ${ox0 - 10} ${oy0} L ${ox0} ${oy0} M ${ox0} ${oy0 - 10} L ${ox0} ${oy0}`} />
                  <path d={`M ${ox1} ${oy0} L ${ox1 + 10} ${oy0} M ${ox1} ${oy0 - 10} L ${ox1} ${oy0}`} />
                  <path d={`M ${ox0 - 10} ${oy1} L ${ox0} ${oy1} M ${ox0} ${oy1} L ${ox0} ${oy1 + 10}`} />
                  <path d={`M ${ox1} ${oy1} L ${ox1 + 10} ${oy1} M ${ox1} ${oy1} L ${ox1} ${oy1 + 10}`} />
                </g>

                {/* Radial construction rays (-46 deg and +2 deg), opening degree arc, & -22 deg elbow leader */}
                <line
                  x1={cx}
                  y1={cy}
                  x2={rAx}
                  y2={rAy}
                  stroke="rgba(227, 196, 106, 0.42)"
                  strokeWidth="0.8"
                  strokeDasharray="2.5 3"
                />
                <line
                  x1={cx}
                  y1={cy}
                  x2={rBx}
                  y2={rBy}
                  stroke="rgba(227, 196, 106, 0.42)"
                  strokeWidth="0.8"
                  strokeDasharray="2.5 3"
                />
                <path
                  d={`M ${arcStartX.toFixed(2)} ${arcStartY.toFixed(2)} A ${rArc.toFixed(2)} ${rArc.toFixed(2)} 0 0 1 ${arcEndX.toFixed(2)} ${arcEndY.toFixed(2)}`}
                  fill="none"
                  stroke={accentText}
                  strokeWidth="1.15"
                />
                <path
                  d={`M ${bisX.toFixed(2)} ${bisY.toFixed(2)} L ${(ox1 + 6).toFixed(2)} ${elbowY.toFixed(2)} L ${elbowX.toFixed(2)} ${elbowY.toFixed(2)}`}
                  fill="none"
                  stroke="rgba(227, 196, 106, 0.68)"
                  strokeWidth="0.9"
                />
                <circle cx={bisX} cy={bisY} r={2} fill={accentText} />
                <text
                  x={elbowX + 6}
                  y={elbowY - 3}
                  fill={accentText}
                  fontSize="11"
                  fontFamily="var(--sans)"
                  fontWeight="500"
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  48° open gap
                </text>
                <text
                  x={elbowX + 6}
                  y={elbowY + 11}
                  fill="rgba(236, 229, 216, 0.64)"
                  fontSize="10.5"
                  fontFamily="var(--sans)"
                >
                  2 o’clock axis
                </text>

                {/* Caliper 1: Top half-mark caliper (mx0 .. cx) at y = oy0 - 18 */}
                <g stroke={accentStroke} strokeWidth="0.95">
                  <line x1={mx0} y1={oy0 - 18} x2={cx} y2={oy0 - 18} />
                  <line x1={mx0} y1={oy0 - 22} x2={mx0} y2={oy0 - 14} />
                  <line x1={cx} y1={oy0 - 22} x2={cx} y2={oy0 - 14} />
                </g>
                <text
                  x={(mx0 + cx) / 2}
                  y={oy0 - 25}
                  textAnchor="middle"
                  fill={accentText}
                  fontSize="11"
                  fontFamily="var(--sans)"
                  fontWeight="500"
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  x = {xPx}px (½ w)
                </text>

                {/* Caliper 2: Left clearance caliper (oy0 .. my0) at x = ox0 - 18 */}
                <g stroke={accentStroke} strokeWidth="0.95">
                  <line x1={ox0 - 18} y1={oy0} x2={ox0 - 18} y2={my0} />
                  <line x1={ox0 - 22} y1={oy0} x2={ox0 - 14} y2={oy0} />
                  <line x1={ox0 - 22} y1={my0} x2={ox0 - 14} y2={my0} />
                </g>
                <text
                  x={ox0 - 25}
                  y={(oy0 + my0) / 2 + 4}
                  textAnchor="end"
                  fill={accentText}
                  fontSize="11"
                  fontFamily="var(--sans)"
                  fontWeight="500"
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  ½x · {padPx}px
                </text>

                {/* Caliper 3: Bottom width caliper (mx0 .. mx1) at y = oy1 + 18 */}
                <g stroke={accentStroke} strokeWidth="0.95">
                  <line x1={mx0} y1={oy1 + 18} x2={mx1} y2={oy1 + 18} />
                  <line x1={mx0} y1={oy1 + 14} x2={mx0} y2={oy1 + 22} />
                  <line x1={mx1} y1={oy1 + 14} x2={mx1} y2={oy1 + 22} />
                </g>
                <text
                  x={cx}
                  y={oy1 + 33}
                  textAnchor="middle"
                  fill="rgba(236, 229, 216, 0.86)"
                  fontSize="11"
                  fontFamily="var(--sans)"
                  fontWeight="500"
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  Width · {logoPx}px
                </text>
              </svg>
            </div>
          </div>
        </Cue>
      </div>
    </section>
  )
}
