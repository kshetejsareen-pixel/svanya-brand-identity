import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'

export default function AmbientCanvas() {
  const canvasRef = useRef(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    let w = window.innerWidth
    let h = window.innerHeight
    let dpr = Math.min(2, window.devicePixelRatio || 1)
    let scrollVel = 0
    let lastScrollY = window.scrollY
    const pointer = { x: -999, y: -999, vx: 0, vy: 0 }
    const bursts = []

    const count = w < 720 ? 55 : 135
    let particles = []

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

    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = w * dpr
      canvas.height = h * dpr
      particles = Array.from({ length: w < 720 ? 55 : 135 }, makeParticle)
    }

    const onScroll = () => {
      const y = window.scrollY
      scrollVel += (y - lastScrollY) * 0.35
      scrollVel = Math.max(-45, Math.min(45, scrollVel))
      lastScrollY = y
    }

    const onMove = (e) => {
      pointer.vx = e.clientX - pointer.x
      pointer.vy = e.clientY - pointer.y
      pointer.x = e.clientX
      pointer.y = e.clientY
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
    window.addEventListener('resize', resize)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })

    let raf = 0
    let prev = performance.now()

    const frame = (now) => {
      const dt = Math.min(48, now - prev)
      prev = now
      scrollVel *= Math.pow(0.92, dt / 16)

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      // Subtle warm pointer halo
      if (pointer.x > 0 && !reduce) {
        const grad = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 240)
        grad.addColorStop(0, 'rgba(201, 162, 39, 0.08)')
        grad.addColorStop(0.5, 'rgba(201, 162, 39, 0.02)')
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
        ctx.fillStyle = grad
        ctx.fillRect(pointer.x - 240, pointer.y - 240, 480, 480)
      }

      for (const p of particles) {
        if (!reduce) {
          p.x += p.vx * (dt / 16) + Math.sin(now * 0.0005 + p.phase) * 0.18
          p.y += p.vy * (dt / 16) - scrollVel * 0.14

          // Magnetic swirl near cursor
          const dx = pointer.x - p.x
          const dy = pointer.y - p.y
          const dist = Math.hypot(dx, dy)
          if (dist < 170 && dist > 6) {
            const f = (1 - dist / 170) * 0.45
            p.x += (-dy / dist) * f + (dx / dist) * f * 0.15
            p.y += (dx / dist) * f + (dy / dist) * f * 0.15
          }

          if (p.y < -12) { p.y = h + 10; p.x = Math.random() * w }
          if (p.y > h + 12) { p.y = -10; p.x = Math.random() * w }
          if (p.x < -12) p.x = w + 10
          if (p.x > w + 12) p.x = -10
        }

        const twinkle = 0.55 + 0.45 * Math.sin(now * 0.0014 + p.phase)
        ctx.globalAlpha = p.alpha * twinkle
        ctx.fillStyle = p.warm ? '#FFF3C4' : '#C9A227'
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }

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
      raf = requestAnimationFrame(frame)
    }

    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [reduce])

  return <canvas ref={canvasRef} className="ambient-canvas" aria-hidden="true" />
}
