import { AnimatePresence, motion } from 'motion/react'
import { lazy, Suspense, useRef, useState } from 'react'
import { ChapterHead } from '../components/Chrome'
import { ClaimText } from '../components/Evidence'
import { BREAKTHROUGHS, type DemoId } from '../content/breakthroughs'
import { useCue, useInView } from '../lib/hooks'

const DEMOS: Record<DemoId, React.LazyExoticComponent<React.ComponentType>> = {
  compiler: lazy(() => import('../demos/Compiler')), locks: lazy(() => import('../demos/Locks')), tournament: lazy(() => import('../demos/Tournament')),
  stack: lazy(() => import('../demos/ShiftStack')), world: lazy(() => import('../demos/World')), unit: lazy(() => import('../demos/UnitDistance')),
  erdos: lazy(() => import('../demos/Erdos')), desktop: lazy(() => import('../demos/Desktop')), shader: lazy(() => import('../demos/Shader')), triage: lazy(() => import('../demos/Triage')),
}

/** One drawn emblem per exhibit, for the doors of the corridor. */
function Emblem({ id }: { id: DemoId }) {
  const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round' as const }
  const E: Record<DemoId, React.ReactNode> = {
    compiler: <g {...s}><circle cx="50" cy="20" r="9" /><circle cx="28" cy="50" r="9" /><circle cx="72" cy="50" r="9" /><circle cx="16" cy="80" r="9" /><circle cx="42" cy="80" r="9" /><path d="M44 27 33 42M56 27l11 15M24 58l-4 14M32 58l5 14" /></g>,
    locks: <g fill="currentColor">{Array.from({ length: 16 }, (_, i) => <rect key={i} x={14 + (i % 4) * 19} y={14 + Math.floor(i / 4) * 19} width="14" height="14" rx="2" opacity={[2, 7, 9, 12].includes(i) ? 0.25 : 1} />)}</g>,
    tournament: <g {...s}><path d="M14 14h22v18H14M14 50h22v18H14M36 23h22v36H36M58 41h26" /><circle cx="86" cy="41" r="4" fill="currentColor" /></g>,
    stack: <g {...s}><rect x="12" y="12" width="52" height="52" /><rect x="22" y="22" width="52" height="52" /><rect x="32" y="32" width="52" height="52" /><circle cx="58" cy="58" r="5" fill="currentColor" /></g>,
    world: <g {...s}><path d="M8 72 34 32l16 22 12-14 30 32M8 84h84" /><circle cx="72" cy="22" r="8" /></g>,
    unit: <g {...s}><path d="M20 20h30v30H20zM50 20h30v30H50zM20 50h30v30H20zM50 50h30v30H50z" />{[20, 50, 80].flatMap((x) => [20, 50, 80].map((y) => <circle key={x + '-' + y} cx={x} cy={y} r="4.5" fill="currentColor" />))}</g>,
    erdos: <g fill="currentColor">{Array.from({ length: 36 }, (_, i) => <circle key={i} cx={14 + (i % 6) * 14.4} cy={14 + Math.floor(i / 6) * 14.4} r="4.6" opacity={i < 13 ? 1 : 0.28} />)}</g>,
    desktop: <g {...s}><rect x="10" y="16" width="80" height="54" rx="4" /><path d="M10 30h80M40 84h20M50 70v14" /><path d="m46 40 18 14-8 1 4 9-4 2-4-9-6 5z" fill="currentColor" /></g>,
    shader: <g {...s}>{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M8 ${26 + i * 13}c14-18 28 18 42 0s28 18 42 0`} />)}</g>,
    triage: <g fill="currentColor"><rect x="10" y="14" width="80" height="13" /><rect x="10" y="34" width="34" height="13" /><rect x="10" y="54" width="14" height="13" /><rect x="10" y="74" width="4" height="13" /></g>,
  }
  return <svg viewBox="0 0 100 100" className="h-14 w-14" aria-hidden="true">{E[id]}</svg>
}

export default function Gallery() {
  const [sel, setSel] = useState<DemoId>('compiler')
  const stage = useRef<HTMLDivElement>(null)
  const [wrap, inView] = useInView<HTMLElement>('600px')
  useCue('gallery', (v) => setSel(v as DemoId))
  const b = BREAKTHROUGHS.find((x) => x.id === sel)!
  const i = BREAKTHROUGHS.indexOf(b)
  const Demo = DEMOS[sel]
  const pick = (id: DemoId, scroll = true) => { setSel(id); if (scroll) requestAnimationFrame(() => stage.current?.scrollIntoView({ block: 'start', behavior: document.documentElement.classList.contains('reduced') ? 'auto' : 'smooth' })) }
  return (
    <section id="gallery" ref={wrap} tabIndex={-1} className="chapter outline-none">
      <div className="wrap"><ChapterHead n={3} title="The impossible became possible" lead="Ten rooms. Each holds one thing that happened in 2026, something to operate, and a plain statement of what it did not show." /></div>
      <div className="corridor scroll-x pb-3">
        <div className="flex h-[400px] min-w-[1180px] gap-1.5 lg:min-w-0" role="group" aria-label="Exhibits">
          {BREAKTHROUGHS.map((x) => { const on = x.id === sel; return (
            <button key={x.id} aria-pressed={on} onClick={() => pick(x.id)} className={`group relative flex flex-col justify-between overflow-hidden rounded-t-[999px] rounded-b-md px-3 pb-4 pt-12 text-left transition-[flex-grow,background-color,color] duration-500 ${on ? 'grow-[1.55] bg-paper text-ground' : 'grow bg-lift text-paper hover:bg-line'}`} style={{ flexBasis: 0 }}>
              <span className="mx-auto"><Emblem id={x.id} /></span>
              <span><span className={`block text-[0.82rem] leading-tight ${on ? 'text-ground/75' : 'text-soft'}`}>{x.when}</span><span className="mt-1.5 block text-[0.94rem] font-semibold leading-[1.18]">{x.title}</span></span>
            </button>) })}
        </div>
      </div>
      <div ref={stage} id="gallery-stage" className="mt-6 scroll-mt-14 bg-raise">
        <AnimatePresence mode="wait">
          <motion.div key={sel} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="wrap py-[clamp(2.5rem,6vh,5rem)]">
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div><p className="t-ui text-soft">{b.theme}</p><h3 className="t-title mt-2 !text-[clamp(2rem,4vw,3.6rem)]">{b.title}</h3><p className="t-ui mt-3 text-soft">{b.who}, {b.when} 2026</p></div>
              <div className="flex gap-2"><button className="btn" onClick={() => pick(BREAKTHROUGHS[(i + 9) % 10].id)}>Previous room</button><button className="btn" onClick={() => pick(BREAKTHROUGHS[(i + 1) % 10].id)}>Next room</button></div>
            </div>
            <div className="mt-8 grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,8fr)_minmax(0,5fr)]">
              <div>
                <div className="min-h-[420px] rounded-2xl bg-ground">{inView && <Suspense fallback={<p className="t-ui p-8 text-soft">Preparing the exhibit…</p>}><Demo /></Suspense>}</div>
                <p className="t-ui mt-3 max-w-[82ch] text-soft"><b className="font-semibold text-paper">{b.demoKind === 'live' ? 'Real computation.' : 'Illustrative simulation.'}</b> {b.demoNote}</p>
              </div>
              <div>
                <p className="t-lead text-paper">{b.lead}</p>
                <h4 className="t-sub mt-7">What was accomplished</h4>
                <ul className="mt-2 space-y-3">{b.accomplished.map((c) => <li key={c.text}><ClaimText claim={c} /></li>)}</ul>
                <h4 className="t-sub mt-6">What it did not show</h4>
                <p className="mt-2">{b.notShown}</p>
                <p className="t-ui mt-6"><a className="link" href={b.original.url} target="_blank" rel="noreferrer">{b.original.label}</a></p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}
