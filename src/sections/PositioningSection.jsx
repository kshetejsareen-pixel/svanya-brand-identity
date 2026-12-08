import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import DockedMark from '../components/DockedMark.jsx'
import { CornerJaliAura } from '../components/PatternSystem.jsx'
import { Cue, FilmChapterEnvelope, GoldHairline, RevealCard, SpecularSweep, SplitLineReveal, LUX_EASE } from '../components/MotionPrimitives.jsx'
import { HERO_QUESTIONS, PERSONALITY_TRAITS } from '../data/brandData.js'

const ROOM_ANCHORS = [
  {
    num: '01',
    label: 'Room Scale',
    value: '82–84 Covers',
    note: 'Calibrated pacing across every table',
    tone: 'umber',
  },
  {
    num: '02',
    label: 'Culinary First',
    value: 'Open-Fire Kitchen',
    note: 'Unseen dishes finished live on flame',
    tone: 'forest',
    badge: 'City First',
  },
  {
    num: '03',
    label: 'Bar First',
    value: 'Craft Cocktail Bar',
    note: 'Vizianagaram’s first high-end cocktails',
    tone: 'burgundy',
    badge: 'City First',
  },
  {
    num: '04',
    label: 'Established',
    value: 'Svanya · Est. 2026',
    note: 'Anchored by twenty years of SVN trust',
    tone: 'umber',
  },
]

const CITY_FIRST_PILLARS = [
  {
    id: 'cuisine',
    num: '01',
    eyebrow: '01 · Unseen on Any City Menu',
    badge: 'Culinary First',
    tone: 'forest',
    headline: 'Plates the city travelled for — now fired at home.',
    lead: 'From truffle cream-cheese dumplings and sushi rolls to crust-sealed dum handis and Avakai biryani, every course breaks local habit.',
    notes: [
      { k: 'Live Fire & Dum', v: 'Tandoor skewers blister to order beside slow-cooked copper dum vessels.' },
      { k: 'Unseen Palate', v: 'Avocado cucumber maki, har gow, and Ulavacharu biryani share one table.' },
      { k: 'Table Pacing', v: 'Twenty-two minutes set for fresh dum; breads arrive hot course by course.' },
    ],
    proofs: ['Avakai & Ulavacharu Biryani', 'Maki & Truffle Dumplings', 'Open-Fire Tandoor'],
    plates: [
      {
        id: 'dum',
        tab: '01 · Live Dum',
        src: './img/m-d4-dum.jpg',
        alt: 'Copper dum handi and regional biryanis plated for Svanya in Vizianagaram',
        fit: 'cover',
        caption: 'Crust-sealed copper dum handis and brass service brought straight to table.',
      },
      {
        id: 'starters',
        tab: '02 · New Plates',
        src: './world/menu-food-05.jpg',
        alt: 'Svanya Food Book Starters spread showing avocado maki, tempura rolls, and truffle dumplings',
        fit: 'contain',
        caption: 'Food Book spread: Avocado Maki, Tempura Rolls, and Truffle Cream Cheese Dumplings.',
      },
      {
        id: 'room',
        tab: '03 · The Room',
        src: './world/space-kitchen.jpg',
        alt: 'Svanya dining room with origami crane ceiling, PVD brass jali screen, and emerald bar',
        fit: 'cover',
        caption: 'Eighty-four covers beneath halo brass fretwork and open-sightline service.',
      },
    ],
  },
  {
    id: 'cocktails',
    num: '02',
    eyebrow: '02 · Vizianagaram’s First Craft Bar',
    badge: 'Bar First',
    tone: 'burgundy',
    headline: 'High-end craft cocktails poured in Vizianagaram for the first time.',
    lead: 'Built around botanical infusions, wine spritzes, and clear crystal ice — served on brushed brass salvers at the emerald bar.',
    notes: [
      { k: 'First Craft List', v: 'Valley Rosé Cooler, York Blanc Spritz, and Mango & Chardonnay Fizz built fresh.' },
      { k: 'Bar Theatre', v: 'Cut crystal glassware, clear ice blocks, and infusions shaken in open sightlines.' },
      { k: 'After-Dusk Ritual', v: 'Burgundy Beverage Books, weighted arc coasters, and brass salver pours after dusk.' },
    ],
    proofs: ['City’s First Craft Bar', 'Wine & Beer Cocktails', 'Brass Salver Service'],
    plates: [
      {
        id: 'salver',
        tab: '01 · Craft Pour',
        src: './world/tbl-salver-a.jpg',
        alt: 'Two coupe craft cocktails on Svanya brushed brass arc salver before the backbar',
        fit: 'cover',
        caption: 'Coupe cocktails served on Svanya’s brushed brass arc salver before the backbar.',
      },
      {
        id: 'crystal',
        tab: '02 · Glass & Ice',
        src: './img/c-coa-a.jpg',
        alt: 'Cut crystal rocks glass resting on Svanya gold brushstroke leather coaster',
        fit: 'cover',
        caption: 'Cut crystal rocks glassware resting on weighted matte-black arc coasters.',
      },
      {
        id: 'ledger',
        tab: '03 · Bar Book',
        src: './world/menu-bar-04.jpg',
        alt: 'Svanya Beverage Book page listing Wine and Beer Cocktails',
        fit: 'contain',
        caption: 'Beverage Book opener: Valley Rosé Cooler, York Blanc Spritz, and Mango & Chardonnay Fizz.',
      },
    ],
  },
]

