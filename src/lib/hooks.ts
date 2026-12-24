import { useEffect, useRef, useState } from 'react'
import { useApp } from '../state/store'

/** Runs `fn` when the guided presentation sends a cue of this kind. */
export function useCue(kind: string, fn: (value: string) => void) {
  const cue = useApp((s) => s.cue)
  const f = useRef(fn)
  f.current = fn
  useEffect(() => { if (cue?.kind === kind) f.current(cue.value) }, [cue, kind])
}

/** True while the element is near the viewport. Demos pause when it is false. */
export function useInView<T extends Element>(margin = '120px') {
  const ref = useRef<T>(null)
  const [inView, setIn] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const io = new IntersectionObserver(([e]) => setIn(e.isIntersecting), { rootMargin: margin })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [margin])
  return [ref, inView] as const
}

/** Width of an element, for charts drawn at true pixel size. */
export function useWidth<T extends Element>() {
  const ref = useRef<T>(null)
  const [w, setW] = useState(0)
  useEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

/** requestAnimationFrame loop that stops when inactive. */
export function useFrameLoop(active: boolean, fn: (dt: number, t: number) => void) {
  const f = useRef(fn)
  f.current = fn
  useEffect(() => {
    if (!active) return
    let id = 0, last = performance.now()
    const tick = (now: number) => { const dt = Math.min(0.05, (now - last) / 1000); last = now; f.current(dt, now / 1000); id = requestAnimationFrame(tick) }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [active])
}

/** Deterministic random numbers, so scenes look the same on every visit. */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

export const fmtDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  if (!m) return String(y)
  const month = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1]
  return d ? `${d} ${month} ${y}` : `${month} ${y}`
}
