import { useState } from 'react'
import { motion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import DockedMark from '../components/DockedMark.jsx'
import { ROOM_SURFACES } from '../data/brandData.js'
import { CurtainImage, Cue, LUX_EASE, SplitLineReveal, TiltCard } from '../components/MotionPrimitives.jsx'

export default function ContextSection() {
  const [activeTone, setActiveTone] = useState(null)
  const [haloOn, setHaloOn] = useState(true)
  const [drawKey, setDrawKey] = useState(0)

  return (
    <section id="context" className="chapter-section">
      <div className="chapter-bleed" aria-hidden="true">
        <img src="./img/r-hall.jpg" alt="" loading="lazy" />
      </div>
      <div className="chapter-inner">
        <div className="section-header-grid">
          <div>
            <Cue delay={0.04} y={14}>
              <ChapterCrest label="Materials & Entrance" />
            </Cue>
            <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 72px)' }} delay={0.12}>
              Sampled from the room.
            </SplitLineReveal>
          </div>
          <Cue delay={0.22} y={16}>
            <p className="lead-copy" style={{ marginTop: 0 }}>
              Every tone comes straight from physical materials in the dining room — fluted black timber, brushed brass,
              warm limestone plaster, oxblood lacquer, and cognac leather.
            </p>
          </Cue>
        </div>

        {/* Sticky Split: 6 Room Surfaces + Travelling Arc Dock */}
        <div className="sticky-split flip">
          <div className="room-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
            {ROOM_SURFACES.map((s, idx) => {
              const isHovered = activeTone === s.tone
              return (
                <TiltCard
                  key={s.tone}
                  cursor="SAMPLE"
                  maxTilt={5}
                  style={{ padding: 14 }}
                >
                  <div
                    onPointerEnter={() => setActiveTone(s.tone)}
                    onPointerLeave={() => setActiveTone(null)}
                  >
                    <CurtainImage src={s.img} alt={s.room} delay={idx * 0.06} />
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 14 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <motion.span
                          animate={{ scale: isHovered ? 1.35 : 1 }}
                          style={{
                            width: 14,
                            height: 14,
                            borderRadius: '50%',
                            background: s.tone === 'Gold' ? 'var(--metal)' : s.hex,
                            border: '1px solid rgba(236,229,216,0.35)',
                            display: 'inline-block',
                          }}
                        />
                        <span style={{ fontSize: 12.5, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--gold-light)' }}>
                          {s.tone}
                        </span>
                      </div>
                      <span style={{ fontSize: 12.5, color: 'var(--mute)', fontVariantNumeric: 'tabular-nums' }}>
                        {s.hex}
                      </span>
                    </div>
                    <div style={{ fontFamily: 'var(--serif)', fontSize: 22, color: 'var(--bone)', marginTop: 4 }}>
                      {s.room}
                    </div>
                    <p style={{ fontSize: 12.5, color: 'var(--mute)', margin: '4px 0 0' }}>{s.note}</p>
                  </div>
                </TiltCard>
              )
            })}
          </div>

          <div className="sticky-dock-col">
            <div id="context-stage-dock" className="mark-dock">
              <div className="mark-dock-vitrine" />
              <DockedMark id="context-docked-mark" mode="arc" caption="The arc sampled from the room" />
            </div>
          </div>
        </div>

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
                  data-cursor="DRAFT"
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

            <ul className="spec-table">
              <li>Material<span>Brushed brass / gold PVD steel</span></li>
              <li>Cut<span>3–5 mm cut-out letters &amp; arc</span></li>
              <li>Lighting<span>Halo-lit, 3000K warm LED</span></li>
              <li>Stand-off<span>30–40 mm from fluted wall</span></li>
              <li>Position<span>2'-0" right of door frame</span></li>
              <li>Scale<span>3'-6" × 3'-6" centred at 6'-0" AFF</span></li>
            </ul>
          </div>

          <div>
            <CurtainImage src="./img/r-entrance.jpg" alt="Entrance lobby inside the door" />
            <p className="lead-copy" style={{ fontSize: 14, marginTop: 18 }}>
              The first time a guest sees the mark, it is cut from solid metal — mounted on the dark fluted wall beside
              the door and lit from behind so the flutes glow warm after dusk.
            </p>
            <div style={{ marginTop: 22 }}>
              <CurtainImage src="./img/arc-sculpture.jpg" alt="Lit brass sculpture inside Svanya" delay={0.15} />
              <div style={{ fontSize: 12.5, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--gold)', marginTop: 10 }}>
                Interior Focal · Lit Brass Sculpture
              </div>
            </div>
          </div>
        </Cue>
      </div>
    </section>
  )
}
