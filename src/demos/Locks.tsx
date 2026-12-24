import { useEffect, useRef, useState } from 'react'
import { useApp } from '../state/store'
import { Stat } from './ui'

type Mode = 'many' | 'giant' | 'split'
const NAMES = ['parser', 'types', 'structs', 'loops', 'switch', 'floats', 'macros', 'arrays', 'unions', 'calls', 'inline', 'enums', 'casts', 'bitops', 'goto', 'strings', 'linker', 'arm', 'riscv', 'x86']
const N = 80
interface Sim { task: number[]; left: number[]; done: Uint8Array; owner: Int8Array; merged: number; wasted: number; log: string[]; tick: number }
const fresh = (): Sim => ({ task: Array(16).fill(-1), left: Array(16).fill(0), done: new Uint8Array(N), owner: new Int8Array(N).fill(-1), merged: 0, wasted: 0, log: [], tick: 0 })

function step(s: Sim, mode: Mode) {
  s.tick++
  for (let a = 0; a < 16; a++) {
    if (s.task[a] < 0) {
      if (mode === 'giant') { s.task[a] = 0; s.left[a] = 6 + ((a * 7 + s.tick) % 9) }
      else {
        const start = (a * 13 + s.tick * 7) % N
        for (let k = 0; k < N; k++) { const t = (start + k) % N; if (!s.done[t] && s.owner[t] < 0) { s.owner[t] = a; s.task[a] = t; s.left[a] = 5 + ((a * 5 + t * 3) % 11); if (a % 4 === 0) s.log.unshift(`Agent ${a + 1} locks ${NAMES[t % NAMES.length]}_${t}`); break } }
      }
    } else if (--s.left[a] <= 0) {
      const t = s.task[a]
      if (mode === 'giant') { s.wasted++; s.log.unshift(`Agent ${a + 1} fixes the same bug and overwrites ${((a + 5) % 16) + 1}`) }
      else { s.done[t] = 1; s.owner[t] = -1; s.merged++; if (a % 3 === 0) s.log.unshift(`Agent ${a + 1} merges ${NAMES[t % NAMES.length]}_${t}`) }
      s.task[a] = -1
    }
  }
  s.log.length = Math.min(5, s.log.length)
}

export default function Locks() {
  const [mode, setMode] = useState<Mode>('many')
  const [, redraw] = useState(0)
  const sim = useRef(fresh())
  const reduced = useApp((s) => s.reduced)
  const reset = (m: Mode) => { sim.current = fresh(); setMode(m); if (reduced) for (let i = 0; i < 24; i++) step(sim.current, m); redraw((n) => n + 1) }
  useEffect(() => { if (reduced) { if (!sim.current.tick) reset(mode); return } const id = setInterval(() => { if (document.hidden) return; if (sim.current.merged < N) step(sim.current, mode); redraw((n) => n + 1) }, 150); return () => clearInterval(id) }, [mode, reduced])
  const s = sim.current
  return (
    <div className="p-5 sm:p-8">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Kind of work">
        <button className="btn small" aria-pressed={mode === 'many'} onClick={() => reset('many')}>Many separate tests</button>
        <button className="btn small" aria-pressed={mode === 'giant'} onClick={() => reset('giant')}>One giant task</button>
        <button className="btn small" aria-pressed={mode === 'split'} onClick={() => reset('split')}>Giant task, redesigned test</button>
      </div>
      <p className="mt-4 min-h-14 max-w-[64ch] text-[1.02rem]">{mode === 'many' ? 'Each agent takes a different failing test, so nobody waits.' : mode === 'giant' ? 'Everyone meets the same bug, fixes it and overwrites the others. Sixteen agents do the work of one.' : 'The researcher used a trusted compiler for most of the files, so each agent could look for faults in its own share.'}</p>
      <div className="mt-4 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
        <div><h5 className="t-ui mb-2 text-soft">Agents</h5>
          <div className="grid grid-cols-4 gap-1.5">{s.task.map((t, a) => { const p = t < 0 ? 0 : 1 - s.left[a] / 16; return <div key={a} className="relative aspect-square overflow-hidden rounded-md bg-lift"><div className="absolute inset-x-0 bottom-0 bg-machine" style={{ height: `${Math.max(8, p * 100)}%` }} /><span className="t-ui num absolute left-1.5 top-1 text-paper">{a + 1}</span></div> })}</div></div>
        <div><h5 className="t-ui mb-2 text-soft">{mode === 'giant' ? 'The task' : 'Task board'}</h5>
          {mode === 'giant' ? <div className="grid aspect-[10/8] place-items-center rounded-md border-2 border-machine-ink bg-lift text-center"><p className="t-head p-6">Linux kernel, one failure at a time<span className="t-ui mt-2 block font-normal text-soft">16 agents on the same lock</span></p></div>
            : <div className="grid grid-cols-10 gap-1.5">{Array.from({ length: N }, (_, i) => <div key={i} className={`aspect-square rounded-sm ${s.done[i] ? 'bg-paper' : s.owner[i] >= 0 ? 'bg-machine' : 'bg-lift'}`} />)}</div>}
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-end gap-x-10 gap-y-4"><Stat v={s.merged} l="tasks merged" /><Stat v={s.wasted} l="fixes overwritten" />
        <ul className="t-ui min-h-[6.5em] flex-1 basis-64 text-soft" aria-hidden="true">{s.log.map((l, i) => <li key={s.tick + '-' + i} style={{ opacity: 1 - i * 0.14 }}>{l}</li>)}</ul></div>
    </div>
  )
}
