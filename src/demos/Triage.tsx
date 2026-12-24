import { area, line } from 'd3-shape'
import { useMemo, useState } from 'react'
import { useWidth } from '../lib/hooks'
import { Slider } from './ui'

const FUNNEL = [
  { l: 'Flagged by the model', v: 23019, by: 'machine' }, { l: 'Rated high or critical by the model', v: 6202, by: 'machine' },
  { l: 'Assessed by people so far', v: 1752, by: 'human' }, { l: 'Confirmed as real', v: 1587, by: 'human' }, { l: 'Confirmed high or critical', v: 1094, by: 'human' }, { l: 'Serious flaws reported to maintainers', v: 530, by: 'human' }, { l: 'Of those, patched', v: 75, by: 'human' },
]
const W = 26
export default function Triage() {
  const [find, setFind] = useState(400), [check, setCheck] = useState(90)
  const [ref, w] = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const found = useMemo(() => Array.from({ length: W + 1 }, (_, i) => i * find), [find])
  const done = useMemo(() => found.map((f, i) => Math.min(f, i * check)), [found, check])
  const H = 230, pad = { l: 52, r: 14, t: 12, b: 28 }, max = Math.max(1000, W * find)
  const x = (i: number) => pad.l + (i / W) * (w - pad.l - pad.r), y = (v: number) => H - pad.b - (v / max) * (H - pad.t - pad.b)
  const at = hover ?? W, q = found[at] - done[at]
  const mk = line<number>().x((_, i) => x(i)).y((d) => y(d))
  const gap = area<number>().x((_, i) => x(i)).y0((_, i) => y(done[i])).y1((d) => y(d))
  return (
    <div className="p-5 sm:p-8">
      <h5 className="t-head">What happened by 22 May</h5>
      <table className="mt-4 w-full border-separate border-spacing-y-1.5"><caption className="sr-only">Vulnerability counts at each stage</caption><tbody>{FUNNEL.map((f) => (
        <tr key={f.l}><th scope="row" className="t-ui w-[42%] pr-3 text-left font-normal">{f.l}</th><td><div className="flex items-center gap-2.5"><span className={`h-4 min-w-[3px] rounded-r ${f.by === 'machine' ? 'bg-machine' : 'bg-human'}`} style={{ width: `${(f.v / 23019) * 80}%` }} /><span className="t-ui num font-semibold">{f.v.toLocaleString('en')}</span></div></td></tr>))}</tbody></table>
      <p className="t-ui mt-2 flex flex-wrap gap-x-6 text-soft"><span><i className="mr-2 inline-block h-3 w-3 rounded-sm bg-machine" />Found by the machine</span><span><i className="mr-2 inline-block h-3 w-3 rounded-sm bg-human" />Handled by people, with model help</span></p>
      <h5 className="t-head mt-9">Where the queue forms</h5>
      <div className="mt-3 grid gap-x-8 sm:grid-cols-2"><Slider id="tf" label="Findings by machine, per week" min={20} max={1000} step={10} value={find} onChange={setFind} /><Slider id="tc" label="Checked by people, per week" min={10} max={600} step={10} value={check} onChange={setCheck} /></div>
      <div ref={ref} className="mt-2">{w > 0 && <svg width={w} height={H} role="img" aria-label={`After ${W} weeks, ${found[W] - done[W]} findings are waiting`} onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); setHover(Math.max(0, Math.min(W, Math.round(((e.clientX - b.left - pad.l) / (w - pad.l - pad.r)) * W)))) }} onPointerLeave={() => setHover(null)}>
        {[0, 0.5, 1].map((t) => <g key={t}><line x1={pad.l} x2={w - pad.r} y1={y(max * t)} y2={y(max * t)} stroke="var(--color-line)" /><text x={pad.l - 8} y={y(max * t) + 4} textAnchor="end" fontSize="13" fill="var(--color-soft)" fontFamily="var(--font-display)">{Math.round(max * t).toLocaleString('en')}</text></g>)}
        <path d={gap(found)!} fill="var(--color-machine)" opacity=".18" /><path d={mk(found)!} fill="none" stroke="var(--color-machine)" strokeWidth="2.5" /><path d={mk(done)!} fill="none" stroke="var(--color-human)" strokeWidth="2.5" />
        <line x1={x(at)} x2={x(at)} y1={y(found[at])} y2={y(done[at])} stroke="var(--color-paper)" strokeWidth="1.5" /><circle cx={x(at)} cy={y(found[at])} r="5" fill="var(--color-machine)" stroke="var(--color-ground)" strokeWidth="2" /><circle cx={x(at)} cy={y(done[at])} r="5" fill="var(--color-human)" stroke="var(--color-ground)" strokeWidth="2" />
        {[0, 13, 26].map((k) => <text key={k} x={x(k)} y={H - 6} textAnchor={k === 26 ? 'end' : k ? 'middle' : 'start'} fontSize="13" fill="var(--color-soft)" fontFamily="var(--font-display)">{k ? `Week ${k}` : 'Start'}</text>)}</svg>}</div>
      <p className="mt-2 text-[1.05rem]" aria-live="polite">{q > 0 ? <>By week {at}, <b>{q.toLocaleString('en')}</b> findings are waiting for a person. That is about {Math.ceil(q / check)} weeks of checking.</> : <>By week {at}, people are keeping up and no queue forms.</>}</p>
    </div>
  )
}
