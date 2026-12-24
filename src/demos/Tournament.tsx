import { useRef, useState } from 'react'
import { motion } from 'motion/react'
import { rng } from '../lib/hooks'

interface H { id: string; elo: number; truth: number; gen: number; w: number; l: number }
const make = (seed: number): H[] => { const r = rng(seed); return 'ABCDEFGH'.split('').map((id) => ({ id, elo: 1200, truth: r(), gen: 1, w: 0, l: 0 })) }

export default function Tournament() {
  const seed = useRef(11)
  const rand = useRef(rng(311))
  const [hs, setHs] = useState(() => make(11))
  const [round, setRound] = useState(0)
  const [match, setMatch] = useState<[string, string, string] | null>(null)
  const [picks, setPicks] = useState<string[]>([])
  const [lab, setLab] = useState(false)
  const sorted = [...hs].sort((a, b) => b.elo - a.elo)
  const debate = (n: number) => {
    let cur = hs.map((h) => ({ ...h })), last: [string, string, string] | null = null
    for (let k = 0; k < n; k++) {
      const i = Math.floor(rand.current() * cur.length); let j = Math.floor(rand.current() * (cur.length - 1)); if (j >= i) j++
      const a = cur[i], b = cur[j]
      // Judges see persuasiveness, which only partly follows the truth.
      const win = rand.current() < 1 / (1 + Math.exp(-3.2 * (a.truth - b.truth))) ? 1 : 0
      const exp = 1 / (1 + 10 ** ((b.elo - a.elo) / 400)), d = 32 * (win - exp)
      a.elo += d; b.elo -= d; if (win) { a.w++; b.l++ } else { b.w++; a.l++ }
      last = [a.id, b.id, win ? a.id : b.id]
    }
    setHs(cur); setRound(round + n); setMatch(last)
  }
  const evolve = () => { const s = [...hs].sort((a, b) => b.elo - a.elo); const out = s.slice(0, 6).map((h) => ({ ...h })); const names = 'JKLMNPQRSTUVWXYZ'; const g = Math.max(...hs.map((h) => h.gen)); [0, 1].forEach((k) => out.push({ id: names[((g - 1) * 2 + k) % names.length], elo: (s[k].elo + s[k + 1].elo) / 2, truth: Math.min(1, Math.max(0, (s[k].truth + s[k + 1].truth) / 2 + (rand.current() - 0.35) * 0.35)), gen: g + 1, w: 0, l: 0 })); setHs(out); setPicks([]) }
  const again = () => { seed.current += 7; rand.current = rng(seed.current * 31); setHs(make(seed.current)); setRound(0); setMatch(null); setPicks([]); setLab(false) }
  const toggle = (id: string) => !lab && setPicks(picks.includes(id) ? picks.filter((p) => p !== id) : picks.length < 3 ? [...picks, id] : picks)
  const active = (h: H) => h.truth > 0.62
  return (
    <div className="p-5 sm:p-8">
      <p className="max-w-[66ch] text-[1.02rem]">Goal set by the scientist: <b>find an existing drug that could slow this leukaemia.</b> Eight hypotheses compete. Run the debates, then choose three to test.</p>
      <ol className="mt-6 space-y-1.5">
        {sorted.map((h, i) => { const on = picks.includes(h.id); return (
          <motion.li layout key={h.id} transition={{ duration: 0.45 }}>
            <button onClick={() => toggle(h.id)} aria-pressed={on} disabled={lab} className={`grid min-h-11 w-full grid-cols-[1.4rem_8.4rem_1fr_3.2rem] items-center gap-3 rounded-lg px-3 text-left ${on ? 'bg-lift' : 'hover:bg-raise'}`}>
              <span className="t-ui num text-faint">{i + 1}</span>
              <span className="t-ui flex items-center gap-2 font-semibold"><span className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 ${on ? 'border-human bg-human' : 'border-faint'}`} />Hypothesis {h.id}</span>
              <span className="h-2.5"><span className="block h-full rounded-r bg-machine transition-[width] duration-500" style={{ width: `${Math.max(3, Math.min(100, (h.elo - 1000) / 4))}%` }} /></span>
              <span className="t-ui num text-right">{lab && on ? (active(h) ? 'Active' : 'Inactive') : Math.round(h.elo)}</span>
            </button></motion.li>) })}
      </ol>
      <p className="t-ui mt-4 min-h-10 text-soft" aria-live="polite">{lab ? `The laboratory found ${picks.filter((p) => active(hs.find((h) => h.id === p)!)).length} of your 3 active. ${sorted.filter(active).filter((h) => !picks.includes(h.id)).length} active candidates were left untested. The ranking guided you, and only the experiment settled it.` : match ? `Latest debate: ${match[0]} against ${match[1]}. The judge preferred ${match[2]}. ${round} debates so far.` : 'No debates yet, so every rating is equal.'}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {lab ? <button className="btn solid" onClick={again}>Start a new goal</button> : <>
          <button className="btn" onClick={() => debate(1)}>Run one debate</button><button className="btn" onClick={() => debate(20)}>Run 20 debates</button><button className="btn" disabled={round < 10} onClick={evolve}>Combine the best</button>
          <button className="btn solid" disabled={picks.length !== 3} onClick={() => setLab(true)}>{picks.length === 3 ? 'Send to the lab' : `Choose ${3 - picks.length} more for the lab`}</button></>}
      </div>
    </div>
  )
}
