import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { CUSPED_DIAMOND_D } from './PatternSystem.jsx'
import { computeMoodWeights, measureGradeAnchors, smoothstep } from './cinemaGrade.js'
import { lvhPx, onStableResize } from './viewport.js'

// The home page's diamonds, carried through every scene: the same cusped diamond, size and slow
// diagonal wave. They glow only where the page is empty and dim to a whisper behind words and the logo.
const WAVE_MS = 9500
const WAVE_HALF = 0.24
const REST = 0.03
const GLOW = 0.3
const MAX_ALPHA = 0.62
const PARALLAX = 0.1
const RIPPLE_MS = 2200

// Each scene moves the diamonds its own way. Modes may repeat but never back to back.
// order: opening, name, ideology, purpose, design thinking, mark, colour, type, positioning, entry points, world, drift test, close
const SCENE_MODES = ['wave', 'wave', 'wave', 'rings', 'scan', 'twinkle', 'tide', 'read', 'checker', 'rings', 'wave', 'scan', 'converge']
const MODE_BLEND_MS = 1800
const fract = (v) => v - Math.floor(v)
const bump = (x, width) => (x >= 0 && x < width ? Math.sin((Math.PI * x) / width) ** 2 : 0)
const cellHash = (a, b) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return v - Math.floor(v)
}
const TEXT_SELECTOR =
  'h2, h3, h4, p, li, blockquote, label, .eyebrow, .pill-btn, .stage-sun-next, .cta-gold, .chip-tabs, .svn-word-stage, .lexicon-phon-item, .pos-ledger-item, .pos-q-line, .drift-row, .drift-dial, .type-ruler, .type-foot-caption, .bw-metric, .bw-cats-strip, .triad-word-btn, .designer-interlude-kicker, .designer-interlude-axiom, .marquee-band, .mark-dock, [data-mark-dock="close"], .purpose-band, .pos-room-row, .pos-feature-copy, .voice-trait-tab, .voice-studio-stage'

// Whole boxes the diamonds stay out of (measured as boxes, not as lines of text): in the Brand World the
// renders, their copy and the controls are kept clear, so the pattern only shows in the empty space around them.
const BOX_SELECTOR =
  '#brand-world :is(.bw-head-title, .bw-controls-right, .bw-cats-strip, .bw-stage-viewport, .bw-stage-dossier, .bw-stage-filmstrip, .bw-card, .bw-index-row, .bw-empty)'

const MOOD_BASE_RGB = [
  [194, 204, 218], // Cold Obsidian
  [172, 194, 178], // Forest Sage-Silver
  [212, 152, 86], // Smoked Cognac
  [212, 175, 55], // Dark Gold
  [206, 126, 58], // Midnight Ember
]
const MOOD_BRIGHT_RGB = [
  [236, 240, 248],
  [226, 238, 224],
  [248, 214, 162],
  [255, 243, 196],
  [245, 196, 138],
]
const GOLD_BASE_RGB = [212, 175, 55]
const GOLD_BRIGHT_RGB = [255, 243, 196]
const MOOD_TINT_MIX = 0.38

// Scenes with their own backdrops: the star field never draws over them.
const QUIET_SCENES = ['ideology', 'context', 'mark', 'colour']

