import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import { DESIGN_PHILOSOPHY_PILLARS, HANDSHAKE_BRIDGES } from '../data/brandData.js'
import { Cue, FilmChapterEnvelope, GoldHairline, LUX_EASE, ParallaxBleed, REVEAL_VIEWPORT, SpecularSweep, SplitLineReveal } from '../components/MotionPrimitives.jsx'

export default function ContextSection({ onNext }) {
  const reduce = useReducedMotion()
  const [activeBridgeId, setActiveBridgeId] = useState(HANDSHAKE_BRIDGES[0].id)
  const [haloOn, setHaloOn] = useState(true)
  const [drawKey, setDrawKey] = useState(0)

  const activeBridge = HANDSHAKE_BRIDGES.find((b) => b.id === activeBridgeId) || HANDSHAKE_BRIDGES[0]
  const baseZoom = activeBridge.thumbZoom || 1

  return (
    <section id="context" className="chapter-section">
      <ParallaxBleed src="./img/r-hall.jpg" alt="" />
      <FilmChapterEnvelope className="chapter-inner">
        <header className="context-chapter-header">
          <Cue delay={0.04} y={14}>
            <ChapterCrest label="Design Ethos · Physical to Digital" />
          </Cue>
          <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 72px)', maxWidth: '18ch' }} delay={0.12}>
            First the room. <em className="gold-word">Then every touchpoint.</em>
          </SplitLineReveal>
          <Cue delay={0.18} y={12}>
            <p className="context-header-kicker">
              3D Interior Architecture to Table, Print &amp; Screen
            </p>
          </Cue>
        </header>

        <GoldHairline flush delay={0.22} style={{ margin: '26px 0 8px' }} />

        <div className="editorial-ledger-3">
          {DESIGN_PHILOSOPHY_PILLARS.map((item, idx) => (
            <motion.article
              key={item.num}
              className="ledger-col"
              initial={reduce ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={REVEAL_VIEWPORT}
              transition={{ duration: 0.68, delay: 0.1 + idx * 0.1, ease: LUX_EASE }}
            >
              <span className="eyebrow" style={{ marginBottom: 10 }}>{item.num}</span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </motion.article>
          ))}
        </div>

        <Cue delay={0.16} y={18} className="handshake-bridge">
          <div className="handshake-bridge-head">
            <div>
              <span className="eyebrow" style={{ marginBottom: 6 }}>The Handshake · Room to Touchpoint</span>
              <p className="handshake-bridge-sub">
                Select a material to trace how the room translates to table and screen.
              </p>
            </div>
            <div className="chip-tabs" role="tablist" aria-label="Physical to digital material threads">
              {HANDSHAKE_BRIDGES.map((bridge) => {
                const isOn = activeBridge.id === bridge.id
                return (
                  <button
                    key={bridge.id}
                    type="button"
                    role="tab"
                    aria-selected={isOn}
                    className={`chip-tab ${isOn ? 'on' : ''}`}
                    onClick={() => setActiveBridgeId(bridge.id)}
                    data-cursor="Thread"
                  >
                    {isOn && (
                      <motion.span
                        layoutId="handshake-tab-pill"
                        className="chip-tab-bg"
                        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      />
                    )}
                    <span>{bridge.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="handshake-studio-stage">
            <div className="handshake-visual-stage">
              <div className="handshake-active-frame">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeBridge.id}
                    className="handshake-active-media"
                    initial={reduce ? false : { opacity: 0, clipPath: 'inset(10% 8% 10% 8%)' }}
                    animate={{
                      opacity: 1,
                      clipPath: reduce ? undefined : 'inset(0% 0% 0% 0%)',
                    }}
                    exit={reduce ? undefined : { opacity: 0 }}
                    transition={{ duration: 0.56, ease: LUX_EASE }}
                  >
                    <motion.img
                      src={activeBridge.img}
                      alt={activeBridge.surface}
                      initial={reduce ? false : { scale: baseZoom * 1.07 }}
                      animate={{ scale: baseZoom }}
                      transition={{ duration: 0.95, ease: LUX_EASE }}
                      style={
                        activeBridge.thumbZoom || activeBridge.thumbFocus
                          ? { transformOrigin: activeBridge.thumbFocus || '50% 50%' }
                          : undefined
                      }
                    />
                    <SpecularSweep active={!reduce} delay={0.1} />
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="handshake-active-caption">
                <div className="handshake-active-meta">
                  <span
                    className="handshake-active-dot"
                    style={{ background: activeBridge.id === 'brass' ? 'var(--metal)' : activeBridge.hex }}
                  />
                  <div className="handshake-active-title">{activeBridge.surface}</div>
                </div>
                <span className="handshake-active-code">
                  {activeBridge.label} · {activeBridge.hex}
                </span>
              </div>
            </div>

            <div className="handshake-unified-card">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeBridge.id}
                  className="handshake-unified-list"
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease: LUX_EASE }}
                >
                  <div className="handshake-unified-row">
                    <span className="eyebrow">01 · In the Room</span>
                    <p className="handshake-node-copy">{activeBridge.physical}</p>
                  </div>

                  <div className="handshake-unified-row">
                    <span className="eyebrow">02 · On the Table</span>
                    <p className="handshake-node-copy">{activeBridge.tactile}</p>
                  </div>

                  <div className="handshake-unified-row">
                    <span className="eyebrow">03 · On Screen</span>
                    <p className="handshake-node-copy">{activeBridge.digital}</p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </Cue>

        {/* The Entrance — Full-Width Animated Architectural CAD Blueprint */}
        <Cue delay={0.12} y={24} className="entrance-grid">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, marginBottom: 18 }}>
            <div>
              <span className="eyebrow">Architectural Elevation · Façade Spec</span>
              <h3 className="display-h2" style={{ fontSize: 'clamp(28px, 3.2vw, 44px)' }}>
                The Entrance Wall
              </h3>
              <p className="lead-copy" style={{ fontSize: 14, marginTop: 6 }}>
                At the doorway, solid 3–5 mm PVD steel is halo-lit along dark fluted timber.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                className="pill-btn"
                data-cursor="LED"
                onClick={() => setHaloOn((v) => !v)}
              >
                {haloOn ? 'Halo: ON' : 'Halo: OFF'}
              </button>
              <button
                type="button"
                className="pill-btn"
                data-cursor="Draft"
                onClick={() => setDrawKey((k) => k + 1)}
              >
                Redraw Blueprint
              </button>
            </div>
          </div>

          <div className="blueprint-frame">
            <svg key={drawKey} viewBox="0 0 2000 956" aria-label="Entrance elevation drawing">
              <defs>
                <pattern id="bp-flute" width="12" height="10" patternUnits="userSpaceOnUse">
                  <path d="M6 0V10" stroke="rgba(212, 175, 55,.16)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect x="92" y="183" width="1866" height="674" fill="url(#bp-flute)" />
              <motion.g
                fill="none"
                stroke="#D4AF37"
                strokeWidth="1.4"
                vectorEffect="non-scaling-stroke"
                initial={{ pathLength: 0, opacity: 0.2 }}
                whileInView={{ pathLength: 1, opacity: 1 }}
                viewport={REVEAL_VIEWPORT}
                transition={{ duration: 2.2, ease: LUX_EASE }}
              >
                <motion.rect
                  x="92" y="42" width="1866" height="833"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={REVEAL_VIEWPORT}
                  transition={{ duration: 1.6, ease: LUX_EASE }}
                />
                <motion.path
                  d="M92 78H1958M92 183H1958M92 857H484M1006 857H1958"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={REVEAL_VIEWPORT}
                  transition={{ duration: 1.8, delay: 0.2, ease: LUX_EASE }}
                />
                <path d="M92 187H1958" stroke="#E3C46A" strokeOpacity=".5" />
                <rect x="484" y="259" width="522" height="616" fill="#0B0B0B" />
                <motion.path
                  d="M484 295H1006M546 295V875M553 295V875M580 295V875M908 295V875M935 295V875M942 295V875"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={REVEAL_VIEWPORT}
                  transition={{ duration: 1.8, delay: 0.4, ease: LUX_EASE }}
                />
                <rect x="610" y="320" width="272" height="545" strokeOpacity=".45" />
                <motion.path
                  d="M665 770V430A42 42 0 0 1 713 385A34 34 0 0 1 779 385A42 42 0 0 1 827 430V770A42 42 0 0 1 779 815A34 34 0 0 1 713 815A42 42 0 0 1 665 770Z"
                  strokeWidth="8"
                  strokeOpacity=".28"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={REVEAL_VIEWPORT}
                  transition={{ duration: 2.0, delay: 0.55, ease: LUX_EASE }}
                />
                <path d="M746 330V860M610 590H880" />
                <circle cx="746" cy="590" r="20" fill="#0B0B0B" />
                <rect x="507" y="513" width="15" height="147" />
                <rect x="967" y="513" width="15" height="147" />
              </motion.g>
              <g fill="none" stroke="rgba(236,229,216,.45)" strokeWidth="1" vectorEffect="non-scaling-stroke">
                <path d="M92 360H484M1006 360H1150M1402 360H1958M1006 440H1150M1150 290H1402M585 908H905M40 42V875M78 183V875M1792 78V183M1438 316V568M1474 316V875M1138 568V875" />
                <path d="M0 875H2000" stroke="rgba(236,229,216,.6)" />
              </g>
              <g style={{ fontFamily: 'var(--sans)', fontSize: 15, fill: 'rgba(236,229,216,0.75)', letterSpacing: '0.06em' }}>
                <text x="288" y="348" textAnchor="middle">5'-5"</text>
                <text x="1680" y="348" textAnchor="middle">13'-2"</text>
                <text x="1078" y="428" textAnchor="middle">2'-0"</text>
                <text x="1276" y="278" textAnchor="middle">3'-6"</text>
                <text x="745" y="935" textAnchor="middle">4'-6" leaf</text>
                <text x="30" y="470" textAnchor="middle" transform="rotate(-90 30 470)">11'-0"</text>
                <text x="1428" y="442" textAnchor="middle" transform="rotate(-90 1428 442)">3'-6"</text>
                <text x="1490" y="640" textAnchor="middle" transform="rotate(-90 1490 640)">7'-9" AFF</text>
              </g>
            </svg>

            <div className={`blueprint-logo-mount ${haloOn ? 'halo-on' : ''}`}>
              <div className="mask-el m-lockup lus-surface" />
            </div>
          </div>

          <ul className="spec-table">
            <li>Material<span>Gold PVD steel</span></li>
            <li>Cut<span>3–5 mm cut-out letters &amp; arc</span></li>
            <li>Lighting<span>Halo-lit, warm LED</span></li>
            <li>Stand-off<span>30–40 mm from fluted wall</span></li>
            <li>Position<span>2'-0" right of door frame</span></li>
            <li>Scale<span>3'-6" × 3'-6" centred at 6'-0" AFF</span></li>
          </ul>
        </Cue>

        {onNext && (
          <Cue delay={0.2} y={12} className="stage-next-row">
            <button type="button" className="stage-sun-next" onClick={onNext} data-cursor="Next Act">
              <span className="stage-cue-pin" />
              <span>Follow to Purpose, Mission &amp; Vision ↓</span>
            </button>
          </Cue>
        )}
      </FilmChapterEnvelope>
    </section>
  )
}
