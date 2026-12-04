import { motion, useReducedMotion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import { RevealCard, SplitLineReveal, GoldHairline, LUX_EASE } from '../components/MotionPrimitives.jsx'
import { STRATEGY_PILLARS } from '../data/brandData.js'

/**
 * Architectural Monument Layout for Purpose, Mission & Vision:
 * Reverses previous hierarchy so commanding display headings lead the eye first,
 * supported by a single crisp essence line below.
 * Previous body-first layout is preserved in `src/sections/_archive/StrategySectionLegacy.jsx`.
 */
export default function PurposeSection({ onNext }) {
  const reduce = useReducedMotion()

  return (
    <section id="purpose" className="chapter-section purpose-threshold-section stage-act">
      <div className="purpose-ambient-band" aria-hidden="true" />
      <div className="chapter-inner">
        <div className="section-header-grid">
          <div>
            <ChapterCrest label="Purpose · Mission · Vision" />
            <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 72px)' }} data-ribbon-target="">
              Why the room <em className="gold-word">exists</em>.
            </SplitLineReveal>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <div
              className="mark-dock"
              style={{ width: 220, height: 220 }}
              data-mark-dock="purpose"
              data-dock-mode="arc"
              data-dock-caption="The House North Star"
            >
              <div className="mark-dock-vitrine" />
            </div>
          </div>
        </div>

        <GoldHairline delay={0.12} style={{ margin: '44px 0 18px' }} />

        <div className="purpose-monuments">
          {STRATEGY_PILLARS.map((pillar, idx) => (
            <motion.article
              key={pillar.key}
              className="purpose-monument-row"
              initial={reduce ? false : { opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.75, ease: LUX_EASE, delay: idx * 0.08 }}
            >
              <div className="purpose-monument-meta">
                <span className="eyebrow">{pillar.eyebrow}</span>
              </div>

              <div className="purpose-monument-content">
                <h3 className="purpose-dominant-heading">{pillar.headline}</h3>
                <p className="purpose-whisper-body">{pillar.body}</p>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Central Anchor Mantra */}
        <RevealCard className="purpose-mandate-bar" delay={0.16}>
          <span className="eyebrow" style={{ marginBottom: 8 }}>The Operating Idea</span>
          <div className="purpose-mandate-line">
            The kitchen <em>keeps its word</em>.
          </div>
        </RevealCard>

        {onNext && (
          <div className="stage-next-row">
            <button type="button" className="stage-sun-next" onClick={onNext} data-cursor="NEXT ACT">
              <span className="sun-mini-orb" />
              <span>Step Into Market Position ↓</span>
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
