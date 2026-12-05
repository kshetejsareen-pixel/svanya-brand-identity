import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import DockedMark from '../components/DockedMark.jsx'
import { GoldHairline, LUX_EASE, SplitLineReveal } from '../components/MotionPrimitives.jsx'

const LETTERS = [
  { char: 'S', svn: true, svnIndex: 0 },
  { char: 'v', svn: true, svnIndex: 1 },
  { char: 'a', svn: false },
  { char: 'n', svn: true, svnIndex: 2 },
  { char: 'y', svn: false },
  { char: 'a', svn: false },
]

const LEXICON_SENSES = [
  {
    num: '01',
    lead: 'The arc is completed by the customer.',
    copy: 'Paired with an open 2 o’clock brushstroke — neither the word nor the ring finishes on paper; the circle closes only when the guest takes a seat at the table.',
  },
  {
    num: '02',
    lead: 'Coined from scratch for Hotel SVN Lake Palace.',
    copy: 'Zero borrowed dictionary baggage and zero search clutter — an unwritten page carrying the parent house initials forward so every meaning is earned nightly by the kitchen.',
  },
]

// Sequentially illuminates S -> V -> N verbatim inside Svanya while in viewport
function SvnPulse({ reduce }) {
  const ref = useRef(null)
  const [pulsePhase, setPulsePhase] = useState(0)

  useEffect(() => {
    if (reduce || !ref.current) return undefined
    let timer = 0
    const io = new IntersectionObserver(([entry]) => {
      clearInterval(timer)
      timer = 0
      if (entry.isIntersecting) {
        timer = setInterval(() => setPulsePhase((p) => (p + 1) % 4), 950)
      }
    })
    io.observe(ref.current)
    return () => {
      io.disconnect()
      clearInterval(timer)
    }
  }, [reduce])

  return (
    <div ref={ref} className="svn-pulse">
      <div className="svn-open-head">
        <span className="eyebrow">Parent Lineage · Hotel SVN Lake Palace (Est. 2007)</span>
        <div className="svn-legend-row">
          {['S', 'V', 'N'].map((ltr, idx) => {
            const active = reduce || pulsePhase === 3 || pulsePhase === idx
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

      <div className="svn-word-stage" aria-label="Svanya highlighting S V N initials">
        {LETTERS.map((item, idx) => {
          const isLit =
            item.svn && (reduce || pulsePhase === 3 || pulsePhase === item.svnIndex)
          return (
            <motion.span
              key={`${item.char}-${idx}`}
              className={`svn-glyph ${item.svn ? 'is-svn' : 'is-soft'} ${isLit ? 'lit' : ''}`}
              animate={isLit && !reduce ? { y: -6, scale: 1.04 } : { y: 0, scale: 1 }}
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
          SCENE 02A — THE LEXICON: Dictionary Entry & Guest-Completed Arc
         ========================================================= */}
      <section id="naming" className="chapter-section stage-act naming-lexicon-act">
        <div className="naming-forest-band" aria-hidden="true" />
        <div className="chapter-inner">
          <div className="naming-hero-split">
            <div className="naming-lead-col">
              {/* Beat 1: Eyebrow + Dictionary Headword + English Phonetic (sole script) */}
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.72, ease: LUX_EASE }}
              >
                <ChapterCrest label="The Name · Lexicon" />
                <div className="lexicon-headword-row" data-ribbon-target="">
                  <h2 className="lexicon-headword">
                    svan<em className="gold-word">ya</em>
                  </h2>
                  <span className="lexicon-pos">noun · coined house name</span>
                </div>

                <div className="lexicon-phonetic-line">
                  <span className="lexicon-ipa">/ svahn · yah /</span>
                  <span className="lexicon-pron-note">
                    English pronunciation — one smooth initial breath, opening into a warm open vowel.
                  </span>
                </div>
              </motion.div>

              {/* Beat 2: Rule draw separating headword from curated senses */}
              <GoldHairline delay={0.18} style={{ margin: '28px 0 26px' }} />

              {/* Beat 3: Staggered Lexicon Definitions — eye travels one sense at a time */}
              <div className="lexicon-senses-list">
                {LEXICON_SENSES.map((sense, idx) => (
                  <motion.div
                    key={sense.num}
                    className="lexicon-sense-item"
                    initial={reduce ? false : { opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.7, delay: 0.24 + idx * 0.16, ease: LUX_EASE }}
                  >
                    <span className="lexicon-sense-num">{sense.num}</span>
                    <div>
                      <p className="lexicon-sense-lead">{sense.lead}</p>
                      <p className="lexicon-sense-copy">{sense.copy}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Right Vitrine receiving the Home screen logo cleanly */}
            <div className="naming-dock-col">
              <div id="naming-stage-dock" className="mark-dock" style={{ width: 270, height: 270 }}>
                <div className="mark-dock-vitrine" />
                <DockedMark id="naming-docked-mark" mode="word" caption="Svanya · /svahn·yah/" />
              </div>
            </div>
          </div>

          {/* Beat 4: Guided Hand-off Cue down into Scene 02B (The Roots) */}
          <motion.div
            className="stage-next-row"
            initial={reduce ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.45, ease: LUX_EASE }}
          >
            <button type="button" className="stage-sun-next" onClick={goRoots} data-cursor="ROOTS">
              <span className="sun-mini-orb" />
              <span>Follow to Hotel SVN Roots ↓</span>
            </button>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          SCENE 02B — THE ROOTS: Hotel SVN Lake Palace & S·V·N Glow
         ========================================================= */}
      <section id="roots" className="chapter-section stage-act roots-stage-section">
        <div className="roots-antique-band" aria-hidden="true" />
        <div className="chapter-inner">
          {/* Beat 1: Headline + Origin Thesis */}
          <div className="roots-header-band">
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.72, ease: LUX_EASE }}
            >
              <ChapterCrest label="Origin · Hotel SVN Lake Palace" />
              <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 70px)' }} data-ribbon-target="">
                Anchored in <em className="gold-word">Hotel SVN Lake Palace</em> roots.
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
              Rather than invent a detached label, we coined a word exclusively for{' '}
              <b>Hotel SVN Lake Palace</b> — capturing the parent initials <b>S</b>, <b>V</b>, and <b>N</b> verbatim
              inside Svanya so twenty years of local Vizianagaram trust live in the very name of the kitchen.
            </motion.p>
          </div>

          <GoldHairline delay={0.22} style={{ margin: '40px 0 36px' }} />

          {/* Beat 2: Full-Stage Monumental S·V·N Sequence */}
          <motion.div
            className="naming-svn-open-band"
            initial={reduce ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.78, delay: 0.26, ease: LUX_EASE }}
          >
            <SvnPulse reduce={reduce} />
          </motion.div>

          {/* Beat 3: Quiet Kitchen Promise Takeaway */}
          <motion.div
            className="promise-open-quote"
            initial={reduce ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, delay: 0.36, ease: LUX_EASE }}
          >
            <blockquote>
              From Hotel SVN Lake Palace comes an unwritten word — made real only by a{' '}
              <em>promise this kitchen keeps, night after night.</em>
            </blockquote>
          </motion.div>

          {/* Beat 4: Guided Hand-off Cue into Scene 03 (Purpose) */}
          {onNext && (
            <motion.div
              className="stage-next-row"
              initial={reduce ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, delay: 0.45, ease: LUX_EASE }}
            >
              <button type="button" className="stage-sun-next" onClick={onNext} data-cursor="NEXT ACT">
                <span className="sun-mini-orb" />
                <span>Follow to Purpose &amp; Vision ↓</span>
              </button>
            </motion.div>
          )}
        </div>
      </section>
    </>
  )
}
