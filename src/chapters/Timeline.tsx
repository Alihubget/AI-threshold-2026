import { AnimatePresence, motion } from 'motion/react'
import { scaleLinear, scaleLog } from 'd3-scale'
import { useMemo, useState } from 'react'
import { ChapterHead } from '../components/Chrome'
import { Cite, ClaimText } from '../components/Evidence'
import { HORIZONS, MILESTONES, type Horizon } from '../content/milestones'
import { fmtDate, useCue, useWidth } from '../lib/hooks'
import { useApp } from '../state/store'

const YEAR = Date.UTC(2026, 0, 1), LAST = 356 // 23 December, the closing date of the exhibition
const dayOf = (iso: string) => Math.round((Date.parse(iso + 'T00:00:00Z') - YEAR) / 864e5)
const isoOf = (day: number) => new Date(YEAR + day * 864e5).toISOString().slice(0, 10)
const DAYS = MILESTONES.map((m) => dayOf(m.date))
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((n, i) => ({ n, d: Math.round((Date.UTC(2026, i, 1) - YEAR) / 864e5) }))
const GAINS = MILESTONES.map((m, i) => ({ m, i })).filter(({ m }) => m.gained)
const at = (day: number) => { let k = 0; DAYS.forEach((d, i) => { if (d <= day) k = i }); return k }

/**
 * The loom. Each new ability starts a thread that never stops, because what became possible stayed possible.
 * Consequences cut across all of them. It counts milestones and does not measure capability.
 */
function Loom({ day, sel, onPick }: { day: number; sel: number; onPick: (i: number) => void }) {
  const touring = useApp((s) => s.touring) // the presentation bar needs the room
  const [ref, w] = useWidth<HTMLDivElement>()
  const rows = GAINS.length, rowH = touring ? 21 : 29, H = rows * rowH + 34
  const x = scaleLinear().domain([0, LAST]).range([14, Math.max(15, w - 14)])
  const y = (r: number) => H - 26 - r * rowH - 14
  return (
    <div ref={ref} className="hidden md:block">
      {w > 0 && <svg width={w} height={H} className="block" aria-hidden="true">
        {MONTHS.map((m) => <line key={m.n} x1={x(m.d)} x2={x(m.d)} y1="0" y2={H - 26} stroke="var(--color-line)" strokeOpacity=".55" />)}
        {MILESTONES.map((m, i) => m.kind === 'consequence' && DAYS[i] <= day && <line key={m.id} x1={x(DAYS[i])} x2={x(DAYS[i])} y1="0" y2={H - 14} stroke="var(--color-human)" strokeWidth={i === sel ? 3 : 1.5} />)}
        {GAINS.map(({ m, i }, r) => {
          const on = DAYS[i] <= day, x0 = x(DAYS[i]), late = DAYS[i] > 190, cur = i === sel
          return (
            <g key={m.id} onClick={() => onPick(i)} className="cursor-pointer" opacity={on ? 1 : 0.5}>
              <rect x={late ? x0 - 400 : x0} y={y(r) - rowH / 2} width={late ? 420 : 420} height={rowH} fill="transparent" />
              {on && <line x1={x0} x2={Math.max(x0, x(day))} y1={y(r)} y2={y(r)} stroke="var(--color-machine)" strokeWidth={cur ? 3 : 1.5} />}
              {on && day - DAYS[i] > 4 && <circle cx={x(day)} cy={y(r)} r="2.5" fill="var(--color-machine-ink)" />}
              <circle cx={x0} cy={y(r)} r={cur ? 7 : 4.5} fill={on ? 'var(--color-machine-ink)' : 'var(--color-ground)'} stroke="var(--color-machine-ink)" strokeWidth="1.5" />
              <text x={late ? x0 - 13 : x0 + 12} y={late ? y(r) + 4.5 : y(r) - 6} textAnchor={late ? 'end' : 'start'} className="t-ui" fontSize="13.5" fontWeight={cur ? 650 : 420} fill={cur ? 'var(--color-paper)' : 'var(--color-soft)'} stroke="var(--color-ground)" strokeWidth="5" paintOrder="stroke">{m.gained}</text>
            </g>
          )
        })}
      </svg>}
    </div>
  )
}

