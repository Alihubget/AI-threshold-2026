import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ChapterHead } from '../components/Chrome'
import { GATES, STAGES, TASK, type Gate, type Stage, type Step } from '../content/workflow'
import { useCue, useFrameLoop, useInView, useWidth } from '../lib/hooks'
import { useApp } from '../state/store'

type Off = Partial<Record<Gate['id'], boolean>>
const gateOf = (s: Step): Gate | undefined => (s.actor === 'human' ? GATES.find((g) => g.name === s.label) : undefined)
const stage = (id: Stage['id']) => STAGES.find((s) => s.id === id)!

/** All three ways of working on one shared scale: this is the thesis of the chapter in one glance. */
function Strip({ s }: { s: Stage }) {
  return (
    <span className="relative mt-4 block h-7" aria-hidden="true">
      <span className="absolute inset-x-0 top-1/2 h-px bg-line" />
      {s.steps.map((st, i) => <span key={i} className={`absolute rounded-[2px] ${st.actor === 'human' ? 'bg-human' : 'bg-machine'}`} style={{ left: `${st.start}%`, width: `calc(${st.dur}% - 2px)`, height: st.actor === 'human' ? 11 : 4, top: st.actor === 'human' ? 0 : 15 + (st.lane - 1) * 5 }} />)}
    </span>
  )
}

/** Links each step to the work that fed it. */
function edges(steps: Step[]) {
  return steps.flatMap((b, bi) => {
    const before = steps.map((a, ai) => ({ a, ai })).filter(({ a }) => a !== b && a.start + a.dur <= b.start + 0.01)
    const last = Math.max(-1, ...before.map(({ a }) => a.start + a.dur))
    return before.filter(({ a }) => last - (a.start + a.dur) <= 2.1).map(({ ai }) => [ai, bi] as const)
  })
}

function Theatre({ s, t, off }: { s: Stage; t: number; off: Off }) {
  const [ref, w0] = useWidth<HTMLDivElement>()
  const w = Math.max(w0, 860), k = (w - 24) / s.span, lanes = Math.max(...s.steps.map((x) => x.lane))
  const H = 128 + lanes * 72
  const X = (v: number) => 12 + v * k
  const Y = (st: Step) => (st.lane === 0 ? 34 : 128 + (st.lane - 1) * 72)
  const hh = 40
  const es = useMemo(() => edges(s.steps), [s])
  return (
    <div className="scroll-x" ref={ref} tabIndex={0} role="group" aria-label={`${s.name}: ${s.steps.map((x) => `${x.actor === 'human' ? 'Person' : 'AI'}, ${x.label}`).join('; ')}`}>
      {w0 > 0 && <svg width={w} height={H} className="block" aria-hidden="true">
        <text x="12" y="18" className="t-ui" fontSize="13" fill="var(--color-human-ink)">The researcher</text>
        <text x="12" y="112" className="t-ui" fontSize="13" fill="var(--color-machine-ink)">{s.id === 'agent' ? 'The agents' : s.id === 'assist' ? 'The assistant' : 'The model'}</text>
        <line x1="12" x2={w - 12} y1="96" y2="96" stroke="var(--color-line)" />
        {es.map(([a, b]) => { const A = s.steps[a], B = s.steps[b], x1 = X(A.start + A.dur) - 1, x2 = X(B.start) + 1, y1 = Y(A) + hh / 2, y2 = Y(B) + hh / 2, on = t >= B.start, m = Math.max(16, (x2 - x1) / 2); return <path key={`${a}-${b}`} d={`M${x1} ${y1}C${x1 + m} ${y1} ${x2 - m} ${y2} ${x2} ${y2}`} fill="none" stroke={on ? 'var(--color-machine-ink)' : 'var(--color-line)'} strokeWidth={on ? 2 : 1.5} /> })}
        {s.steps.map((st, i) => {
          const g = gateOf(st), gone = g && s.id === 'agent' && off[g.id]
          const x = X(st.start) + 1, wd = st.dur * k - 3, p = Math.max(0, Math.min(1, (t - st.start) / st.dur)), human = st.actor === 'human'
          const fits = st.label.length * 8.4 + 20 < wd
          const col = human ? 'var(--color-human)' : 'var(--color-machine)'
          return (
            <g key={i}>
              <title>{`${st.label}. ${st.detail}`}</title>
              <rect x={x} y={Y(st)} width={wd} height={hh} rx={human ? 20 : 5} fill="var(--color-lift)" fillOpacity={gone ? 0 : 1} stroke={gone ? 'var(--color-human)' : 'none'} strokeDasharray="5 5" />
              {!gone && p > 0 && <><clipPath id={`c-${s.id}-${i}`}><rect x={x} y={Y(st)} width={wd * p} height={hh} /></clipPath><rect x={x} y={Y(st)} width={wd} height={hh} rx={human ? 20 : 5} fill={col} clipPath={`url(#c-${s.id}-${i})`} /></>}
              <text x={fits ? x + 13 : x} y={fits ? Y(st) + 25 : Y(st) + hh + 17} className="t-ui" fontSize="14" fontWeight="600" fill={fits && !gone && p > 0.55 ? 'var(--color-ground)' : 'var(--color-paper)'} textDecoration={gone ? 'line-through' : undefined}>{st.label}</text>
            </g>)
        })}
        <line x1={X(t)} x2={X(t)} y1="26" y2={H - 4} stroke="var(--color-paper)" strokeWidth="1.5" />
      </svg>}
    </div>
  )
}

