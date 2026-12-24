import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { rng } from '../lib/hooks'
import { useApp } from '../state/store'
import { Slider, Stat } from './ui'

const S = 150, F = 32, V = 2.4, G = 31
const makeSky = (seed: number) => {
  const r = rng(seed)
  const gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r())
  const a = r() * 6.28, sp = 1.0 + r() * 0.9
  const vx = Math.cos(a) * sp, vy = Math.sin(a) * sp, x0 = S / 2 + (r() - 0.5) * 34, y0 = S / 2 + (r() - 0.5) * 34
  const frames = Array.from({ length: F }, (_, f) => {
    const d = new Float32Array(S * S)
    for (let i = 0; i < d.length; i++) d[i] = gauss()
    const cx = x0 + vx * (f - F / 2), cy = y0 + vy * (f - F / 2)
    for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const px = Math.round(cx) + x, py = Math.round(cy) + y; if (px < 0 || py < 0 || px >= S || py >= S) continue; d[py * S + px] += 1.5 * Math.exp(-((px - cx) ** 2 + (py - cy) ** 2) / 3.2) }
    return d
  })
  return { frames, vx, vy }
}
/** Moves every frame back along the guessed path, then averages them. */
function stack(frames: Float32Array[], vx: number, vy: number, pad = 0) {
  const out = new Float32Array(S * S)
  frames.forEach((d, f) => { const dx = Math.round(vx * (f - F / 2)), dy = Math.round(vy * (f - F / 2)); for (let y = pad; y < S - pad; y++) { const sy = y + dy; if (sy < 0 || sy >= S) continue; for (let x = pad; x < S - pad; x++) { const sx = x + dx; if (sx >= 0 && sx < S) out[y * S + x] += d[sy * S + sx] } } })
  for (let i = 0; i < out.length; i++) out[i] /= Math.sqrt(F)
  return out
}
function peak(d: Float32Array) { let m = -9, at = 0; for (let y = 32; y < S - 32; y++) for (let x = 32; x < S - 32; x++) { const i = y * S + x, v = (d[i] * 2 + d[i - 1] + d[i + 1] + d[i - S] + d[i + S]) / 2.83; if (v > m) { m = v; at = i } } return [m, at] as const }
function paint(c: HTMLCanvasElement | null, d: Float32Array) { const g = c?.getContext('2d'); if (!g) return; const im = g.createImageData(S, S); for (let i = 0; i < d.length; i++) { const v = Math.max(0, Math.min(1, (d[i] + 1.6) / 7.5)); const k = v ** 0.9; im.data[i * 4] = 10 + 236 * k; im.data[i * 4 + 1] = 18 + 226 * k; im.data[i * 4 + 2] = 22 + 218 * k; im.data[i * 4 + 3] = 255 } g.putImageData(im, 0, 0) }

