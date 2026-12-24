import { useMemo, useState } from 'react'
import { StatusKey, SourceCard } from '../components/Evidence'
import { SOURCE_LIST } from '../content/sources'
import type { Source } from '../content/types'
import { set, useApp } from '../state/store'

const KINDS = ['Peer-reviewed', 'Independent evaluator', 'Policy body', 'Preprint', 'Developer', 'Press'] as const satisfies readonly Source['kind'][]
const read = (...r: Source['reading'][]) => SOURCE_LIST.filter((s) => r.includes(s.reading)).length

const NOTES = [
  ['Who made this', 'An AI coding agent built by Anthropic researched, wrote and programmed this exhibition for a university audience. It describes Anthropic’s products beside those of its competitors. Treat that as a conflict of interest and check what matters to you.'],
  ['What we could read', `We opened the original of ${read('full', 'checked')} of the ${SOURCE_LIST.length} sources, and the abstracts of ${read('abstract')} papers. We could not open the other ${read('excerpt')}, so we read them through search extracts and compared them with other coverage. Each reference says which. Anthropic’s pages were read most closely, and that may tilt the selection.`],
  ['What we could not settle', 'GPT-Ada’s 25 solved problems come from press reports. Google’s page gives Genie 4 around a minute of interaction, while TechCrunch reported two minutes of consistency. The Olympiad’s organisers never verified the perfect scores.'],
  ['How we compare models', 'We draw one ranking, from one evaluator, one test version and one month. Every other score stays beside its own source, because developers choose their tests, effort settings and tools differently.'],
  ['What is simulated', 'Each exhibit in the gallery says whether it performs a real computation or an illustration. None of them runs or imitates the output of a commercial model. All imagery is generated in your browser, so no media needed a licence.'],
  ['Where it stops', 'Research closed on 23 December 2026. Corrections, retractions and replications published later are not reflected.'],
]

export default function References() {
  const evidence = useApp((s) => s.evidence)
  const [kind, setKind] = useState<Source['kind'] | null>(null)
  const [q, setQ] = useState('')
  const [n, setN] = useState(12)
  const list = useMemo(() => SOURCE_LIST.filter((s) => (!kind || s.kind === kind) && (!q || `${s.title} ${s.publisher} ${s.method}`.toLowerCase().includes(q.toLowerCase()))), [kind, q])
  return (
    <section id="references" tabIndex={-1} className="chapter outline-none">
      <div className="wrap">
        <div className="mb-14 grid items-end gap-x-16 gap-y-5 lg:grid-cols-[1.35fr_1fr]"><h2 className="t-title">References and evidence</h2><p className="t-lead">Every claim in the exhibition leads here. Evidence mode shows the strength of each one where it appears. A few sources are background reading that no claim cites directly.</p></div>
        <div className="rounded-2xl bg-raise p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><h3 className="t-head">Three strengths of evidence</h3><button className="btn" aria-pressed={evidence} onClick={() => set({ evidence: !evidence })}>{evidence ? 'Evidence mode is on' : 'Turn on Evidence mode'}</button></div>
          <StatusKey />
        </div>
        <div className="mt-20"><h3 className="t-head">Curators’ notes</h3>
          <dl className="mt-6 grid gap-x-16 gap-y-8 md:grid-cols-2">{NOTES.map(([t, d]) => <div key={t}><dt className="t-sub">{t}</dt><dd className="mt-1.5">{d}</dd></div>)}</dl></div>
        <div className="mt-24">
          <div className="flex flex-wrap items-end justify-between gap-5"><h3 className="t-head">All {SOURCE_LIST.length} sources</h3>
            <label className="t-ui w-full max-w-xs"><span className="text-soft">Search sources</span><input type="search" value={q} onChange={(e) => { setQ(e.target.value); setN(12) }} className="mt-1 h-11 w-full rounded-lg border border-line bg-raise px-3 text-[1rem]" /></label></div>
          <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Kind of source"><button className="btn small" aria-pressed={!kind} onClick={() => setKind(null)}>All kinds</button>{KINDS.map((k) => <button key={k} className="btn small" aria-pressed={kind === k} onClick={() => { setKind(k); setN(12) }}>{k} <span className="num opacity-70">{SOURCE_LIST.filter((s) => s.kind === k).length}</span></button>)}</div>
          <p className="sr-only" aria-live="polite">{list.length} sources shown</p>
          {list.length === 0 && <p className="mt-10">No source matches “{q}”. Try a publisher or a model name.</p>}
          <div className="mt-8 grid gap-x-16 md:grid-cols-2">{list.slice(0, n).map((s) => <div key={s.id} className="border-t border-line [&>article]:border-0"><SourceCard id={s.id} /></div>)}</div>
          {list.length > n && <button className="btn mt-6" onClick={() => setN(999)}>Show {list.length - n} more</button>}
        </div>
      </div>
    </section>
  )
}
