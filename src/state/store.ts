import { useSyncExternalStore } from 'react'

/** App-wide interaction state. Small on purpose: chapters keep their own local state. */
export interface AppState {
  evidence: boolean
  reduced: boolean
  drawer: string[] | null
  touring: boolean
  tourIndex: number
  tourPlaying: boolean
  notes: boolean
  chapter: string
  /** True while the opening scene fills the screen, when the header can stay transparent. */
  opening: boolean
  cue: { kind: string; value: string; n: number } | null
}

const prefersReduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
let state: AppState = { evidence: false, reduced: prefersReduced, drawer: null, touring: false, tourIndex: 0, tourPlaying: false, notes: false, chapter: 'threshold', opening: true, cue: null }
const listeners = new Set<() => void>()

export const get = () => state
export function set(patch: Partial<AppState>) {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
export function useApp<T>(pick: (s: AppState) => T): T {
  return useSyncExternalStore(subscribe, () => pick(state))
}

let cueN = 0
export const sendCue = (kind: string, value: string) => set({ cue: { kind, value, n: ++cueN } })

export function scrollToTarget(id: string, at = 0) {
  // Stages live inside lazy chapters. Until one has loaded, go to the chapter itself.
  const el = document.getElementById(id) ?? document.getElementById(id.replace('-stage', ''))
  if (!el) return
  const top = el.getBoundingClientRect().top + scrollY
  const extra = at ? (el.offsetHeight - innerHeight) * at : 0
  const clear = id.endsWith('-stage') && !state.touring ? 56 : 0 // the header floats over the page
  scrollTo({ top: top + extra - clear, behavior: state.reduced ? 'auto' : 'smooth' })
}
