import { useRef } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import PaintArc from '../components/PaintArc.jsx'
import { StarLatticeHalo, PatternFrieze } from '../components/PatternSystem.jsx'

// Scene 13 · Finale. One screen, played like the last shot of a film, slowly and in order:
//   a gold horizon draws across the dark -> the arc paints -> the name settles in ->
//   "The fire is lit." -> "The arc stays open." -> the whisper -> the way back.
// The timings live in the stylesheet (.close-film); this only says when the scene is on screen.
export default function CloseSection({ onTop, onExploreWorld }) {
  const sectionRef = useRef(null)
  const reduce = useReducedMotion()
  const inView = useInView(sectionRef, { once: true, amount: 0.6 })
  const on = reduce || inView

  return (
    <section ref={sectionRef} id="close" className="chapter-section close-film" data-on={on ? '' : undefined}>
      <div className="close-film-stage">
        <div className="close-film-horizon" aria-hidden="true" />
        <div className="close-film-glow" aria-hidden="true" />
        <div className="close-film-mark" data-mark-dock="close" data-dock-mode="handoff">
          <StarLatticeHalo />
          {on && <PaintArc delay={reduce ? 0 : 0.9} replayKey={100} still={reduce} />}
          <div className="pa-inner-fit close-film-word">
            <div className="mask-el m-wname lus-surface lus-surface-crisp" />
          </div>
          <div className="pa-inner-fit close-film-word is-desc">
            <div className="mask-el m-desc lus-surface lus-surface-crisp" />
          </div>
        </div>

        <span className="eyebrow close-film-eyebrow">Vizianagaram · Hotel SVN Lake Palace</span>
        <h2 className="close-film-title">
          <span className="close-film-line">The fire is lit.</span>
          <em className="close-film-line gold-word">The arc stays open.</em>
        </h2>
        <p className="close-film-whisper">
          Live kitchen smoke and Vizianagaram’s first taste of Svanya — from the house of Hotel SVN Lake Palace.
        </p>

        <div className="close-film-actions">
          <button type="button" className="cta-gold" data-cursor="Top" onClick={onTop}>
            <span>Return to Opening ↑</span>
          </button>
          {onExploreWorld && (
            <button type="button" className="pill-btn" data-cursor="World" onClick={onExploreWorld}>
              Revisit the Brand World ↑
            </button>
          )}
        </div>
      </div>
      <PatternFrieze pattern="p02" className="pattern-frieze-close-footer" />
    </section>
  )
}
