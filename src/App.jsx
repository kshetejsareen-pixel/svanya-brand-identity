import { memo, useCallback, useEffect, useState } from 'react'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import { CHAPTERS } from './data/brandData.js'
import AmbientCanvas from './components/AmbientCanvas.jsx'
import FoilShaderCanvas from './components/FoilShaderCanvas.jsx'
import MagneticCursor from './components/MagneticCursor.jsx'
import ScrollRibbonLayer from './components/ScrollRibbonLayer.jsx'
import HeroToNamingBridge from './components/HeroToNamingBridge.jsx'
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

// Module-level so it is the same function every render (memo-safe props).
const scrollTo = (id) => {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// Background layers and the page itself are memoised: the nav's scroll state
// (scrolled / active scene) changes mid-scroll, and re-rendering every section on
// those frames is what made the hand-off hitch. Now only the nav and index update.
const Backdrop = memo(function Backdrop() {
  return (
    <>
      <FoilShaderCanvas />
      <AmbientCanvas />
      <div className="vignette-layer" aria-hidden="true" />
      <MagneticCursor />
    </>
  )
})

const PageContent = memo(function PageContent({ picks, onPick, onToast, onZoom }) {
  return (
    <div className="scroll-stage-root" style={{ position: 'relative' }}>
      <ScrollRibbonLayer />
      <HeroToNamingBridge />
      <main className="page-shell">
        <HeroSection onEnter={goNaming} />
        <NamingSection onNext={goPurpose} />
        <PurposeSection onNext={goPositioning} />
        <PositioningSection onNext={goMark} />
        <MarkSection />
        <ContextSection />
        <ColourSection onCopy={onToast} />
        <TypographySection />
        <CollateralSection picks={picks} onPick={onPick} onZoom={onZoom} />
        <UniformsMenuSection onZoom={onZoom} />
        <BrandWorldSection onZoom={onZoom} />
        <CloseSection onTop={goOpening} />
      </main>
    </div>
  )
})
const goNaming = () => scrollTo('naming')
const goPurpose = () => scrollTo('purpose')
const goPositioning = () => scrollTo('positioning')
const goMark = () => scrollTo('mark')
const goOpening = () => scrollTo('opening')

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
  const navArcRotate = useTransform(scrollYProgress, [0, 1], [0, 720])

  const showToast = setToast

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(t)
  }, [toast])

  useEffect(() => {
    // One rAF-coalesced pass per frame for both nav states (no layout reads per event).
    let raf = 0
    const updateActive = () => {
      raf = 0
      setScrolled(window.scrollY > 40)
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

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(updateActive)
    }
    updateActive()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setZoomItem(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const handlePick = useCallback((pieceId, code) => {
    setPicks((prev) => ({ ...prev, [pieceId]: code }))
    setToast(`Saved choice: Option ${code}`)
  }, [])

  const activeObj = CHAPTERS.find((c) => c.id === activeChapter) || CHAPTERS[0]

  return (
    <>
      <Backdrop />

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
          <span className="nav-house-tag">
            Scene <b>{String(CHAPTERS.indexOf(activeObj) + 1).padStart(2, '0')}</b> / {CHAPTERS.length}
          </span>
        </div>

        <div className="nav-progress-line">
          <motion.div className="nav-progress-fill" style={{ scaleX: scrollYProgress }} />
        </div>
      </header>

      {/* Main Full-Scroll Editorial Flow with Base-Layer Solar Brush Canvas Behind Content */}
      <PageContent picks={picks} onPick={handlePick} onToast={showToast} onZoom={setZoomItem} />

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
