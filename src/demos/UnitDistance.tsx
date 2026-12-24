import { useEffect, useMemo, useRef, useState } from 'react'
import { useWidth } from '../lib/hooks'
import { Slider, Stat } from './ui'

const DIST = [1, 2, 4, 5, 8, 9, 10, 13, 16, 17, 25, 26, 29, 34, 37, 41, 50, 65, 85]
export default function UnitDistance() {
  const [m, setM] = useState(13)
  const [d2, setD2] = useState(25)
  const [ref, w] = useWidth<HTMLDivElement>()
  const cv = useRef<HTMLCanvasElement>(null)
  const counts = useMemo(() => DIST.map((k) => { let c = 0; for (let dx = -m; dx <= m; dx++) for (let dy = 0; dy <= m; dy++) if (dx * dx + dy * dy === k && (dy > 0 || dx > 0)) c += Math.max(0, m - Math.abs(dx)) * Math.max(0, m - dy); return c }), [m])
  const n = m * m, i = DIST.indexOf(d2), pairs = counts[i], max = Math.max(...counts)
  const vecs = useMemo(() => { const v: [number, number][] = []; for (let dx = -10; dx <= 10; dx++) for (let dy = 0; dy <= 10; dy++) if (dx * dx + dy * dy === d2 && (dy > 0 || dx > 0)) v.push([dx, dy]); return v }, [d2])
  const size = Math.min(w, 560)
  useEffect(() => {
    const c = cv.current, g = c?.getContext('2d'); if (!c || !g || !size) return
    const dpr = Math.min(2, devicePixelRatio); c.width = c.height = size * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, size, size)
    const pad = 16, st = (size - pad * 2) / (m - 1), p = (k: number) => pad + k * st
    g.strokeStyle = '#6fd0e0'; g.globalAlpha = Math.min(0.75, Math.max(0.1, 60 / Math.sqrt(pairs * 30 + 1))); g.lineWidth = 1; g.beginPath()
    for (const [dx, dy] of vecs) for (let x = 0; x < m; x++) for (let y = 0; y < m; y++) { const a = x + dx, b = y + dy; if (a >= 0 && a < m && b < m) { g.moveTo(p(x), p(y)); g.lineTo(p(a), p(b)) } }
    g.stroke(); g.globalAlpha = 1; g.fillStyle = '#eeece4'
    for (let x = 0; x < m; x++) for (let y = 0; y < m; y++) { g.beginPath(); g.arc(p(x), p(y), Math.max(1.6, 4.2 - m * 0.1), 0, 7); g.fill() }
  }, [size, m, vecs, pairs])
  return (
    <div className="grid gap-8 p-5 sm:p-8 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div ref={ref} className="grid place-items-center"><canvas ref={cv} style={{ width: size, height: size }} role="img" aria-label={`${n} points in a grid with ${pairs} pairs at the chosen distance`} /></div>
      <div className="flex flex-col gap-5">
        <div className="flex gap-10"><Stat v={n} l="points" /><Stat v={pairs.toLocaleString('en')} l="pairs exactly one unit apart" /></div>
        <Slider id="gm" label="Points on each side" min={6} max={24} value={m} onChange={setM} />
        <Slider id="gd" label="What counts as one unit" min={0} max={DIST.length - 1} value={i} show={Number.isInteger(Math.sqrt(d2)) ? `${Math.sqrt(d2)} grid steps` : `√${d2} grid steps`} onChange={(k) => setD2(DIST[k])} />
        <figure><figcaption className="t-ui text-soft">Pairs found for each choice of unit. Select a bar.</figcaption>
          <div className="mt-2 flex h-32 items-end gap-[2px]">{DIST.map((k, j) => <button key={k} className="group flex h-full flex-1 items-end" title={`√${k}: ${counts[j]} pairs`} aria-label={`Distance root ${k}: ${counts[j]} pairs`} aria-pressed={k === d2} onClick={() => setD2(k)}><span className={`block w-full rounded-t-[3px] ${k === d2 ? 'bg-paper' : 'bg-machine group-hover:bg-machine-ink'}`} style={{ height: `${Math.max(1, (counts[j] / max) * 100)}%` }} /></button>)}</div></figure>
        <p className="text-[1.02rem]">Some distances, such as √25 and √65, can be reached in several directions at once. On much larger grids, that is Erdős’s trick. The 2026 proof goes further, with structures from algebraic number theory in place of the grid.</p>
      </div>
    </div>
  )
}
