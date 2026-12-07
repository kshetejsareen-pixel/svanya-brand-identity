import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'

const A4_BUCKET_COUNT = 8
const A4_MAX_ALPHA = 0.15

function smoothstep(edge0, edge1, x) {
  const denom = edge1 - edge0
  if (Math.abs(denom) < 1e-6) return x >= edge1 ? 1 : 0
  const t = Math.max(0, Math.min(1, (x - edge0) / denom))
  return t * t * (3 - 2 * t)
}

export default function AmbientCanvas() {
  const canvasRef = useRef(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let w = window.innerWidth
    let h = window.innerHeight
    let dpr = Math.min(2, window.devicePixelRatio || 1)

    const pointer = { x: -999, y: -999, active: false }
    const smoothPtr = { x: -999, y: -999, gain: 0 }
    const bursts = []

    // Cached #opening document bottom to avoid layout reads inside rAF
    let heroDocBottom = h
    const measureHero = () => {
      const heroEl = document.getElementById('opening')
      heroDocBottom = heroEl ? heroEl.offsetTop + heroEl.offsetHeight : window.innerHeight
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

    // Pre-allocated A4 stroke buckets (zero per-frame array allocations)
    const a4Buckets = Array.from({ length: A4_BUCKET_COUNT }, () => ({
      cx: [],
      cy: [],
      r: [],
      count: 0,
    }))

    const populatePools = () => {
      const count = w < 720 ? 45 : 95
      particles = Array.from({ length: count }, makeParticle)
    }

    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = w * dpr
      canvas.height = h * dpr
      measureHero()
      populatePools()
    }

    const onMove = (e) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
      pointer.active = true
    }

    const onLeave = () => {
      pointer.active = false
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
    }

    resize()
    const heroRO = new ResizeObserver(measureHero)
    heroRO.observe(document.body)
    const heroElInit = document.getElementById('opening')
    if (heroElInit) heroRO.observe(heroElInit)

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('blur', onLeave)
    document.documentElement.addEventListener('pointerleave', onLeave)

    let raf = 0
    let prev = performance.now()
    let simMs = 0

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
      grad.addColorStop(0, `rgba(255, 232, 168, ${(0.075 * k).toFixed(4)})`)
      grad.addColorStop(0.2, `rgba(235, 204, 122, ${(0.052 * k).toFixed(4)})`)
      grad.addColorStop(0.42, `rgba(218, 182, 82, ${(0.03 * k).toFixed(4)})`)
      grad.addColorStop(0.66, `rgba(212, 175, 55, ${(0.014 * k).toFixed(4)})`)
      grad.addColorStop(0.86, `rgba(212, 175, 55, ${(0.004 * k).toFixed(4)})`)
      grad.addColorStop(1, 'rgba(212, 175, 55, 0)')

      ctx.globalAlpha = 1
      ctx.fillStyle = grad
      ctx.fillRect(smoothPtr.x - glowR, smoothPtr.y - glowR, glowR * 2, glowR * 2)
    }

    const drawA4DiamondField = (nowMs, heroClearAtY) => {
      const cell = w < 720 ? 78 : 96
      const cols = Math.ceil(w / cell) + 1
      const rows = Math.ceil(h / cell) + 1
      const t = nowMs * 0.001
      const proxRadius = w < 720 ? 300 : 480
      const hasPointer = !reduce && smoothPtr.gain > 0.005

      for (let b = 0; b < A4_BUCKET_COUNT; b++) {
        a4Buckets[b].count = 0
      }

      for (let row = 0; row < rows; row++) {
        const cy = row * cell + cell * 0.5
        const heroClear = heroClearAtY(cy)
        if (heroClear <= 0.01) continue

        for (let col = 0; col < cols; col++) {
          const cx = col * cell + cell * 0.5

          const wA = 0.5 + 0.5 * Math.sin((cx + cy) * 0.0085 - t * 0.85)
          const wB = 0.5 + 0.5 * Math.sin((cx - cy) * 0.0062 + t * 0.52)
          const wave = wA * 0.65 + wB * 0.35

          let prox = 0
          if (hasPointer) {
            const dist = Math.hypot(cx - smoothPtr.x, cy - smoothPtr.y)
            if (dist < proxRadius) {
              const pNorm = 1 - dist / proxRadius
              prox = pNorm * pNorm * smoothPtr.gain
            }
          }

          const rawAlpha = (0.022 + 0.048 * wave * wave + 0.08 * prox) * heroClear
          const alpha = Math.min(A4_MAX_ALPHA, rawAlpha)
          if (alpha < 0.004) continue

          const scale = 0.88 + 0.14 * wave + 0.08 * prox
          const r = cell * 0.361 * scale

          const bucketIdx = Math.min(
            A4_BUCKET_COUNT - 1,
            Math.max(0, Math.floor((alpha / A4_MAX_ALPHA) * A4_BUCKET_COUNT))
          )
          const bucket = a4Buckets[bucketIdx]
          const k = bucket.count++
          bucket.cx[k] = cx
          bucket.cy[k] = cy
          bucket.r[k] = r
        }
      }

      ctx.lineWidth = 1.0
      ctx.globalAlpha = 1
      for (let b = 0; b < A4_BUCKET_COUNT; b++) {
        const bucket = a4Buckets[b]
        if (bucket.count === 0) continue

        const bucketAlpha = Math.min(
          A4_MAX_ALPHA,
          ((b + 0.5) / A4_BUCKET_COUNT) * A4_MAX_ALPHA
        )
        ctx.strokeStyle = `rgba(212, 175, 55, ${bucketAlpha.toFixed(4)})`
        ctx.beginPath()

        for (let i = 0; i < bucket.count; i++) {
          const cx = bucket.cx[i]
          const cy = bucket.cy[i]
          const r = bucket.r[i]
          ctx.moveTo(cx, cy - r)
          ctx.arc(cx - r, cy - r, r, 0, Math.PI * 0.5, false)
          ctx.arc(cx - r, cy + r, r, -Math.PI * 0.5, 0, false)
          ctx.arc(cx + r, cy + r, r, Math.PI, Math.PI * 1.5, false)
          ctx.arc(cx + r, cy - r, r, Math.PI * 0.5, Math.PI, false)
        }
        ctx.stroke()
      }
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
        ctx.fillStyle = p.warm ? '#FFF3C4' : '#D4AF37'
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

      const heroBotY = heroDocBottom - window.scrollY
      const heroClearAtY = (cy) => smoothstep(heroBotY - 140, heroBotY + 80, cy)

      drawPointerAmbientWash(heroClearAtY)
      drawA4DiamondField(nowMs, heroClearAtY)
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
        ctx.fillStyle = '#FFF3C4'
        ctx.beginPath()
        ctx.arc(b.x, b.y, b.r * b.life, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.globalAlpha = 1
    }

    const frame = (now) => {
      raf = 0
      if (document.hidden) return

      const dt = Math.min(48, Math.max(1, now - prev))
      prev = now
      if (!reduce) simMs += dt

      renderScene(dt, simMs)

      if (!reduce && !document.hidden) {
        raf = requestAnimationFrame(frame)
      }
    }

    const onVisibility = () => {
      if (document.hidden) {
        if (raf) {
          cancelAnimationFrame(raf)
          raf = 0
        }
      } else if (!reduce && !raf) {
        prev = performance.now()
        raf = requestAnimationFrame(frame)
      }
    }

    document.addEventListener('visibilitychange', onVisibility)

    if (reduce) {
      renderScene(16, 800)
    } else if (!document.hidden) {
      prev = performance.now()
      raf = requestAnimationFrame(frame)
    }

    return () => {
      cancelAnimationFrame(raf)
      heroRO.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('blur', onLeave)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [reduce])

  return <canvas ref={canvasRef} className="ambient-canvas" aria-hidden="true" />
}