export default function Workflow() {
  const [id, setId] = useState<Stage['id']>('agent')
  const [t, setT] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [off, setOff] = useState<Off>({})
  const [ref, inView] = useInView<HTMLDivElement>('-80px')
  const reduced = useApp((s) => s.reduced)
  const s = stage(id)
  const began = useRef(false)
  const pick = (v: Stage['id'], play = true) => { setId(v); setT(reduced ? stage(v).span : 0); setPlaying(play && !reduced) }
  useCue('stage', (v) => { began.current = true; pick(v as Stage['id']) })
  useEffect(() => { if (inView && !began.current) { began.current = true; pick('agent') } }, [inView])
  useFrameLoop(playing && inView, (dt) => setT((v) => { const n = v + dt * (s.span / 11); if (n >= s.span) { setPlaying(false); return s.span } return n }))
  const now = s.steps.filter((x) => t >= x.start && t < x.start + x.dur)
  const lost = GATES.filter((g) => off[g.id])
  const saved = stage('agent').steps.filter((x) => { const g = gateOf(x); return g && off[g.id] }).reduce((a, x) => a + x.dur, 0)
  const toggle = (g: Gate) => { setOff((o) => ({ ...o, [g.id]: !o[g.id] })); if (id !== 'agent') { setId('agent') } setPlaying(false); setT(stage('agent').span) }
  return (
    <section id="workflow" tabIndex={-1} className="chapter bg-raise/50 outline-none">
      <div className="wrap">
        <ChapterHead n={5} title="From tools to agents" lead="One research question, answered three ways. Watch how the coral thins out, and what each remaining piece of it has to carry." />
        <div id="workflow-stage" ref={ref} className="scroll-mt-16 pt-4">
          <p className="text-[1.35rem] italic">“{TASK}”</p>
          <div className="mt-6 grid gap-3 lg:grid-cols-3" role="group" aria-label="Way of working">
            {STAGES.map((x) => (
              <button key={x.id} aria-pressed={x.id === id} onClick={() => pick(x.id)} className={`flex flex-col items-stretch justify-between rounded-xl p-5 text-left transition-colors ${x.id === id ? 'bg-lift' : 'hover:bg-lift/50'}`}>
                <span className="flex items-baseline justify-between gap-3"><span className={`t-head ${x.id === id ? '' : 'text-soft'}`}>{x.name}</span></span>
                <span className="t-ui mb-auto mt-1.5 block text-soft">{x.line}</span><Strip s={x} />
              </button>))}
          </div>
          <p className="t-ui mt-3 text-faint">All three strips share one time scale. Lengths are illustrative and were not measured.</p>

          <div className="mt-8 rounded-2xl bg-ground p-4 sm:p-7">
            <Theatre s={s} t={t} off={off} />
            <div className="mt-3 grid items-center gap-x-6 gap-y-1 sm:grid-cols-[auto_1fr]">
              <button className="btn solid min-w-24 justify-self-start" onClick={() => { if (t >= s.span) setT(0); setPlaying(!playing) }}>{playing ? 'Pause' : t >= s.span ? 'Replay' : 'Play'}</button>
              <div><label htmlFor="wf" className="sr-only">Move through the work</label><input id="wf" type="range" min={0} max={s.span} step={0.5} value={t} onChange={(e) => { setPlaying(false); setT(+e.target.value) }} aria-valuetext={now.map((n) => n.label).join(', ') || 'Finished'} /></div>
            </div>
            <div className="mt-3 grid min-h-[5.5rem] gap-x-10 gap-y-3 sm:grid-cols-2">
              {t >= s.span
                ? <><p><b className="t-sub block text-human-ink">The researcher</b>{s.human}.</p><p><b className="t-sub block text-machine-ink">The machine</b>{s.ai}.</p></>
                : now.map((n) => <p key={n.label + n.start}><b className={`t-sub block ${n.actor === 'human' ? 'text-human-ink' : 'text-machine-ink'}`}>{n.label}</b>{n.detail}</p>)}
            </div>
          </div>
        </div>

        <div className="mt-20 grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div>
            <h3 className="t-head">Four gates that stay with a person</h3>
            <p className="mt-3 max-w-[56ch]">Agentic work has fewer human moments, and each one matters more. Remove a gate and see what reaches the reader.</p>
            <ul className="mt-6">
              {GATES.map((g) => { const on = !off[g.id]; return (
                <li key={g.id} className="grid grid-cols-[1fr_auto] items-start gap-x-6 border-t border-line py-5">
                  <div><h4 className="t-sub"><span className="text-human-ink">{g.name}.</span> {g.duty}</h4><p className={`mt-1 max-w-[56ch] ${on ? '' : 'text-faint line-through'}`}>{g.keeps}</p></div>
                  <button role="switch" aria-checked={on} aria-label={`${g.name} gate`} onClick={() => toggle(g)} className="flex min-h-11 items-center"><span className={`flex h-7 w-12 items-center rounded-full p-1 transition-colors ${on ? 'justify-end bg-human' : 'justify-start bg-line'}`}><motion.span layout className="h-5 w-5 rounded-full bg-paper" /></span></button>
                </li>) })}
            </ul>
          </div>
          <div className="self-start rounded-2xl bg-paper p-7 text-ground lg:sticky lg:top-24" aria-live="polite">
            <p className="t-ui opacity-75">Preliminary synthesis, invented for this exhibit</p>
            <h4 className="t-head mt-2">AI tutors and learning in universities</h4>
            {lost.length === 0
              ? <p className="mt-4">Effects depend on design. Tutors shaped by instructors tend to help. Unguided access sometimes harms later performance. Confidence is moderate, and the review says what it could not find.</p>
              : <p className="mt-4">AI tutors <mark className="bg-human/35 px-0.5">greatly improve</mark> learning across <mark className="bg-human/35 px-0.5">all</mark> universities.</p>}
            <AnimatePresence initial={false}>
              {lost.map((g) => <motion.p key={g.id} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden"><span className="mt-4 block border-t border-ground/25 pt-3 text-[1rem] leading-normal"><b className="t-ui block">No {g.name.toLowerCase()} gate</b>{g.ifRemoved}</span></motion.p>)}
            </AnimatePresence>
            <p className="t-ui mt-6">{lost.length === 0 ? 'Signed by a named researcher, who can defend every line.' : `Finished ${Math.round((saved / stage('agent').span) * 100)}% sooner in this illustration, with ${lost.length} ${lost.length === 1 ? 'problem' : 'problems'} nobody caught.`}</p>
            {lost.length > 0 && <button className="t-ui mt-3 min-h-11 font-semibold underline underline-offset-4" onClick={() => setOff({})}>Restore all four gates</button>}
          </div>
        </div>
      </div>
    </section>
  )
}
