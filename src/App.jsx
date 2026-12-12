import { memo, useCallback, useEffect, useState } from 'react'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import { CHAPTERS } from './data/brandData.js'
import AmbientCanvas from './components/AmbientCanvas.jsx'
import FoilShaderCanvas from './components/FoilShaderCanvas.jsx'
import ScrollCinemaGrade from './components/ScrollCinemaGrade.jsx'
import MagneticCursor from './components/MagneticCursor.jsx'
import HeroToNamingBridge from './components/HeroToNamingBridge.jsx'
import AstrolabeIndex from './components/AstrolabeIndex.jsx'
import { LUX_EASE } from './components/MotionPrimitives.jsx'
import HeroSection from './sections/HeroSection.jsx'
import NamingSection from './sections/NamingSection.jsx'
import IdeologySection from './sections/IdeologySection.jsx'
import ContextSection from './sections/ContextSection.jsx'
import PurposeSection from './sections/PurposeSection.jsx'
import PositioningSection from './sections/PositioningSection.jsx'
import EntryPointsSection from './sections/EntryPointsSection.jsx'
import MarkSection from './sections/MarkSection.jsx'
import ColourSection from './sections/ColourSection.jsx'
import TypographySection from './sections/TypographySection.jsx'
import SceneChoreographer from './components/SceneChoreographer.jsx'
import BrandWorldSection from './sections/BrandWorldSection.jsx'
import DriftTestSection from './sections/DriftTestSection.jsx'
import CloseSection from './sections/CloseSection.jsx'
import { usePageStops } from './components/useActStops.js'