export default function Timeline() {
  const [day, setDay] = useState(DAYS[0])
  const i = at(day), m = MILESTONES[i]
  const go = (k: number) => setDay(DAYS[Math.max(0, Math.min(MILESTONES.length - 1, k))])
  useCue('milestone', (v) => go(MILESTONES.findIndex((x) => x.id === v)))
  const gained = GAINS.filter((g) => DAYS[g.i] <= day)
  return (
    <section id="timeline" tabIndex={-1} className="chapter outline-none">
      <div className="wrap">
        <ChapterHead n={4} title="Twelve months that changed intelligence" lead="Drag through the year. Every new ability starts a thread that never stops, because what became possible in March was still possible in December." />
        <div id="timeline-stage" className="scroll-mt-16 pt-4">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <p className="t-title num" aria-hidden="true">{fmtDate(isoOf(day)).replace(' 2026', '')}</p>
            <p className="t-ui flex flex-wrap gap-x-6 gap-y-2 text-soft">
              <span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-machine-ink" />A new thing you could ask a machine to do</span>
              <span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full border-2 border-human" />A consequence that people had to answer</span>
            </p>
          </div>
          <Loom day={day} sel={i} onPick={go} />
          <div className="relative">
            <label htmlFor="day" className="sr-only">Travel through 2026. Arrow keys move between milestones.</label>
            <input id="day" type="range" min={0} max={LAST} value={day} onChange={(e) => setDay(+e.target.value)} aria-valuetext={`${fmtDate(isoOf(day))}. Latest milestone: ${m.title}`}
              onKeyDown={(e) => { const k = { ArrowRight: i + 1, ArrowUp: i + 1, ArrowLeft: day > DAYS[i] ? i : i - 1, ArrowDown: day > DAYS[i] ? i : i - 1, Home: 0, End: MILESTONES.length - 1 }[e.key]; if (k !== undefined) { e.preventDefault(); go(k) } }} />
            <div className="pointer-events-none absolute inset-x-[12px] top-[22px] h-0" aria-hidden="true">
              {MILESTONES.map((x, k) => <i key={x.id} className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full ${x.kind === 'consequence' ? 'h-3 w-3 border-2 border-human bg-ground' : 'h-2 w-2 bg-machine-ink'}`} style={{ left: `${(DAYS[k] / LAST) * 100}%`, opacity: Math.abs(DAYS[k] - day) < 5 ? 0 : 1 }} />)}
            </div>
            <div className="t-ui relative mx-3 h-5 text-faint" aria-hidden="true">{MONTHS.map((x) => <span key={x.n} className="absolute" style={{ left: `${(x.d / LAST) * 100}%` }}><span className="hidden sm:inline">{x.n}</span><span className="sm:hidden">{x.n[0]}</span></span>)}</div>
          </div>

          <div className="mt-8 grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]" onWheel={(e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.5) setDay((d) => Math.max(0, Math.min(LAST, d + Math.sign(e.deltaX) * 2))) }}>
            <article aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={m.id} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
                  <p className={`t-ui ${m.kind === 'consequence' ? 'text-human-ink' : 'text-machine-ink'}`}>{fmtDate(m.date)}, {m.kind === 'consequence' ? 'a consequence' : 'a new ability'}</p>
                  <h3 className="t-head mt-2 !text-[clamp(1.7rem,2.9vw,2.7rem)]">{m.title}</h3>
                  <div className="mt-6 grid gap-x-10 gap-y-6 sm:grid-cols-2">
                    <div><h4 className="t-sub">What happened</h4><ClaimText className="mt-1" claim={m.what} /></div>
                    <div><h4 className="t-sub">Why it mattered</h4><p className="mt-1">{m.why}</p></div>
                  </div>
                  <h4 className="t-sub mt-7">The question it opened</h4>
                  <p className="mt-1 max-w-[34ch] text-[1.6rem] italic leading-snug">{m.opens}</p>
                </motion.div>
              </AnimatePresence>
              <div className="mt-8 flex items-center gap-2"><button className="btn" onClick={() => go(i - 1)} disabled={i === 0}>Earlier</button><button className="btn" onClick={() => go(i + 1)} disabled={i === MILESTONES.length - 1}>Later</button><span className="t-ui num ml-3 text-faint">{i + 1} of {MILESTONES.length}</span></div>
            </article>
            <aside>
              <h3 className="t-sub">On this day, you could ask a machine to</h3>
              <ul className="mt-3 space-y-1.5 md:hidden">{[...gained].reverse().map(({ m: g }) => <li key={g.id} className="t-ui">{g.gained}</li>)}</ul>
              <p className="t-title num mt-2 hidden md:block">{gained.length} <span className="t-lead tracking-normal">new {gained.length === 1 ? 'thing' : 'things'}</span></p>
              <p className="t-ui mt-3 text-faint">This counts the milestones we chose. It is not a measure of capability, and “could” means someone demonstrated it, sometimes with a model the public cannot use.</p>
            </aside>
          </div>
        </div>
        <Ruler />
      </div>
    </section>
  )
}

const hrs = (h: number) => (h < 10 ? `${h.toFixed(1)} hours` : `${Math.round(h).toLocaleString('en')} hours`)
/** Independent estimates, one axis, two suites with different shapes, never joined by a line. */
function Ruler() {
  const [ref, w] = useWidth<HTMLDivElement>()
  const [tip, setTip] = useState<Horizon | null>(null)
  const H = 380, L = w < 560 ? 62 : 92
  const x = useMemo(() => scaleLinear().domain([Date.UTC(2025, 6, 1), Date.UTC(2026, 11, 31)]).range([L, Math.max(L + 1, w - (w < 560 ? 62 : 104))]), [w, L])
  const y = scaleLog().domain([2, 3500]).range([H - 34, 12])
  const ticks = [[4, '4 hours'], [8, 'A workday'], [40, 'A week'], [167, 'A month'], [2000, 'A year']] as const
  const X = (d: string) => x(Date.parse(d))
  return (
    <figure className="mt-28 grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
      <figcaption>
        <h3 className="t-head">How fast did it move? The best ruler ran out.</h3>
        <p className="mt-4">The evaluator METR estimates how long a task, in skilled human time, a model can finish half the time. In November it put two models near 40 hours, with a plausible range from 12 hours to more than 1,000. <Cite ids={['metr-q4', 'metr-th11']} /></p>
        <p className="mt-4">METR fits a trend to its pooled tasks: a doubling about every 3.6 months, with a range from 2.1 to 4.9. We draw no curve, because our two groups use different tasks. The pooled set is harder, so the same model scores lower on it.</p>
        <p className="t-ui mt-4 text-soft">Each step up the scale multiplies the hours. The tasks are mostly software. A 40-hour estimate does not mean a model can be left alone for a week.</p>
      </figcaption>
      <div>
        <div className="t-ui mb-3 flex flex-wrap gap-x-6 gap-y-1 text-soft"><span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-machine" />First task set</span><span className="flex items-center gap-2"><i className="h-2.5 w-2.5 border-2 border-paper" />Two task sets pooled</span><span className="flex items-center gap-2"><i className="h-4 w-0.5 bg-soft" />Range of uncertainty</span></div>
        <div ref={ref} className="relative">
          {w > 0 && <svg width={w} height={H} role="img" aria-label="METR time horizon estimates by release date. A table follows.">
            {ticks.map(([v, l]) => <g key={v}><line x1={L} x2={w} y1={y(v)} y2={y(v)} stroke="var(--color-line)" /><text x={L - 10} y={y(v) + 4} textAnchor="end" fontSize="12.5" className="t-ui" fill="var(--color-soft)">{l}</text></g>)}
            {[['2025-08-01', 'Aug 2025'], ['2026-01-01', 'Jan 2026'], ['2026-06-01', 'Jun'], ['2026-11-01', 'Nov']].map(([d, l]) => <text key={d} x={X(d)} y={H - 8} textAnchor="middle" fontSize="12.5" className="t-ui" fill="var(--color-faint)">{l}</text>)}
            {HORIZONS.map((h) => { const px = X(h.date), py = y(h.hours), first = h.suite === 'TH1.1', on = tip === h; return (
              <g key={h.model} tabIndex={0} role="img" aria-label={`${h.model}: ${hrs(h.hours)}`} onPointerEnter={() => setTip(h)} onPointerLeave={() => setTip(null)} onFocus={() => setTip(h)} onBlur={() => setTip(null)}>
                {h.lo && <line x1={px} x2={px} y1={y(h.lo)} y2={y(h.hi!)} stroke={first ? 'var(--color-machine)' : 'var(--color-soft)'} strokeWidth={on ? 5 : 2} strokeOpacity=".75" />}
                {first ? <circle cx={px} cy={py} r={on ? 8 : 6} fill="var(--color-machine)" stroke="var(--color-ground)" strokeWidth="2" /> : <rect x={px - 6} y={py - 6} width="12" height="12" fill="var(--color-ground)" stroke="var(--color-paper)" strokeWidth={on ? 3.5 : 2} />}
                <rect x={px - 22} y={h.hi ? y(h.hi) - 4 : py - 22} width="44" height={h.lo ? y(h.lo) - y(h.hi!) + 8 : 44} fill="transparent" />
                <text x={first ? px + 12 : h.model.startsWith('GPT') ? px - 12 : px + 12} y={py + 4.5} textAnchor={!first && h.model.startsWith('GPT') ? 'end' : 'start'} fontSize="12.5" className="t-ui" fill="var(--color-paper)" stroke="var(--color-ground)" strokeWidth="4" paintOrder="stroke">{w < 560 ? h.model.replace('Claude ', '') : h.model}</text>
              </g>) })}
          </svg>}
          {tip && <div className="t-ui pointer-events-none absolute z-10 w-52 rounded-lg bg-lift p-3" style={{ left: Math.max(0, Math.min(w - 210, X(tip.date) - 225)), top: 10 }}><b>{tip.model}</b><br />{hrs(tip.hours)}{tip.lo ? <><br />Range {hrs(tip.lo)} to {hrs(tip.hi!)}</> : <><br />We found no published range</>}</div>}
        </div>
        <details className="t-ui mt-3"><summary className="flex min-h-11 cursor-pointer items-center text-soft">Show the numbers</summary>
          <div className="scroll-x"><table className="w-full min-w-[520px] text-left"><thead className="text-faint"><tr><th className="py-2 font-normal">Model</th><th className="font-normal">Released</th><th className="font-normal">Estimate</th><th className="font-normal">Range</th><th className="font-normal">Task set</th></tr></thead>
            <tbody>{HORIZONS.map((h) => <tr key={h.model} className="num border-t border-line"><td className="py-2">{h.model}</td><td>{fmtDate(h.date)}</td><td>{hrs(h.hours)}</td><td>{h.lo ? `${hrs(h.lo)} to ${hrs(h.hi!)}` : 'Not found'}</td><td>{h.suite === 'TH1.1' ? 'TH1.1' : 'TH1.1 and TH2'}</td></tr>)}</tbody></table></div>
        </details>
      </div>
    </figure>
  )
}
