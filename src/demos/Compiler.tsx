import { useEffect, useMemo, useState } from 'react'
import { lex, parse, type Ast } from '../lib/expr'
import { useWidth } from '../lib/hooks'

type Ins = { op: string; a?: number | string; text: string }
const OPS: Record<string, string> = { '+': 'add', '-': 'sub', '*': 'imul', '/': 'idiv' }

function fold(e: Ast): Ast {
  if (e.k === 'neg') { const x = fold(e.e); return x.k === 'num' ? { k: 'num', v: -x.v } : { k: 'neg', e: x } }
  if (e.k !== 'bin') return e
  const l = fold(e.l), r = fold(e.r)
  if (l.k === 'num' && r.k === 'num' && !(e.op === '/' && r.v === 0)) return { k: 'num', v: e.op === '+' ? l.v + r.v : e.op === '-' ? l.v - r.v : e.op === '*' ? l.v * r.v : Math.trunc(l.v / r.v) }
  return { ...e, l, r }
}
function emit(e: Ast, out: Ins[] = []): Ins[] {
  if (e.k === 'num') out.push({ op: 'push', a: e.v, text: `push  ${e.v}` })
  else if (e.k === 'var') out.push({ op: 'load', a: e.n, text: `push  [${e.n}]` })
  else if (e.k === 'neg') { emit(e.e, out); out.push({ op: 'neg', text: 'neg   top' }) }
  else { emit(e.l, out); emit(e.r, out); out.push({ op: e.op, text: `${OPS[e.op].padEnd(6)}top-1, top` }) }
  return out
}
function run(ins: Ins[], env: Record<string, number>, upTo: number) {
  const st: number[] = []
  for (const x of ins.slice(0, upTo)) {
    if (x.op === 'push') st.push(x.a as number); else if (x.op === 'load') st.push(env[x.a as string]); else if (x.op === 'neg') st.push(-st.pop()!)
    else { const b = st.pop()!, a = st.pop()!; if (x.op === '/' && b === 0) throw new Error('Division by zero'); st.push(x.op === '+' ? a + b : x.op === '-' ? a - b : x.op === '*' ? a * b : Math.trunc(a / b)) }
  }
  return st
}
interface Pos { x: number; y: number; s: string; kids: Pos[] }
function place(e: Ast): { root: Pos; leaves: number; depth: number } {
  let n = 0, deep = 0
  const go = (a: Ast, d: number): Pos => { deep = Math.max(deep, d); if (a.k === 'num' || a.k === 'var') return { x: n++, y: d, s: a.k === 'num' ? String(a.v) : a.n, kids: [] }; const kids = a.k === 'neg' ? [go(a.e, d + 1)] : [go(a.l, d + 1), go(a.r, d + 1)]; return { x: kids.reduce((s, k) => s + k.x, 0) / kids.length, y: d, s: a.k === 'neg' ? '−' : a.op === '*' ? '×' : a.op === '/' ? '÷' : a.op, kids } }
  const root = go(e, 0)
  return { root, leaves: n, depth: deep }
}

export default function Compiler() {
  const [src, setSrc] = useState('(x + 4) * 3 - y / (1 + 1)')
  const [opt, setOpt] = useState(false)
  const [pc, setPc] = useState(99)
  const [ref, w] = useWidth<HTMLDivElement>()
  const env = { x: 6, y: 10 }
  const res = useMemo(() => { try { const ast = parse(src, ['x', 'y']); const a = opt ? fold(ast) : ast; const ins = emit(a); return { toks: lex(src), ast: a, ins, value: run(ins, env, ins.length)[0] } } catch (e) { return { err: (e as Error).message } } }, [src, opt])
  useEffect(() => { setPc(99) }, [src, opt])
  useEffect(() => { if ('err' in res || pc >= res.ins!.length) return; const id = setTimeout(() => setPc(pc + 1), 420); return () => clearTimeout(id) }, [pc, res])
  const ok = !('err' in res) ? res as { toks: { t: string; s: string }[]; ast: Ast; ins: Ins[]; value: number } : null
  const tree = ok ? place(ok.ast) : null
  const H = 250, tx = (p: Pos) => 26 + (tree!.leaves > 1 ? (p.x / (tree!.leaves - 1)) * (w - 52) : (w - 52) / 2), ty = (p: Pos) => 24 + p.y * Math.min(56, 200 / Math.max(1, tree!.depth))
  const nodes: Pos[] = []; const walk = (p: Pos) => { nodes.push(p); p.kids.forEach(walk) }; if (tree) walk(tree.root)
  const stack = ok ? run(ok.ins, env, Math.min(pc, ok.ins.length)) : []
  return (
    <div className="p-5 sm:p-8">
      <label htmlFor="src" className="t-ui text-soft">Source code. Use whole numbers, x (which is 6), y (which is 10), and + − * / ( ).</label>
      <input id="src" value={src} maxLength={48} spellCheck={false} autoComplete="off" onChange={(e) => setSrc(e.target.value)} className="t-head mt-2 w-full rounded-lg border border-line bg-raise px-4 py-3" />
      <div className="mt-3 flex min-h-8 flex-wrap gap-1.5" aria-label="Tokens">{ok ? ok.toks.map((t, i) => <span key={i} className="t-ui rounded bg-lift px-2 py-0.5">{t.s}</span>) : <span role="alert" className="t-ui text-human-ink">{(res as { err: string }).err}</span>}</div>
      <div className="mt-5 grid gap-6 md:grid-cols-[1.5fr_1fr]">
        <div ref={ref}><h5 className="t-ui text-soft">Structure</h5>
          <svg width={w} height={H} role="img" aria-label="Syntax tree of the expression">{ok && w > 0 && <>
            {nodes.flatMap((p) => p.kids.map((k, i) => <line key={p.x + '-' + p.y + i} x1={tx(p)} y1={ty(p)} x2={tx(k)} y2={ty(k)} stroke="var(--color-machine)" strokeWidth="2" />))}
            {nodes.map((p, i) => <g key={i} transform={`translate(${tx(p)} ${ty(p)})`}><circle r="17" fill={p.kids.length ? 'var(--color-machine-ink)' : 'var(--color-paper)'} /><text textAnchor="middle" dy="5" fontSize="15" fontWeight="600" fill="#0a1113" fontFamily="var(--font-display)">{p.s}</text></g>)}</>}
          </svg></div>
        <div><h5 className="t-ui text-soft">Instructions</h5>
          <ol className="mt-2 font-mono text-[0.92rem] leading-[1.75]">{ok?.ins.map((x, i) => <li key={i} className={`whitespace-pre rounded px-2 ${i === pc - 1 && pc <= ok.ins.length ? 'bg-machine-ink text-ground' : ''}`}>{x.text}</li>)}</ol></div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button className="btn solid" disabled={!ok} onClick={() => setPc(0)}>Run step by step</button>
        <button className="btn" aria-pressed={opt} onClick={() => setOpt(!opt)}>Optimise constants</button>
        <p className="t-head num ml-auto" aria-live="polite">{ok ? (pc >= ok.ins.length ? `Result ${ok.value}` : `Stack ${stack.join('  ') || 'empty'}`) : ''}</p>
      </div>
    </div>
  )
}
