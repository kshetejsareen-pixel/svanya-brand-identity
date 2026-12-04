import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import { COLLATERAL_PIECES, PRINT_FINISHES } from '../data/brandData.js'
import { CurtainImage, LUX_EASE, SplitLineReveal, TiltCard } from '../components/MotionPrimitives.jsx'

const P_SHARED =
  'M50 13.9A36.1 36.1 0 0 1 13.9 50M86.1 50A36.1 36.1 0 0 1 50 13.9M50 86.1A36.1 36.1 0 0 1 86.1 50M13.9 50A36.1 36.1 0 0 1 50 86.1M50 0L50 13.9M50 86.1L50 100M0 50H13.9M86.1 50H100M38.3 0L61.7 0M38.3 100L61.7 100M0 38.3L0 61.7M100 38.3L100 61.7'

const PATTERNS = [
  {
    id: 'p01',
    code: 'P01',
    name: 'Fretwork',
    sub: 'Flat gold on black · drawn from lobby brass screens',
    d: 'M13.9 13.9L86.1 13.9L86.1 86.1L13.9 86.1Z' + P_SHARED,
  },
  {
    id: 'p02',
    code: 'P02',
    name: 'Circle Lattice',
    sub: 'Flat gold on black · concentric medallion repeat',
    d: 'M13.9 50A36.1 36.1 0 0 1 86.1 50A36.1 36.1 0 0 1 13.9 50Z' + P_SHARED,
  },
]

const PATTERN_MOTIONS = [
  { id: 'sheen', label: '3000K Jali Sheen' },
  { id: 'weave', label: 'Joint Weave' },
  { id: 'drift', label: 'Architectural Drift' },
]