export default function AmbientCanvas() {
  const canvasRef = useRef(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let w = window.innerWidth
    let h = lvhPx()
    let dpr = Math.min(1.25, window.devicePixelRatio || 1)

    const pointer = { x: -999, y: -999, active: false }
    const smoothPtr = { x: -999, y: -999, gain: 0 }
    const bursts = []

    // Cached #opening document bottom & grade anchors to avoid layout reads inside rAF
    let heroDocBottom = h
    let maxDoc = Math.max(1, document.documentElement.scrollHeight - h)
    let gradeAnchors = [0.32, 0.48, 0.62, 0.88]
    const moodWeights = [1, 0, 0, 0, 0]
    const moodState = {
      baseR: 212,
      baseG: 175,
      baseB: 55,
      brightR: 255,
      brightG: 243,
      brightB: 196,
      baseFill: 'rgb(212, 175, 55)',
      brightFill: 'rgb(255, 243, 196)',
    }

    let sceneSpans = []
    const measureScenes = () => {
      sceneSpans = [...document.querySelectorAll('.page-shell > section')].map((sec) => ({
        top: sec.offsetTop,
        bottom: sec.offsetTop + sec.offsetHeight,
      }))
    }
    const modeAt = (docY) => {
      for (let i = 0; i < sceneSpans.length; i++) if (docY < sceneSpans[i].bottom) return SCENE_MODES[Math.min(i, SCENE_MODES.length - 1)]
      return SCENE_MODES[SCENE_MODES.length - 1]
    }
    let modeNow = 'wave'
    let modePrev = 'wave'
    let modeK = 1

    const measureHero = () => {
      measureScenes()
      const heroEl = document.getElementById('opening')
      heroDocBottom = heroEl ? heroEl.offsetTop + heroEl.offsetHeight : window.innerHeight
      maxDoc = Math.max(1, document.documentElement.scrollHeight - h)
      gradeAnchors = measureGradeAnchors()
    }

    const makeParticle = () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.8 + 0.35,
      vy: -(Math.random() * 0.32 + 0.08),
      vx: (Math.random() - 0.5) * 0.16,
      alpha: Math.random() * 0.58 + 0.15,
      phase: Math.random() * Math.PI * 2,
      warm: Math.random() > 0.72,
    })

    let particles = []

    // One diamond, drawn once; every frame just stamps it at different strengths.
    let cell = 120
    let sprite = null
    let level = new Float32Array(0)
    let cols = 0
    let ring = 0
    const buildField = () => {
      cell = w < 720 ? 84 : 120
      cols = Math.ceil(w / cell) + 1
      ring = Math.ceil(h / cell) + 2
      level = new Float32Array(cols * ring)
      const px = Math.ceil(cell * dpr)
      sprite = document.createElement('canvas')
      sprite.width = px
      sprite.height = px
      const c = sprite.getContext('2d')
      c.scale(px / 100, px / 100)
      const d = new Path2D(CUSPED_DIAMOND_D)
      c.fillStyle = 'rgba(227, 196, 106, 0.07)'
      c.fill(d)
      c.shadowColor = 'rgba(255, 214, 120, 0.6)'
      c.shadowBlur = 4 * dpr
      c.strokeStyle = '#E9CD7A'
      c.lineWidth = (1.2 * 100) / cell
      c.stroke(d)
    }

    // Where the words and the logo are, in page coordinates. Measured only when the layout changes.
    let blocks = []
    // Pinned (sticky) scenes mark their section with data-glow-live: their text stays on screen while
    // the page scrolls under it, so page-coordinate measurements go stale. Those are re-read on scroll.
    let liveEls = []
    let liveBlocks = []
    let liveSy = -1
    const rectOf = (el, range) => {
      if (el.matches(`.mark-dock, [data-mark-dock], [data-glow-clear], ${BOX_SELECTOR}`)) return el.getBoundingClientRect()
      range.selectNodeContents(el)
      return range.getBoundingClientRect()
    }
    const padOf = (el, b) => (el.matches('.mark-dock, [data-mark-dock]') ? b.width * 0.2 : 0)
    const measureBlocks = () => {
      const sy = window.scrollY
      const range = document.createRange()
      const out = []
      const live = []
      document.querySelectorAll('.page-shell > section:not(#opening)').forEach((sec) => {
        if (sec.hasAttribute('data-glow-live')) {
          live.push(sec)
          return
        }
        sec.querySelectorAll(TEXT_SELECTOR).forEach((el) => {
          const b = rectOf(el, range)
          if (b.width < 2 || b.height < 2) return
          const pad = padOf(el, b)
          out.push({ l: b.left - pad, r: b.right + pad, t: b.top + sy - pad, b: b.bottom + sy + pad })
        })
      })
      blocks = out
      liveEls = live
      liveSy = -1
    }
    const measureLive = (sy) => {
      const range = document.createRange()
      const out = []
      // re-read the live scenes' elements each time, so views and filters that swap content stay clear
      const els = []
      liveEls.forEach((sec) => {
        const r = sec.getBoundingClientRect()
        if (r.bottom < -400 || r.top > window.innerHeight + 400) return
        sec.querySelectorAll(`${TEXT_SELECTOR}, [data-glow-clear], ${BOX_SELECTOR}`).forEach((el) => els.push({ el, sec }))
      })
      els.forEach(({ el, sec }) => {
        // Only the step currently on screen counts; the others are stacked invisibly in the same spot.
        if (!sec.classList.contains('is-stacked') && el.closest('.type-step') && !el.closest('.type-step.is-active')) return
        const b = rectOf(el, range)
        if (b.width < 2 || b.height < 2) return
        if (b.bottom < -400 || b.top > window.innerHeight + 400) return
        const pad = padOf(el, b)
        out.push({ l: b.left - pad, r: b.right + pad, t: b.top + sy - pad, b: b.bottom + sy + pad })
      })
      liveBlocks = out
      liveSy = sy
    }
    let blockTimer = 0
    const queueBlocks = () => {
      clearTimeout(blockTimer)
      blockTimer = setTimeout(measureBlocks, 260)
    }

    // Scene 04's star field belongs to Scene 04. The scenes around it keep plain backdrops, so the
    // field is erased over them, scrolls in with Scene 04, and wakes after its gold arc has drawn.
    // (With reduced motion the field is a single still frame, so none of this applies.)
    const root = document.documentElement
    let seenAt = 0
    const syncPurpose = () => {
      const r = !reduce && document.getElementById('purpose')?.getBoundingClientRect()
      canvas.toggleAttribute('data-field-on', Boolean(r) && r.top < window.innerHeight && r.bottom > 0)
    }
    const isQuiet = () => root.classList.contains('scene-04-quiet-bg') && !canvas.hasAttribute('data-field-on')
    const keepToScenes = () => {
      if (reduce) return
      const feather = 120
      ctx.globalCompositeOperation = 'destination-out'
      QUIET_SCENES.forEach((id) => {
        const r = document.getElementById(id)?.getBoundingClientRect()
        if (!r || r.bottom + feather <= 0 || r.top - feather >= h) return
        const top = r.top - feather
        const span = r.height + feather * 2
        const g = ctx.createLinearGradient(0, top, 0, top + span)
        g.addColorStop(0, 'rgba(0, 0, 0, 0)')
        g.addColorStop(feather / span, '#000')
        g.addColorStop(1 - feather / span, '#000')
        g.addColorStop(1, 'rgba(0, 0, 0, 0)')
        ctx.fillStyle = g
        ctx.fillRect(0, top, w, span)
      })
      const sec = document.getElementById('purpose')
      if (sec) {
        if (!sec.hasAttribute('data-seen')) seenAt = 0
        else if (!seenAt) seenAt = performance.now()
        const woken = sec.hasAttribute('data-done')
          ? 1
          : seenAt
            ? smoothstep(900, 2400, performance.now() - seenAt)
            : 0
        const r = sec.getBoundingClientRect()
        if (woken < 1 && r.bottom > 0 && r.top < h) {
          ctx.fillStyle = `rgba(0, 0, 0, ${1 - woken})`
          ctx.fillRect(0, r.top, w, r.height)
        }
      }
      ctx.globalCompositeOperation = 'source-over'
    }

    const IDLE_SLEEP_MS = 3200
    let lastActivity = performance.now()
    let raf = 0
    let prev = performance.now()
    let simMs = 0

    const markActive = () => {
      lastActivity = performance.now()
    }

    const ripples = []
    const onRipple = (e) => {
      if (reduce) return
      ripples.push({ ...e.detail, age: 0 })
      if (ripples.length > 4) ripples.shift()
      wakeLoop()
    }
    window.addEventListener('svanya:ripple', onRipple)

    const populatePools = () => {
      const count = w < 720 ? 45 : 95
      particles = Array.from({ length: count }, makeParticle)
    }

    const resize = () => {
      w = window.innerWidth
      h = lvhPx()
      dpr = Math.min(1.25, window.devicePixelRatio || 1)
      canvas.width = w * dpr
      canvas.height = h * dpr
      measureHero()
      populatePools()
      buildField()
      queueBlocks()
      markActive()
    }

    const onMove = (e) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
      pointer.active = true
      wakeLoop()
    }

    const onLeave = () => {
      pointer.active = false
    }

    const onScroll = () => {
      syncPurpose()
      if (isQuiet()) onVisibility()
      else wakeLoop()
    }

    const onDown = (e) => {
      if (reduce) return
      for (let i = 0; i < 14; i++) {
        const ang = (Math.PI * 2 * i) / 14 + Math.random() * 0.3
        const spd = 1.2 + Math.random() * 2.8
        bursts.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 1,
          r: Math.random() * 1.8 + 0.8,
        })
      }
      wakeLoop()
    }

    resize()
    const heroRO = new ResizeObserver(() => {
      measureHero()
      queueBlocks()
    })
    heroRO.observe(document.body)
    const heroElInit = document.getElementById('opening')
    if (heroElInit) heroRO.observe(heroElInit)

    const offResize = onStableResize(resize)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('focus', onScroll)
    window.addEventListener('blur', onLeave)
    document.documentElement.addEventListener('pointerleave', onLeave)

    const drawPointerAmbientWash = (heroClearAtY) => {
      if (reduce || smoothPtr.gain <= 0.005) return
      const k = smoothPtr.gain * heroClearAtY(smoothPtr.y)
      if (k <= 0.003) return

      const glowR = w < 720 ? 320 : 500
      const grad = ctx.createRadialGradient(
        smoothPtr.x,
        smoothPtr.y,
        0,
        smoothPtr.x,
        smoothPtr.y,
        glowR
      )
      const mid1R = Math.round(moodState.brightR * 0.6 + moodState.baseR * 0.4)
      const mid1G = Math.round(moodState.brightG * 0.6 + moodState.baseG * 0.4)
      const mid1B = Math.round(moodState.brightB * 0.6 + moodState.baseB * 0.4)
      const mid2R = Math.round(moodState.brightR * 0.2 + moodState.baseR * 0.8)
      const mid2G = Math.round(moodState.brightG * 0.2 + moodState.baseG * 0.8)
      const mid2B = Math.round(moodState.brightB * 0.2 + moodState.baseB * 0.8)
      grad.addColorStop(0, `rgba(${moodState.brightR}, ${moodState.brightG}, ${moodState.brightB}, ${(0.075 * k).toFixed(4)})`)
      grad.addColorStop(0.2, `rgba(${mid1R}, ${mid1G}, ${mid1B}, ${(0.052 * k).toFixed(4)})`)
      grad.addColorStop(0.42, `rgba(${mid2R}, ${mid2G}, ${mid2B}, ${(0.03 * k).toFixed(4)})`)
      grad.addColorStop(0.66, `rgba(${moodState.baseR}, ${moodState.baseG}, ${moodState.baseB}, ${(0.014 * k).toFixed(4)})`)
      grad.addColorStop(0.86, `rgba(${moodState.baseR}, ${moodState.baseG}, ${moodState.baseB}, ${(0.004 * k).toFixed(4)})`)
      grad.addColorStop(1, `rgba(${moodState.baseR}, ${moodState.baseG}, ${moodState.baseB}, 0)`)

      ctx.globalAlpha = 1
      ctx.fillStyle = grad
      ctx.fillRect(smoothPtr.x - glowR, smoothPtr.y - glowR, glowR * 2, glowR * 2)
    }

    const visible = []
    let liveAt = 0
    const drawDiamondField = (dt, nowMs, heroClearAtY) => {
      const sy = window.scrollY
      const base = sy * PARALLAX
      const firstRow = Math.floor(base / cell)
      const x0 = (w - cols * cell) / 2
      const head = reduce ? 0.5 : ((nowMs % WAVE_MS) / WAVE_MS) * (1 + WAVE_HALF * 2) - WAVE_HALF
      const ease = reduce ? 1 : 1 - Math.exp(-dt / 170)
      const wantMode = modeAt(sy + h * 0.5)
      if (wantMode !== modeNow) {
        modePrev = modeNow
        modeNow = wantMode
        modeK = reduce ? 1 : 0
      }
      if (modeK < 1) modeK = Math.min(1, modeK + dt / MODE_BLEND_MS)
      const diag = Math.hypot(w, h) / 2
      const tSec = nowMs / 1000
      const bandFor = (mode, cx, cy, col, world, row) => {
        switch (mode) {
          case 'rings': {
            // Scene 04 sits under a lot of text: keep it a whisper, like the rest of the site.
            const d = Math.hypot(cx - w / 2, cy - h / 2) / diag
            return 0.4 * bump(fract(d * 1.7 - tSec / 9), 0.3)
          }
          case 'converge': {
            const d = Math.hypot(cx - w / 2, cy - h / 2) / diag
            return bump(fract(d * 1.7 + tSec / 6.5), 0.3)
          }
          case 'scan': {
            const pp = (tSec / 11) % 2
            const head = pp < 1 ? pp : 2 - pp
            const off = Math.abs(cx / w - (head * 1.3 - 0.15)) / 0.15
            return off < 1 ? 0.5 + 0.5 * Math.cos(Math.PI * off) : 0
          }
          case 'twinkle': {
            const seed = cellHash(col, world)
            const v = Math.sin(tSec * (0.5 + seed * 0.7) + seed * 40)
            return v > 0 ? v ** 7 : 0
          }
          case 'tide':
            return bump(fract(cy / h * 1.15 + Math.sin(cx / w * Math.PI * 2) * 0.07 + tSec / 8), 0.32)
          case 'read': {
            const idx = (row * cols + col) / (ring * cols)
            const behind = fract(tSec / 10) - idx
            const dd = behind < 0 ? behind + 1 : behind
            return dd < 0.16 ? (1 - dd / 0.16) ** 1.6 : 0
          }
          case 'checker': {
            const par = (col + world) & 1
            const v = 0.5 + 0.5 * Math.sin((tSec / 3.2) * Math.PI * 2 + par * Math.PI)
            return v ** 3
          }
          default: {
            const off = Math.abs((cx + cy) / (w + h) - head) / WAVE_HALF
            return off < 1 ? 0.5 + 0.5 * Math.cos(Math.PI * off) : 0
          }
        }
      }
      const proxRadius = w < 720 ? 240 : 340
      const hasPointer = !reduce && smoothPtr.gain > 0.005
      const near = cell * 0.36
      const far = cell * 1.05

      if (liveEls.length && (sy !== liveSy || nowMs - liveAt > 120)) {
        measureLive(sy)
        liveAt = nowMs
      }
      visible.length = 0
      for (let i = 0; i < blocks.length; i++) {
        const b = blocks[i]
        if (b.b - sy > -far && b.t - sy < h + far) visible.push(b)
      }
      for (let i = 0; i < liveBlocks.length; i++) {
        const b = liveBlocks[i]
        if (b.b - sy > -far && b.t - sy < h + far) visible.push(b)
      }
      for (let i = ripples.length - 1; i >= 0; i--) {
        ripples[i].age += dt
        if (ripples[i].age > RIPPLE_MS) ripples.splice(i, 1)
      }

      for (let row = 0; row < ring; row++) {
        const world = firstRow + row
        const cy = world * cell - base + cell / 2
        const heroClear = heroClearAtY(cy)
        const line = (world % ring) * cols

        for (let col = 0; col < cols; col++) {
          const cx = x0 + col * cell + cell / 2

          let space = 1
          const py = cy + sy
          for (let i = 0; i < visible.length && space > 0; i++) {
            const b = visible[i]
            const dx = cx < b.l ? b.l - cx : cx > b.r ? cx - b.r : 0
            if (dx > far) continue
            const dy = py < b.t ? b.t - py : py > b.b ? py - b.b : 0
            if (dy > far) continue
            const k = smoothstep(near, far, Math.hypot(dx, dy))
            if (k < space) space = k
          }

          const bNow = bandFor(modeNow, cx, cy, col, world, row)
          const band = modeK < 1 ? bandFor(modePrev, cx, cy, col, world, row) * (1 - modeK) + bNow * modeK : bNow

          let prox = 0
          if (hasPointer) {
            const dist = Math.hypot(cx - smoothPtr.x, cy - smoothPtr.y)
            if (dist < proxRadius) prox = (1 - dist / proxRadius) ** 2 * smoothPtr.gain
          }

          let pulse = 0
          for (let i = 0; i < ripples.length; i++) {
            const rp = ripples[i]
            const u = rp.age / RIPPLE_MS
            const front = rp.r + (1 - (1 - u) ** 2) * Math.max(w, h) * 0.8
            const d = Math.abs(Math.hypot(cx - rp.x, cy - rp.y) - front) / (cell * 1.5)
            if (d < 1) pulse = Math.max(pulse, (0.5 + 0.5 * Math.cos(Math.PI * d)) * (1 - u) * (rp.dir > 0 ? 1 : 0.45))
          }

          const target = REST * (0.3 + 0.7 * space) + (GLOW * band + 0.2 * prox + 0.42 * pulse) * (0.04 + 0.96 * space)
          const idx = line + col
          level[idx] += (target - level[idx]) * ease

          const alpha = Math.min(MAX_ALPHA, level[idx]) * heroClear
          if (alpha < 0.006) continue
          ctx.globalAlpha = alpha
          ctx.drawImage(sprite, cx - cell / 2, cy - cell / 2, cell, cell)
        }
      }
      ctx.globalAlpha = 1
    }

    const drawDustParticles = (dt, nowMs) => {
      const canSwirl = !reduce && smoothPtr.gain > 0.01

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        if (!reduce) {
          p.x += p.vx * (dt / 16) + Math.sin(nowMs * 0.0005 + p.phase) * 0.18
          p.y += p.vy * (dt / 16)

          if (canSwirl) {
            const dx = smoothPtr.x - p.x
            const dy = smoothPtr.y - p.y
            const dist = Math.hypot(dx, dy)
            if (dist < 190 && dist > 6) {
              const f = (1 - dist / 190) * 0.45 * smoothPtr.gain
              p.x += (-dy / dist) * f + (dx / dist) * f * 0.15
              p.y += (dx / dist) * f + (dy / dist) * f * 0.15
            }
          }

          if (p.y < -12) {
            p.y = h + 10
            p.x = Math.random() * w
          }
          if (p.y > h + 12) {
            p.y = -10
            p.x = Math.random() * w
          }
          if (p.x < -12) p.x = w + 10
          if (p.x > w + 12) p.x = -10
        }

        const twinkle = 0.55 + 0.45 * Math.sin(nowMs * 0.0014 + p.phase)
        ctx.globalAlpha = p.alpha * twinkle * 0.78
        ctx.fillStyle = p.warm ? moodState.brightFill : moodState.baseFill
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const renderScene = (dt, nowMs) => {
      if (!reduce) {
        const ptrDamp = 1 - Math.exp(-dt / 95)
        const gainDamp = 1 - Math.exp(-dt / 140)
        if (pointer.active) {
          if (smoothPtr.x < -500) {
            smoothPtr.x = pointer.x
            smoothPtr.y = pointer.y
          } else {
            smoothPtr.x += (pointer.x - smoothPtr.x) * ptrDamp
            smoothPtr.y += (pointer.y - smoothPtr.y) * ptrDamp
          }
          smoothPtr.gain += (1 - smoothPtr.gain) * gainDamp
        } else {
          smoothPtr.gain += (0 - smoothPtr.gain) * gainDamp
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const sy = window.scrollY
      const progress = maxDoc > 0 ? Math.max(0, Math.min(1, sy / maxDoc)) : 0
      computeMoodWeights(progress, gradeAnchors, moodWeights)

      let mBaseR = 0
      let mBaseG = 0
      let mBaseB = 0
      let mBrightR = 0
      let mBrightG = 0
      let mBrightB = 0
      for (let i = 0; i < 5; i++) {
        const wi = moodWeights[i]
        mBaseR += MOOD_BASE_RGB[i][0] * wi
        mBaseG += MOOD_BASE_RGB[i][1] * wi
        mBaseB += MOOD_BASE_RGB[i][2] * wi
        mBrightR += MOOD_BRIGHT_RGB[i][0] * wi
        mBrightG += MOOD_BRIGHT_RGB[i][1] * wi
        mBrightB += MOOD_BRIGHT_RGB[i][2] * wi
      }
      const invMix = 1 - MOOD_TINT_MIX
      moodState.baseR = Math.round(GOLD_BASE_RGB[0] * invMix + mBaseR * MOOD_TINT_MIX)
      moodState.baseG = Math.round(GOLD_BASE_RGB[1] * invMix + mBaseG * MOOD_TINT_MIX)
      moodState.baseB = Math.round(GOLD_BASE_RGB[2] * invMix + mBaseB * MOOD_TINT_MIX)
      moodState.brightR = Math.round(GOLD_BRIGHT_RGB[0] * invMix + mBrightR * MOOD_TINT_MIX)
      moodState.brightG = Math.round(GOLD_BRIGHT_RGB[1] * invMix + mBrightG * MOOD_TINT_MIX)
      moodState.brightB = Math.round(GOLD_BRIGHT_RGB[2] * invMix + mBrightB * MOOD_TINT_MIX)
      moodState.baseFill = `rgb(${moodState.baseR}, ${moodState.baseG}, ${moodState.baseB})`
      moodState.brightFill = `rgb(${moodState.brightR}, ${moodState.brightG}, ${moodState.brightB})`

      const heroBotY = heroDocBottom - sy
      const heroClearAtY = (cy) => smoothstep(heroBotY - 140, heroBotY + 80, cy)

      drawPointerAmbientWash(heroClearAtY)
      drawDiamondField(dt, nowMs, heroClearAtY)
      drawDustParticles(dt, nowMs)

      // Click ember bursts
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i]
        b.x += b.vx
        b.y += b.vy
        b.vx *= 0.96
        b.vy *= 0.96
        b.life -= 0.025
        if (b.life <= 0) {
          bursts.splice(i, 1)
          continue
        }
        ctx.globalAlpha = b.life * 0.85
        ctx.fillStyle = moodState.brightFill
        ctx.beginPath()
        ctx.arc(b.x, b.y, b.r * b.life, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.globalAlpha = 1
      keepToScenes()
    }

    const frame = (now) => {
      raf = 0
      if (document.hidden || isQuiet()) return

      const elapsedMs = now - prev
      if (elapsedMs < 34) {
        if (!reduce) raf = requestAnimationFrame(frame)
        return
      }

      const dt = Math.min(48, Math.max(1, elapsedMs))
      prev = now
      if (!reduce) simMs += dt

      renderScene(dt, simMs)

      if (
        !reduce &&
        now - lastActivity >= IDLE_SLEEP_MS &&
        bursts.length === 0 &&
        ripples.length === 0
      ) {
        // Settle pointer ambient wash cleanly so one idle frame stays warm and calm
        pointer.active = false
        if (smoothPtr.gain <= 0.015) {
          smoothPtr.gain = 0
          return
        }
      }

      if (!reduce && !document.hidden) {
        raf = requestAnimationFrame(frame)
      }
    }

    function wakeLoop() {
      lastActivity = performance.now()
      if (reduce || raf || document.hidden || isQuiet()) return
      prev = lastActivity
      raf = requestAnimationFrame(frame)
    }

    const onVisibility = () => {
      if (document.hidden || isQuiet()) {
        if (raf) {
          cancelAnimationFrame(raf)
          raf = 0
        }
      } else if (!reduce) {
        wakeLoop()
      }
    }

    const mo = new MutationObserver(onVisibility)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    document.addEventListener('visibilitychange', onVisibility)
    syncPurpose()

    if (reduce) {
      renderScene(16, 800)
    } else if (!document.hidden && !isQuiet()) {
      wakeLoop()
    }

    return () => {
      cancelAnimationFrame(raf)
      mo.disconnect()
      heroRO.disconnect()
      clearTimeout(blockTimer)
      window.removeEventListener('svanya:ripple', onRipple)
      document.removeEventListener('visibilitychange', onVisibility)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('blur', onLeave)
      window.removeEventListener('focus', onScroll)
      window.removeEventListener('scroll', onScroll)
      offResize()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [reduce])

  return <canvas ref={canvasRef} className="ambient-canvas" aria-hidden="true" />
}
