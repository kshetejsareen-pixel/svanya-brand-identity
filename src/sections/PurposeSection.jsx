import ChapterCrest from '../components/ChapterCrest.jsx'
import DockedMark from '../components/DockedMark.jsx'
import { CornerJaliAura } from '../components/PatternSystem.jsx'
import { Cue, FilmChapterEnvelope, GoldHairline, RevealCard, SplitLineReveal } from '../components/MotionPrimitives.jsx'
import { STRATEGY_PILLARS } from '../data/brandData.js'

/**
 * Scene 05 — Purpose, Mission & Vision:
 * Clean gallery triptych separating Purpose, Mission, and Vision on matte charcoal-forest.
 */
export default function PurposeSection({ onNext }) {
  return (
    <section id="purpose" className="chapter-section purpose-threshold-section">
      <div className="purpose-sanctuary-bg" aria-hidden="true" />
      <CornerJaliAura pattern="p02" corner="bl" />

      <FilmChapterEnvelope className="chapter-inner">
        <header className="section-header-grid purpose-threshold-head">
          <div>
            <Cue delay={0.04} y={14}>
              <ChapterCrest label="Purpose · Mission · Vision" />
            </Cue>

            <SplitLineReveal
              as="h2"
              className="display-h1"
              style={{ fontSize: 'clamp(40px, 5vw, 70px)' }}
              delay={0.12}
            >
              Built for one city. <em className="gold-word">Ready for more.</em>
            </SplitLineReveal>

            <Cue delay={0.18} y={16}>
              <p className="lead-copy" style={{ marginTop: 18, maxWidth: '42em' }}>
                Twenty years of Hotel SVN Lake Palace hospitality, carried into Vizianagaram’s first modern Indian table.
              </p>
            </Cue>
          </div>

          <div className="purpose-dock-wrap">
            <div id="purpose-stage-dock" className="mark-dock" style={{ width: 220, height: 220 }}>
              <div className="mark-dock-vitrine" />
              <DockedMark id="purpose-docked-mark" mode="arc" caption="The House North Star" />
            </div>
          </div>
        </header>

        <GoldHairline flush delay={0.22} />

        <div className="purpose-triptych">
          {STRATEGY_PILLARS.map((pillar, idx) => (
            <RevealCard
              key={pillar.key}
              id={pillar.id}
              delay={0.08 + idx * 0.08}
              className={`purpose-triptych-col is-${pillar.key}`}
            >
              <div className="purpose-col-meta">
                <span className="purpose-col-num">{pillar.num}</span>
                <span className="purpose-col-word">{pillar.word}</span>
              </div>
              <h3 className="purpose-col-title">
                {pillar.titleLead} <em className="gold-word">{pillar.titleEm}</em>
              </h3>
              <p className="purpose-col-copy">{pillar.copy}</p>
              <div className="purpose-col-anchor">{pillar.anchor}</div>
            </RevealCard>
          ))}
        </div>

        <Cue className="purpose-mandate-open" delay={0.14} y={16}>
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