export default function PositioningSection({ onNext }) {
  const [selectedQ, setSelectedQ] = useState('A')
  const [userLocked, setUserLocked] = useState(false)
  const [activePlates, setActivePlates] = useState({
    cuisine: 'dum',
    cocktails: 'salver',
  })
  const arenaRef = useRef(null)
  const inView = useInView(arenaRef, { amount: 0.18 })
  const reduce = useReducedMotion()
  const isCycling = inView && !reduce && !userLocked
  const currentQ = HERO_QUESTIONS.find((q) => q.id === selectedQ) || HERO_QUESTIONS[0]

  useEffect(() => {
    if (!isCycling) return undefined
    const timer = window.setInterval(() => {
      setSelectedQ((prev) => {
        const idx = HERO_QUESTIONS.findIndex((q) => q.id === prev)
        const nextIdx = idx >= 0 ? (idx + 1) % HERO_QUESTIONS.length : 0
        return HERO_QUESTIONS[nextIdx].id
      })
    }, 4600)
    return () => window.clearInterval(timer)
  }, [isCycling])

  const selectPlate = (pillarId, plateId) => {
    setActivePlates((prev) => ({ ...prev, [pillarId]: plateId }))
  }

  const cyclePlate = (pillar) => {
    const currentId = activePlates[pillar.id] || pillar.plates[0].id
    const idx = pillar.plates.findIndex((p) => p.id === currentId)
    const next = pillar.plates[(idx + 1) % pillar.plates.length]
    selectPlate(pillar.id, next.id)
  }

  return (
    <section id="positioning" className="chapter-section positioning-dedicated-section">
      <div className="positioning-umber-bg" aria-hidden="true" />
      <CornerJaliAura pattern="p01" corner="tr" />
      <FilmChapterEnvelope className="chapter-inner">
        <div className="section-header-grid">
          <div>
            <Cue delay={0.04} y={14}>
              <ChapterCrest label="Market Position" />
            </Cue>
            <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 72px)' }} delay={0.12}>
              The table Vizianagaram <em className="gold-word">chooses first</em>.
            </SplitLineReveal>
          </div>
          <Cue delay={0.22} y={16}>
            <p className="lead-copy" style={{ marginTop: 0 }}>
              Unseen Modern Indian plates and Vizianagaram’s first craft cocktail bar — anchored by twenty years of SVN trust.
            </p>
          </Cue>
        </div>

        {/* Museum-Plinth Room Coordinates + Smoked Brass Dock */}
        <div className="pos-top-runway">
          <div className="pos-dock-col">
            <div id="positioning-stage-dock" className="mark-dock" style={{ width: 236, height: 236 }}>
              <div className="mark-dock-vitrine" />
              <DockedMark id="positioning-docked-mark" mode="full" caption="The Room Position" />
            </div>
          </div>

          <div className="pos-plinths-grid">
            {ROOM_ANCHORS.map((item, idx) => (
              <RevealCard
                key={item.num}
                delay={0.1 + idx * 0.07}
                className={`pos-ledger-item pos-plinth-card is-tone-${item.tone}`}
              >
                <div className="pos-plinth-head">
                  <div className="pos-plinth-meta">
                    <span className="pos-plinth-num">{item.num}</span>
                    <span className="pos-fact-label">{item.label}</span>
                  </div>
                  {item.badge && <span className="pos-plinth-badge">{item.badge}</span>}
                </div>
                <strong className="pos-fact-val">{item.value}</strong>
                <p className="pos-plinth-note">{item.note}</p>
              </RevealCard>
            ))}
          </div>
        </div>

        {/* Show-Stopping Centerpiece: Two City Firsts (Unseen Cuisine × Craft Cocktail Bar) */}
        <div className="pos-vanguard-stage">
          <GoldHairline flush delay={0.08} style={{ marginBottom: 34 }} />
          <div className="pos-vanguard-head">
            <div>
              <Cue delay={0.06} y={12}>
                <span className="eyebrow" style={{ marginBottom: 0 }}>
                  Two City Firsts · New Ground
                </span>
              </Cue>
              <SplitLineReveal as="h3" className="pos-vanguard-title" delay={0.12}>
                What Vizianagaram has <em className="gold-word">never tasted</em> — or poured.
              </SplitLineReveal>
            </div>
            <Cue delay={0.18} y={12}>
              <p className="pos-vanguard-lead">
                For the first time in the city, live-fire regional invention meets bespoke craft cocktails under one roof.
              </p>
            </Cue>
          </div>

          <div className="pos-vanguard-grid">
            {CITY_FIRST_PILLARS.map((pillar, idx) => {
              const activeId = activePlates[pillar.id] || pillar.plates[0].id
              const currentPlate = pillar.plates.find((p) => p.id === activeId) || pillar.plates[0]
              const isContain = currentPlate.fit === 'contain'

              return (
                <RevealCard
                  key={pillar.id}
                  delay={0.1 + idx * 0.1}
                  className={`pos-vanguard-card is-tone-${pillar.tone}`}
                >
                  <button
                    type="button"
                    className={`pos-pillar-media is-tone-${pillar.tone} ${isContain ? 'is-contain-mode' : ''}`}
                    onClick={() => cyclePlate(pillar)}
                    data-cursor="Next Plate"
                    aria-label={`${pillar.eyebrow} — switch visual proof`}
                  >
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`${pillar.id}-${currentPlate.id}`}
                        className="pos-pillar-img-wrap"
                        initial={
                          reduce
                            ? false
                            : {
                                opacity: 0,
                                clipPath: isContain ? undefined : 'inset(10% 8% 10% 8%)',
                              }
                        }
                        animate={{
                          opacity: 1,
                          clipPath: !reduce && !isContain ? 'inset(0% 0% 0% 0%)' : undefined,
                        }}
                        exit={reduce ? undefined : { opacity: 0 }}
                        transition={{ duration: 0.54, ease: LUX_EASE }}
                      >
                        <motion.img
                          src={currentPlate.src}
                          alt={currentPlate.alt}
                          className={isContain ? 'is-contain' : 'is-cover'}
                          loading="lazy"
                          decoding="async"
                          initial={reduce || isContain ? false : { scale: 1.07 }}
                          animate={{ scale: 1 }}
                          transition={{ duration: 0.9, ease: LUX_EASE }}
                        />
                        <SpecularSweep active={!reduce && !isContain} delay={0.08} />
                      </motion.div>
                    </AnimatePresence>

                    <div className="pos-pillar-media-hud" aria-hidden="true">
                      <span className="pos-pillar-pill">
                        {pillar.num} · {pillar.badge}
                      </span>
                      <span className="pos-pillar-tap-cue">
                        {currentPlate.tab}
                      </span>
                    </div>
                  </button>

                  <div className="pos-pillar-plate-strip">
                    <div className="pos-pillar-tabs" role="tablist" aria-label={`${pillar.badge} visual proofs`}>
                      {pillar.plates.map((plate) => {
                        const on = plate.id === currentPlate.id
                        return (
                          <button
                            key={plate.id}
                            type="button"
                            role="tab"
                            aria-selected={on}
                            className={`pos-pillar-tab ${on ? 'on' : ''}`}
                            onClick={() => selectPlate(pillar.id, plate.id)}
                            data-cursor="Inspect"
                          >
                            {plate.tab}
                            {on && (
                              <motion.span
                                layoutId={`pos-plate-bar-${pillar.id}`}
                                className="pos-pillar-tab-bar"
                                transition={{ duration: 0.35, ease: LUX_EASE }}
                              />
                            )}
                          </button>
                        )
                      })}
                    </div>
                    <p className="pos-pillar-plate-caption">{currentPlate.caption}</p>
                  </div>

                  <div className="pos-pillar-body">
                    <span className="eyebrow" style={{ marginBottom: 10 }}>
                      {pillar.eyebrow}
                    </span>
                    <h4 className="pos-pillar-title">{pillar.headline}</h4>
                    <p className="pos-pillar-lead">{pillar.lead}</p>

                    <ul className="pos-pillar-notes">
                      {pillar.notes.map((n) => (
                        <li key={n.k} className="pos-pillar-note-row">
                          <span className="pos-pillar-note-k">{n.k}</span>
                          <span className="pos-pillar-note-v">{n.v}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="pos-proof-row">
                      {pillar.proofs.map((p) => (
                        <span key={p} className="pos-proof-item">{p}</span>
                      ))}
                    </div>
                  </div>
                </RevealCard>
              )
            })}
          </div>
        </div>

        {/* Open Editorial Split: Underline Selector Ledger + Floating Gold Rule Spotlight */}
        <Cue ref={arenaRef} delay={0.14} y={20} className="pos-arena-open">
          <div>
            <div className="pos-q-head-row">
              <span className="eyebrow" style={{ marginBottom: 0 }}>
                Three Hero Questions
              </span>
              {userLocked && !reduce ? (
                <button
                  type="button"
                  className="pos-resume-btn"
                  onClick={() => setUserLocked(false)}
                >
                  Resume cycle
                </button>
              ) : isCycling ? (
                <span className="pos-cycle-cue">
                  <i className="pos-cycle-dot" aria-hidden="true" />
                  Auto-cycling
                </span>
              ) : null}
            </div>
            <h3 className="pos-sub-title">Three questions the city asks first</h3>
            <div className="pos-q-list" role="tablist" aria-label="Three Hero Questions">
              {HERO_QUESTIONS.map((q) => {
                const active = selectedQ === q.id
                return (
                  <button
                    key={q.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`pos-q-line ${active ? 'on' : ''}`}
                    onClick={() => {
                      setSelectedQ(q.id)
                      setUserLocked(true)
                    }}
                  >
                    {active && <motion.span layoutId="pos-q-bar" className="pos-q-active-bar" />}
                    <span className="pos-q-tag">{q.tag}</span>
                    <strong>{q.question}</strong>
                    {active && isCycling && (
                      <motion.span
                        key={`pos-prog-${q.id}-${selectedQ}`}
                        className="pos-q-progress"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 4.6, ease: 'linear' }}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="pos-open-spotlight">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQ.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.38, ease: LUX_EASE }}
              >
                <span className="eyebrow" style={{ marginBottom: 16 }}>{currentQ.tag}</span>
                <div className="pos-big-quote">{currentQ.question}</div>
                <p className="pos-quote-note">{currentQ.note}</p>
                <p className="pos-quote-detail">{currentQ.detail}</p>
                <div className="pos-proof-row">
                  {currentQ.proofs.map((p) => (
                    <span key={p} className="pos-proof-item">{p}</span>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </Cue>

        {/* Personality & Voice 2x2 Section */}
        <div className="voice-section-block">
          <div className="voice-section-head">
            <Cue delay={0.04} y={12}>
              <span className="eyebrow" style={{ marginBottom: 12 }}>
                How Svanya Speaks · Personality &amp; Voice
              </span>
            </Cue>
            <SplitLineReveal as="h3" className="voice-section-title" delay={0.1}>
              Simple words. Real warmth. Zero clutter.
            </SplitLineReveal>
            <Cue delay={0.14} y={12}>
              <p className="voice-section-lead">
                Every menu line, booking reply, and greeting follows four plain habits — clear, calm, and human.
              </p>
            </Cue>
          </div>

          <div className="voice-grid-2x2">
            {PERSONALITY_TRAITS.map((trait, idx) => (
              <RevealCard key={trait.title} delay={0.08 + idx * 0.08} className="voice-card">
                <div className="voice-card-head">
                  <strong>{trait.title}</strong>
                  <span>{trait.anti}</span>
                </div>
                <p className="voice-card-desc">{trait.desc}</p>
                <div className="voice-card-rule">{trait.rule}</div>
                <div className="voice-examples-box">
                  <span className="voice-examples-label">How It Sounds</span>
                  <ul className="voice-examples-list">
                    {trait.examples.map((ex) => (
                      <li key={ex.context} className="voice-example-item">
                        <span className="voice-example-context">{ex.context}</span>
                        <span className="voice-example-line">{ex.line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </RevealCard>
            ))}
          </div>
        </div>

        {onNext && (
          <Cue delay={0.2} y={12} className="stage-next-row">
            <button type="button" className="stage-sun-next" onClick={onNext} data-cursor="Next Act">
              <span className="stage-cue-pin" />
              <span>Inspect the Open Mark ↓</span>
            </button>
          </Cue>
        )}
      </FilmChapterEnvelope>
    </section>
  )
}
