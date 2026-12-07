import { CUSPED_DIAMOND_D, PatternFrieze } from './PatternSystem.jsx'
import { Cue, GoldHairline, SplitLineReveal } from './MotionPrimitives.jsx'

export default function DesignerInterlude({
  id,
  indexLabel,
  headline,
  body,
  axioms = [],
  pullQuote,
  nextLabel,
  onNext,
  tone = 'obsidian',
  frieze = 'p01',
}) {
  return (
    <section id={id} className={`designer-interlude tone-${tone}`}>
      <div className="designer-interlude-veil" aria-hidden="true" />
      <PatternFrieze pattern={frieze} className="designer-interlude-frieze" />

      <div className="designer-interlude-inner">
        <Cue delay={0.04} y={14}>
          <div className="designer-interlude-kicker">
            <svg width="14" height="14" viewBox="0 0 100 100" aria-hidden="true">
              <path
                d={CUSPED_DIAMOND_D}
                fill="rgba(11, 11, 11, 0.9)"
                stroke="#D4AF37"
                strokeWidth="6"
              />
              <circle cx="50" cy="50" r="8" fill="#E3C46A" />
            </svg>
            <span>{indexLabel}</span>
          </div>
        </Cue>

        <SplitLineReveal as="h2" className="designer-interlude-headline" delay={0.1}>
          {headline}
        </SplitLineReveal>

        <GoldHairline flush delay={0.18} style={{ margin: '30px 0 26px' }} />

        <Cue delay={0.22} y={16}>
          <p className="designer-interlude-body">{body}</p>
        </Cue>

        {axioms.length > 0 && (
          <Cue delay={0.28} y={16}>
            <div className="designer-interlude-axioms">
              {axioms.map((ax, idx) => (
                <div key={ax.title || ax.num || idx} className="designer-interlude-axiom">
                  <div className="designer-interlude-axiom-title">{ax.title || ax.num}</div>
                  <p className="designer-interlude-axiom-copy">{ax.copy}</p>
                </div>
              ))}
            </div>
          </Cue>
        )}

        {(pullQuote || onNext) && (
          <Cue delay={0.34} y={14}>
            <div className="designer-interlude-footer">
              {pullQuote && <p className="designer-interlude-quote">{pullQuote}</p>}
              {onNext && (
                <div className="designer-interlude-actions">
                  <button
                    type="button"
                    className="stage-sun-next"
                    onClick={onNext}
                    data-cursor="Next Act"
                  >
                    <span className="stage-cue-pin" />
                    <span>{nextLabel}</span>
                  </button>
                </div>
              )}
            </div>
          </Cue>
        )}
      </div>
    </section>
  )
}
