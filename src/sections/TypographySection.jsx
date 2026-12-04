import { useRef, useState } from 'react'
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import { TYPE_ROLES } from '../data/brandData.js'
import { LUX_EASE, SplitLineReveal } from '../components/MotionPrimitives.jsx'

export default function TypographySection() {
  const secRef = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: secRef,
    offset: ['start end', 'end start'],
  })
  const driftLeft = useTransform(scrollYProgress, [0, 1], [-22, 18])
  const driftRight = useTransform(scrollYProgress, [0, 1], [22, -18])

  const [sampleText, setSampleText] = useState('Welcome to Svanya')
  const [fontSize, setFontSize] = useState(64)
  const [tracking, setTracking] = useState(-1)
  const [italic, setItalic] = useState(false)
  const [foilMode, setFoilMode] = useState(true)

  return (
    <section id="typography" ref={secRef} className="chapter-section">
      <div className="chapter-inner">
        <div className="section-header-grid">
          <div>
            <ChapterCrest roman="V" label="Chapter V · Kinetic Typography" />
            <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 72px)' }}>
              Two voices. One quiet room.
            </SplitLineReveal>
          </div>
          <p className="lead-copy" style={{ marginTop: 0 }}>
            <b>The Seasons</b> (represented here with Cormorant Garamond Variable) speaks in headings and the single
            italic voice line. <b>Hanken Grotesk</b> handles every menu item, ₹ price, and low-light detail.
          </p>
        </div>

        {/* Big Animated Specimen Pair */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 24,
            marginBottom: 42,
          }}
        >
          <motion.div
            whileHover={{ y: -4 }}
            style={{
              padding: '30px 28px',
              borderRadius: 8,
              border: '1px solid rgba(227, 196, 106, 0.16)',
              background: 'rgba(15,14,12,0.58)',
              backdropFilter: 'blur(10px)',
            }}
          >
            <span className="eyebrow">Display Face · The Seasons</span>
            <motion.div
              style={{
                x: reduce ? 0 : driftLeft,
                fontFamily: 'var(--serif)',
                fontWeight: 300,
                fontSize: 'clamp(56px, 7vw, 108px)',
                lineHeight: 0.92,
                marginTop: 14,
              }}
            >
              Aa Ss <span className="lus-text" style={{ fontStyle: 'italic' }}>Italic</span>
            </motion.div>
            <p className="lead-copy" style={{ fontSize: 13.5 }}>
              A high-contrast serif whose sweeping curves echo the hand-loaded brush arc. Light for headlines; Light
              Italic for a single evocative line per surface.
            </p>
            <a className="pill-btn" style={{ marginTop: 16 }} href="./fonts/CormorantGaramond-Variable.ttf" download>
              Download Cormorant TTF
            </a>
          </motion.div>

          <motion.div
            whileHover={{ y: -4 }}
            style={{
              padding: '30px 28px',
              borderRadius: 8,
              border: '1px solid rgba(227, 196, 106, 0.16)',
              background: 'rgba(15,14,12,0.58)',
              backdropFilter: 'blur(10px)',
            }}
          >
            <span className="eyebrow">Utility Face · Hanken Grotesk</span>
            <motion.div
              style={{
                x: reduce ? 0 : driftRight,
                fontFamily: 'var(--sans)',
                fontWeight: 400,
                fontSize: 'clamp(52px, 6.2vw, 94px)',
                letterSpacing: '-0.03em',
                lineHeight: 0.95,
                marginTop: 14,
              }}
            >
              Aa Gg <span style={{ color: 'var(--gold-light)', fontWeight: 500 }}>₹780</span>
            </motion.div>
            <p className="lead-copy" style={{ fontSize: 13.5 }}>
              Open counters and tabular figures engineered to remain crisp at 9–11 pt under warm candlelight, complete
              with the Indian rupee sign.
            </p>
            <a className="pill-btn" style={{ marginTop: 16 }} href="./fonts/HankenGrotesk-Variable.ttf" download>
              Download Hanken TTF
            </a>
          </motion.div>
        </div>

        {/* Live Interactive Type Tester + 6-Role Hierarchy */}
        <div className="type-lab-grid">
          <div className="type-tester">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <span className="eyebrow">Live Specimen Studio — Type Anything</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="pill-btn" onClick={() => setItalic((v) => !v)}>
                  {italic ? 'Italic: ON' : 'Italic: OFF'}
                </button>
                <button type="button" className="pill-btn" onClick={() => setFoilMode((v) => !v)}>
                  {foilMode ? 'Gold Foil' : 'Bone Ink'}
                </button>
              </div>
            </div>

            <input
              type="text"
              value={sampleText}
              onChange={(e) => setSampleText(e.target.value)}
              className="type-editable"
              style={{
                fontSize: `${fontSize}px`,
                letterSpacing: `${tracking * 0.01}em`,
                fontStyle: italic ? 'italic' : 'normal',
                fontWeight: 300,
                lineHeight: 1.05,
                color: foilMode ? 'var(--gold-light)' : 'var(--bone)',
                textShadow: foilMode ? '0 0 28px rgba(227, 196, 106, 0.32)' : 'none',
              }}
              aria-label="Live typography tester"
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginTop: 22 }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: 'var(--mute)', marginBottom: 6 }}>
                  <span>Size</span>
                  <span>{fontSize} px</span>
                </div>
                <input
                  className="range-gold"
                  type="range"
                  min={28}
                  max={96}
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: 'var(--mute)', marginBottom: 6 }}>
                  <span>Tracking</span>
                  <span>{tracking}%</span>
                </div>
                <input
                  className="range-gold"
                  type="range"
                  min={-4}
                  max={14}
                  value={tracking}
                  onChange={(e) => setTracking(Number(e.target.value))}
                />
              </div>
            </div>

            <div style={{ display: 'grid', placeItems: 'center', marginTop: 28, height: 170 }}>
              <div
                className="mark-dock"
                style={{ width: 160, height: 160 }}
                data-mark-dock="typography"
                data-dock-mode="word"
                data-dock-opacity="0.9"
                data-dock-caption="The Seasons Light · hand-kerned"
              >
                <div className="mark-dock-vitrine" />
              </div>
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--line)' }}>
            {TYPE_ROLES.map((r, i) => (
              <motion.div
                key={r.num}
                initial={{ opacity: 0, x: 18 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: i * 0.06, ease: LUX_EASE }}
                whileHover={{ x: 6 }}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '32px 96px 86px 1fr',
                  gap: 10,
                  alignItems: 'baseline',
                  padding: '14px 0',
                  borderBottom: '1px solid var(--line)',
                  fontSize: 12.5,
                }}
              >
                <span style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', color: 'var(--gold)', fontSize: 16 }}>
                  {r.num}
                </span>
                <span style={{ color: 'var(--bone)', fontWeight: 500 }}>{r.role}</span>
                <span style={{ color: 'var(--gold-light)', fontVariantNumeric: 'tabular-nums' }}>{r.size}</span>
                <span style={{ color: 'var(--mute)' }}>{r.spec}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
