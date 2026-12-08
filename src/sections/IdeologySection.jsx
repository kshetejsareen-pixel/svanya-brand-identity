import ChapterCrest from '../components/ChapterCrest.jsx'
import { PatternFrieze } from '../components/PatternSystem.jsx'
import { Cue, FilmChapterEnvelope, GoldHairline, SplitLineReveal } from '../components/MotionPrimitives.jsx'

export default function IdeologySection({ onNext }) {
  return (
    <section id="ideology" className="chapter-section stage-act ideology-section">
      <div className="ideology-obsidian-bg" aria-hidden="true" />
      <PatternFrieze pattern="p01" className="designer-interlude-frieze" />

      <FilmChapterEnvelope className="chapter-inner ideology-inner">
        <Cue delay={0.04} y={14}>
          <ChapterCrest label="Studio Ideology · Physical to Digital" />
        </Cue>

        <SplitLineReveal as="h2" className="ideology-statement" delay={0.1}>
          Finished rooms came first. Physical craft and digital screen are built to{' '}
          <em className="gold-word">shake hands.</em>
        </SplitLineReveal>

        <GoldHairline flush delay={0.18} style={{ margin: '34px 0 26px', maxWidth: '56rem' }} />

        <Cue delay={0.22} y={14}>
          <p className="ideology-sub">
            Svanya arrived with architectural floor plans and 3D room renders in hand. Every tone, brass hairline, and brushstroke flows straight from that space — one house, with zero seam between room and screen.
          </p>
        </Cue>

        {onNext && (
          <Cue delay={0.28} y={12} className="ideology-actions">
            <button type="button" className="stage-sun-next" onClick={onNext} data-cursor="Materials">
              <span className="stage-cue-pin" />
              <span>Explore Room &amp; Materials ↓</span>
            </button>
          </Cue>
        )}
      </FilmChapterEnvelope>
    </section>
  )
}
