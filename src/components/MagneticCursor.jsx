import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion'

export default function MagneticCursor() {
  const reduce = useReducedMotion()
  const [fine, setFine] = useState(false)
  const [visible, setVisible] = useState(false)
  const [active, setActive] = useState(false)
  const [label, setLabel] = useState('')

  const mx = useMotionValue(-100)
  const my = useMotionValue(-100)
  const sx = useSpring(mx, { stiffness: 320, damping: 28, mass: 0.45 })
  const sy = useSpring(my, { stiffness: 320, damping: 28, mass: 0.45 })

  useEffect(() => {
    const isFine = window.matchMedia('(pointer: fine)').matches
    setFine(isFine)
    if (!isFine || reduce) return

    const onMove = (e) => {
      mx.set(e.clientX)
      my.set(e.clientY)
      setVisible(true)
    }
    const onOver = (e) => {
      const target = e.target.closest('[data-cursor]')
      if (target) {
        setActive(true)
        setLabel(target.getAttribute('data-cursor') || '')
      } else {
        setActive(false)
        setLabel('')
      }
    }
    const onScroll = () => {
      setActive(false)
      setLabel('')
    }
    const onLeave = () => setVisible(false)

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('pointerover', onOver)
    document.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('pointerover', onOver)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [mx, my, reduce])

  if (!fine || reduce) return null

  return (
    <div className="mag-cursor" style={{ opacity: visible ? 1 : 0 }} aria-hidden="true">
      <motion.div
        className={`mag-cursor-ring ${label ? 'label-mode' : active ? 'active' : ''}`}
        style={{ x: sx, y: sy }}
      >
        {label ? <span className="mag-cursor-label">{label}</span> : null}
      </motion.div>
      <motion.div className="mag-cursor-dot" style={{ x: mx, y: my }} />
    </div>
  )
}
