import { memo, useEffect, useState } from 'react'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import { CHAPTERS } from './data/brandData.js'
import AmbientCanvas from './components/AmbientCanvas.jsx'
import FoilShaderCanvas from './components/FoilShaderCanvas.jsx'
import MagneticCursor from './components/MagneticCursor.jsx'
import HeroToNamingBridge from './components/HeroToNamingBridge.jsx'
import DesignerInterlude from './components/DesignerInterlude.jsx'
import AstrolabeIndex from './components/AstrolabeIndex.jsx'
import { LUX_EASE } from './components/MotionPrimitives.jsx'
import HeroSection from './sections/HeroSection.jsx'
import NamingSection from './sections/NamingSection.jsx'
import ContextSection from './sections/ContextSection.jsx'
import PurposeSection from './sections/PurposeSection.jsx'
import PositioningSection from './sections/PositioningSection.jsx'
import MarkSection from './sections/MarkSection.jsx'
import ColourSection from './sections/ColourSection.jsx'
import TypographySection from './sections/TypographySection.jsx'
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

const PageContent = memo(function PageContent({ onToast, onZoom }) {
  return (
    <div className="scroll-stage-root" style={{ position: 'relative' }}>
      <HeroToNamingBridge />
      <main className="page-shell">
        <HeroSection onEnter={goNaming} />
        <NamingSection onNext={goInterludeHandshake} />
        <DesignerInterlude
          id="interlude-handshake"
          indexLabel="Studio Ideology · Physical to Digital"
          headline={
            <>
              Svanya arrived with finished dining room layouts and{' '}
              <span className="gold-word is-upright">3D interior renders already in hand.</span>
            </>
          }
          body={
            <>
              Our studio ideology begins there: physical architecture and digital screens must
              shake hands cleanly — so every colour, pattern, and detail flows straight from the
              space and guests meet one cohesive brand at every point of contact.
            </>
          }
          axioms={[
            {
              num: '01 · Material First',
              copy: 'Colour, texture, and pattern come from physical renders — never invented for a slide deck.',
            },
            {
              num: '02 · One Threshold',
              copy: 'The glow behind a steel entrance flute obeys the same restraint as the glow on a screen.',
            },
            {
              num: '03 · Zero Translation Loss',
              copy: 'From signage to coasters, table mats, uniforms, and pixels, every surface speaks one dialect.',
            },
          ]}
          pullQuote="The guest never notices where architecture ends and graphics begin."
          nextLabel="Enter the Room & Materials ↓"
          onNext={goContext}
          tone="obsidian"
          frieze="p01"
        />
        <ContextSection onNext={goPurpose} />
        <PurposeSection onNext={goInterludeVanguard} />
        <DesignerInterlude
          id="interlude-vanguard"
          indexLabel="Studio Note II · Vanguard Positioning"
          headline={
            <>
              To lead a city for the first time requires{' '}
              <em className="gold-word">restraint, not noise.</em>
            </>
          }
          body={
            <>
              Backed by two decades of Hotel SVN Lake Palace hospitality in Vizianagaram, Svanya did
              not need loud spectacle to announce itself. Positioning an 84-cover pioneer dining
              room meant choosing composure, generous quiet space, and assurance over category
              cliché.
            </>
          }
          axioms={[
            {
              num: '01 · Pioneer Calm',
              copy: 'Confidence comes from introducing unfamiliar flavour cleanly rather than raising volume.',
            },
            {
              num: '02 · Subtraction Over Ornament',
              copy: 'What stays empty on dark velvet or matte card gives weight to every gold stroke.',
            },
            {
              num: '03 · Earned Authority',
              copy: 'Twenty years of parent-house trust compressed into quiet architectural proportion.',
            },
          ]}
          pullQuote="Luxury in an emerging market is never louder — only surer."
          nextLabel="Step Into Market Position ↓"
          onNext={goPositioning}
          tone="burgundy"
          frieze="p02"
        />
        <PositioningSection onNext={goMark} />
        <MarkSection />
        <ColourSection onCopy={onToast} />
        <TypographySection />
        <DesignerInterlude
          id="interlude-system"
          indexLabel="Studio Note III · One Cohesive System"
          headline={
            <>
              One geometry from <em className="gold-word">brass screen to browser.</em>
            </>
          }
          body={
            <>
              Every touchpoint in the Brand World ahead — table objects, band-collared brigade
              wardrobe, Food &amp; Beverage books, foil stationery, takeaway packaging, gifting
              displays, social directions, and P01/P02 pattern weaves — draws from one shared
              system: 50% Jet Black matte ground, 20% Forest Green, and open-at-2-o’clock gold foil.
            </>
          }
          axioms={[
            {
              num: '01 · Colour Discipline',
              copy: 'Black leads cleanly; foil remains metal and light rather than flat paint.',
            },
            {
              num: '02 · Lattice Lineage',
              copy: 'P01 fretwork and P02 rosette geometry stitch architecture directly into stationery.',
            },
            {
              num: '03 · Living Stewardship',
              copy: 'Specifications written tight enough to scale city after city without dilution.',
            },
          ]}
          pullQuote="System is simply care sustained across every surface a guest touches."
          nextLabel="Enter the Brand World ↓"
          onNext={goBrandWorld}
          tone="obsidian"
          frieze="p01"
        />
        <BrandWorldSection onZoom={onZoom} />
        <CloseSection onTop={goOpening} onExploreWorld={goBrandWorld} />
      </main>
    </div>
  )
})
const goNaming = () => scrollTo('naming')
const goInterludeHandshake = () => scrollTo('interlude-handshake')
const goContext = () => scrollTo('context')
const goPurpose = () => scrollTo('purpose')
const goInterludeVanguard = () => scrollTo('interlude-vanguard')
const goPositioning = () => scrollTo('positioning')
const goMark = () => scrollTo('mark')
const goBrandWorld = () => scrollTo('brand-world')
const goOpening = () => scrollTo('opening')

export default function App() {
  const [activeChapter, setActiveChapter] = useState(CHAPTERS[0].id)
  const [scrolled, setScrolled] = useState(false)
  const [toast, setToast] = useState('')
  const [zoomItem, setZoomItem] = useState(null)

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
        if (r.top <= probeY) {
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
          <div className="nav-wordmark-typo">
            <span className="nav-brand-name lus-text">Svanya</span>
            <span className="nav-brand-sub">Modern Indian Kitchen</span>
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
      <PageContent onToast={showToast} onZoom={setZoomItem} />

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
                {zoomItem.pair ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 16, width: '100%', maxHeight: '72vh', padding: 16 }}>
                    <img src={zoomItem.pair.men} alt={`${zoomItem.title} — Men's Cut`} style={{ maxHeight: '68vh', width: '100%', objectFit: 'contain', objectPosition: '50% 15%' }} />
                    <img src={zoomItem.pair.women} alt={`${zoomItem.title} — Women's Cut`} style={{ maxHeight: '68vh', width: '100%', objectFit: 'contain', objectPosition: '50% 15%' }} />
                  </div>
                ) : zoomItem.videoSrc ? (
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
