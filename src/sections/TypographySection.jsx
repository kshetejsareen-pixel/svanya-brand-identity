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

// Scene 08 script (seconds after arrival). The scale builds in the order it is read, one row at a time:
//   0.10 crest -> 0.25 headline -> 0.80 lead
//   1.20 A Headline -> 1.55 B Subhead -> 1.90 D Voice -> 2.25 C Label -> 2.60 E Body -> 2.95 F Detail
//   3.50 downloads and next
const T = { rows: 1.2, step: 0.35, foot: 3.5 }

export default function TypographySection({ onNext }) {
  return (
    <section id="typography" className="chapter-section type-cascade is-stacked">
      <div className="type-cascade-stage">
        <div className="chapter-inner type-cascade-inner">
          <div className="section-header-grid type-cascade-head">
            <div>
              <Cue delay={0.1} y={14}>
                <ChapterCrest label="Typography" />
              </Cue>
              <SplitLineReveal
                as="h2"
                className="display-h1"
                style={{ fontSize: 'clamp(34px, 3.8vw, 58px)' }}
                delay={0.25}
              >
                Two voices. Zero noise.
              </SplitLineReveal>
            </div>
            <Cue delay={0.8} y={16}>
              <p className="lead-copy" style={{ marginTop: 0 }}>
                <b>The Seasons</b> (shown via Cormorant Garamond) sets heads and one italic voice line.{' '}
                <b>Hanken Grotesk</b> sets dishes, ₹ figures, and notes.
              </p>
            </Cue>
          </div>

          <div className="type-cascade-body">
            <div className="type-cascade-line" role="list" aria-label="The six type sizes">
              {STEPS.map((r, i) => (
                <Cue
                  key={r.cls}
                  className={`type-step is-${r.cls}`}
                  role="listitem"
                  delay={T.rows + i * T.step}
                  y={i === 0 ? 26 : 16}
                  duration={i === 0 ? 1.2 : 0.9}
                >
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
                </Cue>
              ))}
            </div>
          </div>

          <Cue className="type-cascade-foot" delay={T.foot} y={12}>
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
          </Cue>
        </div>
      </div>
    </section>
  )
}
