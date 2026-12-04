import { useState } from 'react'
import { motion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import { COLOUR_PROPORTIONS, SECONDARY_COLOURS } from '../data/brandData.js'
import { AnimatedCounter, LUX_EASE, ScrubbedMarquee, SplitLineReveal, TiltCard } from '../components/MotionPrimitives.jsx'

const SURFACE_PRESETS = [
  { id: 'menu', label: 'Evening Menu', bg: '#0B0B0B', accent: '#C9A227', text: '#ECE5D8', tag: '70% Black · 15% Bone · 10% Gold' },
  { id: 'pdr', label: 'Private Dining Seal', bg: '#470204', accent: '#E3C46A', text: '#ECE5D8', tag: 'Oxblood Reserve · Gold Foil' },
  { id: 'paper', label: 'Bone Stationary', bg: '#ECE5D8', accent: '#0B0B0B', text: '#0B0B0B', tag: 'Warm Gray 1 C · Crisp Ink' },
]

export default function ColourSection({ onCopy }) {
  const [hoveredSeg, setHoveredSeg] = useState(null)
  const [preset, setPreset] = useState(SURFACE_PRESETS[0])

  const copyHex = (label, hex) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(hex).catch(() => {})
    }
    onCopy(`${label} · ${hex} copied`)
  }

  return (
    <section id="colour" className="chapter-section" style={{ paddingTop: 0 }}>
      <ScrubbedMarquee
        baseVelocity={36}
        items={[
          '70% Obsidian #0B0B0B',
          '15% Bone #ECE5D8',
          '10% Metallic Gold 871 C',
          '5% Oxblood #470204',
          'Brushed Brass',
          'Cognac Saddle Leather',
        ]}
      />
      <div className="chapter-bleed" aria-hidden="true">
        <img src="./img/r-pdr.jpg" alt="" loading="lazy" />
      </div>
      <div className="chapter-inner" style={{ paddingTop: 'clamp(72px, 9vh, 110px)' }}>
        <div className="section-header-grid">
          <div>
            <ChapterCrest roman="IV" label="Chapter IV · Colour Architecture" />
            <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 72px)' }}>
              Black leads. Gold catches the eye.
            </SplitLineReveal>
          </div>
          <p className="lead-copy" style={{ marginTop: 0 }}>
            A strict <b>70 · 15 · 10 · 5</b> ratio governs every surface: obsidian grounds absorb the room, bone carries
            the reading, real metallic gold marks the brand, and oxblood arrives only as a rare seal.
          </p>
        </div>

        {/* Interactive Proportion Bar */}
        <div className="prop-bar-wrap" role="region" aria-label="Colour proportion ratios">
          {COLOUR_PROPORTIONS.map((c) => {
            const isHov = hoveredSeg === c.id
            const flexVal = hoveredSeg === null ? c.pct : isHov ? c.pct + 16 : Math.max(8, c.pct - 4)
            return (
              <motion.div
                key={c.id}
                className={`prop-seg ${c.cls}`}
                style={{ flexGrow: flexVal, flexShrink: 1, flexBasis: 0 }}
                initial={{ opacity: 0, scaleY: 0.85 }}
                whileInView={{ opacity: 1, scaleY: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.9, ease: LUX_EASE }}
                onPointerEnter={() => setHoveredSeg(c.id)}
                onPointerLeave={() => setHoveredSeg(null)}
                onClick={() => copyHex(c.name, c.hex)}
                data-cursor="COPY HEX"
              >
                <div className="prop-num">
                  <AnimatedCounter to={c.pct} suffix="%" />
                </div>
                <div style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', marginTop: 8 }}>
                  {c.name}
                </div>
                <div style={{ fontSize: 11.5, opacity: 0.78, marginTop: 3 }}>{c.role}</div>
              </motion.div>
            )
          })}
        </div>

        {/* Sticky Split: Travelling Mark Dock + Swatch Deck */}
        <div className="sticky-split" style={{ marginTop: 44 }}>
          <div className="sticky-dock-col">
            <div
              className="mark-dock"
              data-mark-dock="colour"
              data-dock-mode="full"
              data-dock-caption="70% Black · 15% Bone · 10% Gold"
            >
              <div className="mark-dock-vitrine" />
            </div>
          </div>

          <div className="swatch-grid" style={{ marginTop: 0, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
            {COLOUR_PROPORTIONS.map((c) => (
              <TiltCard
                key={c.id}
                className="swatch-card"
                cursor="COPY HEX"
                onClick={() => copyHex(c.name, c.hex)}
              >
                <div
                  className="swatch-top"
                  style={{
                    background: c.id === 'gold' ? 'var(--metal)' : c.hex,
                    borderBottom: '1px solid rgba(11,11,11,0.12)',
                  }}
                />
                <div style={{ padding: '18px 20px' }}>
                  <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.7 }}>
                    {c.pantone}
                  </div>
                  <div style={{ fontFamily: 'var(--serif)', fontSize: 30, fontWeight: 400, lineHeight: 1.1, margin: '4px 0 10px' }}>
                    {c.name}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '64px 1fr', gap: '3px 10px', fontSize: 11.5 }}>
                    <strong>HEX</strong><span>{c.hex}</span>
                    <strong>RGB</strong><span>{c.rgb}</span>
                    <strong>CMYK</strong><span>{c.cmyk}</span>
                  </div>
                  <p style={{ fontSize: 12, opacity: 0.76, margin: '12px 0 0' }}>{c.desc}</p>
                </div>
              </TiltCard>
            ))}

            {SECONDARY_COLOURS.map((s) => (
              <TiltCard
                key={s.name}
                className="swatch-card"
                cursor="COPY HEX"
                onClick={() => copyHex(s.name, s.hex)}
              >
                <div className="swatch-top" style={{ background: s.hex }}>
                  <div className="swatch-thumb">
                    <img src={s.surface} alt={s.note} />
                  </div>
                </div>
                <div style={{ padding: '18px 20px' }}>
                  <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.7 }}>
                    {s.pantone}
                  </div>
                  <div style={{ fontFamily: 'var(--serif)', fontSize: 30, fontWeight: 400, lineHeight: 1.1, margin: '4px 0 10px' }}>
                    {s.name}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '64px 1fr', gap: '3px 10px', fontSize: 11.5 }}>
                    <strong>HEX</strong><span>{s.hex}</span>
                    <strong>RGB</strong><span>{s.rgb}</span>
                    <strong>CMYK</strong><span>{s.cmyk}</span>
                  </div>
                  <p style={{ fontSize: 12, opacity: 0.76, margin: '12px 0 0' }}>{s.note}</p>
                </div>
              </TiltCard>
            ))}
          </div>
        </div>

        {/* Live Surface Mood Previewer */}
        <div
          style={{
            marginTop: 48,
            padding: 28,
            border: '1px solid var(--line)',
            background: 'rgba(14,13,11,0.75)',
            display: 'grid',
            gridTemplateColumns: '1fr 1.1fr',
            gap: 28,
            alignItems: 'center',
          }}
        >
          <div>
            <span className="eyebrow">Surface Combination Preview</span>
            <h3 className="display-h3" style={{ marginTop: 10 }}>
              How surfaces wear the palette
            </h3>
            <p className="lead-copy" style={{ fontSize: 14 }}>
              Switch surface recipes below to inspect typography contrast and gold restraint across different guest
              touchpoints.
            </p>
            <div className="chip-tabs" style={{ marginTop: 20 }}>
              {SURFACE_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`chip-tab ${preset.id === p.id ? 'on' : ''}`}
                  onClick={() => setPreset(p)}
                >
                  {preset.id === p.id && <motion.span layoutId="colour-preset-pill" className="chip-tab-bg" />}
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <motion.div
            animate={{ backgroundColor: preset.bg, color: preset.text }}
            transition={{ duration: 0.55, ease: LUX_EASE }}
            style={{
              padding: '32px 28px',
              border: `1px solid ${preset.accent}`,
              minHeight: 210,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: preset.accent }}>
                {preset.tag}
              </span>
              <span style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 18, color: preset.accent }}>
                Svanya
              </span>
            </div>
            <div>
              <div style={{ fontFamily: 'var(--serif)', fontSize: 34, fontWeight: 300, lineHeight: 1.08 }}>
                An evening at the table.
              </div>
              <div style={{ fontSize: 13, opacity: 0.8, marginTop: 8 }}>
                Char-roasted malai broccoli · Smoked ghee kulcha · Table 12 · ₹680
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
