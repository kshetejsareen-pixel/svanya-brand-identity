import { useEffect, useMemo } from 'react'
import { motion, useMotionValue, useReducedMotion, useScroll } from 'framer-motion'
import { computeMoodWeights, measureGradeAnchors } from './cinemaGrade.js'
import { onStableResize } from './viewport.js'

export default function ScrollCinemaGrade() {
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll()

  const w0 = useMotionValue(1)
  const w1 = useMotionValue(0)
  const w2 = useMotionValue(0)
  const w3 = useMotionValue(0)
  const w4 = useMotionValue(0)

  const scratch = useMemo(() => [1, 0, 0, 0, 0], [])

  useEffect(() => {
    if (reduce) {
      w0.set(0.25)
      w1.set(0)
      w2.set(0)
      w3.set(0.75)
      w4.set(0)
      return
    }

    let anchors = measureGradeAnchors()

    const sync = (progress) => {
      computeMoodWeights(progress, anchors, scratch)
      w0.set(scratch[0])
      w1.set(scratch[1])
      w2.set(scratch[2])
      w3.set(scratch[3])
      w4.set(scratch[4])
    }

    const remeasure = () => {
      anchors = measureGradeAnchors()
      sync(scrollYProgress.get())
    }

    sync(scrollYProgress.get())

    const unsubscribe = scrollYProgress.on('change', sync)
    const ro = new ResizeObserver(remeasure)
    ro.observe(document.body)
    const offResize = onStableResize(remeasure)

    return () => {
      unsubscribe()
      ro.disconnect()
      offResize()
    }
  }, [reduce, scrollYProgress, scratch, w0, w1, w2, w3, w4])

  return (
    <div className="cinema-grade-root" aria-hidden="true">
      <motion.div className="cinema-grade-layer is-obsidian" style={{ opacity: w0 }} />
      <motion.div className="cinema-grade-layer is-crimson" style={{ opacity: w1 }} />
      <motion.div className="cinema-grade-layer is-cognac" style={{ opacity: w2 }} />
      <motion.div className="cinema-grade-layer is-gold" style={{ opacity: w3 }} />
      <motion.div className="cinema-grade-layer is-ember" style={{ opacity: w4 }} />
    </div>
  )
}
