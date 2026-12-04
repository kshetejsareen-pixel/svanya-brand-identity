import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import { MENU_SHOWCASE, UNIFORM_ROLES } from '../data/brandData.js'
import { CurtainImage, LUX_EASE, SplitLineReveal, TiltCard } from '../components/MotionPrimitives.jsx'

export default function UniformsMenuSection({ onZoom }) {
  const [division, setDivision] = useState('foh')
  const [cutFilter, setCutFilter] = useState('both')

  const current = UNIFORM_ROLES[division]

  return (
    <section id="uniforms" className="chapter-section">
      <div className="chapter-bleed" aria-hidden="true">
        <img src="./img/r-lobby.jpg" alt="" loading="lazy" />
      </div>
      <div className="chapter-inner">
        <div className="section-header-grid">
          <div>
            <ChapterCrest roman="VII" label="Chapter VII · Uniforms & Menu Architecture" />
            <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 72px)' }}>
              One band collar. Two books at the table.
            </SplitLineReveal>
          </div>
          <p className="lead-copy" style={{ marginTop: 0 }}>
            Every front- and back-of-house garment shares the same band collar so the brigade reads as one house across
            the room. Below, explore the tailored silhouettes and final Food &amp; Beverage menu spreads.
          </p>
        </div>

        {/* Uniforms Controls */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16, marginBottom: 26 }}>
          <div className="chip-tabs" role="tablist" aria-label="Uniform division">
            {[
              { id: 'foh', label: 'Front of House' },
              { id: 'boh', label: 'Back of House' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`chip-tab ${division === tab.id ? 'on' : ''}`}
                onClick={() => setDivision(tab.id)}
              >
                {division === tab.id && <motion.span layoutId="uniform-div-pill" className="chip-tab-bg" />}
                {tab.label}
              </button>
            ))}
          </div>

          <div className="chip-tabs" role="tablist" aria-label="Cut filter">
            {[
              { id: 'both', label: 'Side by Side' },
              { id: 'men', label: "Men's Cut" },
              { id: 'women', label: "Women's Cut" },
            ].map((c) => (
              <button
                key={c.id}
                type="button"
                className={`chip-tab ${cutFilter === c.id ? 'on' : ''}`}
                onClick={() => setCutFilter(c.id)}
              >
                {cutFilter === c.id && <motion.span layoutId="uniform-cut-pill" className="chip-tab-bg" />}
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={division}
            className="uniform-layout"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.45, ease: LUX_EASE }}
          >
            <div>
              <TiltCard
                cursor="EXPAND"
                style={{ padding: 12 }}
                onClick={() => onZoom({ img: current.groupImg, title: `${current.label} Team`, note: current.rules.join(' ') })}
              >
                <CurtainImage src={current.groupImg} alt={current.label} />
                <div style={{ paddingTop: 14 }}>
                  <span className="eyebrow" style={{ fontSize: 10 }}>{current.label}</span>
                  <ul style={{ listStyle: 'none', padding: 0, margin: '12px 0 0', borderTop: '1px solid var(--line)' }}>
                    {current.rules.map((r, idx) => (
                      <li
                        key={idx}
                        style={{
                          padding: '9px 0',
                          borderBottom: '1px solid var(--line)',
                          fontSize: 12.5,
                          color: 'var(--mute)',
                        }}
                      >
                        <strong style={{ color: 'var(--gold)', fontFamily: 'var(--serif)', fontStyle: 'italic', marginRight: 8 }}>
                          0{idx + 1}
                        </strong>
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
              </TiltCard>
            </div>

            <div className="roles-grid">
              {current.roles.map((role) => (
                <TiltCard key={role.name} className="role-card" cursor="LOOKBOOK">
                  <div
                    className="role-pair"
                    style={{ gridTemplateColumns: cutFilter === 'both' ? '1fr 1fr' : '1fr' }}
                  >
                    {(cutFilter === 'both' || cutFilter === 'men') && (
                      <div
                        className="curtain-frame"
                        style={{ aspectRatio: cutFilter === 'both' ? '3/4' : '4/4.3' }}
                        onClick={() => onZoom({ img: role.men, title: `${role.name} — Men's Cut`, note: role.detail })}
                      >
                        <img src={role.men} alt={`${role.name} men's cut`} loading="lazy" />
                      </div>
                    )}
                    {(cutFilter === 'both' || cutFilter === 'women') && (
                      <div
                        className="curtain-frame"
                        style={{ aspectRatio: cutFilter === 'both' ? '3/4' : '4/4.3' }}
                        onClick={() => onZoom({ img: role.women, title: `${role.name} — Women's Cut`, note: role.detail })}
                      >
                        <img src={role.women} alt={`${role.name} women's cut`} loading="lazy" />
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 12 }}>
                    <span style={{ fontFamily: 'var(--serif)', fontSize: 22, color: 'var(--bone)' }}>{role.name}</span>
                    <span style={{ fontSize: 12, color: 'var(--mute)' }}>{role.detail}</span>
                  </div>
                </TiltCard>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Menu Design Showcase */}
        <div style={{ marginTop: 68, paddingTop: 52, borderTop: '1px solid var(--line)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 200px', gap: 28, alignItems: 'center' }}>
            <div>
              <span className="eyebrow">Menu Design &amp; Direction Studies</span>
              <h3 className="display-h2" style={{ fontSize: 'clamp(28px, 3.2vw, 46px)' }}>
                Food &amp; Beverage Books
              </h3>
              <p className="lead-copy" style={{ fontSize: 14 }}>
                Final Food &amp; Bar spreads alongside editorial direction studies. Click any spread to inspect in full
                resolution.
              </p>
            </div>
            <div style={{ display: 'grid', placeItems: 'center', height: 185 }}>
              <div
                className="mark-dock"
                style={{ width: 175, height: 175 }}
                data-mark-dock="uniforms"
                data-dock-mode="full"
                data-dock-opacity="0.9"
                data-dock-caption="Crest across collar & cover"
              >
                <div className="mark-dock-vitrine" />
              </div>
            </div>
          </div>

          <div className="menu-grid">
            {MENU_SHOWCASE.map((m, idx) => (
              <TiltCard
                key={m.id}
                cursor="INSPECT SPREAD"
                style={{ padding: 12 }}
                onClick={() => onZoom({ img: m.img, title: `${m.kind} · ${m.title}`, note: m.note })}
              >
                <CurtainImage src={m.img} alt={m.title} delay={idx * 0.06} />
                <div style={{ paddingTop: 12 }}>
                  <span style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--gold)' }}>
                    {m.kind}
                  </span>
                  <div style={{ fontFamily: 'var(--serif)', fontSize: 21, color: 'var(--bone)', marginTop: 3 }}>
                    {m.title}
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--mute)', margin: '4px 0 0' }}>{m.note}</p>
                </div>
              </TiltCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
