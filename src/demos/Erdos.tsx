import { useMemo, useState } from 'react'
import { parse, poly, polyEq } from '../lib/expr'

const GOOD = ['(2*m + 1) + (2*n + 1)', '2*m + 2*n + 2', '2*(m + n + 1)']
const FALSE_STEPS = ['2*m + 2*n + 1', '2*(m + n)', '2*(m*n + 1)']

/** Official benchmark runs listed by Epoch AI, except where `reported`. */
const RUNS = [{ name: 'GPT-6 Astra', when: 'August', n: 2 }, { name: 'GPT-6.2 Astra', when: 'October', n: 7 }, { name: 'GPT-6.3 Astra', when: 'December', n: 21 }, { name: 'GPT-Ada', when: 'December, reported', n: 25, reported: true }]

export default function Erdos() {
  const [run, setRun] = useState<{ name: string; when: string; n: number; reported?: boolean }>(RUNS[2])
  const [lines, setLines] = useState(GOOD)
  const [k, setK] = useState(0)
  const checks = useMemo(() => {
    const p = lines.map((l) => { try { return poly(parse(l, ['m', 'n'])) } catch (e) { return (e as Error).message } })
    return p.map((x, i) => {
      if (typeof x === 'string') return { ok: false, why: x }
      const prev = i ? p[i - 1] : poly(parse(GOOD[0], ['m', 'n']))
      if (typeof prev === 'string') return { ok: false, why: 'The line above cannot be read' }
      if (!polyEq(x, prev)) return { ok: false, why: i ? 'Does not equal the line above' : 'Must be the sum of two odd numbers' }
      if (i === 2 && !/^\s*2\s*\*\s*\(.*\)\s*$/.test(lines[2])) return { ok: false, why: 'Must have the form 2 * ( … ), which is what even means' }
      return { ok: true, why: i ? 'Equal to the line above' : 'Matches the statement' }
    })
  }, [lines])
  const all = checks.every((c) => c.ok)
  return (
    <div className="grid gap-10 p-5 sm:p-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <figure><p className="t-title num" aria-live="polite">{run.n}<span className="text-faint"> / 68</span></p>
        <div className="mt-4 grid max-w-[420px] grid-cols-10 gap-2 sm:gap-2.5" role="img" aria-label={`${run.n} of 68 problems solved by ${run.name}`}>{Array.from({ length: 68 }, (_, i) => <span key={i} className={`aspect-square rounded-full transition-colors duration-500 ${i < run.n ? (run.reported ? 'border-2 border-dashed border-machine-ink' : 'bg-machine') : 'border border-line'}`} />)}</div>
        <div className="mt-5 grid grid-cols-2 gap-2" role="group" aria-label="Model">{RUNS.map((x) => <button key={x.name} className="btn small !rounded-xl !py-2 text-left" aria-pressed={x === run} onClick={() => setRun(x)}>{x.name}<span className="block font-normal opacity-80">{x.when}</span></button>)}</div>
        <figcaption className="t-ui mt-4 text-soft">{run.reported ? 'Dashed circles: reported in the press, and not on the evaluator’s own page when we checked.' : 'Filled circles: problems solved in one official attempt, counted from Epoch AI’s results page.'}</figcaption></figure>
      <div>
        <h5 className="t-head">Try to fool a proof checker</h5>
        <p className="mt-2 text-[1.02rem]">The claim: two odd numbers always add up to an even number. Edit any line. The checker compares the algebra and cannot be persuaded.</p>
        <ol className="mt-5 space-y-4">{lines.map((l, i) => (
          <li key={i}><label htmlFor={`pl${i}`} className="t-ui text-soft">{['Start with two odd numbers', 'Rearrange', 'Show that it is twice something'][i]}</label>
            <input id={`pl${i}`} value={l} maxLength={60} spellCheck={false} autoComplete="off" onChange={(e) => setLines(lines.map((x, j) => (j === i ? e.target.value : x)))} aria-describedby={`pw${i}`} className="mt-1 w-full rounded-lg border border-line bg-raise px-3 py-2.5 font-mono text-[1rem]" />
            <p id={`pw${i}`} className={`t-ui mt-1 ${checks[i].ok ? 'text-soft' : 'text-human-ink'}`}>{checks[i].ok ? 'Accepted. ' : 'Rejected. '}{checks[i].why}.</p></li>))}
        </ol>
        <p className="t-sub mt-5" aria-live="polite">{all ? 'Proof complete.' : 'No proof yet. Not one step may fail.'}</p>
        <div className="mt-3 flex flex-wrap gap-2"><button className="btn" onClick={() => { setLines([GOOD[0], GOOD[1], FALSE_STEPS[k % 3]]); setK(k + 1) }}>Insert a false step</button><button className="btn" onClick={() => setLines(GOOD)}>Restore the proof</button></div>
      </div>
    </div>
  )
}
