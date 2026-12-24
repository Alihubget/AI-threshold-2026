import { forceCollide, forceLink, forceManyBody, forceSimulation, forceY } from 'd3-force'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ChapterHead } from '../components/Chrome'
import { Cite, ClaimText } from '../components/Evidence'
import { AA_INDEX, MODELS, type Model } from '../content/models'
import { DIMENSION_LABEL, DIMENSIONS, type Dimension } from '../content/types'
import { fmtDate, rng, useCue, useFrameLoop, useInView, useWidth } from '../lib/hooks'
import { useApp } from '../state/store'

type Node = { id: string; kind: 'model' | 'cap'; label: string; x: number; y: number; z: number }

/** Layout: capabilities sit on a ring in 3D, and models settle near the capabilities they have evidence for. */
function layout() {
  const caps = DIMENSIONS.map((d, i) => { const a = (i / DIMENSIONS.length) * Math.PI * 2; return { id: d, kind: 'cap' as const, label: DIMENSION_LABEL[d], fx: Math.cos(a) * 205, fy: (i % 2 ? 58 : -58), z: Math.sin(a) * 205, x: 0, y: 0 } })
  const r = rng(7)
  const models = MODELS.map((m) => { const own = caps.filter((c) => m.dims[c.id as Dimension]); const n = own.length || 1; const push = n === 1 ? 1.5 : 1.15; return { id: m.id, kind: 'model' as const, label: m.name, x: (own.reduce((a, c) => a + c.fx, 0) / n) * push + (r() - 0.5) * 60, y: (own.reduce((a, c) => a + c.fy, 0) / n) * 1.4 + (r() - 0.5) * 230, z: (own.reduce((a, c) => a + c.z, 0) / n) * push + (r() - 0.5) * 60 } })
  const nodes: any[] = [...caps, ...models]
  const links = MODELS.flatMap((m) => Object.keys(m.dims).map((d) => ({ source: m.id, target: d })))
  forceSimulation(nodes).force('l', forceLink(links).id((d: any) => d.id).distance(135).strength(0.06)).force('c', forceCollide(47)).force('q', forceManyBody().strength(-60)).force('y', forceY(0).strength(0.03)).stop().tick(180)
  return { nodes: nodes as Node[], links: MODELS.flatMap((m) => Object.keys(m.dims).map((d) => [m.id, d] as const)) }
}

const DEV_TICK: Record<Model['access'], string> = { 'General release': 'Open to customers', 'Open weights': 'Weights can be downloaded', 'Restricted access': 'Selected partners only', 'Research preview': 'Early access, opened in stages' }

