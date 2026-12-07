import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import DockedMark from '../components/DockedMark.jsx'
import { CUSPED_DIAMOND_D } from '../components/PatternSystem.jsx'
import { DESIGN_PHILOSOPHY_PILLARS, HANDSHAKE_BRIDGES, ROOM_SURFACES } from '../data/brandData.js'
import { CurtainImage, Cue, GoldHairline, LUX_EASE, SplitLineReveal } from '../components/MotionPrimitives.jsx'

export default function ContextSection({ onNext }) {
  const reduce = useReducedMotion()
  const [activeSurfaceTone, setActiveSurfaceTone] = useState(ROOM_SURFACES[0].tone)
  const [activeBridgeId, setActiveBridgeId] = useState(HANDSHAKE_BRIDGES[0].id)
  const [haloOn, setHaloOn] = useState(true)
  const [drawKey, setDrawKey] = useState(0)

  const activeBridge = HANDSHAKE_BRIDGES.find((b) => b.id === activeBridgeId) || HANDSHAKE_BRIDGES[0]
  const activeSurface = ROOM_SURFACES.find((s) => s.tone === activeSurfaceTone) || ROOM_SURFACES[0]

  const selectBridge = (bridge) => {
    setActiveBridgeId(bridge.id)
    if (!bridge.tones.includes(activeSurfaceTone)) {
      setActiveSurfaceTone(bridge.tones[0])
    }
  }

  const selectSurface = (surface) => {
    setActiveSurfaceTone(surface.tone)
    const match = HANDSHAKE_BRIDGES.find((b) => b.tones.includes(surface.tone))
    if (match) setActiveBridgeId(match.id)
  }

  return (
    <section id="context" className="chapter-section">
      <div className="chapter-bleed" aria-hidden="true">
        <img src="./img/r-hall.jpg" alt="" loading="lazy" />
      </div>
      <div className="chapter-inner">
        <header className="context-chapter-header">
          <Cue delay={0.04} y={14}>
            <ChapterCrest label="Design Philosophy · Physical to Digital" />
          </Cue>
          <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 72px)', maxWidth: '18ch' }} delay={0.12}>
            First the room. <em className="gold-word">Then every touchpoint.</em>
          </SplitLineReveal>
          <Cue delay={0.18} y={12}>
            <p className="context-header-kicker">
              Material Architecture · Space to Every Touchpoint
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
              viewport={{ once: true, amount: 0.2 }}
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
              <span className="eyebrow" style={{ marginBottom: 6 }}>The Handshake · Space to Every Touchpoint</span>
              <p className="handshake-bridge-sub">
                Select any material thread — or tap any of the six client renders — to see how the room translates onto
                table, print, and screen.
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
                    onClick={() => selectBridge(bridge)}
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
                    key={activeSurface.tone}
                    className="handshake-active-media"
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={reduce ? undefined : { opacity: 0 }}
                    transition={{ duration: 0.32, ease: LUX_EASE }}
                  >
                    <img
                      src={activeSurface.img}
                      alt={activeSurface.room}
                      style={
                        activeSurface.zoom
                          ? {
                              transform: `scale(${activeSurface.zoom})`,
                              transformOrigin: activeSurface.focus || '50% 50%',
                            }
                          : undefined
                      }
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="handshake-active-caption">
                <div className="handshake-active-meta">
                  <span
                    className="handshake-active-dot"
                    style={{ background: activeSurface.tone === 'Gold' ? 'var(--metal)' : activeSurface.hex }}
                  />
                  <div>
                    <div className="handshake-active-title">{activeSurface.room}</div>
                    <p className="handshake-active-note">{activeSurface.note}</p>
                  </div>
                </div>
                <span className="handshake-active-code">
                  {activeSurface.tone} · {activeSurface.hex}
                </span>
              </div>

              <div className="handshake-thumb-strip" role="listbox" aria-label="Six client renders">
                {ROOM_SURFACES.map((s) => {
                  const isSelected = activeSurface.tone === s.tone
                  const isThreadMatch = activeBridge.tones.includes(s.tone)
                  return (
                    <button
                      key={s.tone}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      className={`handshake-thumb-tile ${isSelected ? 'is-active' : ''} ${isThreadMatch ? 'is-thread-match' : ''}`}
                      onClick={() => selectSurface(s)}
                      data-cursor="Sample"
                    >
                      <span className="handshake-thumb-media">
                        <img
                          src={s.img}
                          alt={s.room}
                          loading="lazy"
                          style={
                            s.zoom
                              ? {
                                  transform: `scale(${s.zoom})`,
                                  transformOrigin: s.focus || '50% 50%',
                                }
                              : undefined
                          }
                        />
                      </span>
                      <span className="handshake-thumb-foot">
                        <span
                          className="handshake-thumb-dot"
                          style={{ background: s.tone === 'Gold' ? 'var(--metal)' : s.hex }}
                        />
                        <span className="handshake-thumb-name">{s.room} · {s.tone}</span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="handshake-spec-stack">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeBridge.id}
                  className="handshake-spec-stack-inner"
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease: LUX_EASE }}
                >
                  <div className="handshake-node is-physical">
                    <span className="eyebrow" style={{ marginBottom: 10 }}>01 · Physical Render</span>
                    <div className="handshake-swatch-line">
                      <span
                        className="handshake-swatch-dot"
                        style={{ background: activeBridge.id === 'brass' ? 'var(--metal)' : activeBridge.hex }}
                      />
                      <span className="handshake-hex">{activeBridge.hex}</span>
                    </div>
                    <div className="handshake-surface-title">{activeBridge.surface}</div>
                    <p className="handshake-node-copy" style={{ marginTop: 8 }}>{activeBridge.physical}</p>
                  </div>

                  <div className="handshake-axis handshake-axis-horizontal" aria-hidden="true">
                    <span className="handshake-axis-line" />
                    <svg viewBox="0 0 100 100" className="handshake-axis-diamond">
                      <path d={CUSPED_DIAMOND_D} fill="none" stroke="currentColor" strokeWidth="4.2" />
                    </svg>
                    <span className="handshake-axis-label">Handshake</span>
                    <span className="handshake-axis-line" />
                  </div>

                  <div className="handshake-node">
                    <span className="eyebrow" style={{ marginBottom: 10 }}>02 · Tactile &amp; Table</span>
                    <h4 className="handshake-node-title">Menu, Linen &amp; Brigade</h4>
                    <p className="handshake-node-copy">{activeBridge.tactile}</p>
                  </div>

                  <div className="handshake-node">
                    <span className="eyebrow" style={{ marginBottom: 10 }}>03 · Digital &amp; Screen</span>
                    <h4 className="handshake-node-title">UI, Lustre &amp; Palette</h4>
                    <p className="handshake-node-copy">{activeBridge.digital}</p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </Cue>

        {/* The Entrance — Animated Architectural CAD Blueprint */}
        <Cue delay={0.12} y={24} className="entrance-grid">
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, marginBottom: 18 }}>
              <div>
                <span className="eyebrow">Architectural Elevation · Façade Spec</span>
                <h3 className="display-h2" style={{ fontSize: 'clamp(28px, 3.2vw, 44px)' }}>
                  The Entrance Wall
                </h3>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="pill-btn"
                  data-cursor="3000K LED"
                  onClick={() => setHaloOn((v) => !v)}
                >
                  {haloOn ? '3000K Halo: ON' : '3000K Halo: OFF'}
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
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 2.2, ease: LUX_EASE }}
                >
                  <motion.rect
                    x="92" y="42" width="1866" height="833"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.6, ease: LUX_EASE }}
                  />
                  <motion.path
                    d="M92 78H1958M92 183H1958M92 857H484M1006 857H1958"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.8, delay: 0.2, ease: LUX_EASE }}
                  />
                  <path d="M92 187H1958" stroke="#E3C46A" strokeOpacity=".5" />
                  <rect x="484" y="259" width="522" height="616" fill="#0B0B0B" />
                  <motion.path
                    d="M484 295H1006M546 295V875M553 295V875M580 295V875M908 295V875M935 295V875M942 295V875"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.8, delay: 0.4, ease: LUX_EASE }}
                  />
                  <rect x="610" y="320" width="272" height="545" strokeOpacity=".45" />
                  <motion.path
                    d="M665 770V430A42 42 0 0 1 713 385A34 34 0 0 1 779 385A42 42 0 0 1 827 430V770A42 42 0 0 1 779 815A34 34 0 0 1 713 815A42 42 0 0 1 665 770Z"
                    strokeWidth="8"
                    strokeOpacity=".28"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true }}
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

            <div className="blueprint-footer-split">
              <ul className="spec-table context-spec-table">
                <li>Material<span>Brushed brass / gold PVD steel</span></li>
                <li>Cut<span>3–5 mm cut-out letters &amp; arc</span></li>
                <li>Lighting<span>Halo-lit, 3000K warm LED</span></li>
                <li>Stand-off<span>30–40 mm from fluted wall</span></li>
                <li>Position<span>2'-0" right of door frame</span></li>
                <li>Scale<span>3'-6" × 3'-6" centred at 6'-0" AFF</span></li>
              </ul>

              <div className="context-blueprint-dock-slot">
                <div id="context-stage-dock" className="mark-dock" style={{ width: 184, height: 184 }}>
                  <div className="mark-dock-vitrine" />
                  <DockedMark id="context-docked-mark" mode="arc" caption="The arc sampled from the room" />
                </div>
              </div>
            </div>
          </div>

          <div>
            <CurtainImage src="./img/r-entrance.jpg" alt="Entrance lobby inside the door" />
            <p className="lead-copy" style={{ fontSize: 14, marginTop: 18 }}>
              The first time a guest sees the mark, it is cut from solid metal — mounted on the dark fluted wall beside
              the door and lit from behind so the flutes glow warm after dusk.
            </p>
            <div style={{ marginTop: 22 }}>
              <CurtainImage src="./img/arc-sculpture.jpg" alt="Lit brass sculpture inside Svanya" delay={0.15} />
              <div style={{ fontSize: 14, letterSpacing: '0.03em', textTransform: 'none', color: 'var(--label-stone)', marginTop: 10 }}>
                Interior Focal · Lit Brass Sculpture
              </div>
            </div>
          </div>
        </Cue>

        {onNext && (
          <Cue delay={0.2} y={12} className="stage-next-row">
            <button type="button" className="stage-sun-next" onClick={onNext} data-cursor="Next Act">
              <span className="stage-cue-pin" />
              <span>Follow to Purpose, Mission &amp; Vision ↓</span>
            </button>
          </Cue>
        )}
      </div>
    </section>
  )
}
