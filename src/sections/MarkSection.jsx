import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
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
  const [logoPx, setLogoPx] = useState(180)

  const belowMinimum = logoPx < 120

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
            <div style={{ marginTop: 28, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)' }}>
              {[
                { k: 'Aspect', v: '1020 : 1007' },
                { k: 'Gap Angle', v: '2 o’clock' },
                { k: 'Clear Space', v: 'x = ½ mark' },
              ].map((s, idx) => (
                <div
                  key={s.k}
                  style={{
                    padding: '16px 14px 16px ' + (idx === 0 ? '0' : '16px'),
                    borderLeft: idx > 0 ? '1px solid var(--line)' : 'none',
                  }}
                >
                  <div style={{ fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--gold)' }}>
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
          <div className="anatomy-visual" data-cursor="ANATOMY">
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
                <div className="mask-el m-wname lus-surface" />
              </motion.div>
              {/* Descriptor layer */}
              <motion.div
                className="pa-inner-fit"
                animate={{ opacity: activePart.maskFilter[2] }}
                transition={{ duration: 0.45, ease: LUX_EASE }}
              >
                <div className="mask-el m-desc lus-surface" />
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
                  data-cursor="ISOLATE"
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
        <div style={{ marginTop: 64, paddingTop: 52, borderTop: '1px solid var(--line)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20 }}>
            <div>
              <span className="eyebrow">Three Approved Forms &amp; Colourways</span>
              <h3 className="display-h2" style={{ fontSize: 'clamp(30px, 3.2vw, 46px)' }}>
                Preview on brand grounds
              </h3>
            </div>
            <div className="chip-tabs">
              {SURFACES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`chip-tab ${surface.id === s.id ? 'on' : ''}`}
                  onClick={() => setSurface(s)}
                >
                  {surface.id === s.id && <motion.span layoutId="surface-pill" className="chip-tab-bg" />}
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="forms-cards">
            {[
              {
                num: 'Primary Lockup',
                title: 'Arc, name and descriptor',
                spec: 'Covers, signage, menus · Min 25 mm / 120 px.',
                imgs: {
                  gold: './logos/01. Logo - Mark x Type - Lustre Gold.png',
                  black: './logos/01. Logo - Mark x Type - Black.png',
                  white: './logos/01. Logo - Mark x Type - White.png',
                },
              },
              {
                num: 'Standalone Mark',
                title: 'The arc alone',
                spec: 'Only where Svanya is already named · Min 25 mm.',
                imgs: {
                  gold: './logos/02. Logo - Mark (Stroke) - Lustre Gold.png',
                  black: './logos/02. Logo - Mark (Stroke) - Black.png',
                  white: './logos/02. Logo - Mark (Stroke) - White.png',
                },
              },
              {
                num: 'Wordmark Lockup',
                title: 'Name and descriptor',
                spec: 'Horizontal trims & headers · Min 30 mm / 140 px.',
                imgs: {
                  gold: './logos/03. Logo - Type - Lustre Gold.png',
                  black: './logos/03. Logo - Type - Black.png',
                  white: './logos/03. Logo - Type - White.png',
                },
              },
            ].map((item) => (
              <TiltCard
                key={item.num}
                cursor="PREVIEW"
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
                  <motion.img
                    key={`${item.num}-${surface.fg}`}
                    src={item.imgs[surface.fg]}
                    alt={item.title}
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4 }}
                    style={{ maxHeight: 178, maxWidth: '84%', width: 'auto', height: 'auto', objectFit: 'contain' }}
                  />
                </div>
                <div style={{ padding: '18px 22px' }}>
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                      color: surface.id === 'bone' ? '#8A5327' : 'var(--gold)',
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
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 10 }}>
                <span style={{ color: 'var(--gold-light)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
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
            style={{
              height: 360,
              display: 'grid',
              placeItems: 'center',
              background: '#070707',
              border: '1px solid var(--line)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <motion.div
              animate={{
                padding: logoPx * 0.25,
                borderColor: belowMinimum ? 'rgba(220, 70, 70, 0.8)' : 'rgba(212, 175, 55, 0.7)',
              }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
              style={{
                border: '1px dashed rgba(212, 175, 55, 0.7)',
                position: 'relative',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  top: 4,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  fontFamily: 'var(--serif)',
                  fontStyle: 'italic',
                  fontSize: 15,
                  color: belowMinimum ? '#ff8a8a' : 'var(--gold)',
                }}
              >
                x = {Math.round(logoPx * 0.5)}px
              </span>
              <div style={{ width: logoPx, aspectRatio: '1020/1007', border: '1px solid rgba(236,229,216,0.12)' }}>
                <div className={`mask-el ${belowMinimum ? 'm-mark' : 'm-lockup'} lus-surface`} />
              </div>
            </motion.div>
          </div>
        </Cue>
      </div>
    </section>
  )
}
