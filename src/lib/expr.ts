/** A very small expression language, shared by the compiler and the proof checker exhibits. */
export type Ast = { k: 'num'; v: number } | { k: 'var'; n: string } | { k: 'bin'; op: '+' | '-' | '*' | '/'; l: Ast; r: Ast } | { k: 'neg'; e: Ast }
export interface Tok { t: 'num' | 'id' | 'op'; s: string }

export function lex(src: string): Tok[] {
  const out: Tok[] = []
  let i = 0
  while (i < src.length) {
    const c = src[i]
    if (/\s/.test(c)) { i++; continue }
    const num = /^\d+/.exec(src.slice(i)), id = /^[a-z]\w*/i.exec(src.slice(i))
    if (num) { out.push({ t: 'num', s: num[0] }); i += num[0].length }
    else if (id) { out.push({ t: 'id', s: id[0] }); i += id[0].length }
    else if ('+-*/()'.includes(c)) { out.push({ t: 'op', s: c }); i++ }
    else throw new Error(`“${c}” is not part of this small language`)
  }
  return out
}

export function parse(src: string, vars: string[]): Ast {
  const t = lex(src)
  let i = 0
  const peek = () => t[i]?.s
  const atom = (): Ast => {
    const x = t[i++]
    if (!x) throw new Error('The expression ends too early')
    if (x.t === 'num') return { k: 'num', v: +x.s }
    if (x.t === 'id') { if (!vars.includes(x.s)) throw new Error(`Unknown name “${x.s}”. Use ${vars.join(' or ')}`); return { k: 'var', n: x.s } }
    if (x.s === '-') return { k: 'neg', e: atom() }
    if (x.s === '(') { const e = sum(); if (t[i++]?.s !== ')') throw new Error('A bracket is not closed'); return e }
    throw new Error(`Unexpected “${x.s}”`)
  }
  const prod = (): Ast => { let l = atom(); while (peek() === '*' || peek() === '/') { const op = t[i++].s as '*'; l = { k: 'bin', op, l, r: atom() } } return l }
  const sum = (): Ast => { let l = prod(); while (peek() === '+' || peek() === '-') { const op = t[i++].s as '+'; l = { k: 'bin', op, l, r: prod() } } return l }
  if (!t.length) throw new Error('Type an expression')
  const e = sum()
  if (i < t.length) throw new Error(`Unexpected “${t[i].s}”`)
  return e
}

/** Integer polynomial normal form: two expressions are equal exactly when these match. */
export type Poly = Map<string, number>
export function poly(e: Ast): Poly {
  const add = (a: Poly, b: Poly, s = 1) => { const o = new Map(a); for (const [k, v] of b) { const n = (o.get(k) ?? 0) + s * v; if (n) o.set(k, n); else o.delete(k) } return o }
  if (e.k === 'num') return e.v ? new Map([['', e.v]]) : new Map()
  if (e.k === 'var') return new Map([[e.n, 1]])
  if (e.k === 'neg') return add(new Map(), poly(e.e), -1)
  const a = poly(e.l), b = poly(e.r)
  if (e.op === '+') return add(a, b)
  if (e.op === '-') return add(a, b, -1)
  if (e.op === '/') throw new Error('This checker does not handle division')
  let o: Poly = new Map()
  for (const [k1, v1] of a) for (const [k2, v2] of b) o = add(o, new Map([[(k1 + k2).split('').sort().join(''), v1 * v2]]))
  return o
}
export const polyEq = (a: Poly, b: Poly) => a.size === b.size && [...a].every(([k, v]) => b.get(k) === v)
