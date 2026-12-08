import { useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import DockedMark from '../components/DockedMark.jsx'
import { PATTERNS, PatternFrieze } from '../components/PatternSystem.jsx'
import {
  AnimatedCounter,
  Cue,
  FilmChapterEnvelope,
  GoldHairline,
  LUX_EASE,
  ParallaxBleed,
  ScrubbedMarquee,
  SpecularSweep,
  SplitLineReveal,
} from '../components/MotionPrimitives.jsx'
import {
  BRAND_WORLD_CATEGORIES,
  BRAND_WORLD_ITEMS,
  BRAND_WORLD_TOTAL_VIEWS,
} from '../data/brandWorldData.js'

const VIEW_MODES = [
  { id: 'stage', label: 'Cinema Stage' },
  { id: 'grid', label: 'Lookbook Grid' },
  { id: 'index', label: 'Spec Ledger' },
]

const LOOM_MOTIONS = [
  { id: 'sheen', label: 'Sheen' },
  { id: 'weave', label: 'Joint Weave' },
  { id: 'drift', label: 'Drift' },
]

const WARDROBE_CUTS = [
  { id: 'both', label: 'Side by Side' },
  { id: 'men', label: "Men's Cut" },
  { id: 'women', label: "Women's Cut" },
]

const getVariantCode = (variant, idx) =>
  variant?.code || String.fromCharCode(65 + idx)

export default function BrandWorldSection({ onZoom }) {
  const uid = useId().replace(/:/g, '')
  const reduce = useReducedMotion()
  const [activeCategory, setActiveCategory] = useState('all')
  const [viewMode, setViewMode] = useState('stage')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedId, setSelectedId] = useState(BRAND_WORLD_ITEMS[0]?.id || '')
  const [autoTour, setAutoTour] = useState(false)
  const [slideDir, setSlideDir] = useState(1)
  const [wipeTick, setWipeTick] = useState(0)

  // Inline contextual inspector states
  const [variantIdx, setVariantIdx] = useState(0)
  const [gridVariants, setGridVariants] = useState({})
  const [wardrobeCut, setWardrobeCut] = useState('both')
  const [patMode, setPatMode] = useState('variant')
  const [tileScale, setTileScale] = useState(0.85)
  const [strokeW, setStrokeW] = useState(1.2)
  const [loomMotion, setLoomMotion] = useState('sheen')
  const [haloOn, setHaloOn] = useState(true)
  const [drawKey, setDrawKey] = useState(0)

  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const filmstripRef = useRef(null)
  const filmstripSyncRef = useRef(false)

  // Reset contextual inspector state cleanly whenever selectedId changes
  useEffect(() => {
    setVariantIdx(0)
    setWardrobeCut('both')
    setPatMode('variant')
    setTileScale(0.85)
    setStrokeW(1.2)
    setLoomMotion('sheen')
    setHaloOn(true)
    setDrawKey((k) => k + 1)
  }, [selectedId])

  // Raking candlelight specular glare over the Cinema Stage
  const glareX = useMotionValue(50)
  const glareY = useMotionValue(40)
  const smoothGlareX = useSpring(glareX, { stiffness: 110, damping: 24 })
  const smoothGlareY = useSpring(glareY, { stiffness: 110, damping: 24 })
  const sheenBg = useMotionTemplate`radial-gradient(460px circle at ${smoothGlareX}% ${smoothGlareY}%, rgba(255, 243, 196, 0.16), rgba(212, 175, 55, 0.05) 45%, transparent 72%)`

  const categoryCounts = useMemo(() => {
    const counts = { all: BRAND_WORLD_ITEMS.length }
    for (const item of BRAND_WORLD_ITEMS) {
      counts[item.category] = (counts[item.category] || 0) + 1
    }
    return counts
  }, [])

  const loomCount = useMemo(
    () => BRAND_WORLD_ITEMS.filter((i) => Boolean(i.loomId)).length,
    []
  )

  const currentCategoryMeta = useMemo(
    () =>
      BRAND_WORLD_CATEGORIES.find((c) => c.id === activeCategory) ||
      BRAND_WORLD_CATEGORIES[0],
    [activeCategory]
  )

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return BRAND_WORLD_ITEMS.filter((item) => {
      const catMatch =
        activeCategory === 'all' || item.category === activeCategory
      if (!catMatch) return false
      if (!q) return true

      const baseMatch =
        item.title.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q) ||
        item.finish.toLowerCase().includes(q) ||
        item.note.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)

      if (baseMatch) return true

      if (
        item.variants?.some(
          (v) =>
            v.title?.toLowerCase().includes(q) ||
            v.label?.toLowerCase().includes(q) ||
            v.desc?.toLowerCase().includes(q) ||
            v.finish?.toLowerCase().includes(q) ||
            v.note?.toLowerCase().includes(q)
        )
      ) {
        return true
      }

      if (item.rules?.some((r) => r.toLowerCase().includes(q))) {
        return true
      }

      return false
    })
  }, [activeCategory, searchQuery])

  // Ensure selected item stays within the filtered collection
  useEffect(() => {
    if (filteredItems.length === 0) return
    if (!filteredItems.some((item) => item.id === selectedId)) {
      setSelectedId(filteredItems[0].id)
      setWipeTick((t) => t + 1)
    }
  }, [filteredItems, selectedId])

  const activeIndex = useMemo(() => {
    const idx = filteredItems.findIndex((item) => item.id === selectedId)
    return idx >= 0 ? idx : 0
  }, [filteredItems, selectedId])

  const activeItem = filteredItems[activeIndex] || null

  const activeVariants = activeItem?.variants?.length ? activeItem.variants : null
  const safeVariantIdx = activeVariants
    ? Math.min(variantIdx, activeVariants.length - 1)
    : 0
  const activeVariant = activeVariants ? activeVariants[safeVariantIdx] : null

  const displaySrc = activeVariant?.src || activeItem?.src || ''
  const displayFinish = activeVariant?.finish || activeItem?.finish || ''
  const displayNote =
    activeVariant?.desc || activeVariant?.note || activeItem?.note || ''
  const isContain =
    activeVariant?.fit === 'contain' || activeItem?.fit === 'contain'
  const displayFit = isContain ? 'contain' : 'cover'
  const displayPos =
    activeVariant?.pos ||
    activeItem?.pos ||
    (activeItem?.layout === 'pair' ? '50% 15%' : '50% 50%')

  const isLoomActive = Boolean(activeItem?.loomId && patMode === 'loom')
  const isBlueprintStage = Boolean(
    activeItem?.blueprintId && (activeVariant?.mode === 'cad' || !activeVariant)
  )
  const isStageContain =
    isLoomActive ||
    isBlueprintStage ||
    displayFit === 'contain' ||
    (activeItem?.layout === 'pair' && wardrobeCut !== 'both')

  const activePattern = useMemo(() => {
    if (!activeItem?.loomId) return null
    return PATTERNS.find((p) => p.id === activeItem.loomId) || PATTERNS[0]
  }, [activeItem?.loomId])

  const stepStage = (dir) => {
    if (filteredItems.length <= 1) return
    setSlideDir(dir)
    const nextIdx =
      (activeIndex + dir + filteredItems.length) % filteredItems.length
    filmstripSyncRef.current = true
    setSelectedId(filteredItems[nextIdx].id)
    setWipeTick((t) => t + 1)
  }

  const selectItem = (id, scrollStageIntoView = false) => {
    const nextIdx = filteredItems.findIndex((item) => item.id === id)
    if (nextIdx >= 0) {
      setSlideDir(nextIdx >= activeIndex ? 1 : -1)
    }
    filmstripSyncRef.current = true
    setSelectedId(id)
    setWipeTick((t) => t + 1)
    if (scrollStageIntoView && stageRef.current) {
      stageRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  // Scroll horizontal filmstrip only when stage controls or filmstrip selection trigger it
  useEffect(() => {
    if (!filmstripSyncRef.current || viewMode !== 'stage' || !activeItem) return
    filmstripSyncRef.current = false
    const strip = filmstripRef.current
    if (!strip) return
    const card = strip.querySelector(`[data-filmstrip-id="${activeItem.id}"]`)
    if (!card) return
    const targetLeft =
      card.offsetLeft - strip.clientWidth / 2 + card.clientWidth / 2
    strip.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' })
  }, [activeItem, viewMode])

  // Keyboard ArrowLeft/ArrowRight navigation in Cinema Stage
  useEffect(() => {
    if (viewMode !== 'stage' || filteredItems.length <= 1) return undefined

    const onKeyDown = (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      const activeEl = document.activeElement
      const tagName = activeEl?.tagName?.toUpperCase()
      if (
        tagName === 'INPUT' ||
        tagName === 'TEXTAREA' ||
        tagName === 'SELECT' ||
        activeEl?.isContentEditable
      ) {
        return
      }
      if (document.querySelector('.lightbox-backdrop')) return

      const sec = sectionRef.current
      if (sec) {
        const r = sec.getBoundingClientRect()
        const isVisible = r.bottom > 100 && r.top < window.innerHeight - 100
        const hasFocus = sec.contains(activeEl)
        if (!isVisible && !hasFocus) return
      }

      e.preventDefault()
      stepStage(e.key === 'ArrowRight' ? 1 : -1)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  // Auto-tour progression every 5.4s
  useEffect(() => {
    if (!autoTour || viewMode !== 'stage' || filteredItems.length <= 1) {
      return undefined
    }
    const timer = window.setInterval(() => {
      setSlideDir(1)
      filmstripSyncRef.current = true
      setSelectedId((prev) => {
        const idx = filteredItems.findIndex((it) => it.id === prev)
        const nextIdx = idx >= 0 ? (idx + 1) % filteredItems.length : 0
        return filteredItems[nextIdx].id
      })
      setWipeTick((t) => t + 1)
    }, 5400)
    return () => window.clearInterval(timer)
  }, [autoTour, viewMode, filteredItems])

  const handleStagePointer = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - rect.left) / rect.width) * 100
    const py = ((e.clientY - rect.top) / rect.height) * 100
    glareX.set(px)
    glareY.set(py)
  }

  const openModalForItem = (item, options = {}) => {
    if (!item || !onZoom) return
    const {
      variant = null,
      cut = 'both',
      forceFoilPlate = false,
    } = options

    if (forceFoilPlate) {
      onZoom({
        img: activeVariant?.src || item.src,
        title: `${item.tag} · ${item.title}`,
        note: `${item.finish} — ${activeVariant?.desc || item.note}`,
      })
      return
    }

    if (item.layout === 'pair') {
      if (cut === 'both') {
        onZoom({
          img: item.src,
          pair: { men: item.src, women: item.womenSrc },
          title: `${item.tag} · ${item.title}`,
          note: `${item.finish} — ${item.note}`,
        })
      } else {
        const singleSrc = cut === 'women' ? item.womenSrc : item.src
        const cutLabel = cut === 'women' ? "Women's Cut" : "Men's Cut"
        onZoom({
          img: singleSrc,
          title: `${item.tag} · ${item.title} — ${cutLabel}`,
          note: `${item.finish} — ${item.note}`,
        })
      }
      return
    }

    const vTitle = variant?.title || variant?.label
    const vFinish = variant?.finish || item.finish
    const vNote = variant?.desc || variant?.note || item.note
    onZoom({
      img: variant?.zoomSrc || variant?.src || item.src,
      videoSrc: item.videoSrc,
      title: `${item.tag} · ${item.title}${vTitle ? ` — ${vTitle}` : ''}`,
      note: `${vFinish} — ${vNote}`,
    })
  }

  const getStageBadge = () => {
    if (!activeItem) return null
    if (isLoomActive) {
      return (
        <span className="bw-reel-badge">
          <i className="bw-reel-dot" /> Live SVG Loom
        </span>
      )
    }
    if (isBlueprintStage) {
      return (
        <span className="bw-reel-badge">
          <i className="bw-reel-dot" /> Live CAD Elevation
        </span>
      )
    }
    if (activeItem.type === 'video') {
      return (
        <span className="bw-reel-badge">
          <i className="bw-reel-dot" /> Motion Film
        </span>
      )
    }
    if (activeItem.layout === 'pair') {
      return <span className="bw-stage-badge">Paired Brigade Cuts</span>
    }
    if (activeVariants && activeVariants.length > 1) {
      return (
        <span className="bw-stage-badge">
          {activeVariants.length} Routes
        </span>
      )
    }
    return null
  }

  return (
    <section
      id="brand-world"
      ref={sectionRef}
      className="chapter-section brand-world-section"
    >
      {/* Atmospheric architectural backdrop */}
      <ParallaxBleed src="./img/r-brass.jpg" alt="" />

      <PatternFrieze pattern="p01" className="pattern-frieze-bw-top" />

      {/* Scrubbed Marquee Ribbon */}
      <ScrubbedMarquee
        className="bw-scrub-marquee"
        items={[
          'Table & Service',
          'Signage & Façade',
          'Brigade Wardrobe',
          'Food & Beverage Books',
          'Stationery & Foil',
          'Packaging & Carry',
          'Gifting & Objects',
          'Social Media Directions',
          'P01 & P02 Pattern Looms',
        ]}
      />

      <FilmChapterEnvelope className="chapter-inner">
        {/* Single Overture Header */}
        <div className="section-dock-head bw-overture-head">
          <div>
            <Cue delay={0.04} y={14}>
              <ChapterCrest label="The Living Brand World" />
            </Cue>
            <SplitLineReveal
              as="h2"
              className="display-h1"
              style={{ fontSize: 'clamp(42px, 5.2vw, 76px)' }}
              delay={0.12}
            >
              One house. <em className="gold-word">Every touchpoint.</em>
            </SplitLineReveal>
            <Cue delay={0.18} y={14}>
              <p className="lead-copy" style={{ marginTop: 14, maxWidth: '44em' }}>
                Every approved object, garment, menu, foil sheet, carrier, social grid, and live pattern weave.
              </p>
            </Cue>
            <Cue delay={0.24} y={12}>
              <div className="bw-telemetry-row">
                <div className="bw-metric">
                  <span className="bw-metric-num">
                    <AnimatedCounter to={BRAND_WORLD_ITEMS.length} duration={0.5} />
                  </span>
                  <span className="bw-metric-label">Approved Works</span>
                </div>
                <div className="bw-metric-sep" />
                <div className="bw-metric">
                  <span className="bw-metric-num">
                    <AnimatedCounter to={BRAND_WORLD_TOTAL_VIEWS} duration={0.55} />
                  </span>
                  <span className="bw-metric-label">Rendered Views</span>
                </div>
                <div className="bw-metric-sep" />
                <div className="bw-metric">
                  <span className="bw-metric-num">
                    {BRAND_WORLD_CATEGORIES.length - 1}
                  </span>
                  <span className="bw-metric-label">Disciplines</span>
                </div>
                <div className="bw-metric-sep" />
                <div className="bw-metric">
                  <span className="bw-metric-num">{loomCount}</span>
                  <span className="bw-metric-label">Live SVG Looms</span>
                </div>
              </div>
            </Cue>
          </div>

          <div className="section-dock-slot bw-dock-slot">
            <div
              id="brand-world-stage-dock"
              className="mark-dock"
              style={{ width: 208, height: 208 }}
            >
              <div className="mark-dock-vitrine" />
              <DockedMark
                id="brand-world-docked-mark"
                mode="full"
                caption="One mark across collar, cover & table"
              />
            </div>
          </div>
        </div>

        <GoldHairline ornament style={{ margin: '28px 0 24px' }} />

        <div id="bw-showcase-body">
          {/* Unified Toolbar */}
          <Cue delay={0.12} y={14} className="bw-toolbar">
            <div
              className="bw-cats-strip"
              role="tablist"
              aria-label="Brand World Worlds"
            >
              {BRAND_WORLD_CATEGORIES.map((cat) => {
                const isOn = activeCategory === cat.id
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isOn}
                    className={`bw-cat-btn ${isOn ? 'on' : ''}`}
                    onClick={() => setActiveCategory(cat.id)}
                  >
                    {isOn && (
                      <motion.span
                        layoutId="bw-active-world-pill"
                        className="bw-cat-active-bg"
                        transition={{
                          type: 'spring',
                          stiffness: 320,
                          damping: 30,
                        }}
                      />
                    )}
                    <span className="bw-cat-label">{cat.label}</span>
                    <span className="bw-cat-count">
                      {categoryCounts[cat.id] || 0}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="bw-controls-right">
              <label className="bw-search-field">
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7.5" />
                  <path d="M16.5 16.5L21 21" strokeLinecap="round" />
                </svg>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter foil, facade, coaster, collar, menu..."
                  aria-label="Filter Brand World works"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="bw-search-clear"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear filter"
                  >
                    Clear
                  </button>
                )}
              </label>

              <div
                className="chip-tabs bw-view-tabs"
                role="tablist"
                aria-label="Explorer layout mode"
              >
                {VIEW_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={viewMode === m.id}
                    className={`chip-tab ${viewMode === m.id ? 'on' : ''}`}
                    onClick={() => setViewMode(m.id)}
                  >
                    {viewMode === m.id && (
                      <motion.span
                        layoutId="bw-view-pill"
                        className="chip-tab-bg"
                      />
                    )}
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </Cue>

          {/* Dynamic World Caption Bar */}
          <div className="bw-world-caption">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentCategoryMeta.id}
                className="bw-world-caption-text"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3, ease: LUX_EASE }}
              >
                <span className="bw-world-sub">{currentCategoryMeta.subtitle}</span>
                <p className="bw-world-desc">{currentCategoryMeta.desc}</p>
              </motion.div>
            </AnimatePresence>
            <div className="bw-world-count">
              {filteredItems.length}{' '}
              {filteredItems.length === 1 ? 'work' : 'works'}
            </div>
          </div>

          {/* Empty State */}
          {filteredItems.length === 0 ? (
            <motion.div
              className="bw-empty"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <p className="lead-copy" style={{ margin: '0 0 16px' }}>
                No curated works match &ldquo;{searchQuery}&rdquo; in{' '}
                {currentCategoryMeta.label}.
              </p>
              <button
                type="button"
                className="pill-btn"
                onClick={() => {
                  setSearchQuery('')
                  setActiveCategory('all')
                }}
              >
                Reset Filters
              </button>
            </motion.div>
          ) : (
            <AnimatePresence mode="wait">
              {viewMode === 'stage' && activeItem ? (
                <motion.div
                  key="bw-view-stage"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.38, ease: LUX_EASE }}
                >
                  {/* Cinema Stage Two-Pane */}
                  <div
                    ref={stageRef}
                    className="bw-cinema-stage"
                    onPointerMove={handleStagePointer}
                  >
                    {/* Left Stage Viewport */}
                    <div
                      className={`bw-stage-viewport ${isStageContain ? 'is-contain' : ''}`}
                      data-cursor={
                        isLoomActive
                          ? 'Jali'
                          : isBlueprintStage
                            ? 'Halo LED'
                            : activeItem.type === 'video'
                              ? 'Reel'
                              : 'Expand'
                      }
                      onClick={() => {
                        if (isBlueprintStage) {
                          setHaloOn((v) => !v)
                          return
                        }
                        if (!isLoomActive) {
                          openModalForItem(activeItem, {
                            variant: activeVariant,
                            cut: wardrobeCut,
                          })
                        }
                      }}
                    >
                      <AnimatePresence mode="wait" custom={slideDir}>
                        <motion.div
                          key={`${activeItem.id}-${isLoomActive ? 'loom' : `${safeVariantIdx}-${wardrobeCut}`}`}
                          custom={slideDir}
                          className="bw-stage-media-layer"
                          initial={{
                            opacity: 0,
                            x: slideDir > 0 ? 44 : -44,
                            scale: isStageContain ? 1.01 : 1.06,
                            clipPath:
                              slideDir > 0
                                ? 'inset(0% 0% 0% 14%)'
                                : 'inset(0% 14% 0% 0%)',
                          }}
                          animate={{
                            opacity: 1,
                            x: 0,
                            scale: 1,
                            clipPath: 'inset(0% 0% 0% 0%)',
                          }}
                          exit={{
                            opacity: 0,
                            x: slideDir > 0 ? -30 : 30,
                            scale: 0.98,
                          }}
                          transition={{ duration: 0.58, ease: LUX_EASE }}
                        >
                          {isLoomActive && activePattern ? (
                            <div className={`bw-stage-loom pat-mode-${loomMotion}`}>
                              {loomMotion === 'sheen' && (
                                <motion.div
                                  className="pattern-jali-sheen"
                                  animate={{ x: ['-45%', '145%'] }}
                                  transition={{
                                    duration: 7.5,
                                    repeat: Infinity,
                                    ease: 'easeInOut',
                                  }}
                                  aria-hidden="true"
                                />
                              )}
                              <svg
                                viewBox="0 0 640 400"
                                width="100%"
                                height="100%"
                                style={{ position: 'relative', zIndex: 1 }}
                              >
                                <defs>
                                  <motion.pattern
                                    id={`bw-loom-${activePattern.id}-${uid}`}
                                    width="100"
                                    height="100"
                                    patternUnits="userSpaceOnUse"
                                    patternTransform={`scale(${tileScale})`}
                                    animate={
                                      loomMotion === 'drift'
                                        ? {
                                            x:
                                              activePattern.id === 'p01'
                                                ? [0, 100]
                                                : [100, 0],
                                          }
                                        : { x: 0 }
                                    }
                                    transition={
                                      loomMotion === 'drift'
                                        ? {
                                            duration: 18,
                                            repeat: Infinity,
                                            ease: 'linear',
                                          }
                                        : { duration: 0.4 }
                                    }
                                  >
                                    <motion.path
                                      d={activePattern.d}
                                      fill="none"
                                      stroke="#D4AF37"
                                      strokeWidth={strokeW}
                                      vectorEffect="non-scaling-stroke"
                                      initial={{ pathLength: 0, strokeOpacity: 0.55 }}
                                      animate={
                                        loomMotion === 'weave'
                                          ? {
                                              pathLength: 1,
                                              strokeOpacity: [0.35, 0.95, 0.35],
                                            }
                                          : { pathLength: 1, strokeOpacity: 0.78 }
                                      }
                                      transition={
                                        loomMotion === 'weave'
                                          ? {
                                              pathLength: {
                                                duration: 1.8,
                                                ease: LUX_EASE,
                                              },
                                              strokeOpacity: {
                                                duration: 4.2,
                                                repeat: Infinity,
                                                ease: 'easeInOut',
                                              },
                                            }
                                          : { duration: 1.8, ease: LUX_EASE }
                                      }
                                    />
                                  </motion.pattern>
                                </defs>
                                <rect
                                  width="640"
                                  height="400"
                                  fill={`url(#bw-loom-${activePattern.id}-${uid})`}
                                />
                              </svg>
                            </div>
                          ) : activeItem.layout === 'pair' ? (
                            wardrobeCut === 'both' ? (
                              <div className="bw-stage-pair">
                                <div className="bw-stage-pair-frame">
                                  <img
                                    src={activeItem.src}
                                    alt={`${activeItem.title} — Men's Cut`}
                                    style={{ objectPosition: '50% 15%' }}
                                  />
                                  <span className="bw-pair-caption">
                                    Men&apos;s Cut
                                  </span>
                                </div>
                                <div className="bw-stage-pair-frame">
                                  <img
                                    src={activeItem.womenSrc}
                                    alt={`${activeItem.title} — Women's Cut`}
                                    style={{ objectPosition: '50% 15%' }}
                                  />
                                  <span className="bw-pair-caption">
                                    Women&apos;s Cut
                                  </span>
                                </div>
                              </div>
                            ) : (
                              <div className="bw-stage-single-portrait">
                                <img
                                  src={
                                    wardrobeCut === 'women'
                                      ? activeItem.womenSrc
                                      : activeItem.src
                                  }
                                  alt={`${activeItem.title} — ${wardrobeCut === 'women' ? "Women's Cut" : "Men's Cut"}`}
                                  style={{ objectPosition: '50% 15%' }}
                                />
                              </div>
                            )
                          ) : isBlueprintStage ? (
                            <div className="bw-stage-blueprint-wrap">
                              <div className="blueprint-frame">
                                <svg
                                  key={drawKey}
                                  viewBox="0 0 2000 956"
                                  aria-label="Entrance elevation drawing"
                                >
                                  <defs>
                                    <pattern
                                      id={`bw-bp-flute-${uid}`}
                                      width="12"
                                      height="10"
                                      patternUnits="userSpaceOnUse"
                                    >
                                      <path
                                        d="M6 0V10"
                                        stroke="rgba(212, 175, 55,.16)"
                                        strokeWidth="1"
                                      />
                                    </pattern>
                                  </defs>
                                  <rect
                                    x="92"
                                    y="183"
                                    width="1866"
                                    height="674"
                                    fill={`url(#bw-bp-flute-${uid})`}
                                  />
                                  <g
                                    fill="none"
                                    stroke="#D4AF37"
                                    strokeWidth="1.4"
                                    vectorEffect="non-scaling-stroke"
                                  >
                                    <motion.rect
                                      x="92"
                                      y="42"
                                      width="1866"
                                      height="833"
                                      initial={
                                        reduce
                                          ? false
                                          : { pathLength: 0, opacity: 0.25 }
                                      }
                                      animate={{ pathLength: 1, opacity: 1 }}
                                      transition={{
                                        duration: 1.4,
                                        ease: LUX_EASE,
                                      }}
                                    />
                                    <motion.path
                                      d="M92 78H1958M92 183H1958M92 857H484M1006 857H1958"
                                      initial={
                                        reduce
                                          ? false
                                          : { pathLength: 0, opacity: 0.25 }
                                      }
                                      animate={{ pathLength: 1, opacity: 1 }}
                                      transition={{
                                        duration: 1.6,
                                        delay: 0.15,
                                        ease: LUX_EASE,
                                      }}
                                    />
                                    <path
                                      d="M92 187H1958"
                                      stroke="#E3C46A"
                                      strokeOpacity=".5"
                                    />
                                    <rect
                                      x="484"
                                      y="259"
                                      width="522"
                                      height="616"
                                      fill="#0B0B0B"
                                    />
                                    <motion.path
                                      d="M484 295H1006M546 295V875M553 295V875M580 295V875M908 295V875M935 295V875M942 295V875"
                                      initial={
                                        reduce
                                          ? false
                                          : { pathLength: 0, opacity: 0.25 }
                                      }
                                      animate={{ pathLength: 1, opacity: 1 }}
                                      transition={{
                                        duration: 1.6,
                                        delay: 0.3,
                                        ease: LUX_EASE,
                                      }}
                                    />
                                    <rect
                                      x="610"
                                      y="320"
                                      width="272"
                                      height="545"
                                      strokeOpacity=".45"
                                    />
                                    <motion.path
                                      d="M665 770V430A42 42 0 0 1 713 385A34 34 0 0 1 779 385A42 42 0 0 1 827 430V770A42 42 0 0 1 779 815A34 34 0 0 1 713 815A42 42 0 0 1 665 770Z"
                                      strokeWidth="8"
                                      strokeOpacity=".28"
                                      initial={
                                        reduce
                                          ? false
                                          : { pathLength: 0, opacity: 0.2 }
                                      }
                                      animate={{
                                        pathLength: 1,
                                        opacity: 0.28,
                                      }}
                                      transition={{
                                        duration: 1.8,
                                        delay: 0.45,
                                        ease: LUX_EASE,
                                      }}
                                    />
                                    <path d="M746 330V860M610 590H880" />
                                    <circle
                                      cx="746"
                                      cy="590"
                                      r="20"
                                      fill="#0B0B0B"
                                    />
                                    <rect
                                      x="507"
                                      y="513"
                                      width="15"
                                      height="147"
                                    />
                                    <rect
                                      x="967"
                                      y="513"
                                      width="15"
                                      height="147"
                                    />
                                  </g>
                                  <g
                                    fill="none"
                                    stroke="rgba(236,229,216,.45)"
                                    strokeWidth="1"
                                    vectorEffect="non-scaling-stroke"
                                  >
                                    <path d="M92 360H484M1006 360H1150M1402 360H1958M1006 440H1150M1150 290H1402M585 908H905M40 42V875M78 183V875M1792 78V183M1438 316V568M1474 316V875M1138 568V875" />
                                    <path
                                      d="M0 875H2000"
                                      stroke="rgba(236,229,216,.6)"
                                    />
                                  </g>
                                  <g
                                    style={{
                                      fontFamily: 'var(--sans)',
                                      fontSize: 15,
                                      fill: 'rgba(236,229,216,0.75)',
                                      letterSpacing: '0.06em',
                                    }}
                                  >
                                    <text x="288" y="348" textAnchor="middle">
                                      5'-5"
                                    </text>
                                    <text x="1680" y="348" textAnchor="middle">
                                      13'-2"
                                    </text>
                                    <text x="1078" y="428" textAnchor="middle">
                                      2'-0"
                                    </text>
                                    <text x="1276" y="278" textAnchor="middle">
                                      3'-6"
                                    </text>
                                    <text x="745" y="935" textAnchor="middle">
                                      4'-6" leaf
                                    </text>
                                    <text
                                      x="30"
                                      y="470"
                                      textAnchor="middle"
                                      transform="rotate(-90 30 470)"
                                    >
                                      11'-0"
                                    </text>
                                    <text
                                      x="1428"
                                      y="442"
                                      textAnchor="middle"
                                      transform="rotate(-90 1428 442)"
                                    >
                                      3'-6"
                                    </text>
                                    <text
                                      x="1490"
                                      y="640"
                                      textAnchor="middle"
                                      transform="rotate(-90 1490 640)"
                                    >
                                      7'-9" AFF
                                    </text>
                                  </g>
                                </svg>
                                <div
                                  className={`blueprint-logo-mount ${haloOn ? 'halo-on' : ''}`}
                                >
                                  <div className="mask-el m-lockup lus-surface" />
                                </div>
                              </div>
                            </div>
                          ) : activeItem.type === 'video' &&
                            activeItem.videoSrc ? (
                            <video
                              key={activeItem.id}
                              src={activeItem.videoSrc}
                              poster={activeItem.src}
                              autoPlay
                              loop
                              muted
                              playsInline
                              className="bw-stage-video"
                            />
                          ) : (
                            <motion.img
                              src={displaySrc}
                              alt={activeItem.title}
                              className={`bw-stage-img ${displayFit === 'contain' ? 'is-contain' : ''}`}
                              style={{ objectPosition: displayPos }}
                              animate={
                                reduce
                                  ? undefined
                                  : displayFit === 'contain'
                                    ? { scale: 1, x: '0%' }
                                    : { scale: [1, 1.045, 1], x: ['0%', '-1%', '0%'] }
                              }
                              transition={
                                reduce
                                  ? undefined
                                  : displayFit === 'contain'
                                    ? { duration: 0.3 }
                                    : {
                                        duration: 14,
                                        repeat: Infinity,
                                        ease: 'easeInOut',
                                      }
                              }
                            />
                          )}
                        </motion.div>
                      </AnimatePresence>

                      {/* Gold & Obsidian Screen Curtain Wipe */}
                      <motion.div
                        key={`wipe-${wipeTick}`}
                        className="bw-stage-curtain"
                        initial={{
                          scaleX: 1,
                          transformOrigin:
                            slideDir > 0 ? 'right center' : 'left center',
                        }}
                        animate={{ scaleX: 0 }}
                        transition={{ duration: 0.65, ease: [0.65, 0, 0.35, 1] }}
                        aria-hidden="true"
                      />

                      <SpecularSweep key={`sweep-${wipeTick}`} active={!reduce} delay={0.05} />

                      {/* Cursor-tracking glare */}
                      <motion.div
                        className="bw-stage-glare"
                        style={{ background: sheenBg }}
                        aria-hidden="true"
                      />

                      {/* Stage Corner HUD */}
                      <div className="bw-stage-hud-top">
                        <span className="bw-stage-counter">
                          {String(activeIndex + 1).padStart(2, '0')} /{' '}
                          {String(filteredItems.length).padStart(2, '0')}
                        </span>
                        {getStageBadge()}
                      </div>

                      {/* Auto-Tour Countdown Progress Bar */}
                      {autoTour && (
                        <motion.div
                          key={`tour-prog-${activeItem.id}`}
                          className="bw-tour-progress"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 5.4, ease: 'linear' }}
                        />
                      )}
                    </div>

                    {/* Right Curator Dossier */}
                    <div className="bw-stage-dossier">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={`meta-${activeItem.id}-${safeVariantIdx}`}
                          className="bw-stage-meta-inner"
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.36, ease: LUX_EASE }}
                        >
                          <span className="eyebrow">{activeItem.tag}</span>
                          <h3 className="bw-stage-title">{activeItem.title}</h3>
                          <div className="bw-stage-finish">
                            <span>Spec</span>
                            <strong>{displayFinish}</strong>
                          </div>
                          <GoldHairline
                            flush
                            style={{ marginBottom: 14 }}
                          />
                          <p className="bw-stage-note">{displayNote}</p>
                        </motion.div>
                      </AnimatePresence>

                      {/* Inline Contextual Dossier Inspector */}
                      {(activeItem.loomId ||
                        activeItem.blueprintId ||
                        activeVariants ||
                        activeItem.layout === 'pair' ||
                        activeItem.specs?.length ||
                        activeItem.rules?.length) && (
                        <div className="bw-dossier-inspector">
                          {activeItem.loomId ? (
                            <div className="bw-inspector-block">
                              <span className="bw-inspector-label">
                                Pattern Mode
                              </span>
                              <div
                                className="chip-tabs bw-variant-pills"
                                role="tablist"
                                aria-label="Pattern inspection mode"
                              >
                                {(activeVariants || []).map((v, idx) => {
                                  const isOn =
                                    patMode === 'variant' &&
                                    safeVariantIdx === idx
                                  const code = getVariantCode(v, idx)
                                  return (
                                    <button
                                      key={code + idx}
                                      type="button"
                                      role="tab"
                                      aria-selected={isOn}
                                      className={`chip-tab ${isOn ? 'on' : ''}`}
                                      onClick={() => {
                                        setPatMode('variant')
                                        setVariantIdx(idx)
                                      }}
                                    >
                                      {isOn && (
                                        <motion.span
                                          layoutId="bw-pat-mode-pill"
                                          className="chip-tab-bg"
                                        />
                                      )}
                                      <span>{v.label || v.title || code}</span>
                                    </button>
                                  )
                                })}
                                <button
                                  type="button"
                                  role="tab"
                                  aria-selected={patMode === 'loom'}
                                  className={`chip-tab ${patMode === 'loom' ? 'on' : ''}`}
                                  onClick={() => setPatMode('loom')}
                                >
                                  {patMode === 'loom' && (
                                    <motion.span
                                      layoutId="bw-pat-mode-pill"
                                      className="chip-tab-bg"
                                    />
                                  )}
                                  <span>Live SVG Loom</span>
                                </button>
                              </div>

                              {patMode === 'loom' && (
                                <div className="bw-loom-controls">
                                  <div className="bw-loom-sliders">
                                    <label className="bw-loom-slider">
                                      <span>Density</span>
                                      <input
                                        className="range-gold"
                                        type="range"
                                        min={0.5}
                                        max={1.4}
                                        step={0.05}
                                        value={tileScale}
                                        onChange={(e) =>
                                          setTileScale(Number(e.target.value))
                                        }
                                      />
                                    </label>
                                    <label className="bw-loom-slider">
                                      <span>Stroke</span>
                                      <input
                                        className="range-gold"
                                        type="range"
                                        min={0.7}
                                        max={2.4}
                                        step={0.1}
                                        value={strokeW}
                                        onChange={(e) =>
                                          setStrokeW(Number(e.target.value))
                                        }
                                      />
                                    </label>
                                  </div>
                                  <div className="bw-loom-motion-row">
                                    <div
                                      className="chip-tabs"
                                      role="tablist"
                                      aria-label="Loom motion mode"
                                    >
                                      {LOOM_MOTIONS.map((m) => (
                                        <button
                                          key={m.id}
                                          type="button"
                                          role="tab"
                                          aria-selected={loomMotion === m.id}
                                          className={`chip-tab ${loomMotion === m.id ? 'on' : ''}`}
                                          onClick={() => setLoomMotion(m.id)}
                                        >
                                          {loomMotion === m.id && (
                                            <motion.span
                                              layoutId="bw-loom-motion-pill"
                                              className="chip-tab-bg"
                                            />
                                          )}
                                          <span>{m.label}</span>
                                        </button>
                                      ))}
                                    </div>
                                    <button
                                      type="button"
                                      className="pill-btn"
                                      onClick={() =>
                                        openModalForItem(activeItem, {
                                          forceFoilPlate: true,
                                        })
                                      }
                                    >
                                      Inspect Foil Plate
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          ) : activeVariants ? (
                            <div className="bw-inspector-block">
                              <span className="bw-inspector-label">
                                Routes &amp; Options
                              </span>
                              <div
                                className="chip-tabs bw-variant-pills"
                                role="tablist"
                                aria-label="Design routes"
                              >
                                {activeVariants.map((v, idx) => {
                                  const isOn = safeVariantIdx === idx
                                  const code = getVariantCode(v, idx)
                                  const labelText = v.title || v.label
                                  return (
                                    <button
                                      key={code + idx}
                                      type="button"
                                      role="tab"
                                      aria-selected={isOn}
                                      className={`chip-tab ${isOn ? 'on' : ''}`}
                                      onClick={() => {
                                        setVariantIdx(idx)
                                        if (v.mode === 'cad') {
                                          setDrawKey((k) => k + 1)
                                        }
                                      }}
                                    >
                                      {isOn && (
                                        <motion.span
                                          layoutId="bw-variant-pill"
                                          className="chip-tab-bg"
                                        />
                                      )}
                                      <span>
                                        {labelText
                                          ? `${code} · ${labelText}`
                                          : `Route ${code}`}
                                      </span>
                                    </button>
                                  )
                                })}
                              </div>
                              {isBlueprintStage && (
                                <div className="bw-facade-controls">
                                  <button
                                    type="button"
                                    className={`pill-btn ${haloOn ? 'primary' : ''}`}
                                    onClick={() => setHaloOn((v) => !v)}
                                  >
                                    Halo: {haloOn ? 'ON' : 'OFF'}
                                  </button>
                                  <button
                                    type="button"
                                    className="pill-btn"
                                    onClick={() => setDrawKey((k) => k + 1)}
                                  >
                                    Redraw Blueprint
                                  </button>
                                </div>
                              )}
                            </div>
                          ) : null}

                          {activeItem.layout === 'pair' && (
                            <div className="bw-inspector-block">
                              <span className="bw-inspector-label">
                                Brigade Cut
                              </span>
                              <div
                                className="chip-tabs bw-cut-pills"
                                role="tablist"
                                aria-label="Wardrobe cut selector"
                              >
                                {WARDROBE_CUTS.map((c) => {
                                  const isOn = wardrobeCut === c.id
                                  return (
                                    <button
                                      key={c.id}
                                      type="button"
                                      role="tab"
                                      aria-selected={isOn}
                                      className={`chip-tab ${isOn ? 'on' : ''}`}
                                      onClick={() => setWardrobeCut(c.id)}
                                    >
                                      {isOn && (
                                        <motion.span
                                          layoutId="bw-cut-pill"
                                          className="chip-tab-bg"
                                        />
                                      )}
                                      <span>{c.label}</span>
                                    </button>
                                  )
                                })}
                              </div>
                            </div>
                          )}

                          {activeItem.specs?.length > 0 ? (
                            <ul className="bw-facade-specs">
                              {activeItem.specs.map((spec, sIdx) => (
                                <li key={sIdx}>
                                  <span>{spec.label}</span>
                                  <strong>{spec.value}</strong>
                                </li>
                              ))}
                            </ul>
                          ) : activeItem.rules?.length > 0 ? (
                            <ul className="bw-rules-list">
                              {activeItem.rules.slice(0, 4).map((rule, rIdx) => (
                                <li key={rIdx}>
                                  <span aria-hidden="true">·</span>
                                  <span>{rule}</span>
                                </li>
                              ))}
                            </ul>
                          ) : null}
                        </div>
                      )}

                      {/* Bottom Stage Controls */}
                      <div className="bw-stage-controls">
                        <div className="bw-nav-cluster">
                          <button
                            type="button"
                            className="bw-circle-btn"
                            onClick={() => stepStage(-1)}
                            aria-label="Previous work"
                          >
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.6"
                            >
                              <path
                                d="M15 18l-6-6 6-6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </button>
                          <button
                            type="button"
                            className="bw-circle-btn"
                            onClick={() => stepStage(1)}
                            aria-label="Next work"
                          >
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.6"
                            >
                              <path
                                d="M9 18l6-6-6-6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </button>
                          <button
                            type="button"
                            className={`bw-tour-btn ${autoTour ? 'on' : ''}`}
                            onClick={() => setAutoTour((v) => !v)}
                          >
                            {autoTour ? 'Pause Tour' : 'Auto-Tour'}
                          </button>
                        </div>

                        <button
                          type="button"
                          className="pill-btn primary"
                          onClick={() =>
                            openModalForItem(activeItem, {
                              variant: activeVariant,
                              cut: wardrobeCut,
                              forceFoilPlate: isLoomActive,
                            })
                          }
                        >
                          {isLoomActive
                            ? 'Inspect Foil Plate'
                            : 'Inspect Fullscreen'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Snap Filmstrip */}
                  <div className="bw-stage-filmstrip-wrap">
                    <div
                      ref={filmstripRef}
                      className="bw-stage-filmstrip"
                      role="listbox"
                      aria-label="Brand World filmstrip"
                    >
                      {filteredItems.map((item, idx) => {
                        const isSelected = activeItem.id === item.id
                        return (
                          <button
                            key={item.id}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            data-filmstrip-id={item.id}
                            className={`bw-filmstrip-card ${isSelected ? 'on' : ''}`}
                            onClick={() => selectItem(item.id, false)}
                          >
                            <div className="bw-filmstrip-media">
                              {item.layout === 'pair' ? (
                                <div className="bw-filmstrip-pair">
                                  <img
                                    src={item.src}
                                    alt={`${item.title} men's cut`}
                                    loading="lazy"
                                    style={{ objectPosition: '50% 15%' }}
                                  />
                                  <img
                                    src={item.womenSrc}
                                    alt={`${item.title} women's cut`}
                                    loading="lazy"
                                    style={{ objectPosition: '50% 15%' }}
                                  />
                                </div>
                              ) : (
                                <img
                                  src={item.src}
                                  alt={item.title}
                                  loading="lazy"
                                  style={
                                    item.pos
                                      ? { objectPosition: item.pos }
                                      : undefined
                                  }
                                />
                              )}
                              <span className="bw-filmstrip-num">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              {item.type === 'video' && (
                                <span className="bw-mini-reel">MP4</span>
                              )}
                              {item.loomId && (
                                <span className="bw-mini-loom">SVG Loom</span>
                              )}
                              {item.blueprintId && (
                                <span className="bw-mini-loom">CAD Spec</span>
                              )}
                            </div>
                            <div className="bw-filmstrip-meta">
                              <span>{item.tag}</span>
                              <strong>{item.title}</strong>
                            </div>
                          </button>
                        )
                      })}
                    </div>

                    <div className="bw-filmstrip-bar">
                      <span className="bw-filmstrip-status">
                        Showing {String(activeIndex + 1).padStart(2, '0')} of{' '}
                        {filteredItems.length} in Cinema Stage
                      </span>
                      <button
                        type="button"
                        className="pill-btn"
                        onClick={() => setViewMode('grid')}
                      >
                        Browse All {filteredItems.length} in Lookbook Grid →
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : viewMode === 'grid' ? (
                <motion.div
                  key="bw-view-grid"
                  className="bw-lookbook-grid"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.36, ease: LUX_EASE }}
                >
                  {filteredItems.map((item, idx) => {
                    const isSelected = activeItem?.id === item.id
                    const hasVariants = Boolean(item.variants?.length)
                    const cardVarIdx = hasVariants
                      ? Math.min(
                          gridVariants[item.id] ?? 0,
                          item.variants.length - 1
                        )
                      : 0
                    const cardVariant = hasVariants
                      ? item.variants[cardVarIdx]
                      : null
                    const cardSrc = cardVariant?.src || item.src
                    const cardFinish = cardVariant?.finish || item.finish
                    const cardFit = cardVariant?.fit || item.fit || 'cover'
                    const cardPos = cardVariant?.pos || item.pos || '50% 50%'

                    const cornerPill =
                      item.type === 'video'
                        ? 'MP4'
                        : item.loomId
                          ? 'SVG'
                          : item.blueprintId
                            ? 'CAD'
                            : hasVariants && item.variants.length > 1
                              ? `${item.variants.length} Routes`
                              : item.layout === 'pair'
                                ? 'Paired'
                                : null

                    return (
                      <motion.article
                        key={item.id}
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.38,
                          delay: Math.min(idx * 0.02, 0.24),
                          ease: LUX_EASE,
                        }}
                        className={`bw-card bw-lookbook-card ${isSelected ? 'on' : ''}`}
                        data-cursor={item.type === 'video' ? 'Reel' : 'View'}
                        onClick={() =>
                          openModalForItem(item, { variant: cardVariant })
                        }
                      >
                        <div
                          className={`bw-card-media ${cardFit === 'contain' ? 'is-contain' : ''}`}
                        >
                          {item.layout === 'pair' ? (
                            <div className="bw-card-pair">
                              <img
                                src={item.src}
                                alt={`${item.title} — Men's Cut`}
                                loading="lazy"
                                style={{ objectPosition: '50% 15%' }}
                              />
                              <img
                                src={item.womenSrc}
                                alt={`${item.title} — Women's Cut`}
                                loading="lazy"
                                style={{ objectPosition: '50% 15%' }}
                              />
                            </div>
                          ) : (
                            <img
                              src={cardSrc}
                              alt={item.title}
                              loading="lazy"
                              style={{ objectPosition: cardPos }}
                            />
                          )}
                          <div className="bw-card-sheen" aria-hidden="true" />
                          {cornerPill && (
                            <span className="bw-card-reel-pill">
                              {cornerPill}
                            </span>
                          )}
                          <button
                            type="button"
                            className="bw-card-zoom-btn"
                            aria-label={`Fullscreen ${item.title}`}
                            onClick={(e) => {
                              e.stopPropagation()
                              openModalForItem(item, { variant: cardVariant })
                            }}
                          >
                            ↗
                          </button>
                        </div>

                        <div className="bw-card-body">
                          <div className="bw-card-top">
                            <span>{item.tag}</span>
                            <button
                              type="button"
                              className="bw-stage-pin"
                              onClick={(e) => {
                                e.stopPropagation()
                                selectItem(item.id, false)
                                setViewMode('stage')
                              }}
                            >
                              Stage
                            </button>
                          </div>
                          <h4>{item.title}</h4>
                          <p>
                            {cardVariant?.label
                              ? `${cardVariant.label} — ${cardVariant.desc || cardFinish}`
                              : cardFinish}
                          </p>

                          {hasVariants && item.variants.length > 1 && (
                            <div
                              className="bw-card-variants"
                              role="group"
                              aria-label={`${item.title} variants`}
                            >
                              {item.variants.map((v, vIdx) => {
                                const code = getVariantCode(v, vIdx)
                                const isActiveVar = cardVarIdx === vIdx
                                return (
                                  <button
                                    key={code + vIdx}
                                    type="button"
                                    className={`bw-card-var-btn ${isActiveVar ? 'on' : ''}`}
                                    aria-label={`Preview route ${code}`}
                                    aria-pressed={isActiveVar}
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      setGridVariants((prev) => ({
                                        ...prev,
                                        [item.id]: vIdx,
                                      }))
                                    }}
                                  >
                                    {code}
                                  </button>
                                )
                              })}
                            </div>
                          )}
                        </div>
                      </motion.article>
                    )
                  })}
                </motion.div>
              ) : (
                <motion.div
                  key="bw-view-index"
                  className="bw-index-ledger"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.36, ease: LUX_EASE }}
                >
                  {filteredItems.map((item, idx) => {
                    const isSel = activeItem?.id === item.id
                    return (
                      <div
                        key={item.id}
                        className={`bw-index-row ${isSel ? 'on' : ''}`}
                        onClick={() => openModalForItem(item)}
                      >
                        <span className="bw-index-num">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="bw-index-thumb">
                          {item.layout === 'pair' ? (
                            <div className="bw-index-pair">
                              <img
                                src={item.src}
                                alt={`${item.title} men's cut`}
                                loading="lazy"
                                style={{ objectPosition: '50% 15%' }}
                              />
                              <img
                                src={item.womenSrc}
                                alt={`${item.title} women's cut`}
                                loading="lazy"
                                style={{ objectPosition: '50% 15%' }}
                              />
                            </div>
                          ) : (
                            <img
                              src={item.src}
                              alt={item.title}
                              loading="lazy"
                              style={
                                item.pos
                                  ? { objectPosition: item.pos }
                                  : undefined
                              }
                            />
                          )}
                          {item.type === 'video' && (
                            <span className="bw-mini-reel">MP4</span>
                          )}
                        </div>
                        <div className="bw-index-main">
                          <strong>{item.title}</strong>
                          <span>
                            {item.tag} · {item.note}
                          </span>
                        </div>
                        <div className="bw-index-spec">{item.finish}</div>
                        <div className="bw-index-actions">
                          <button
                            type="button"
                            className="bw-stage-pin"
                            onClick={(e) => {
                              e.stopPropagation()
                              selectItem(item.id, false)
                              setViewMode('stage')
                            }}
                          >
                            Stage
                          </button>
                          <span className="bw-index-arrow" aria-hidden="true">
                            ↗
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </FilmChapterEnvelope>
    </section>
  )
}
