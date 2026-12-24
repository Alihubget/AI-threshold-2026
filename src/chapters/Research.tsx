import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { ChapterHead } from '../components/Chrome'
import { Cite, ClaimText } from '../components/Evidence'
import { DELEGATION_TASKS, GRADE_LABEL, QUESTIONS, RESEARCH, type Grade } from '../content/research'
import { useCue } from '../lib/hooks'

const pos = (g: Grade) => 6 + (g / 3) * 88

function Map({ sel, onSel }: { sel: string; onSel: (id: string) => void }) {
  return (
    <div>
      <div className="t-ui mb-4 flex flex-wrap gap-x-7 gap-y-1 text-soft">
        <span className="flex items-center gap-2"><i className="h-3.5 w-3.5 rounded-full bg-machine" />It is faster, or there is more of it</span>
        <span className="flex items-center gap-2"><i className="h-3 w-3 rotate-45 bg-paper" />It is more valid, reliable or true</span>
      </div>
      <div className="t-ui grid grid-cols-1 gap-x-6 text-faint sm:grid-cols-[11.5rem_1fr]" aria-hidden="true"><span className="hidden sm:block" /><div className="relative mb-1 h-9">{GRADE_LABEL.map((g, i) => <span key={g} className="absolute w-16 -translate-x-1/2 text-center text-[0.8rem] leading-tight sm:w-20 sm:text-[0.9rem]" style={{ left: `${pos(i as Grade)}%` }}>{g}</span>)}</div></div>
      <ul>
        {RESEARCH.map((r) => { const on = r.id === sel; return (
          <li key={r.id}>
            <button aria-pressed={on} onClick={() => onSel(r.id)} aria-label={`${r.name}. Speed: ${GRADE_LABEL[r.speed]}. Quality: ${GRADE_LABEL[r.quality]}.`}
              className={`grid w-full items-center gap-x-6 rounded-lg py-1 text-left transition-colors sm:grid-cols-[11.5rem_1fr] ${on ? 'bg-lift' : 'hover:bg-lift/50'}`}>
              <span className={`t-sub px-3 pt-1 sm:pt-0 ${on ? '' : 'text-soft'}`}>{r.name}</span>
              <span className="relative block h-11">
                <span className="absolute top-1/2 h-px bg-line" style={{ left: '6%', right: '6%' }} />
                <motion.span className="absolute top-1/2 h-[3px] -translate-y-1/2 bg-soft/45" initial={false} animate={{ left: `${pos(Math.min(r.speed, r.quality) as Grade)}%`, width: `${pos(Math.max(r.speed, r.quality) as Grade) - pos(Math.min(r.speed, r.quality) as Grade)}%` }} />
                <span className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-machine ring-2 ring-ground" style={{ left: `calc(${pos(r.speed)}% + ${r.speed === r.quality ? 9 : 0}px)` }} />
                <span className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-paper ring-2 ring-ground" style={{ left: `calc(${pos(r.quality)}% - ${r.speed === r.quality ? 9 : 0}px)` }} />
              </span>
            </button>
          </li>) })}
      </ul>
      <p className="t-ui mt-4 max-w-[70ch] text-faint">Positions are the curators’ reading of the published evidence, on a four-step scale. They are not measurements. The bar between two marks is the distance between doing more and knowing better.</p>
    </div>
  )
}

const KEY = 'threshold-delegation'
type Choice = 'machine' | 'shared' | 'person'
const CH: [Choice, string][] = [['machine', 'Delegate'], ['shared', 'Share'], ['person', 'Keep']]
/** A private exercise for a seminar or a leadership table. Answers stay in this browser. */
function Delegation() {
  const [a, setA] = useState<Record<string, Choice>>(() => { try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') } catch { return {} } })
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(a)) } catch { /* storage is optional */ } }, [a])
  const n = (c: Choice) => DELEGATION_TASKS.filter((t) => a[t] === c).length
  const done = n('machine') + n('shared') + n('person')
  return (
    <div>
      <h3 className="t-head">Where would you draw the line?</h3>
      <p className="mt-3 max-w-[56ch]">Ten pieces of research work. Decide for your own field, then compare with a colleague. There is no answer key, and your choices stay in this browser.</p>
      <ul className="mt-6">
        {DELEGATION_TASKS.map((t) => (
          <li key={t} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line py-2.5">
            <span>{t}</span>
            <span className="flex gap-1" role="group" aria-label={t}>{CH.map(([c, l]) => <button key={c} aria-pressed={a[t] === c} onClick={() => setA((o) => ({ ...o, [t]: c }))}
              className={`t-ui min-h-11 rounded-full px-4 font-semibold transition-colors sm:min-h-9 ${a[t] === c ? (c === 'machine' ? 'bg-machine text-ground' : c === 'person' ? 'bg-human text-ground' : 'bg-paper text-ground') : 'text-soft hover:bg-lift'}`}>{l}</button>)}</span>
          </li>))}
      </ul>
      <div className="mt-5 flex h-3 gap-0.5 overflow-hidden rounded-full bg-lift" aria-hidden="true">{CH.map(([c]) => <motion.span key={c} initial={false} animate={{ width: `${n(c) * 10}%` }} className={c === 'machine' ? 'bg-machine' : c === 'person' ? 'bg-human' : 'bg-paper'} />)}</div>
      <p className="t-ui mt-3 flex flex-wrap items-center justify-between gap-3 text-soft" aria-live="polite">{done === 0 ? 'Nothing decided yet.' : `You delegate ${n('machine')}, share ${n('shared')} and keep ${n('person')}.`}{done > 0 && <button className="btn small" onClick={() => setA({})}>Start again</button>}</p>
    </div>
  )
}

