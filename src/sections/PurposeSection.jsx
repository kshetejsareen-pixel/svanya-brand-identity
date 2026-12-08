import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import DockedMark from '../components/DockedMark.jsx'
import { CornerJaliAura, CUSPED_DIAMOND_D } from '../components/PatternSystem.jsx'
import { Cue, FilmChapterEnvelope, GoldHairline, LUX_EASE, REVEAL_VIEWPORT, SplitLineReveal } from '../components/MotionPrimitives.jsx'
import { STRATEGY_PILLARS } from '../data/brandData.js'

const scrollToPillar = (id) => {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function PurposeRoom({ pillar, isReversed }) {
  const roomRef = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: roomRef,
    offset: ['start end', 'end start'],
  })

  const watermarkY = useTransform(scrollYProgress, [0, 1], [36, -36])
  const diamondY = useTransform(scrollYProgress, [0, 1], [-14, 14])
  const diamondRotate = useTransform(scrollYProgress, [0, 1], [-20, 20])

  return (
    <motion.article
      ref={roomRef}
      id={pillar.id}
      className={`purpose-room is-room-${pillar.key} ${isReversed ? 'is-reversed' : ''}`}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={{ duration: 0.78, ease: LUX_EASE, delay: 0.06 }}
    >
      {/* Left Chamber (Right on Desktop Room 02): Numeral Watermark & Monumental Question */}
      <div className="purpose-inquiry-chamber">
        <motion.span
          className="purpose-room-watermark"
          aria-hidden="true"
          style={reduce ? undefined : { y: watermarkY }}
        >
          {pillar.num}
        </motion.span>

        <div className="purpose-room-meta">
          <span className="purpose-room-index">
            {pillar.num} · {pillar.word}
          </span>
          <span className="purpose-room-dot" aria-hidden="true" />
          <span className="purpose-room-kicker">{pillar.kicker}</span>
        </div>

        <h3 className="purpose-question-heading">{pillar.question}</h3>
      </div>

      {/* Center Axis: Cusped Brass Diamond Fulcrum */}
      <div className="purpose-brass-axis" aria-hidden="true">
        <span className="purpose-axis-line" />
        <motion.svg
          className="purpose-axis-diamond"
          viewBox="0 0 100 100"
          width="22"
          height="22"
          style={reduce ? undefined : { y: diamondY, rotate: diamondRotate }}
        >
          <path
            d={CUSPED_DIAMOND_D}
            fill="none"
            stroke="currentColor"
            strokeWidth="4.2"
          />
        </motion.svg>
        <span className="purpose-axis-line" />
      </div>

      {/* Right Chamber (Left on Desktop Room 02): Sharp Answer & Marker Coordinates */}
      <div className="purpose-answer-chamber">
        <h4 className="purpose-answer-heading">{pillar.headline}</h4>
        <p className="purpose-proof-copy">{pillar.proof}</p>

        <ul className="purpose-coordinates" aria-label={`${pillar.word} coordinates`}>
          {pillar.coordinates.map((coord) => (
            <li key={coord} className="purpose-coordinate-item">
              <span className="purpose-coord-mark" aria-hidden="true" />
              <span>{coord}</span>
            </li>
          ))}
        </ul>
      </div>
    </motion.article>
  )
}

/**
 * Scene 05 — Purpose, Mission & Vision:
 * Three quiet, full-breathing architectural rooms inside #purpose, anchoring
 * Vizianagaram’s first modern Indian table and craft cocktail room.
 */
export default function PurposeSection({ onNext }) {
  return (
    <section id="purpose" className="chapter-section purpose-threshold-section">
      <div className="purpose-ambient-band" aria-hidden="true" />
      <CornerJaliAura pattern="p02" corner="bl" />

      <FilmChapterEnvelope className="chapter-inner">
        {/* Threshold Band: Crest, Display Thesis, Quiet Jump Links & Docked North Star */}
        <header className="section-header-grid purpose-threshold-head">
          <div>
            <Cue delay={0.04} y={14}>
              <ChapterCrest label="Vanguard · First In Vizianagaram" />
            </Cue>

            <SplitLineReveal
              as="h2"
              className="display-h1"
              style={{ fontSize: 'clamp(40px, 5vw, 70px)' }}
              delay={0.12}
            >
              First to bring what the city <em className="gold-word">has never tasted</em>.
            </SplitLineReveal>

            <Cue delay={0.18} y={16}>
              <p className="lead-copy" style={{ marginTop: 18, maxWidth: '42em' }}>
                Anchored by twenty years of Hotel SVN Lake Palace hospitality, Svanya opens Vizianagaram’s first modern Indian table.
              </p>
            </Cue>

            <Cue delay={0.22} y={12}>
              <nav className="purpose-jump-nav" aria-label="Purpose, Mission and Vision rooms">
                {STRATEGY_PILLARS.map((pillar) => (
                  <a
                    key={pillar.key}
                    href={`#${pillar.id}`}
                    className="pill-btn purpose-jump-pill"
                    data-cursor="Room"
                    onClick={(e) => {
                      e.preventDefault()
                      scrollToPillar(pillar.id)
                    }}
                  >
                    <span className="purpose-jump-num">{pillar.num}</span>
                    <span>{pillar.word}</span>
                    <span className="purpose-jump-arrow" aria-hidden="true">↓</span>
                  </a>
                ))}
              </nav>
            </Cue>
          </div>

          <div className="purpose-dock-wrap">
            <div id="purpose-stage-dock" className="mark-dock" style={{ width: 220, height: 220 }}>
              <div className="mark-dock-vitrine" />
              <DockedMark id="purpose-docked-mark" mode="arc" caption="The House North Star" />
            </div>
          </div>
        </header>

        <GoldHairline flush delay={0.26} />

        {/* Three Dedicated Vertical Architectural Rooms */}
        <div className="purpose-rooms">
          {STRATEGY_PILLARS.map((pillar, idx) => (
            <PurposeRoom key={pillar.key} pillar={pillar} isReversed={idx === 1} />
          ))}
        </div>

        {/* Closing Operating Promise */}
        <Cue className="purpose-mandate-open" delay={0.14} y={18}>
          <span className="eyebrow">The Operating Promise</span>
          <p className="purpose-mandate-line">
            The kitchen <em>keeps its promise</em>.
          </p>
        </Cue>

        {onNext && (
          <Cue className="stage-next-row" delay={0.18} y={12}>
            <button type="button" className="stage-sun-next" onClick={onNext} data-cursor="Next Act">
              <span className="stage-cue-pin" />
              <span>Step Into Market Position ↓</span>
            </button>
          </Cue>
        )}
      </FilmChapterEnvelope>
    </section>
  )
}
