import ChapterCrest from '../components/ChapterCrest.jsx'
import { TYPE_ROLES } from '../data/brandData.js'
import { Cue, SplitLineReveal } from '../components/MotionPrimitives.jsx'

/**
 * Scene 08 — Typography · "One Line, Six Sizes".
 * One sentence set in all six type roles, largest to smallest, shown together on one page:
 * each row carries its role, size and spec so the whole scale can be read at a glance.
 */
const STEP_ORDER = ['headline', 'subhead', 'voice', 'label', 'body-sample', 'detail']
const STEPS = STEP_ORDER.map((cls) => TYPE_ROLES.find((r) => r.cls === cls)).filter(Boolean)
const LINE = TYPE_ROLES.find((r) => r.cls === 'voice')?.sample ?? ''

export default function TypographySection({ onNext }) {
  return (
    <section id="typography" className="chapter-section type-cascade is-stacked">
      <div className="type-cascade-stage">
        <div className="chapter-inner type-cascade-inner">
          <div className="section-header-grid type-cascade-head">
            <div>
              <Cue delay={0.04} y={14}>
                <ChapterCrest label="Typography" />
              </Cue>
              <SplitLineReveal
                as="h2"
                className="display-h1"
                style={{ fontSize: 'clamp(34px, 3.8vw, 58px)' }}
                delay={0.12}
              >
                Two voices. Zero noise.
              </SplitLineReveal>
            </div>
            <Cue delay={0.22} y={16}>
              <p className="lead-copy" style={{ marginTop: 0 }}>
                <b>The Seasons</b> (shown via Cormorant Garamond) sets heads and one italic voice line.{' '}
                <b>Hanken Grotesk</b> sets dishes, ₹ figures, and notes.
              </p>
            </Cue>
          </div>

          <div className="type-cascade-body">
            <div className="type-cascade-line" role="list" aria-label="The six type sizes">
              {STEPS.map((r) => (
                <div key={r.cls} className={`type-step is-${r.cls}`} role="listitem">
                  <span className="type-step-meta">
                    <b>
                      {r.num} · {r.role}
                    </b>
                    <i>{r.size}</i>
                    <span>{r.spec}</span>
                  </span>
                  <p className={`type-layer is-${r.cls}`}>
                    {LINE}
                    {r.cls === 'detail' && <span className="type-layer-detail">{r.sample}</span>}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="type-cascade-foot">
            <div className="type-foot-actions">
              <a className="pill-btn" href="./fonts/CormorantGaramond-Variable.ttf" download>
                Download Cormorant TTF
              </a>
              <a className="pill-btn" href="./fonts/HankenGrotesk-Variable.ttf" download>
                Download Hanken TTF
              </a>
              {onNext && (
                <button type="button" className="stage-sun-next type-foot-next is-ready" onClick={onNext} data-cursor="Next Act">
                  <span className="stage-cue-pin" />
                  <span>Discover the City Firsts ↓</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