const FLUENCY = [
  ['Brief', 'State the goal, the limits and what a good result looks like.'],
  ['Check', 'Design the test before seeing the answer.'],
  ['Trace', 'Read the agent’s record: what it searched, skipped and assumed.'],
  ['Refuse', 'Turn down a fluent answer that has no support.'],
]

export default function Research() {
  const [sel, setSel] = useState('literature')
  useCue('research', setSel)
  const r = RESEARCH.find((x) => x.id === sel)!
  return (
    <section id="research" tabIndex={-1} className="chapter outline-none">
      <div className="wrap">
        <ChapterHead n={6} title="Research got faster. Did it get better?" lead="Nine kinds of academic work, each with two separate questions: is it quicker, and is it more trustworthy? The evidence for the first is much stronger." />
        <div id="research-stage" className="grid scroll-mt-16 gap-x-16 gap-y-10 pt-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <Map sel={sel} onSel={setSel} />
          <article aria-live="polite" className="self-start lg:sticky lg:top-24">
            <motion.div key={r.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
              <h3 className="t-title !text-[clamp(1.8rem,3vw,2.7rem)]">{r.name}</h3>
              <p className="t-lead mt-3 text-paper">{r.changing}</p>
              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                <div><h4 className="t-sub flex items-center gap-2"><i className="h-3 w-3 rounded-full bg-machine" />Speed</h4><p className="mt-1">{r.speedNote}</p></div>
                <div><h4 className="t-sub flex items-center gap-2"><i className="h-2.5 w-2.5 rotate-45 bg-paper" />Quality</h4><p className="mt-1">{r.qualityNote}</p></div>
              </div>
              <h4 className="t-sub mt-6">The evidence</h4><ClaimText className="mt-1" claim={r.evidence} />
              <h4 className="t-sub mt-6 text-human-ink">What stays human</h4><p className="mt-1">{r.human}</p>
            </motion.div>
          </article>
        </div>

        <div className="mt-28 grid items-end gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <p className="t-title">14% more projects begun. No sign of more papers. No sign of better ones.</p>
          <p>That is the result of the most careful test we found: 400 social scientists, two months of a coding agent, assigned at random, compared after six months. Publishing is slow, so the paper count may still change. The vendor of the agent took part in the study. <Cite ids={['rct']} /></p>
        </div>

        <div className="mt-28 grid gap-x-20 gap-y-16 lg:grid-cols-2">
          <Delegation />
          <div>
            <h3 className="t-head">AI fluency is mostly judgement</h3>
            <p className="mt-3 max-w-[56ch]">Knowing which button to press is the short-lived part. Four habits last longer, and each one can be taught and assessed. This is the curators’ proposal, not a published framework.</p>
            <dl className="mt-6">{FLUENCY.map(([t, d]) => <div key={t} className="grid grid-cols-[6.5rem_1fr] gap-x-6 border-t border-line py-5"><dt className="t-head">{t}</dt><dd className="pt-1">{d}</dd></div>)}</dl>
          </div>
        </div>
      </div>
      <div id="questions" tabIndex={-1} className="mt-32 bg-paper py-[clamp(4.5rem,12vh,8rem)] text-ground outline-none">
        <div className="wrap"><h3 className="t-ui mb-10 text-[1rem] font-semibold">Three questions for a university</h3>
          <ol className="space-y-12">{QUESTIONS.map((q) => <li key={q.q} className="grid gap-x-16 gap-y-3 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]"><h4 className="t-head !text-[clamp(1.6rem,2.8vw,2.5rem)]">{q.q}</h4><p className="lg:pt-1.5">{q.a}</p></li>)}</ol></div>
      </div>
    </section>
  )
}
