import { useEffect, useRef, useState } from 'react'
import { get, scrollToTarget, sendCue, set, useApp } from '../state/store'
import { TOUR } from '../content/tour'

export const CHAPTERS = [
  { id: 'threshold', n: 1, name: 'The inflection point' },
  { id: 'constellation', n: 2, name: 'Model constellation' },
  { id: 'gallery', n: 3, name: 'Breakthrough gallery' },
  { id: 'timeline', n: 4, name: 'Twelve months' },
  { id: 'workflow', n: 5, name: 'From tools to agents' },
  { id: 'research', n: 6, name: 'Research and universities' },
  { id: 'balance', n: 7, name: 'Beyond the breakthroughs' },
  { id: 'references', n: 8, name: 'References' },
]

export function useActiveChapter() {
  useEffect(() => {
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        let cur = CHAPTERS[0].id
        for (const c of CHAPTERS) { const el = document.getElementById(c.id); if (el && el.getBoundingClientRect().top < innerHeight * 0.45) cur = c.id }
        const opening = (document.getElementById('shifts')?.getBoundingClientRect().top ?? 1) > 70
        if (cur !== get().chapter || opening !== get().opening) set({ chapter: cur, opening })
      })
    }
    on()
    addEventListener('scroll', on, { passive: true })
    return () => { removeEventListener('scroll', on); cancelAnimationFrame(raf) }
  }, [])
}

export function startTour(i = 0) { set({ touring: true, tourPlaying: true, tourIndex: i, drawer: null }) }

export function Header() {
  const { evidence, reduced, chapter, opening, touring } = useApp((s) => s)
  const [menu, setMenu] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  const go = (id: string) => { setMenu(false); scrollToTarget(id); document.getElementById(id)?.focus({ preventScroll: true }) }
  useEffect(() => {
    if (!menu) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMenu(false); btn.current?.focus() } }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [menu])
  if (touring) return null
  const now = CHAPTERS.find((c) => c.id === chapter)!
  return (
    <header className={`fixed inset-x-0 top-0 z-50 pb-3 transition-colors duration-500 ${opening ? 'bg-linear-to-b from-ground/80 to-transparent' : 'bg-ground/95'}`}>
      <a href="#constellation" onClick={(e) => { e.preventDefault(); go('constellation') }} className="btn solid sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3">Skip the opening scene</a>
      <div className="flex items-center justify-between gap-3 px-4 pt-3 sm:px-7">
        <button ref={btn} className="t-ui flex min-h-11 items-center gap-3 text-left font-semibold" aria-expanded={menu} aria-controls="menu" onClick={() => setMenu(!menu)}>
          <svg width="22" height="26" viewBox="0 0 22 26" aria-hidden="true"><path d="M3 25V2h16v23" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M0 25h8" stroke="var(--color-human)" strokeWidth="2.5" /><path d="M8 25C12 25 11 12 22 12" fill="none" stroke="var(--color-machine-ink)" strokeWidth="2" /></svg>
          <span><span className="hidden sm:inline">{now.n < 8 ? `Chapter ${now.n}. ` : ''}</span>{now.name}</span>
        </button>
        <div className="flex gap-2">
          <button className="btn small hidden sm:block" aria-pressed={evidence} onClick={() => set({ evidence: !evidence })}>Evidence mode</button>
          <button className="btn small hidden md:block" aria-pressed={reduced} onClick={() => set({ reduced: !reduced })}>Reduce motion</button>
          <button className="btn small" onClick={() => startTour(0)}>Present</button>
        </div>
      </div>
      {menu && (
        <nav id="menu" aria-label="Chapters" className="mx-4 mt-2 max-w-sm rounded-2xl bg-raise p-3 shadow-2xl sm:mx-7">
          <ol>{CHAPTERS.map((c) => (
            <li key={c.id}><button className="t-ui flex min-h-11 w-full items-center gap-4 rounded-lg px-3 text-left text-[1rem] hover:bg-lift" aria-current={c.id === chapter} onClick={() => go(c.id)}>
              <span className="num w-4 text-faint">{c.n < 8 ? c.n : ''}</span><span className={c.id === chapter ? 'font-semibold' : ''}>{c.name}</span></button></li>))}
          </ol>
          <div className="mt-2 flex flex-wrap gap-2 border-t border-line pt-3 md:hidden">
            <button className="btn small sm:hidden" aria-pressed={evidence} onClick={() => set({ evidence: !evidence })}>Evidence mode</button>
            <button className="btn small" aria-pressed={reduced} onClick={() => set({ reduced: !reduced })}>Reduce motion</button>
          </div>
        </nav>
      )}
    </header>
  )
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