export default function ShiftStack() {
  const [seed, setSeed] = useState(41)
  const sky = useMemo(() => makeSky(seed), [seed])
  const [v, setV] = useState<[number, number]>([0, 0])
  const [frame, setFrame] = useState(0)
  const [map, setMap] = useState<Float32Array | null>(null)
  const [busy, setBusy] = useState(false)
  const reduced = useApp((s) => s.reduced)
  const one = useRef<HTMLCanvasElement>(null), sum = useRef<HTMLCanvasElement>(null), grid = useRef<HTMLCanvasElement>(null), run = useRef(0)
  const st = useMemo(() => stack(sky.frames, v[0], v[1]), [sky, v])
  const [snr, at] = useMemo(() => peak(st), [st])
  const found = snr > 8.6
  useEffect(() => { paint(sum.current, st) }, [st])
  useEffect(() => { paint(one.current, sky.frames[frame]) }, [sky, frame])
  useEffect(() => { if (reduced) return; const id = setInterval(() => setFrame((f) => (f + 1) % F), 140); return () => clearInterval(id) }, [reduced])
  useEffect(() => () => { run.current++ }, [])
  const drawGrid = useCallback(() => { const g = grid.current?.getContext('2d'); if (!g) return; const c = 220 / G; g.fillStyle = '#111b1e'; g.fillRect(0, 0, 220, 220); if (map) for (let i = 0; i < G * G; i++) if (map[i]) { const k = Math.max(0, Math.min(1, (map[i] - 4) / 9)); g.fillStyle = `rgb(${17 + 130 * k},${27 + 192 * k},${30 + 201 * k})`; g.fillRect((i % G) * c, Math.floor(i / G) * c, c + 0.5, c + 0.5) } g.strokeStyle = '#ef6a4c'; g.lineWidth = 2.5; g.beginPath(); g.arc(((v[0] + V) / (2 * V)) * 220, ((v[1] + V) / (2 * V)) * 220, 8, 0, 7); g.stroke() }, [map, v])
  useEffect(drawGrid, [drawGrid])
  const search = async () => {
    const me = ++run.current; setBusy(true)
    const m = new Float32Array(G * G); let best = [-9, 0, 0]
    for (let y = 0; y < G; y++) { for (let x = 0; x < G; x++) { const vx = (x / (G - 1)) * 2 * V - V, vy = (y / (G - 1)) * 2 * V - V; const [s] = peak(stack(sky.frames, vx, vy, 31)); m[y * G + x] = s; if (s > best[0]) best = [s, vx, vy] } if (me !== run.current) return; setMap(m.slice()); await new Promise((r) => setTimeout(r, 0)) }
    if (me !== run.current) return
    setV([+best[1].toFixed(2), +best[2].toFixed(2)]); setBusy(false)
  }
  const fromPad = (e: React.PointerEvent) => { const b = e.currentTarget.getBoundingClientRect(); const f = (q: number) => +(Math.max(0, Math.min(1, q)) * 2 * V - V).toFixed(2); setV([f((e.clientX - b.left) / b.width), f((e.clientY - b.top) / b.height)]) }
  return (
    <div className="p-5 sm:p-8">
      <div className="grid gap-6 sm:grid-cols-[1fr_1.7fr]">
        <figure><canvas ref={one} width={S} height={S} className="aspect-square w-full rounded-md" role="img" aria-label="One noisy frame. The object is hidden." /><figcaption className="t-ui mt-2 text-soft">One night’s image. The object is in it, buried in noise.</figcaption>
          <canvas ref={grid} width={220} height={220} aria-hidden="true" className="mt-5 aspect-square w-full max-w-[240px] cursor-crosshair touch-none rounded-md" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); fromPad(e) }} onPointerMove={(e) => e.buttons && fromPad(e)} />
          <p className="t-ui mt-2 text-soft">Every possible path. Drag the ring, or let the machine try all {G * G}.</p></figure>
        <figure><div className="relative"><canvas ref={sum} width={S} height={S} className="aspect-square w-full rounded-md" role="img" aria-label={found ? 'Stacked image. A bright object is visible.' : 'Stacked image. Nothing stands out yet.'} />
          {found && <span className="pointer-events-none absolute h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-human" style={{ left: `${((at % S) / S) * 100}%`, top: `${(Math.floor(at / S) / S) * 100}%` }} />}</div>
          <figcaption className="t-ui mt-2 text-soft">{F} images moved back along your guessed path and added together.</figcaption></figure>
      </div>
      <div className="mt-5 grid items-center gap-x-8 gap-y-3 sm:grid-cols-2"><Slider id="vx" label="Sideways motion" min={-V} max={V} step={0.02} value={v[0]} show={v[0].toFixed(2)} onChange={(x) => setV([x, v[1]])} /><Slider id="vy" label="Vertical motion" min={-V} max={V} step={0.02} value={v[1]} show={v[1].toFixed(2)} onChange={(y) => setV([v[0], y])} /></div>
      <div className="mt-4 flex flex-wrap items-center gap-4"><button className="btn solid" disabled={busy} onClick={search}>{busy ? 'Trying every path…' : `Try all ${G * G} paths`}</button><button className="btn" onClick={() => { run.current++; setBusy(false); setMap(null); setV([0, 0]); setSeed(seed + 1) }}>New sky</button>
        <div className="ml-auto text-right" aria-live="polite"><Stat v={found ? 'Object found' : 'Nothing yet'} l={`Brightest point is ${snr.toFixed(1)} times the noise`} /></div></div>
    </div>
  )
}
