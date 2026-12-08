import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import { HANDSHAKE_BRIDGES } from '../data/brandData.js'
import { Cue, FilmChapterEnvelope, GoldHairline, LUX_EASE, ParallaxBleed, SpecularSweep, SplitLineReveal } from '../components/MotionPrimitives.jsx'

export default function ContextSection({ onNext }) {
  const reduce = useReducedMotion()
  const [activeBridgeId, setActiveBridgeId] = useState(HANDSHAKE_BRIDGES[0].id)

  const activeBridge = HANDSHAKE_BRIDGES.find((b) => b.id === activeBridgeId) || HANDSHAKE_BRIDGES[0]
  const baseZoom = activeBridge.thumbZoom || 1

  return (
    <section id="context" className="chapter-section">
      <ParallaxBleed src="./img/r-hall.jpg" alt="" />
      <FilmChapterEnvelope className="chapter-inner">
        <header className="context-chapter-header">
          <Cue delay={0.04} y={14}>
            <ChapterCrest label="Room to Touchpoint" />
          </Cue>
          <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 72px)', maxWidth: '18ch' }} delay={0.12}>
            First the room. <em className="gold-word">Then every surface.</em>
          </SplitLineReveal>
          <Cue delay={0.18} y={12}>
            <p className="context-header-kicker">
              Select a room finish to trace how timber, brass, plaster, and leather translate to table and screen.
            </p>
          </Cue>
        </header>

        <GoldHairline flush delay={0.22} style={{ margin: '26px 0 8px' }} />

        <Cue delay={0.16} y={18} className="handshake-bridge">
          <div className="handshake-bridge-head">
            <div>
              <span className="eyebrow" style={{ marginBottom: 6 }}>The Handshake · Room to Touchpoint</span>
              <p className="handshake-bridge-sub">
                Select a material to trace how the room translates to table and screen.
              </p>
            </div>
            <div className="chip-tabs" role="tablist" aria-label="Physical to digital material threads">
              {HANDSHAKE_BRIDGES.map((bridge) => {
                const isOn = activeBridge.id === bridge.id
                return (
                  <button
                    key={bridge.id}
                    type="button"
                    role="tab"
                    aria-selected={isOn}
                    className={`chip-tab ${isOn ? 'on' : ''}`}
                    onClick={() => setActiveBridgeId(bridge.id)}
                    data-cursor="Thread"
                  >
                    {isOn && (
                      <motion.span
                        layoutId="handshake-tab-pill"
                        className="chip-tab-bg"
                        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      />
                    )}
                    <span>{bridge.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="handshake-studio-stage">
            <div className="handshake-visual-stage">
              <div className="handshake-active-frame">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeBridge.id}
                    className="handshake-active-media"
                    initial={reduce ? false : { opacity: 0, clipPath: 'inset(10% 8% 10% 8%)' }}
                    animate={{
                      opacity: 1,
                      clipPath: reduce ? undefined : 'inset(0% 0% 0% 0%)',
                    }}
                    exit={reduce ? undefined : { opacity: 0 }}
                    transition={{ duration: 0.56, ease: LUX_EASE }}
                  >
                    <motion.img
                      src={activeBridge.img}
                      alt={activeBridge.surface}
                      initial={reduce ? false : { scale: baseZoom * 1.07 }}
                      animate={{ scale: baseZoom }}
                      transition={{ duration: 0.95, ease: LUX_EASE }}
                      style={
                        activeBridge.thumbZoom || activeBridge.thumbFocus
                          ? { transformOrigin: activeBridge.thumbFocus || '50% 50%' }
                          : undefined
                      }
                    />
                    <SpecularSweep active={!reduce} delay={0.1} />
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="handshake-active-caption">
                <div className="handshake-active-meta">
                  <span
                    className="handshake-active-dot"
                    style={{ background: activeBridge.id === 'brass' ? 'var(--metal)' : activeBridge.hex }}
                  />
                  <div className="handshake-active-title">{activeBridge.surface}</div>
                </div>
                <span className="handshake-active-code">
                  {activeBridge.label} · {activeBridge.hex}
                </span>
              </div>
            </div>

            <div className="handshake-unified-card">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeBridge.id}
                  className="handshake-unified-list"
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease: LUX_EASE }}
                >
                  <div className="handshake-unified-row">
                    <span className="eyebrow">01 · In the Room</span>
                    <p className="handshake-node-copy">{activeBridge.physical}</p>
                  </div>

                  <div className="handshake-unified-row">
                    <span className="eyebrow">02 · On the Table</span>
                    <p className="handshake-node-copy">{activeBridge.tactile}</p>
                  </div>

                  <div className="handshake-unified-row">
                    <span className="eyebrow">03 · On Screen</span>
                    <p className="handshake-node-copy">{activeBridge.digital}</p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </Cue>

        {onNext && (
          <Cue delay={0.2} y={12} className="stage-next-row">
            <button type="button" className="stage-sun-next" onClick={onNext} data-cursor="Next Act">
              <span className="stage-cue-pin" />
              <span>Follow to Purpose, Mission &amp; Vision ↓</span>
            </button>
          </Cue>
        )}
      </FilmChapterEnvelope>
    </section>
  )
}
