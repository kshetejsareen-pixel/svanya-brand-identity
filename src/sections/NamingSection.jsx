import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import DockedMark from '../components/DockedMark.jsx'
import { CornerJaliAura } from '../components/PatternSystem.jsx'
import { GoldHairline, LUX_EASE, SplitLineReveal } from '../components/MotionPrimitives.jsx'

const LETTERS = [
  { char: 'S', label: 'S', svn: true, svnIndex: 0 },
  { char: 'v', label: 'V', svn: true, svnIndex: 1 },
  { char: 'a', svn: false },
  { char: 'n', label: 'N', svn: true, svnIndex: 2 },
  { char: 'y', svn: false },
  { char: 'a', svn: false },
]

const PRONUNCIATION_NOTES = [
  { label: 'First', key: 'Svaan', note: 'Like the “a” in calm.' },
  { label: 'Then', key: 'ya', note: 'Open and easy.' },
  { label: 'Together', key: 'Svaan · ya', note: 'Soft. Never rushed.' },
]

const PHILOSOPHY_PILLARS = [
  { num: '01', lead: 'We begin the arc.', copy: 'We light the fire and set the table.' },
  { num: '02', lead: 'The guest completes it.', copy: 'That is why our circle is left open.' },
]

const COINING_PILLARS = [
  { num: '01', title: 'A new word', body: 'We made it up, just for this kitchen.' },
  { num: '02', title: 'A family name', body: 'S, V and N come from the hotel.' },
  { num: '03', title: 'A promise', body: 'Every good evening gives it meaning.' },
]

function SvnPulse({ reduce }) {
  const [pulsePhase, setPulsePhase] = useState(0)
  const [inView, setInView] = useState(false)
  const wrapRef = useRef(null)

  useEffect(() => {
    const target = document.getElementById('roots') || wrapRef.current
    if (!target) return
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting)
        setInView(visible)
        if (visible) setPulsePhase(0)
      },
      { threshold: 0.2 }
    )
    io.observe(target)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (reduce || !inView) return undefined
    const id = window.setInterval(() => {
      setPulsePhase((p) => (p + 1) % 4)
    }, 900)
    return () => window.clearInterval(id)
  }, [reduce, inView])

  return (
    <div ref={wrapRef} className="svn-pulse">
      <div className="svn-open-head">
        <span className="eyebrow">Hotel SVN Lake Palace</span>
        <div className="svn-legend-row">
          {['S', 'V', 'N'].map((ltr, idx) => {
            const active = reduce || pulsePhase === idx
            return (
              <span key={ltr} className={`svn-dot-pill ${active ? 'on' : ''}`}>
                {ltr}
              </span>
            )
          })}
          <span className="svn-legend-copy">
            Three letters inside <em>Svanya</em>
          </span>
        </div>
      </div>

      <div className="svn-word-stage" aria-label="Svanya carrying S, V, and N verbatim">
        {LETTERS.map((item, idx) => {
          const isLit = item.svn && (reduce || pulsePhase === item.svnIndex)
          if (!item.svn) {
            return (
              <span key={`${item.char}-${idx}`} className="svn-glyph is-soft">
                {item.char}
              </span>
            )
          }
          return (
            <motion.span
              key={`${item.char}-${idx}`}
              className={`svn-glyph is-svn ${isLit ? 'lit' : ''}`}
              animate={{
                y: isLit && !reduce ? -6 : 0,
                scale: isLit && !reduce ? 1.05 : 1,
              }}
              transition={{ duration: 0.42, ease: LUX_EASE }}
            >
              {item.char}
            </motion.span>
          )
        })}
      </div>
    </div>
  )
}

