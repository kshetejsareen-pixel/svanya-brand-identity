import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import { BRAND_WORLD_ARTIFACTS, BRAND_WORLD_CATEGORIES } from '../data/brandWorldData.js'
import { AnimatedCounter, Cue, GoldHairline, LUX_EASE, ScrubbedMarquee, SplitLineReveal } from '../components/MotionPrimitives.jsx'

const VIEW_MODES = [
  { id: 'stage', label: 'Cinema Stage' },
  { id: 'mosaic', label: 'Atlas Mosaic' },
  { id: 'index', label: 'Index Sheet' },
]

export default function BrandWorldSection({ onZoom }) {
  const [activeCategory, setActiveCategory] = useState('all')
  const [viewMode, setViewMode] = useState('stage')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedId, setSelectedId] = useState(BRAND_WORLD_ARTIFACTS[0].id)
  const [autoTour, setAutoTour] = useState(false)
  const [slideDir, setSlideDir] = useState(1)
  const [wipeTick, setWipeTick] = useState(0)
  const stageRef = useRef(null)

  // Raking candlelight specular glare over the Cinema Stage
  const glareX = useMotionValue(50)
  const glareY = useMotionValue(40)
  const smoothGlareX = useSpring(glareX, { stiffness: 110, damping: 24 })
  const smoothGlareY = useSpring(glareY, { stiffness: 110, damping: 24 })
  const sheenBg = useMotionTemplate`radial-gradient(460px circle at ${smoothGlareX}% ${smoothGlareY}%, rgba(255, 243, 196, 0.16), rgba(212, 175, 55, 0.05) 45%, transparent 72%)`

  const categoryCounts = useMemo(() => {
    const counts = { all: BRAND_WORLD_ARTIFACTS.length }
    for (const item of BRAND_WORLD_ARTIFACTS) {
      counts[item.category] = (counts[item.category] || 0) + 1
    }
    return counts
  }, [])

  const currentCategoryMeta = useMemo(
    () => BRAND_WORLD_CATEGORIES.find((c) => c.id === activeCategory) || BRAND_WORLD_CATEGORIES[0],
    [activeCategory]
  )

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return BRAND_WORLD_ARTIFACTS.filter((item) => {
      const catMatch = activeCategory === 'all' || item.category === activeCategory
      if (!catMatch) return false
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q) ||
        item.finish.toLowerCase().includes(q) ||
        item.note.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      )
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

  const stepStage = (dir) => {
    if (filteredItems.length <= 1) return
    setSlideDir(dir)
    const nextIdx = (activeIndex + dir + filteredItems.length) % filteredItems.length
    setSelectedId(filteredItems[nextIdx].id)
    setWipeTick((t) => t + 1)
  }

  const selectItem = (id, scrollIntoStage = false) => {
    const nextIdx = filteredItems.findIndex((item) => item.id === id)
    if (nextIdx >= 0) {
      setSlideDir(nextIdx >= activeIndex ? 1 : -1)
    }
    setSelectedId(id)
    setWipeTick((t) => t + 1)
    if (scrollIntoStage && stageRef.current) {
      stageRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  // Auto-tour progression every 5.4s
  useEffect(() => {
    if (!autoTour || filteredItems.length <= 1) return undefined
    const timer = window.setInterval(() => {
      setSlideDir(1)
      setSelectedId((prev) => {
        const idx = filteredItems.findIndex((it) => it.id === prev)
        const nextIdx = idx >= 0 ? (idx + 1) % filteredItems.length : 0
        return filteredItems[nextIdx].id
      })
      setWipeTick((t) => t + 1)
    }, 5400)
    return () => window.clearInterval(timer)
  }, [autoTour, filteredItems])

  const handleStagePointer = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - rect.left) / rect.width) * 100
    const py = ((e.clientY - rect.top) / rect.height) * 100
    glareX.set(px)
    glareY.set(py)
  }

  const openModalForItem = (item) => {
    if (!item || !onZoom) return
    onZoom({
      img: item.src,
      videoSrc: item.videoSrc,
      title: `${item.tag} · ${item.title}`,
      note: `${item.finish} — ${item.note}`,
    })
  }

  return (
    <section id="brand-world" className="chapter-section brand-world-section">
      {/* Atmospheric architectural backdrop */}
      <div className="chapter-bleed" aria-hidden="true">
        <img src="./world/space-facade.jpg" alt="" loading="lazy" />
      </div>

      {/* Scrubbed Marquee Ribbon */}
      <div className="bw-scrub-marquee">
        <ScrubbedMarquee
          items={[
            'Stationery & Print Finishes',
            'Architecture & Living Room',
            'Table Rituals',
            'Packaging',
            'Food & Bar Menus',
            'Social Motion',
          ]}
        />
      </div>

      <div className="chapter-inner">
        {/* Editorial Chapter Header with Animated Counter & Category Story */}
        <div className="section-header-grid bw-header-grid">
          <div>
            <Cue delay={0.04} y={14}>
              <ChapterCrest label="The Svanya Brand World" />
            </Cue>
            <div>
              <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(42px, 5.4vw, 78px)' }} delay={0.12}>
                Every rendered <span className="gold-word">world.</span>
              </SplitLineReveal>
            </div>
          </div>

          <Cue delay={0.22} y={16} className="bw-header-meta">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentCategoryMeta.id}
                initial={{ opacity: 0, y: 12, clipPath: 'inset(0% 0% 100% 0%)' }}
                animate={{ opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)' }}
                exit={{ opacity: 0, y: -10, clipPath: 'inset(100% 0% 0% 0%)' }}
                transition={{ duration: 0.42, ease: LUX_EASE }}
              >
                <span className="eyebrow" style={{ marginBottom: 8 }}>
                  {currentCategoryMeta.subtitle}
                </span>
                <p className="lead-copy" style={{ margin: 0, fontSize: 16.5 }}>
                  {currentCategoryMeta.desc}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="bw-telemetry-row">
              <div className="bw-metric">
                <span className="bw-metric-num">
                  <AnimatedCounter to={filteredItems.length} duration={0.45} />
                </span>
                <span className="bw-metric-label">Visible Artefacts</span>
              </div>
              <div className="bw-metric-sep" />
              <div className="bw-metric">
                <span className="bw-metric-num">{BRAND_WORLD_ARTIFACTS.length}</span>
                <span className="bw-metric-label">Total Archive</span>
              </div>
              <div className="bw-metric-sep" />
              <div className="bw-metric">
                <span className="bw-metric-num">3</span>
                <span className="bw-metric-label">Motion Films</span>
              </div>
            </div>
          </Cue>
        </div>

        <GoldHairline style={{ margin: '28px 0 26px' }} />

        {/* Interactive Explorer Controls: Worlds Tabs + Search + View Switcher */}
        <Cue delay={0.16} y={16} className="bw-toolbar">
          <div className="bw-cats-strip" role="tablist" aria-label="Brand World Worlds">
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
                      transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                    />
                  )}
                  <span className="bw-cat-label">{cat.label}</span>
                  <span className="bw-cat-count">{categoryCounts[cat.id] || 0}</span>
                </button>
              )
            })}
          </div>

          <div className="bw-controls-right">
            <label className="bw-search-field">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <circle cx="11" cy="11" r="7.5" />
                <path d="M16.5 16.5L21 21" strokeLinecap="round" />
              </svg>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter foil, emboss, salon, menu..."
                aria-label="Filter Brand World artefacts"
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

            <div className="chip-tabs bw-view-tabs" role="tablist" aria-label="Explorer layout mode">
              {VIEW_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`chip-tab ${viewMode === m.id ? 'on' : ''}`}
                  onClick={() => setViewMode(m.id)}
                >
                  {viewMode === m.id && <motion.span layoutId="bw-view-pill" className="chip-tab-bg" />}
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </Cue>

        {/* Contextual note reminding users where Print Finishes live */}
        <AnimatePresence>
          {(activeCategory === 'stationery' || activeCategory === 'all') && (
            <motion.div
              className="bw-edition-note"
              initial={{ opacity: 0, height: 0, y: -6 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -6 }}
              transition={{ duration: 0.32, ease: LUX_EASE }}
            >
              <span className="bw-edition-dot" aria-hidden="true" />
              <span>
                <strong>Stationery</strong> includes all <strong>Print Finishes</strong> — Pantone 871 C gold foil dies, sculpted brass multi-level embosses, letterpress macros, and commissioning motion invitations.
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty State */}
        {filteredItems.length === 0 ? (
          <motion.div
            className="bw-empty"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <p className="lead-copy" style={{ margin: '0 0 14px' }}>
              No rendered artefacts match &ldquo;{searchQuery}&rdquo; in {currentCategoryMeta.label}.
            </p>
            <button
              type="button"
              className="pill-btn"
              onClick={() => {
                setSearchQuery('')
                setActiveCategory('all')
              }}
            >
              Reset Filter &amp; Show All {BRAND_WORLD_ARTIFACTS.length}
            </button>
          </motion.div>
        ) : (
          <>
            {/* Interactive Cinema Spotlight Stage (Always prominent in 'stage' view, optional in others) */}
            <AnimatePresence mode="wait">
              {viewMode === 'stage' && activeItem && (
                <motion.div
                  ref={stageRef}
                  key="bw-cinema-stage-wrap"
                  className="bw-cinema-stage"
                  initial={{ opacity: 0, y: 24, clipPath: 'inset(8% 0% 8% 0%)' }}
                  animate={{ opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)' }}
                  exit={{ opacity: 0, y: -16, clipPath: 'inset(10% 0% 10% 0%)' }}
                  transition={{ duration: 0.55, ease: LUX_EASE }}
                >
                  {/* Visual Viewport Column */}
                  <div
                    className="bw-stage-viewport"
                    data-cursor={activeItem.type === 'video' ? 'REEL' : 'EXPAND'}
                    onPointerMove={handleStagePointer}
                    onClick={() => openModalForItem(activeItem)}
                  >
                    <AnimatePresence mode="wait" custom={slideDir}>
                      <motion.div
                        key={activeItem.id}
                        custom={slideDir}
                        className="bw-stage-media-layer"
                        initial={{
                          opacity: 0,
                          x: slideDir > 0 ? 48 : -48,
                          scale: 1.07,
                          clipPath: slideDir > 0 ? 'inset(0% 0% 0% 18%)' : 'inset(0% 18% 0% 0%)',
                        }}
                        animate={{
                          opacity: 1,
                          x: 0,
                          scale: 1,
                          clipPath: 'inset(0% 0% 0% 0%)',
                        }}
                        exit={{
                          opacity: 0,
                          x: slideDir > 0 ? -36 : 36,
                          scale: 0.97,
                        }}
                        transition={{ duration: 0.68, ease: LUX_EASE }}
                      >
                        {activeItem.type === 'video' && activeItem.videoSrc ? (
                          <video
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
                            src={activeItem.src}
                            alt={activeItem.title}
                            className="bw-stage-img"
                            animate={{
                              scale: [1, 1.048, 1],
                              x: ['0%', '-1.2%', '0%'],
                            }}
                            transition={{
                              duration: 14,
                              repeat: Infinity,
                              ease: 'easeInOut',
                            }}
                          />
                        )}
                      </motion.div>
                    </AnimatePresence>

                    {/* Gold & Obsidian Screen Curtain Wipe triggered on each transition */}
                    <motion.div
                      key={`wipe-${wipeTick}`}
                      className="bw-stage-curtain"
                      initial={{ scaleX: 1, transformOrigin: slideDir > 0 ? 'right center' : 'left center' }}
                      animate={{ scaleX: 0 }}
                      transition={{ duration: 0.65, ease: [0.65, 0, 0.35, 1] }}
                      aria-hidden="true"
                    />

                    {/* Cursor-tracking 3000K Raking Brass Glare */}
                    <motion.div
                      className="bw-stage-glare"
                      style={{ background: sheenBg }}
                      aria-hidden="true"
                    />

                    {/* Stage Corner HUD */}
                    <div className="bw-stage-hud-top">
                      <span className="bw-stage-counter">
                        {String(activeIndex + 1).padStart(2, '0')} / {String(filteredItems.length).padStart(2, '0')}
                      </span>
                      {activeItem.type === 'video' && (
                        <span className="bw-reel-badge">
                          <i className="bw-reel-dot" /> Live Motion Film
                        </span>
                      )}
                    </div>

                    {/* Auto-Tour Countdown Progress Bar along base */}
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

                  {/* Narrative Dossier Column with Staggered Word & Line Reveals */}
                  <div className="bw-stage-dossier">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`meta-${activeItem.id}`}
                        className="bw-stage-meta-inner"
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -14 }}
                        transition={{ duration: 0.44, ease: LUX_EASE }}
                      >
                        <motion.span
                          className="eyebrow"
                          initial={{ opacity: 0, x: -12 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.35, delay: 0.05, ease: LUX_EASE }}
                        >
                          {activeItem.tag}
                        </motion.span>

                        <motion.h3
                          className="bw-stage-title"
                          initial={{ opacity: 0, y: 18, clipPath: 'inset(0% 0% 100% 0%)' }}
                          animate={{ opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)' }}
                          transition={{ duration: 0.5, delay: 0.1, ease: LUX_EASE }}
                        >
                          {activeItem.title}
                        </motion.h3>

                        <motion.div
                          className="bw-stage-finish"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.4, delay: 0.16 }}
                        >
                          <span>Spec</span>
                          <strong>{activeItem.finish}</strong>
                        </motion.div>

                        <motion.div
                          className="bw-stage-rule"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 0.55, delay: 0.18, ease: LUX_EASE }}
                        />

                        <motion.p
                          className="bw-stage-note"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.45, delay: 0.22, ease: LUX_EASE }}
                        >
                          {activeItem.note}
                        </motion.p>
                      </motion.div>
                    </AnimatePresence>

                    {/* Stage Deck Controls */}
                    <div className="bw-stage-controls">
                      <div className="bw-nav-cluster">
                        <button
                          type="button"
                          className="bw-circle-btn"
                          onClick={() => stepStage(-1)}
                          aria-label="Previous artefact"
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                            <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          className="bw-circle-btn"
                          onClick={() => stepStage(1)}
                          aria-label="Next artefact"
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                            <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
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
                        onClick={() => openModalForItem(activeItem)}
                      >
                        Inspect Fullscreen
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Kinetic Multi-View Artefact Browser (Gallery / Mosaic / Index Sheet) */}
            <AnimatePresence mode="wait">
              {viewMode === 'index' ? (
                <motion.div
                  key="bw-view-index"
                  className="bw-index-ledger"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4, ease: LUX_EASE }}
                >
                  <AnimatePresence mode="popLayout">
                    {filteredItems.map((item, idx) => {
                      const isSel = activeItem?.id === item.id
                      return (
                        <motion.div
                          key={item.id}
                          layout
                          initial={{ opacity: 0, x: -16 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 16 }}
                          transition={{
                            duration: 0.36,
                            delay: Math.min(idx * 0.025, 0.3),
                            ease: LUX_EASE,
                          }}
                          className={`bw-index-row ${isSel ? 'on' : ''}`}
                          onClick={() => openModalForItem(item)}
                        >
                          <span className="bw-index-num">{String(idx + 1).padStart(2, '0')}</span>
                          <div className="bw-index-thumb">
                            <img src={item.src} alt={item.title} loading="lazy" />
                            {item.type === 'video' && <span className="bw-mini-reel">MP4</span>}
                          </div>
                          <div className="bw-index-main">
                            <strong>{item.title}</strong>
                            <span>{item.tag}</span>
                          </div>
                          <div className="bw-index-spec">{item.finish}</div>
                          <div className="bw-index-actions">
                            <button
                              type="button"
                              className="bw-stage-pin"
                              onClick={(e) => {
                                e.stopPropagation()
                                selectItem(item.id, true)
                                setViewMode('stage')
                              }}
                            >
                              Spotlight
                            </button>
                            <span className="bw-index-arrow">↗</span>
                          </div>
                        </motion.div>
                      )
                    })}
                  </AnimatePresence>
                </motion.div>
              ) : (
                <motion.div
                  key={`bw-view-${viewMode}`}
                  className={viewMode === 'mosaic' ? 'bw-mosaic-grid' : 'bw-cards-grid'}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                >
                  <AnimatePresence mode="popLayout">
                    {filteredItems.map((item, idx) => {
                      const isSelected = activeItem?.id === item.id
                      const mosaicSpanClass =
                        viewMode === 'mosaic'
                          ? idx % 7 === 0
                            ? 'bw-mosaic-wide'
                            : idx % 5 === 2
                              ? 'bw-mosaic-tall'
                              : ''
                          : ''

                      return (
                        <motion.article
                          key={item.id}
                          layout
                          initial={{
                            opacity: 0,
                            y: 26,
                            scale: 0.94,
                            clipPath: 'inset(10% 0% 0% 0%)',
                          }}
                          animate={{
                            opacity: 1,
                            y: 0,
                            scale: 1,
                            clipPath: 'inset(0% 0% 0% 0%)',
                          }}
                          exit={{
                            opacity: 0,
                            scale: 0.9,
                            y: -14,
                          }}
                          transition={{
                            duration: 0.45,
                            delay: Math.min(idx * 0.032, 0.38),
                            ease: LUX_EASE,
                          }}
                          whileHover={{ y: -5 }}
                          className={`bw-card ${isSelected ? 'on' : ''} ${mosaicSpanClass}`}
                          data-cursor={item.type === 'video' ? 'REEL' : 'VIEW'}
                          onClick={() => {
                            if (viewMode === 'stage') {
                              selectItem(item.id, true)
                            } else {
                              openModalForItem(item)
                            }
                          }}
                        >
                          <div className="bw-card-media">
                            <img src={item.src} alt={item.title} loading="lazy" />
                            <div className="bw-card-sheen" aria-hidden="true" />
                            {item.type === 'video' && (
                              <span className="bw-card-reel-pill">Motion Film</span>
                            )}
                            <button
                              type="button"
                              className="bw-card-zoom-btn"
                              aria-label={`Fullscreen ${item.title}`}
                              onClick={(e) => {
                                e.stopPropagation()
                                openModalForItem(item)
                              }}
                            >
                              ↗
                            </button>
                          </div>

                          <div className="bw-card-body">
                            <div className="bw-card-top">
                              <span>{item.tag}</span>
                              {isSelected && viewMode === 'stage' && (
                                <motion.i
                                  layoutId="bw-card-on-dot"
                                  className="bw-card-active-dot"
                                />
                              )}
                            </div>
                            <h4>{item.title}</h4>
                            <p>{item.finish}</p>
                          </div>
                        </motion.article>
                      )
                    })}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </div>
    </section>
  )
}
