import { useEffect, useRef, useState } from 'react'
import { useInView } from 'framer-motion'

/**
 * What the visitor has already moved through stays finished: scrolling back up returns to a scene
 * rather than building it again. SceneChoreographer marks a scene `data-done` only while it is out of
 * sight, so nothing jumps on screen. Going back to the opening wipes the slate for a fresh run.
 */
export const MEMORY = 'svanya:memory'
export const REWIND = 'svanya:rewind'

export const announce = (type) => window.dispatchEvent(new CustomEvent(type))

export function useRewind(fn) {
  const ref = useRef(fn)
  ref.current = fn
  useEffect(() => {
    const run = () => ref.current()
    window.addEventListener(REWIND, run)
    return () => window.removeEventListener(REWIND, run)
  }, [])
}

export function useSceneDone(ref) {
  const [done, setDone] = useState(false)
  useEffect(() => {
    const read = () => setDone(Boolean(ref.current?.closest('.page-shell > section')?.hasAttribute('data-done')))
    read()
    window.addEventListener(MEMORY, read)
    window.addEventListener(REWIND, read)
    return () => {
      window.removeEventListener(MEMORY, read)
      window.removeEventListener(REWIND, read)
    }
  }, [ref])
  return done
}

/** `useInView` that remembers: true once seen (or once its scene is done) until the next rewind. */
export function useKeptInView(ref, options) {
  const inView = useInView(ref, options)
  const done = useSceneDone(ref)
  const [kept, setKept] = useState(false)
  useEffect(() => {
    if (inView) setKept(true)
  }, [inView])
  useRewind(() => setKept(false))
  return inView || kept || done
}