export default function NamingSection({ onNext }) {
  const reduce = useReducedMotion()

  const goRoots = () => {
    const el = document.getElementById('roots')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      {/* =========================================================
          SCENE 02 — PRONUNCIATION & PHILOSOPHY:
          Big Central Logo -> Dictionary Pronunciation -> Soignee Philosophy
         ========================================================= */}
      <section id="naming" className="chapter-section stage-act naming-lexicon-act">
        <div className="naming-forest-band" aria-hidden="true" />
        <div className="chapter-inner naming-stage-inner">
          {/* Crest Centered at Top */}
          <motion.div
            className="naming-stage-crest"
            initial={reduce ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: LUX_EASE }}
          >
            <ChapterCrest label="The Name" />
          </motion.div>

          {/* Beat 1: Monumental Centered Logo Dock (Hero flies & expands cleanly here) */}
          <div className="naming-center-dock-wrap">
            <div id="naming-stage-dock" className="mark-dock naming-center-dock">
              <div className="mark-dock-vitrine" />
              <DockedMark id="naming-docked-mark" mode="word" handoff />
            </div>
          </div>

          {/* Beat 2: Proper Dictionary-Styled Pronunciation Entry Centered Below Logo */}
          <motion.div
            className="lexicon-plate"
            initial={reduce ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.72, ease: LUX_EASE }}
          >
            <div className="lexicon-headword-center" data-ribbon-target="">
              <h2 className="lexicon-headword">
                svan<span className="lexicon-syllable-dot">·</span>
                <em className="gold-word">ya</em>
              </h2>
            </div>

            <div className="lexicon-phonetic-ledger" aria-label="Hospitality pronunciation guide">
              <div className="lexicon-phon-item">
                <span className="lexicon-phon-tag">Say it</span>
                <span className="lexicon-respell">Svaan · ya</span>
              </div>
              <div className="lexicon-phon-item">
                <span className="lexicon-phon-tag">Comes from</span>
                <span className="lexicon-origin-inline">
                  The French “soignée”
                </span>
              </div>
              <div className="lexicon-phon-item">
                <span className="lexicon-phon-tag">Means</span>
                <span className="lexicon-pos-inline">Cared for, to the last detail</span>
              </div>
            </div>

            {/* Structured Dictionary Pronunciation Notes */}
            <div className="lexicon-notes-grid">
              {PRONUNCIATION_NOTES.map((item, idx) => (
                <motion.div
                  key={item.label}
                  className="lexicon-note-card"
                  initial={reduce ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.65, delay: 0.1 + idx * 0.1, ease: LUX_EASE }}
                >
                  <span className="lexicon-note-label">{item.label}</span>
                  <div className="lexicon-note-key">{item.key}</div>
                  <p className="lexicon-note-copy">{item.note}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <GoldHairline ornament delay={0.18} style={{ margin: '44px 0 40px' }} />

          {/* Beat 3: Svanya's Philosophy — Derived from French Soignee & Tied to Hospitality */}
          <div className="philosophy-act">
            <motion.div
              className="philosophy-thesis"
              initial={reduce ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.75, ease: LUX_EASE }}
            >
              <span className="eyebrow">The idea</span>
              <h3 className="philosophy-headline">
                Care so good <em className="gold-word">you hardly notice it.</em>
              </h3>
            </motion.div>

            <div className="philosophy-pillars-grid">
              {PHILOSOPHY_PILLARS.map((pillar, idx) => (
                <motion.article
                  key={pillar.num}
                  className="philosophy-pillar"
                  initial={reduce ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.7, delay: 0.14 + idx * 0.12, ease: LUX_EASE }}
                >
                  <span className="lexicon-sense-num">{pillar.num}</span>
                  <div>
                    <p className="lexicon-sense-lead">{pillar.lead}</p>
                    <p className="lexicon-sense-copy">{pillar.copy}</p>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>

          {/* Beat 4: Guided Hand-off Cue into Scene 03 (Coining & Hotel SVN Roots) */}
          <motion.div
            className="stage-next-row"
            initial={reduce ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.35, ease: LUX_EASE }}
          >
            <button type="button" className="stage-sun-next" onClick={goRoots} data-cursor="Coining">
              <span className="stage-cue-pin" />
              <span>Where it comes from ↓</span>
            </button>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          SCENE 03 — COINING & ROOTS: Why Coined + Hotel SVN Lake Palace
         ========================================================= */}
      <section id="roots" className="chapter-section stage-act roots-stage-section">
        <div className="roots-antique-band" aria-hidden="true" />
        <CornerJaliAura pattern="p01" corner="tr" />
        <div className="chapter-inner">
          {/* Beat 1: Headline + Coining Rationale */}
          <div className="roots-header-band">
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.72, ease: LUX_EASE }}
            >
              <ChapterCrest label="The Roots" />
              <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 70px)' }} data-ribbon-target="">
                Made for <em className="gold-word">Hotel SVN Lake Palace</em>.
              </SplitLineReveal>
            </motion.div>

            <motion.p
              className="lead-copy"
              style={{ marginTop: 18, maxWidth: '46em' }}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.72, delay: 0.16, ease: LUX_EASE }}
            >
              We made this word up. Look inside it: <b>S</b>, <b>V</b>, <b>N</b>.
            </motion.p>
          </div>

          <GoldHairline ornament delay={0.2} style={{ margin: '36px 0 10px' }} />

          {/* Beat 2: Three-Column Coining Architecture Ledger */}
          <div className="editorial-ledger-3">
            {COINING_PILLARS.map((item, idx) => (
              <motion.article
                key={item.num}
                className="ledger-col"
                initial={reduce ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.68, delay: 0.1 + idx * 0.1, ease: LUX_EASE }}
              >
                <span className="eyebrow" style={{ marginBottom: 10 }}>{item.num}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </motion.article>
            ))}
          </div>

          {/* Beat 3: Full-Stage Monumental S·V·N Sequence */}
          <motion.div
            className="naming-svn-open-band"
            style={{ marginTop: 34 }}
            initial={reduce ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.78, delay: 0.22, ease: LUX_EASE }}
          >
            <SvnPulse reduce={reduce} />
          </motion.div>

          {/* Beat 4: Quiet Kitchen Promise Takeaway */}
          <motion.div
            className="promise-open-quote"
            initial={reduce ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, delay: 0.32, ease: LUX_EASE }}
          >
            <blockquote>
              A new word, <em>with twenty years of trust inside.</em>
            </blockquote>
          </motion.div>

          {/* Beat 5: Guided Hand-off Cue into Scene 04 (Design Philosophy & Space) */}
          {onNext && (
            <motion.div
              className="stage-next-row"
              initial={reduce ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, delay: 0.4, ease: LUX_EASE }}
            >
              <button type="button" className="stage-sun-next" onClick={onNext} data-cursor="Next Act">
                <span className="stage-cue-pin" />
                <span>How we designed it ↓</span>
              </button>
            </motion.div>
          )}
        </div>
      </section>
    </>
  )
}