/** Guided Presentation Mode: drives the real exhibition, stop by stop. */
export function Tour() {
  const { touring, tourIndex: i, tourPlaying: playing, notes, reduced } = useApp((s) => s)
  const [elapsed, setElapsed] = useState(0)
  const stop = TOUR[i]
  const total = TOUR.reduce((a, s) => a + s.seconds, 0)
  const before = TOUR.slice(0, i).reduce((a, s) => a + s.seconds, 0)

  useEffect(() => {
    if (!touring) return
    setElapsed(0)
    scrollToTarget(stop.target, stop.at)
    // A second pass settles the position after any lazy section has loaded.
    const t = setTimeout(() => { if (stop.cue) sendCue(stop.cue.kind, stop.cue.value) }, reduced ? 0 : 700)
    const t2 = setTimeout(() => scrollToTarget(stop.target, stop.at), 1500)
    return () => { clearTimeout(t); clearTimeout(t2) }
  }, [touring, i, stop, reduced])

  useEffect(() => {
    if (!touring || !playing) return
    const id = setInterval(() => setElapsed((e) => e + 0.25), 250)
    return () => clearInterval(id)
  }, [touring, playing, i])

  const go = (n: number) => set({ tourIndex: Math.max(0, Math.min(TOUR.length - 1, n)) })
  const exit = () => { set({ touring: false, tourPlaying: false }); if (document.fullscreenElement) document.exitFullscreen() }

  useEffect(() => {
    if (!touring || elapsed < stop.seconds) return
    if (i < TOUR.length - 1) go(i + 1); else set({ tourPlaying: false })
  }, [elapsed, touring, i, stop])

  useEffect(() => {
    if (!touring) return
    const k = (e: KeyboardEvent) => {
      if (get().drawer) return
      const t = e.target as HTMLElement
      const typing = t.closest('input, [data-keys], textarea')
      if (e.key === 'Escape') exit()
      else if (typing) return
      else if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(get().tourIndex + 1) }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(get().tourIndex - 1) }
      else if (e.key === ' ' && t.tagName !== 'BUTTON') { e.preventDefault(); set({ tourPlaying: !get().tourPlaying }) }
      else if (e.key.toLowerCase() === 'n') set({ notes: !get().notes })
    }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [touring])

  if (!touring) return null
  return (
    <section aria-label="Guided presentation" className="fixed inset-x-0 bottom-0 z-60 bg-ground/95 backdrop-blur-sm">
      <div className="flex gap-1 px-4 sm:px-8" role="group" aria-label="Stops">
        {TOUR.map((s, n) => (
          <button key={n} className="relative h-6 flex-1" aria-label={`Stop ${n + 1}: ${s.caption}`} aria-current={n === i} onClick={() => go(n)}>
            <span className="absolute inset-x-0 top-2.5 h-[3px] bg-line" />
            <span className="absolute left-0 top-2.5 h-[3px] bg-paper" style={{ width: n < i ? '100%' : n === i ? `${Math.min(100, (elapsed / s.seconds) * 100)}%` : 0 }} />
          </button>
        ))}
      </div>
      <div className="grid items-center gap-x-10 gap-y-3 px-4 pb-4 pt-1 sm:px-8 lg:grid-cols-[1fr_auto]">
        <div>
          <p aria-live="polite" className="t-head max-w-[52ch]">{stop.caption}</p>
          {notes && <p className="mt-2 max-w-[90ch] border-t border-line pt-2 text-[1.02rem] leading-relaxed text-soft"><b className="t-ui text-paper">Presenter notes. </b>{stop.notes}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="t-ui num mr-2 text-soft">{mmss(before + Math.min(elapsed, stop.seconds))} / {mmss(total)}</span>
          <button className="btn small" onClick={() => go(i - 1)} disabled={i === 0}>Back</button>
          <button className="btn small solid" onClick={() => set({ tourPlaying: !playing })}>{playing ? 'Pause' : 'Play'}</button>
          <button className="btn small" onClick={() => go(i + 1)} disabled={i === TOUR.length - 1}>Next</button>
          <button className="btn small" aria-pressed={notes} onClick={() => set({ notes: !notes })}>Notes</button>
          <button className="btn small hidden sm:block" onClick={() => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}) }}>Full screen</button>
          <button className="btn small" onClick={exit}>Explore freely</button>
        </div>
      </div>
    </section>
  )
}

export function ChapterHead({ n, title, lead, id }: { n: number; title: string; lead: string; id?: string }) {
  return (
    <div className="mb-10 grid items-end gap-x-16 gap-y-5 lg:mb-14 lg:grid-cols-[1.35fr_1fr]" id={id}>
      <h2 className="t-title"><span className="t-ui mb-4 block font-normal tracking-normal text-faint">Chapter {n}</span>{title}</h2>
      <p className="t-lead">{lead}</p>
    </div>
  )
}