// Module-level so it is the same function every render (memo-safe props).
const scrollTo = (id) => {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const getPreviewMode = () => {
  if (typeof window === 'undefined') {
    return { isolateContext: false, pages3to5: false, variant: 'e' }
  }
  const params = new URLSearchParams(window.location.search)
  const isolate = params.get('isolate')
  const pages = params.get('pages')
  const rawVariant = (params.get('variant') || 'e').toLowerCase()
  const variant = ['d', 'e', 'f'].includes(rawVariant) ? rawVariant : 'e'
  return {
    isolateContext: isolate === '04' || isolate === 'context',
    pages3to5: pages === '3-5',
    variant,
  }
}

// Background layers and the page itself are memoised: the nav's scroll state
// (scrolled / active scene) changes mid-scroll, and re-rendering every section on
// those frames is what made the hand-off hitch. Now only the nav and index update.
const Backdrop = memo(function Backdrop() {
  return (
    <>
      <FoilShaderCanvas />
      <AmbientCanvas />
      <ScrollCinemaGrade />
      <div className="vignette-layer" aria-hidden="true" />
      <MagneticCursor />
    </>
  )
})

const PageContent = memo(function PageContent({
  onToast,
  onZoom,
  isolateContext,
  pages3to5,
  variant,
  onJump,
}) {
  if (isolateContext) {
    return (
      <div className="scroll-stage-root" style={{ position: 'relative' }}>
        <main className="page-shell">
          <ContextSection onNext={() => onJump('mark')} variant={variant} />
        </main>
      </div>
    )
  }

  if (pages3to5) {
    return (
      <div className="scroll-stage-root" style={{ position: 'relative' }}>
        <main className="page-shell">
          <IdeologySection onNext={() => onJump('purpose')} />
          <PurposeSection onNext={() => onJump('context')} />
          <ContextSection onNext={() => onJump('mark')} variant={variant} />
        </main>
      </div>
    )
  }

  return (
    <div className="scroll-stage-root" style={{ position: 'relative' }}>
      <HeroToNamingBridge />
      <main className="page-shell">
        <HeroSection onEnter={goNaming} />
        <NamingSection onNext={goIdeology} />
        <IdeologySection onNext={goPurpose} />
        <PurposeSection onNext={goContext} />
        <ContextSection onNext={goMark} variant={variant} />
        <MarkSection onNext={goColour} />
        <ColourSection onCopy={onToast} onNext={goTypography} />
        <TypographySection onNext={goPositioning} />
        <PositioningSection onNext={goEntryPoints} />
        <EntryPointsSection />
        <BrandWorldSection onZoom={onZoom} />
        <DriftTestSection />
        <CloseSection onTop={goOpening} onExploreWorld={goBrandWorld} />
      </main>
      <SceneChoreographer />
    </div>
  )
})
const goNaming = () => scrollTo('naming')
const goIdeology = () => scrollTo('ideology')
const goContext = () => scrollTo('context')
const goPurpose = () => scrollTo('purpose')
const goPositioning = () => scrollTo('positioning')
const goEntryPoints = () => scrollTo('entry-points')
const goMark = () => scrollTo('mark')
const goColour = () => scrollTo('colour')
const goTypography = () => scrollTo('typography')
const goBrandWorld = () => scrollTo('brand-world')
const goOpening = () => scrollTo('opening')

export default function App() {
  const { isolateContext, pages3to5, variant } = getPreviewMode()
  const [activeChapter, setActiveChapter] = useState(
    isolateContext ? 'context' : pages3to5 ? 'ideology' : CHAPTERS[0].id,
  )
  const [scrolled, setScrolled] = useState(isolateContext || pages3to5)
  const [toast, setToast] = useState('')
  const [zoomItem, setZoomItem] = useState(null)

  const { scrollYProgress } = useScroll()
  const navArcRotate = useTransform(scrollYProgress, [0, 1], [0, 720])

  const showToast = setToast

  // Stable, so the page (memoised) does not re-render every scene each time the header changes chapter;
  // that full re-render cost ~60ms and showed as a jerk mid-scroll between scenes.
  const handleJump = useCallback((id) => {
    if ((isolateContext || pages3to5) && !document.getElementById(id)) {
      window.location.href = `${window.location.pathname}#${id}`
      return
    }
    scrollTo(id)
  }, [isolateContext, pages3to5])

  useEffect(() => {
    if (isolateContext || pages3to5 || window.location.hash === '#context') {
      document.documentElement.classList.remove('hero-intro-hold', 'hero-black-hold')
    }
  }, [isolateContext, pages3to5])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(t)
  }, [toast])

  useEffect(() => {
    if (isolateContext) {
      setActiveChapter('context')
      setScrolled(true)
      return undefined
    }
    // One rAF-coalesced pass per frame for both nav states (no layout reads per event).
    let raf = 0
    const updateActive = () => {
      raf = 0
      setScrolled(pages3to5 || window.scrollY > 40)
      const probeY = window.innerHeight * 0.36
      let current = pages3to5 ? 'ideology' : CHAPTERS[0].id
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
  }, [isolateContext, pages3to5])

  useEffect(() => {
    const quietBackdrop =
      activeChapter === 'ideology' ||
      activeChapter === 'context' ||
      activeChapter === 'mark' ||
      activeChapter === 'colour'
    document.documentElement.classList.toggle('scene-04-quiet-bg', quietBackdrop)
    return () => document.documentElement.classList.remove('scene-04-quiet-bg')
  }, [activeChapter])

  // Thermal guard: pause off-screen section animations and settle ambient loops when idle
  useEffect(() => {
    const root = document.documentElement
    const sections = Array.from(document.querySelectorAll('.page-shell > section'))
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle('is-offscreen', !entry.isIntersecting)
        }
      },
      { rootMargin: '120px 0px' },
    )
    sections.forEach((sec) => io.observe(sec))

    // Scenes more than a screen away are not drawn at all, so Safari can free their layers.
    // Nothing is unmounted: every animation keeps its state and is back well before the scene is.
    const reach = Math.round(window.innerHeight)
    const farIo = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle('is-far', !entry.isIntersecting)
        }
      },
      { rootMargin: `${reach}px 0px` },
    )
    sections.forEach((sec) => farIo.observe(sec))

    let idleTimer = 0
    const armIdle = () => {
      root.classList.remove('perf-idle')
      clearTimeout(idleTimer)
      if (!document.hidden) {
        idleTimer = window.setTimeout(() => {
          root.classList.add('perf-idle')
        }, 8000)
      }
    }
    const onVisibility = () => {
      if (document.hidden) {
        clearTimeout(idleTimer)
        root.classList.add('perf-idle')
      } else {
        armIdle()
      }
    }

    armIdle()
    window.addEventListener('pointermove', armIdle, { passive: true })
    window.addEventListener('pointerdown', armIdle, { passive: true })
    window.addEventListener('scroll', armIdle, { passive: true })
    window.addEventListener('wheel', armIdle, { passive: true })
    window.addEventListener('keydown', armIdle)
    window.addEventListener('focus', armIdle)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      io.disconnect()
      farIo.disconnect()
      clearTimeout(idleTimer)
      root.classList.remove('perf-idle')
      sections.forEach((sec) => sec.classList.remove('is-offscreen', 'is-far'))
      window.removeEventListener('pointermove', armIdle)
      window.removeEventListener('pointerdown', armIdle)
      window.removeEventListener('scroll', armIdle)
      window.removeEventListener('wheel', armIdle)
      window.removeEventListener('keydown', armIdle)
      window.removeEventListener('focus', armIdle)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [isolateContext, pages3to5])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setZoomItem(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  usePageStops()

  const activeObj = CHAPTERS.find((c) => c.id === activeChapter) || CHAPTERS[0]
  const navCenterTitle = activeObj.full

  return (
    <>
      <Backdrop />
      {/* Scenes 08–11 have no backdrop of their own: this one crossfades to each scene's colour */}
      <div className={`scene-wash is-${activeChapter}`} aria-hidden="true" />

      {/* Top Sticky Navigation */}
      <header className={`top-nav ${scrolled ? 'scrolled' : ''}`}>
        <button
          type="button"
          className="nav-wordmark"
          onClick={() => handleJump('opening')}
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
              {navCenterTitle}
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
      <PageContent
        onToast={showToast}
        onZoom={setZoomItem}
        isolateContext={isolateContext}
        pages3to5={pages3to5}
        variant={variant}
        onJump={handleJump}
      />

      {/* Content dissolves before it reaches the index, so the two never collide */}
      <div className={`index-veil ${scrolled ? 'on' : ''}`} aria-hidden="true" />

      {/* Clear Defined Index + Expandable Astrolabe Dial */}
      <AstrolabeIndex activeChapter={activeChapter} onJump={handleJump} />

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
                    <img decoding="async" src={zoomItem.pair.men} alt={`${zoomItem.title} — Men's Cut`} style={{ maxHeight: '68vh', width: '100%', objectFit: 'contain', objectPosition: '50% 15%' }} />
                    <img decoding="async" src={zoomItem.pair.women} alt={`${zoomItem.title} — Women's Cut`} style={{ maxHeight: '68vh', width: '100%', objectFit: 'contain', objectPosition: '50% 15%' }} />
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
                  <img decoding="async"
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
