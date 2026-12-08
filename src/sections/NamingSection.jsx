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
  {
    label: 'Two Smooth Beats',
    key: 'Svaan · ya',
    note: 'Gentle stress on “Svaan”, opening into an unhurried “ya”.',
  },
  {
    label: 'Open Vowel',
    key: 'Warm “ah”, as in calm',
    note: 'One easy breath — smooth glide, open vowel, never clipped.',
  },
  {
    label: 'Root Cadence',
    key: 'Echoing “soignée”',
    note: 'Named for the hush and poise of a well-tended room.',
  },
]

const PHILOSOPHY_PILLARS = [
  {
    num: '01',
    lead: 'Soignée — care refined until it feels effortless.',
    copy: 'Every plate tasted, every table paced, every corner lit so guests feel held without ever seeing the labour.',
  },
  {
    num: '02',
    lead: 'Completed only when the guest sits down.',
    copy: 'The kitchen tends the fire, yet the brushstroke stays open at 2 o’clock until a guest closes the circle.',
  },
]

const COINING_PILLARS = [
  {
    num: '01 · Unwritten Word',
    title: 'Zero borrowed baggage',
    body: 'Coined clean from scratch — no dictionary clichés, no borrowed kitchen tropes.',
  },
  {
    num: '02 · Parent House Spine',
    title: 'Initials S, V & N carried verbatim',
    body: 'The letters S, V, and N lock twenty years of Vizianagaram trust into the name.',
  },
  {
    num: '03 · Earned Nightly',
    title: 'Meaning proved at the table',
    body: 'A blank word by design — given weight each night through fire, craft, and returning guests.',
  },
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
        <span className="eyebrow">Parent Lineage · Hotel SVN Lake Palace</span>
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
            Initials carried verbatim inside <em>Svanya</em>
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
            <ChapterCrest label="The Name · Pronunciation & Philosophy" />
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
              <span className="lexicon-dict-index">Entry · House Name</span>
              <h2 className="lexicon-headword">
                svan<span className="lexicon-syllable-dot">·</span>
                <em className="gold-word">ya</em>
              </h2>
            </div>

            <div className="lexicon-phonetic-ledger" aria-label="Hospitality pronunciation guide">
              <div className="lexicon-phon-item">
                <span className="lexicon-phon-tag">Say It Like</span>
                <span className="lexicon-respell">Svaan · ya</span>
              </div>
              <div className="lexicon-phon-item">
                <span className="lexicon-phon-tag">Inspired By</span>
                <span className="lexicon-origin-inline">
                  French “Soignée” — tended with care
                </span>
              </div>
              <div className="lexicon-phon-item">
                <span className="lexicon-phon-tag">House Meaning</span>
                <span className="lexicon-pos-inline">Quiet hospitality at every table</span>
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
              <span className="eyebrow">Philosophy · From French “Soignée”</span>
              <h3 className="philosophy-headline">
                To be <em className="gold-word">soignée</em> is to care in every detail — until hospitality feels effortless.
              </h3>
              <p className="philosophy-elaboration">
                In classic kitchens, <em>soignée</em> marks work finished with quiet devotion. <b>Svanya</b> brings that
                standard to Vizianagaram — open-fire craft, calm warmth, and attentive pacing.
              </p>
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
              <span>Follow to Coining &amp; Hotel SVN Roots ↓</span>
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
              <ChapterCrest label="Coining & Origin · Hotel SVN Lake Palace" />
              <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 70px)' }} data-ribbon-target="">
                Coined from scratch for <em className="gold-word">Hotel SVN Lake Palace</em>.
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
              Its sound echoes <em>soignée</em>; its spelling belongs solely to <b>Hotel SVN Lake Palace</b> — carrying{' '}
              <b>S</b>, <b>V</b>, and <b>N</b> verbatim inside the name.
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
              From Hotel SVN Lake Palace comes an unwritten word — made real only by a{' '}
              <em>promise this kitchen keeps, night after night.</em>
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
                <span>Follow to Design Ethos &amp; Space ↓</span>
              </button>
            </motion.div>
          )}
        </div>
      </section>
    </>
  )
}