function Sky({ selected, onSelect, focus, setFocus }: { selected: string; onSelect: (id: string) => void; focus: Dimension | null; setFocus: (d: Dimension | null) => void }) {
  const { nodes, links } = useMemo(layout, [])
  const reduced = useApp((s) => s.reduced)
  const [box, w] = useWidth<HTMLDivElement>()
  const [view, inView] = useInView<HTMLDivElement>()
  const H = w < 600 ? 470 : 690
  const rot = useRef({ y: 0.5, x: -0.16, vy: 0, drag: false, lx: 0, ly: 0, hover: false })
  const els = useRef<Record<string, HTMLButtonElement | null>>({})
  const lines = useRef<(SVGLineElement | null)[]>([])
  const stars = useRef<HTMLCanvasElement>(null)
  const dust = useMemo(() => { const r = rng(99); return Array.from({ length: 420 }, () => { const a = r() * 6.283, b = Math.acos(2 * r() - 1), R = 380 + r() * 520; return [R * Math.sin(b) * Math.cos(a), R * Math.cos(b), R * Math.sin(b) * Math.sin(a), 0.4 + r() * 1.1] }) }, [])
  const sel = MODELS.find((m) => m.id === selected)!
  const lit = (m: string, d: string) => focus ? d === focus : m === selected

  const draw = () => {
    if (!w) return
    const s = rot.current, cy = Math.cos(s.y), sy = Math.sin(s.y), cx = Math.cos(s.x), sx = Math.sin(s.x)
    const F = 760, scale = Math.min(w / 700, H / 600)
    const proj = (x: number, y: number, z: number) => { const X = x * cy + z * sy, Z = -x * sy + z * cy; const Y = y * cx - Z * sx, Z2 = y * sx + Z * cx; const k = F / (F + Z2); return [w / 2 + X * k * scale * (w < 600 ? 1 : 1.12), H / 2 + Y * k * scale * (w < 600 ? 1.9 : 1.75), k, Z2] }
    const P: Record<string, number[]> = {}
    for (const n of nodes) {
      const p = (P[n.id] = proj(n.x, n.y, n.z))
      const el = els.current[n.id]
      if (el) { const half = Math.min(el.offsetWidth / 2 + 2, w / 2); const px = Math.max(half, Math.min(w - half, p[0])); p[0] = px; el.style.transform = `translate(${px}px, ${p[1]}px) translate(-50%, -13px) scale(${Math.max(0.8, Math.min(1.06, 0.92 + (p[2] - 1) * 0.5)).toFixed(3)})`; el.style.zIndex = String(Math.round(500 - p[3])); el.style.setProperty('--depth', String(Math.max(0.5, Math.min(1, (p[2] - 0.68) * 2.2)))) }
    }
    // Labels never overlap: the selection claims space first, then abilities, then whichever model is nearest. Hidden names return on hover or focus.
    const taken: number[][] = []
    const rank = (n: Node) => (n.id === selected && !focus ? 0 : n.kind === 'cap' ? 1 + P[n.id][3] / 1e4 : (focus && MODELS.find((m) => m.id === n.id)!.dims[focus] ? 2 : 3) + P[n.id][3] / 1e4)
    for (const n of [...nodes].sort((a, b) => rank(a) - rank(b))) {
      const el = els.current[n.id]; if (!el) continue
      const p = P[n.id], hw = el.offsetWidth / 2, px = Math.max(hw + 2, Math.min(w - hw - 2, p[0]))
      const box = n.kind === 'cap' ? [px - hw, p[1] - 14, px + hw, p[1] + 22] : [px - hw, p[1] + 5, px + hw, p[1] + 32]
      const clash = taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1])
      if (n.kind === 'model') el.dataset.quiet = String(clash)
      if (!clash) taken.push(box)
      if (n.kind === 'model') taken.push([p[0] - 9, p[1] - 9, p[0] + 9, p[1] + 9])
    }
    links.forEach(([m, d], i) => { const l = lines.current[i]; if (!l) return; const a = P[m], b = P[d]; l.setAttribute('x1', a[0].toFixed(1)); l.setAttribute('y1', a[1].toFixed(1)); l.setAttribute('x2', b[0].toFixed(1)); l.setAttribute('y2', b[1].toFixed(1)) })
    const c = stars.current, g = c?.getContext('2d')
    if (c && g) {
      const dpr = Math.min(2, devicePixelRatio)
      if (c.width !== w * dpr) { c.width = w * dpr; c.height = H * dpr }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, H); g.fillStyle = '#b7c0bf'
      for (const [x, y, z, r] of dust) { const p = proj(x, y, z); if (p[2] < 0) continue; g.globalAlpha = Math.min(0.55, p[2] * 0.35); g.beginPath(); g.arc(p[0], p[1], r * p[2], 0, 7); g.fill() }
    }
  }
  useFrameLoop(inView && !reduced, (dt) => { const s = rot.current; if (!s.drag) { s.y += s.vy * dt; s.vy *= 0.94; if (!s.hover) s.y += dt * 0.045 } draw() })
  useEffect(draw)

  return (
    <div ref={view}>
      <div ref={box} className="relative touch-pan-y select-none overflow-hidden" style={{ height: H, cursor: 'grab' }}
        onPointerDown={(e) => { if ((e.target as HTMLElement).closest('button')) return; const s = rot.current; s.drag = true; s.lx = e.clientX; s.ly = e.clientY; e.currentTarget.setPointerCapture(e.pointerId) }}
        onPointerMove={(e) => { const s = rot.current; if (!s.drag) return; const dx = e.clientX - s.lx; s.y -= dx * 0.005; s.vy = -dx * 0.12; s.x = Math.max(-0.7, Math.min(0.5, s.x + (e.clientY - s.ly) * 0.003)); s.lx = e.clientX; s.ly = e.clientY; if (reduced) draw() }}
        onPointerUp={() => { rot.current.drag = false }} onPointerCancel={() => { rot.current.drag = false }}
        onPointerEnter={() => { rot.current.hover = true }} onPointerLeave={() => { rot.current.hover = false }}
        onFocus={() => { rot.current.hover = true }} onBlur={() => { rot.current.hover = false }}>
        <canvas ref={stars} className="absolute inset-0 h-full w-full" aria-hidden="true" />
        <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
          {links.map(([m, d], i) => <line key={m + d} ref={(e) => { lines.current[i] = e }} stroke={lit(m, d) ? 'var(--color-machine-ink)' : 'var(--color-line)'} strokeWidth={lit(m, d) ? 2 : 1} />)}
        </svg>
        {nodes.map((n) => {
          const isCap = n.kind === 'cap'
          const on = isCap ? focus === n.id || (!focus && !!sel.dims[n.id as Dimension]) : focus ? !!MODELS.find((m) => m.id === n.id)!.dims[focus] : n.id === selected
          return (
            <button key={n.id} ref={(e) => { els.current[n.id] = e }} aria-pressed={isCap ? focus === n.id : n.id === selected}
              onClick={() => { if (isCap) setFocus(focus === n.id ? null : (n.id as Dimension)); else { setFocus(null); onSelect(n.id) } }}
              className="group absolute left-0 top-0 flex min-h-11 flex-col items-center whitespace-nowrap px-1.5" style={{ opacity: on ? 1 : 'var(--depth)' }}>
              {isCap
                ? <span className={`mt-1 rounded-full border px-3 py-0.5 text-[0.95rem] font-medium ${on ? 'border-machine-ink bg-machine-ink text-ground' : 'border-machine bg-ground text-machine-ink'}`}>{n.label}</span>
                : <><span className={`mt-1.5 block rounded-full bg-paper transition-[width,height] ${n.id === selected ? 'h-4 w-4 ring-2 ring-paper ring-offset-4 ring-offset-ground' : 'h-3 w-3 group-hover:h-4 group-hover:w-4'}`} /><span className={`mt-1.5 text-[1rem] leading-tight transition-opacity [text-shadow:0_0_3px_#0a1113,0_0_3px_#0a1113,0_0_5px_#0a1113] group-hover:text-paper group-data-[quiet=true]:opacity-0 group-hover:!opacity-100 group-focus-visible:!opacity-100 ${on ? 'font-semibold text-paper' : 'text-soft'}`}>{n.label}</span></>}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function Detail({ m }: { m: Model }) {
  return (
    <article aria-live="polite" className="lg:pt-4">
      <p className="t-ui text-soft">{m.developer} · {m.dateNote ?? fmtDate(m.date)}</p>
      <h3 className="t-title mt-1 !text-[clamp(1.9rem,3vw,2.8rem)]">{m.name}</h3>
      <p className="t-lead mt-3 text-paper">{m.summary}</p>
      <p className="t-ui mt-3 text-soft"><b className="font-semibold text-paper">{m.access}.</b> {DEV_TICK[m.access]}.</p>
      <h4 className="t-sub mt-7">What was new</h4>
      <ul className="mt-2 space-y-3">{m.advances.map((a) => <li key={a.text}><ClaimText claim={a} /></li>)}</ul>
      <h4 className="t-sub mt-6">Most telling demonstration</h4>
      <ClaimText className="mt-2" claim={m.demo} />
      <h4 className="t-sub mt-6">Where it is used</h4>
      <p className="mt-2">{m.uses}</p>
      <h4 className="t-sub mt-6">Limits</h4>
      <p className="mt-2">{m.limits}</p>
      <p className="t-ui mt-6 flex flex-wrap gap-x-5 gap-y-2">{m.links.map((l) => <a key={l.url} className="link" href={l.url} target="_blank" rel="noreferrer">{l.label}</a>)}</p>
    </article>
  )
}

function Compare({ onPick }: { onPick: (id: string) => void }) {
  const [d, setD] = useState<Dimension>('reasoning')
  const rows = MODELS.filter((m) => m.dims[d])
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Dimension">{DIMENSIONS.map((k) => <button key={k} className="btn small" aria-pressed={d === k} onClick={() => setD(k)}>{DIMENSION_LABEL[k]}</button>)}</div>
      <div className="mt-10 grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          <h3 className="t-head">What the evidence says about {DIMENSION_LABEL[d].toLowerCase()}</h3>
          <p className="t-ui mt-2 max-w-[60ch] text-soft">Listed by release date, not by rank. Most of these results come from different tests, so they cannot be placed on one scale.</p>
          <ul className="mt-6">{rows.map((m) => (
            <li key={m.id} className="grid gap-x-8 gap-y-1 border-t border-line py-4 sm:grid-cols-[13rem_1fr]">
              <div><button className="t-sub link min-h-6 text-left" onClick={() => onPick(m.id)}>{m.name}</button><p className="t-ui text-faint">{fmtDate(m.date)}</p></div>
              <ClaimText claim={m.dims[d]!} />
            </li>))}
          </ul>
        </div>
        <figure className="self-start rounded-3xl bg-raise p-6 sm:p-8">
          <figcaption><h3 className="t-head">One comparison we are willing to draw</h3>
            <p className="mt-3 text-[1.02rem]">A single evaluator ran each of these through the same version of the same index. <Cite ids={AA_INDEX.sources} /></p></figcaption>
          <table className="mt-6 w-full border-separate border-spacing-y-2.5">
            <caption className="sr-only">{AA_INDEX.title}</caption>
            <tbody>{AA_INDEX.rows.map((r) => (
              <tr key={r.name} title={`${r.name}, ${r.dev}: ${r.v}`}><th scope="row" className="t-ui w-[44%] pr-3 text-left font-normal">{r.name}</th>
                <td><div className="flex items-center gap-3"><span className="h-3 rounded-r bg-machine" style={{ width: `${r.v * 1.12}%` }} /><span className="t-ui num font-semibold">{r.v}</span></div></td></tr>))}
            </tbody>
          </table>
          <p className="t-ui mt-4 text-soft">{AA_INDEX.title}, December 2026. Bars start at zero. A gap of a few points says little. Under version 5.0.2 of the same index, quoted by OpenAI, two of these models change places. <Cite ids={['openai-63']} /></p>
        </figure>
      </div>
    </div>
  )
}

export default function Constellation() {
  const [sel, setSel] = useState('opus46')
  const [focus, setFocus] = useState<Dimension | null>(null)
  const [mode, setMode] = useState<'sky' | 'compare'>('sky')
  useCue('model', (v) => { setMode('sky'); setFocus(null); setSel(v) })
  const m = MODELS.find((x) => x.id === sel)!
  const i = MODELS.indexOf(m)
  const step = (n: number) => { setFocus(null); setSel(MODELS[(i + n + MODELS.length) % MODELS.length].id) }
  return (
    <section id="constellation" tabIndex={-1} className="chapter outline-none">
      <div className="wrap">
        <ChapterHead n={2} title="The frontier model constellation" lead="Thirteen systems that shaped the year, placed near the abilities we found evidence for. Some you could use the same day. Some were never offered to the public." />
        <div id="constellation-stage" className="mb-6 flex flex-wrap items-center justify-between gap-3 pt-4">
          <div className="flex gap-2" role="group" aria-label="View"><button className="btn" aria-pressed={mode === 'sky'} onClick={() => setMode('sky')}>Explore models</button><button className="btn" aria-pressed={mode === 'compare'} onClick={() => setMode('compare')}>Compare abilities</button></div>
          {mode === 'sky' && <div className="flex gap-2"><button className="btn" onClick={() => step(-1)}>Previous model</button><button className="btn" onClick={() => step(1)}>Next model</button></div>}
        </div>
        {mode === 'compare' ? <Compare onPick={(id) => { setSel(id); setMode('sky') }} /> : (
          <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div className="lg:sticky lg:top-20 lg:self-start"><Sky selected={sel} onSelect={setSel} focus={focus} setFocus={setFocus} />
              <p className="t-ui mt-2 text-faint">Drag to turn. Select a model for its story, or an ability to see which models have evidence for it. Distance shows shared abilities and says nothing about rank.</p></div>
            <Detail m={m} />
          </div>)}
      </div>
    </section>
  )
}
