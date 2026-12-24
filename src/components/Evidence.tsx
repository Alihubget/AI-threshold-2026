import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { SOURCE_NO, SOURCES } from '../content/sources'
import type { Claim, Reading, Status } from '../content/types'
import { fmtDate } from '../lib/hooks'
import { set, useApp } from '../state/store'

export const STATUS: Record<Status, { label: string; long: string }> = {
  independent: { label: 'Independently checked', long: 'Peer-reviewed, or measured or verified by someone other than the developer.' },
  company: { label: 'Company claim', long: 'Reported by the organisation that built or sells the system.' },
  experimental: { label: 'Experimental research', long: 'A preprint, survey or early result that has not been replicated.' },
}

/** Filled, half-filled or open circle. Shape carries the meaning, so no colour is needed. */
export function StatusGlyph({ status, size = 13 }: { status: Status; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" aria-hidden="true" className="inline-block shrink-0">
      <circle cx="7" cy="7" r="5.8" fill={status === 'independent' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" strokeDasharray={status === 'experimental' ? '2.4 2.2' : undefined} />
      {status === 'company' && <path d="M7 1.2a5.8 5.8 0 0 0 0 11.6z" fill="currentColor" />}
    </svg>
  )
}

export function Cite({ ids }: { ids: string[] }) {
  return (
    <button type="button" onClick={() => set({ drawer: ids })} aria-label={`Open sources: ${ids.map((i) => SOURCES[i].title).join('; ')}`}
      className="t-ui num mx-1 inline-flex min-h-6 min-w-6 items-center justify-center rounded-full border border-line px-1.5 align-[0.12em] text-[0.74rem] leading-none text-soft transition-colors hover:border-paper hover:text-paper">
      {ids.map((i) => SOURCE_NO[i]).join(', ')}
    </button>
  )
}

/** A sourced sentence. Evidence Mode adds its status and caveat. */
export function ClaimText({ claim, className = '' }: { claim: Claim; className?: string }) {
  const evidence = useApp((s) => s.evidence)
  return (
    <div className={className}>
      <span>{claim.text}</span>
      <Cite ids={claim.sources} />
      {evidence && (
        <span className="t-ui mt-1.5 flex items-start gap-2 text-soft">
          <span className="mt-[3px]"><StatusGlyph status={claim.status} /></span>
          <span><b className="font-semibold text-paper">{STATUS[claim.status].label}.</b>{claim.caveat ? ` ${claim.caveat}` : ''}</span>
        </span>
      )}
    </div>
  )
}

export function StatusKey() {
  return (
    <dl className="grid gap-5 sm:grid-cols-3">
      {(Object.keys(STATUS) as Status[]).map((k) => (
        <div key={k}>
          <dt className="t-sub flex items-center gap-2.5"><StatusGlyph status={k} size={16} />{STATUS[k].label}</dt>
          <dd className="t-ui mt-1 text-soft">{STATUS[k].long}</dd>
        </div>
      ))}
    </dl>
  )
}

const READING: Record<Reading, string> = {
  full: 'We read this page in full.',
  checked: 'We opened the original and checked the figures we use.',
  abstract: 'We read the authors’ abstract.',
  excerpt: 'We read this through search extracts, checked against other coverage.',
}

export function SourceCard({ id }: { id: string }) {
  const s = SOURCES[id]
  return (
    <article className="border-t border-line py-6 first:border-0 first:pt-0">
      <p className="t-ui num text-faint">{SOURCE_NO[id]} · {s.kind} · {fmtDate(s.date)}</p>
      <h3 className="t-sub mt-1.5"><a className="link" href={s.url} target="_blank" rel="noreferrer">{s.title}</a></h3>
      <p className="t-ui mt-1 text-soft">{s.publisher}</p>
      <p className="mt-4 text-[1rem] leading-relaxed"><b className="t-ui font-semibold">What it rests on. </b>{s.method}</p>
      <p className="mt-2.5 text-[1rem] leading-relaxed"><b className="t-ui font-semibold">What it cannot show. </b>{s.limits}</p>
      <p className="t-ui mt-3 text-faint">{READING[s.reading]}</p>
    </article>
  )
}

export function EvidenceDrawer() {
  const ids = useApp((s) => s.drawer)
  const reduced = useApp((s) => s.reduced)
  const ref = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLElement | null>(null)
  const open = !!ids
  useEffect(() => {
    if (!open) return
    back.current = document.activeElement as HTMLElement
    ref.current?.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); set({ drawer: null }) }
      if (e.key === 'Tab' && ref.current) {
        const f = [...ref.current.querySelectorAll<HTMLElement>('a,button')]
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) { e.preventDefault(); last?.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus() }
      }
    }
    addEventListener('keydown', key, true)
    return () => { removeEventListener('keydown', key, true); back.current?.focus({ preventScroll: true }) }
  }, [open])
  return (
    <AnimatePresence>
      {ids && (
        <>
          <motion.div className="fixed inset-0 z-[70] bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => set({ drawer: null })} />
          <motion.div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Evidence"
            className="fixed inset-y-0 right-0 z-[71] w-[min(520px,100%)] overflow-y-auto bg-raise p-6 outline-none sm:p-9"
            initial={{ x: reduced ? 0 : '100%' }} animate={{ x: 0 }} exit={{ x: reduced ? 0 : '100%' }} transition={{ duration: reduced ? 0 : 0.45, ease: [0.2, 0.7, 0.1, 1] }}>
            <div className="mb-7 flex items-center justify-between"><h2 className="t-head">The evidence</h2><button className="btn small" onClick={() => set({ drawer: null })}>Close</button></div>
            {ids.map((i) => <SourceCard key={i} id={i} />)}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
