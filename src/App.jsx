import { useEffect, useState } from 'react'
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from 'framer-motion'
import { CHAPTERS } from './data/brandData.js'
import AmbientCanvas from './components/AmbientCanvas.jsx'
import FoilShaderCanvas from './components/FoilShaderCanvas.jsx'
import MagneticCursor from './components/MagneticCursor.jsx'
import ScrollRibbonLayer from './components/ScrollRibbonLayer.jsx'
import TravellingMark from './components/TravellingMark.jsx'
import AstrolabeIndex from './components/AstrolabeIndex.jsx'
import { LUX_EASE } from './components/MotionPrimitives.jsx'
import HeroSection from './sections/HeroSection.jsx'
import NamingSection from './sections/NamingSection.jsx'
import PurposeSection from './sections/PurposeSection.jsx'
import PositioningSection from './sections/PositioningSection.jsx'
import MarkSection from './sections/MarkSection.jsx'
import ContextSection from './sections/ContextSection.jsx'
import ColourSection from './sections/ColourSection.jsx'
import TypographySection from './sections/TypographySection.jsx'
import CollateralSection from './sections/CollateralSection.jsx'
import UniformsMenuSection from './sections/UniformsMenuSection.jsx'
import BrandWorldSection from './sections/BrandWorldSection.jsx'
import CloseSection from './sections/CloseSection.jsx'

export default function App() {
  const [activeChapter, setActiveChapter] = useState(CHAPTERS[0].id)
  const [scrolled, setScrolled] = useState(false)
  const [toast, setToast] = useState('')
  const [zoomItem, setZoomItem] = useState(null)
  const [picks, setPicks] = useState({
    'table-mats': 'C',
    napkins: 'A',
    coasters: 'A',
    'bill-jackets': 'A',
  })

  const { scrollYProgress } = useScroll()
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 180, damping: 28 })
  const navArcRotate = useTransform(smoothProgress, [0, 1], [0, 720])

  const showToast = (msg) => {
    setToast(msg)
  }

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(t)
  }, [toast])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const updateActive = () => {
      const probeY = window.innerHeight * 0.36
      let current = CHAPTERS[0].id
      for (const c of CHAPTERS) {
        const el = document.getElementById(c.id)
        if (!el) continue
        const r = el.getBoundingClientRect()
        if (r.top <= probeY && r.bottom > probeY * 0.5) {
          current = c.id
        }
      }
      setActiveChapter(current)
    }

    updateActive()
    window.addEventListener('scroll', updateActive, { passive: true })
    window.addEventListener('resize', updateActive)
    return () => {
      window.removeEventListener('scroll', updateActive)
      window.removeEventListener('resize', updateActive)
    }
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setZoomItem(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const scrollTo = (id) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handlePick = (pieceId, code) => {
    setPicks((prev) => ({ ...prev, [pieceId]: code }))
    showToast(`Saved choice: Option ${code}`)
  }

  const activeObj = CHAPTERS.find((c) => c.id === activeChapter) || CHAPTERS[0]

  return (
    <>
      <FoilShaderCanvas />
      <AmbientCanvas />
      <TravellingMark />
      <div className="vignette-layer" aria-hidden="true" />
      <MagneticCursor />

      {/* Top Sticky Navigation */}
      <header className={`top-nav ${scrolled ? 'scrolled' : ''}`}>
        <button
          type="button"
          className="nav-wordmark"
          onClick={() => scrollTo('opening')}
          aria-label="Scroll to opening"
        >
          <motion.svg
            viewBox="0 0 40 40"
            className="nav-arc-spin"
            style={{ rotate: navArcRotate }}
            aria-hidden="true"
          >
            <path
              d="M 31 11 A 15 15 0 1 0 34 25"
              fill="none"
              stroke="#E3C46A"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          </motion.svg>
          <div className="nav-wordmark-box">
            <div className="mask-el m-word lus-surface" />
          </div>
        </button>

        <div className="nav-center">
          <AnimatePresence mode="wait">
            <motion.span
              key={activeObj.id}
              className="nav-chapter-title"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28 }}
            >
              {activeObj.full}
            </motion.span>
          </AnimatePresence>
        </div>

        <div className="nav-right">
          <span className="nav-house-tag">Brand Identity System</span>
        </div>

        <div className="nav-progress-line">
          <motion.div className="nav-progress-fill" style={{ scaleX: smoothProgress }} />
        </div>
      </header>

      {/* Main Full-Scroll Editorial Flow with Base-Layer Solar Brush Canvas Behind Content */}
      <div className="scroll-stage-root" style={{ position: 'relative' }}>
        <ScrollRibbonLayer />
        <main className="page-shell">
          <HeroSection onEnter={() => scrollTo('naming')} />
          <NamingSection onNext={() => scrollTo('purpose')} />
          <PurposeSection onNext={() => scrollTo('positioning')} />
          <PositioningSection onNext={() => scrollTo('mark')} />
          <MarkSection />
          <ContextSection />
          <ColourSection onCopy={showToast} />
          <TypographySection />
          <CollateralSection picks={picks} onPick={handlePick} onZoom={setZoomItem} />
          <UniformsMenuSection onZoom={setZoomItem} />
          <BrandWorldSection onZoom={setZoomItem} />
          <CloseSection onTop={() => scrollTo('opening')} />
        </main>
      </div>

      {/* Clear Defined Index + Expandable Astrolabe Dial */}
      <AstrolabeIndex activeChapter={activeChapter} onJump={scrollTo} />

      {/* Toast Feedback */}
      <AnimatePresence>
        {toast && (
          <motion.div
            className="toast-gold"
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ duration: 0.25 }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Zoom Lightbox */}
      <AnimatePresence>
        {zoomItem && (
          <motion.div
            className="lightbox-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomItem(null)}
          >
            <motion.div
              className="lightbox-card"
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 18 }}
              transition={{ duration: 0.35, ease: LUX_EASE }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ maxHeight: '72vh', overflow: 'hidden', background: '#050505', display: 'grid', placeItems: 'center' }}>
                {zoomItem.videoSrc ? (
                  <video
                    src={zoomItem.videoSrc}
                    poster={zoomItem.img}
                    controls
                    autoPlay
                    loop
                    muted
                    playsInline
                    style={{ maxHeight: '72vh', width: '100%', objectFit: 'contain' }}
                  />
                ) : (
                  <img
                    src={zoomItem.img}
                    alt={zoomItem.title}
                    style={{ maxHeight: '72vh', width: '100%', objectFit: 'contain' }}
                  />
                )}
              </div>
              <div
                style={{
                  padding: '20px 26px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 20,
                  borderTop: '1px solid var(--line)',
                }}
              >
                <div>
                  <div style={{ fontFamily: 'var(--serif)', fontSize: 26, color: 'var(--gold-pale)' }}>
                    {zoomItem.title}
                  </div>
                  <div style={{ fontSize: 13.5, color: 'var(--mute)', marginTop: 4 }}>{zoomItem.note}</div>
                </div>
                <button type="button" className="pill-btn" onClick={() => setZoomItem(null)}>
                  Close [Esc]
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