export default function CollateralSection({ picks, onPick, onZoom }) {
  const [activePieceId, setActivePieceId] = useState(COLLATERAL_PIECES[0].id)
  const [tileScale, setTileScale] = useState(0.85)
  const [strokeW, setStrokeW] = useState(1.2)
  const [motionMode, setMotionMode] = useState('sheen')

  const activePiece = COLLATERAL_PIECES.find((p) => p.id === activePieceId) || COLLATERAL_PIECES[0]
  const pickedCount = Object.keys(picks).length

  return (
    <section id="collateral" className="chapter-section">
      <div className="chapter-bleed" aria-hidden="true">
        <img src="./img/r-brass.jpg" alt="" loading="lazy" />
      </div>
      <div className="chapter-inner">
        <div className="section-header-grid">
          <div>
            <ChapterCrest label="Patterns & Collateral" />
            <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 72px)' }}>
              Table to takeaway.
            </SplitLineReveal>
          </div>
          <p className="lead-copy" style={{ marginTop: 0 }}>
            Lattice weaves sampled from the room, real foil and emboss specs, plus interactive collateral options across
            mats, linen, bill jackets, and bags.
          </p>
        </div>

        {/* Interactive Generative Pattern Loom */}
        <div style={{ marginBottom: 60 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 18, marginBottom: 20 }}>
            <div>
              <span className="eyebrow">Generative SVG Pattern Loom</span>
              <h3 className="display-h2" style={{ fontSize: 'clamp(28px, 3vw, 42px)' }}>
                Brand Patterns — P01 &amp; P02
              </h3>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 18 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 11.5, color: 'var(--mute)' }}>
                <span>Density</span>
                <input
                  className="range-gold"
                  style={{ width: 96 }}
                  type="range"
                  min={0.5}
                  max={1.4}
                  step={0.05}
                  value={tileScale}
                  onChange={(e) => setTileScale(Number(e.target.value))}
                />
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 11.5, color: 'var(--mute)' }}>
                <span>Stroke</span>
                <input
                  className="range-gold"
                  style={{ width: 86 }}
                  type="range"
                  min={0.7}
                  max={2.4}
                  step={0.1}
                  value={strokeW}
                  onChange={(e) => setStrokeW(Number(e.target.value))}
                />
              </label>

              <div className="chip-tabs" role="tablist" aria-label="Pattern animation mode">
                {PATTERN_MOTIONS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`chip-tab ${motionMode === m.id ? 'on' : ''}`}
                    onClick={() => setMotionMode(m.id)}
                  >
                    {motionMode === m.id && <motion.span layoutId="pat-mot-pill" className="chip-tab-bg" />}
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pattern-grid">
            {PATTERNS.map((pat, idx) => (
              <div key={pat.id} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className={`pattern-box pat-mode-${motionMode}`} data-cursor="JALI">
                  {motionMode === 'sheen' && (
                    <motion.div
                      className="pattern-jali-sheen"
                      animate={{ x: ['-45%', '145%'] }}
                      transition={{ duration: 7.5, delay: idx * 1.4, repeat: Infinity, ease: 'easeInOut' }}
                      aria-hidden="true"
                    />
                  )}
                  <svg viewBox="0 0 640 400" style={{ width: '100%', height: '100%', position: 'relative', zIndex: 1 }}>
                    <defs>
                      <motion.pattern
                        id={`loom-${pat.id}`}
                        width="100"
                        height="100"
                        patternUnits="userSpaceOnUse"
                        patternTransform={`scale(${tileScale})`}
                        animate={
                          motionMode === 'drift'
                            ? { x: idx === 0 ? [0, 100] : [100, 0] }
                            : { x: 0 }
                        }
                        transition={
                          motionMode === 'drift'
                            ? { duration: 18, repeat: Infinity, ease: 'linear' }
                            : { duration: 0.4 }
                        }
                      >
                        <motion.path
                          d={pat.d}
                          fill="none"
                          stroke="#C9A227"
                          strokeWidth={strokeW}
                          vectorEffect="non-scaling-stroke"
                          initial={{ pathLength: 0, strokeOpacity: 0.55 }}
                          whileInView={{ pathLength: 1 }}
                          animate={
                            motionMode === 'weave'
                              ? { strokeOpacity: [0.35, 0.95, 0.35] }
                              : { strokeOpacity: 0.72 }
                          }
                          viewport={{ once: true, amount: 0.3 }}
                          transition={
                            motionMode === 'weave'
                              ? {
                                  pathLength: { duration: 2.0, delay: idx * 0.2, ease: LUX_EASE },
                                  strokeOpacity: { duration: 4.2, delay: idx * 0.9, repeat: Infinity, ease: 'easeInOut' },
                                }
                              : { duration: 2.0, delay: idx * 0.2, ease: LUX_EASE }
                          }
                        />
                      </motion.pattern>
                    </defs>
                    <rect width="640" height="400" fill={`url(#loom-${pat.id})`} />
                  </svg>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <div>
                    <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.16em', color: 'var(--gold)', marginRight: 10 }}>
                      {pat.code}
                    </span>
                    <span style={{ fontFamily: 'var(--serif)', fontSize: 22, color: 'var(--bone)' }}>{pat.name}</span>
                  </div>
                  <span style={{ fontSize: 12, color: 'var(--mute)' }}>{pat.sub}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive 7-Piece Collateral Selector + Travelling Cropped Arc Dock */}
        <div style={{ paddingTop: 48, borderTop: '1px solid var(--line)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 220px', gap: 28, alignItems: 'center', marginBottom: 24 }}>
            <div>
              <span className="eyebrow">The Seven Pieces · Interactive A / B / C Decision Board</span>
              <h3 className="display-h2" style={{ fontSize: 'clamp(28px, 3.2vw, 46px)' }}>
                {activePiece.num} · {activePiece.name}
              </h3>
              <p className="lead-copy" style={{ fontSize: 14, marginTop: 8 }}>
                {activePiece.spec} — {activePiece.note}
              </p>
              <div style={{ fontSize: 12, color: 'var(--gold-light)', letterSpacing: '0.12em', textTransform: 'uppercase', marginTop: 14 }}>
                Selected: {pickedCount} / {COLLATERAL_PIECES.length} pieces
              </div>
            </div>
            <div style={{ display: 'grid', placeItems: 'center', height: 210 }}>
              <div
                className="mark-dock"
                style={{ width: 200, height: 200 }}
                data-mark-dock="collateral"
                data-dock-mode="arc"
                data-dock-rot="-16"
                data-dock-opacity="0.88"
                data-dock-caption="The arc travels alone"
              >
                <div className="mark-dock-vitrine" />
              </div>
            </div>
          </div>

          <div className="collateral-tabs" role="tablist" aria-label="Collateral pieces">
            {COLLATERAL_PIECES.map((piece) => {
              const isSelectedTab = piece.id === activePiece.id
              const chosen = picks[piece.id]
              return (
                <button
                  key={piece.id}
                  type="button"
                  className={`collateral-tab ${isSelectedTab ? 'on' : ''}`}
                  onClick={() => setActivePieceId(piece.id)}
                >
                  <span style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', color: 'var(--gold)', fontSize: 15 }}>
                    {piece.num}
                  </span>
                  <span>{piece.name}</span>
                  {chosen && (
                    <span
                      style={{
                        padding: '1px 7px',
                        borderRadius: 999,
                        background: 'var(--gold)',
                        color: '#0B0B0B',
                        fontSize: 10,
                        fontWeight: 700,
                      }}
                    >
                      {chosen}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activePiece.id}
              className="abc-grid"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.45, ease: LUX_EASE }}
            >
              {activePiece.options.map((opt) => {
                const isPicked = picks[activePiece.id] === opt.code
                return (
                  <TiltCard
                    key={opt.code}
                    className={`abc-card ${isPicked ? 'picked' : ''}`}
                    cursor={isPicked ? 'SELECTED' : `PICK ${opt.code}`}
                    onClick={() => onPick(activePiece.id, opt.code)}
                  >
                    <CurtainImage src={opt.img} alt={`${activePiece.name} option ${opt.code}`} />
                    <div style={{ padding: '18px 20px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                          <span style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 28, color: 'var(--gold-light)' }}>
                            {opt.code}
                          </span>
                          <span style={{ fontFamily: 'var(--serif)', fontSize: 24, color: 'var(--bone)' }}>
                            {opt.title}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="pill-btn"
                          style={{
                            padding: '5px 12px',
                            borderColor: isPicked ? 'var(--gold-pale)' : undefined,
                            background: isPicked ? 'var(--gold)' : undefined,
                            color: isPicked ? '#0B0B0B' : undefined,
                          }}
                          onClick={(e) => {
                            e.stopPropagation()
                            onZoom({ img: opt.img, title: `${activePiece.name} — Option ${opt.code}: ${opt.title}`, note: opt.desc })
                          }}
                        >
                          Zoom
                        </button>
                      </div>
                      <p style={{ fontSize: 13, color: 'var(--mute)', margin: '8px 0 0' }}>{opt.desc}</p>
                    </div>
                  </TiltCard>
                )
              })}
            </motion.div>
          </AnimatePresence>

          {/* Selection Ledger */}
          <div
            style={{
              marginTop: 24,
              padding: '16px 22px',
              border: '1px solid rgba(201, 162, 39, 0.25)',
              background: 'rgba(15, 14, 11, 0.72)',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px 24px',
              alignItems: 'center',
            }}
          >
            <span className="eyebrow" style={{ fontSize: 10 }}>Your Suite Configuration</span>
            {COLLATERAL_PIECES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActivePieceId(p.id)}
                style={{ fontSize: 12.5, color: picks[p.id] ? 'var(--gold-pale)' : 'var(--mute)' }}
              >
                {p.name}: <b>{picks[p.id] || '—'}</b>
              </button>
            ))}
          </div>
        </div>

        {/* Print Finishes */}
        <div style={{ marginTop: 64, paddingTop: 48, borderTop: '1px solid var(--line)' }}>
          <span className="eyebrow">Print &amp; Material Craft</span>
          <h3 className="display-h2" style={{ fontSize: 'clamp(28px, 3vw, 42px)' }}>
            Print Finishes
          </h3>
          <div className="finishes-grid">
            {PRINT_FINISHES.map((f, idx) => (
              <TiltCard
                key={f.tag}
                cursor="ZOOM"
                style={{ padding: 12 }}
                onClick={() => onZoom({ img: f.img, title: `${f.tag} · ${f.title}`, note: f.note })}
              >
                <CurtainImage src={f.img} alt={f.title} delay={idx * 0.08} />
                <div style={{ paddingTop: 12 }}>
                  <span style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--gold)' }}>
                    {f.tag}
                  </span>
                  <div style={{ fontFamily: 'var(--serif)', fontSize: 20, color: 'var(--bone)', marginTop: 3 }}>
                    {f.title}
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--mute)', margin: '4px 0 0' }}>{f.note}</p>
                </div>
              </TiltCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
