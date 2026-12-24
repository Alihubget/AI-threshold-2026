import { motion } from 'motion/react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { SHIFTS } from '../content/capabilities'
import { TOUR } from '../content/tour'
import { startTour } from '../components/Chrome'
import { ClaimText } from '../components/Evidence'
import { useCue, useInView, useWidth } from '../lib/hooks'
import { hasWebGL } from '../lib/webgl'
import { scrollToTarget, useApp } from '../state/store'

const Scene = lazy(() => import('../scenes/ThresholdScene'))
const minutes = Math.round(TOUR.reduce((a, s) => a + s.seconds, 0) / 60)

/** Still image of the doorway, used while the 3D scene loads or when WebGL is missing. */
const Still = () => (
  <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <path d="M690 420V170h150v250" fill="#93dbe7" fillOpacity=".12" stroke="#f4f1e6" strokeWidth="2.5" /><path d="M690 420h150l120 180H560z" fill="#93dbe7" fillOpacity=".08" />
  </svg>
)

function Beat({ show, children, className = '' }: { show: boolean; children: React.ReactNode; className?: string }) {
  return <motion.div aria-hidden={!show} inert={!show} initial={false} animate={{ opacity: show ? 1 : 0, y: show ? 0 : 18 }} transition={{ duration: 0.7, ease: [0.2, 0.7, 0.1, 1] }} className={`absolute inset-x-0 bottom-0 ${show ? '' : 'pointer-events-none'} ${className}`}>{children}</motion.div>
}

export function Threshold() {
  const reduced = useApp((s) => s.reduced)
  const touring = useApp((s) => s.touring)
  const [ref, inView] = useInView<HTMLDivElement>('0px')
  const progress = useRef(0)
  const [beat, setBeat] = useState(0)
  useEffect(() => {
    const on = () => {
      const el = ref.current
      if (!el) return
      const p = Math.max(0, Math.min(1, -el.getBoundingClientRect().top / (el.offsetHeight - innerHeight)))
      progress.current = p
      setBeat(p < 0.2 ? 0 : p < 0.6 ? 1 : 2)
    }
    on()
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on) }
  }, [ref])

  return (
    <>
      <section id="threshold" ref={ref} tabIndex={-1} aria-label="Opening: the inflection point" className="relative h-[380vh] outline-none">
        <div className="sticky top-0 h-svh overflow-hidden">
          <Still />
          {hasWebGL() && <Suspense fallback={null}><div className="absolute inset-0"><Scene progress={progress} active={inView} reduced={reduced} /></div></Suspense>}
          <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-ground via-ground/35 via-35% to-transparent" />
          <div className={`wrap relative h-full ${touring ? '' : ''}`}>
            <Beat show={beat === 0} className={touring ? 'pb-52' : 'pb-[9vh]'}>
              <h1 className="t-mega max-w-[11ch]">2026: The Year AI Crossed the Threshold</h1>
              <p className="t-lead mt-6 max-w-[42ch] text-paper">From generative intelligence to autonomous AI. An exhibition in seven chapters, with the evidence behind every claim.</p>
              {!touring && <div className="mt-7 flex flex-wrap gap-3">
                <button className="btn solid" onClick={() => scrollToTarget('threshold', 0.42)}>Explore freely</button>
                <button className="btn" onClick={() => startTour(0)}>Guided presentation, {minutes} minutes</button>
              </div>}
            </Beat>
            <Beat show={beat === 1} className={touring ? 'pb-56' : 'pb-[12vh]'}>
              <p className="t-title max-w-[15ch]">In 2025, we asked AI <span className="whitespace-nowrap">questions.</span></p>
              <p className="t-lead mt-5 max-w-[40ch]">Each loop starts with a person, touches the machine and comes straight back.</p>
            </Beat>
            <Beat show={beat === 2} className={touring ? 'pb-56' : 'pb-[12vh]'}>
              <p className="t-title max-w-[17ch]">In 2026, we increasingly asked AI to accomplish goals.</p>
              <p className="t-lead mt-5 max-w-[42ch]">The threads run on without us. They branch, use tools and end somewhere we asked them to go.</p>
            </Beat>
          </div>
        </div>
      </section>
      <Shifts />
    </>
  )
}

/** A schematic thread. Coral ticks are moments when a person steps in. */
function Thread({ n, seed }: { n: number; seed: number }) {
  const [ref, w] = useWidth<HTMLDivElement>()
  const H = 74, k = Math.max(1, n)
  let d = `M0 ${H - 10}`
  const pts: number[] = []
  for (let i = 0; i <= k; i++) pts.push((i / k) * (w - 12) + 6)
  d = `M${pts[0]} ${H - 10}`
  for (let i = 1; i <= k; i++) { const a = pts[i - 1], b = pts[i], lift = Math.min(54, (b - a) * 0.75); d += ` C${a + (b - a) * 0.2} ${H - 10 - lift * 1.25} ${b - (b - a) * 0.2} ${H - 10 - lift * 1.25} ${b} ${H - 10}` }
  const branches = k <= 5 ? pts.slice(0, -1).flatMap((a, i) => { const L = pts[i + 1] - a, y0 = H - 10 - Math.min(54, L * 0.75) * 0.9; return [0.34, 0.55, 0.72].map((f, j) => `M${a + L * f} ${y0 + (j === 1 ? -1 : 5)} q ${L * 0.06} ${-10 + ((seed + j) % 3) * 9} ${L * 0.13} ${-13 + ((seed + j) % 3) * 13}`) }) : []
  return (
    <div ref={ref} className="h-[74px] w-full">
      {w > 0 && <svg width={w} height={H} aria-hidden="true">
        <path d={d} fill="none" stroke="var(--color-machine)" strokeWidth="2" />
        <path className="travel" d={d} pathLength={100} strokeDasharray="7 93" fill="none" stroke="var(--color-machine-ink)" strokeWidth="3" strokeLinecap="round" />
        {branches.map((b, i) => <path key={i} d={b} fill="none" stroke="var(--color-machine)" strokeWidth="1.5" />)}
        {pts.map((x, i) => <circle key={i} cx={x} cy={H - 10} r="5" fill="var(--color-human)" />)}
      </svg>}
    </div>
  )
}

function Shifts() {
  const [v, setV] = useState(0)
  useCue('shift', (s) => setV(s === '2026' ? 100 : 0))
  const late = v >= 50
  return (
    <section id="shifts" aria-labelledby="shifts-h" className="chapter">
      <div className="wrap grid gap-x-20 gap-y-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
        <div className="self-start lg:sticky lg:top-24">
          <h2 id="shifts-h" className="t-title">What moved between two Decembers</h2>
          <p className="t-lead mt-6">Move from one year to the other. Each thread is a piece of work. Coral marks the moments when a person steps in. Blue is the machine working in between.</p>
          <div className="mt-8 max-w-md">
            <label htmlFor="yr" className="sr-only">Compare 2025 with 2026</label>
            <input id="yr" type="range" min={0} max={100} value={v} onChange={(e) => setV(+e.target.value)} aria-valuetext={late ? '2026' : '2025'} />
            <div className="flex justify-between">
              <button className="btn small" aria-pressed={!late} onClick={() => setV(0)}>2025</button>
              <button className="btn small" aria-pressed={late} onClick={() => setV(100)}>2026</button>
            </div>
          </div>
          <p className="t-ui mt-7 max-w-md text-faint">The threads are schematic: the number of coral marks illustrates the idea and is not a measurement. The sentences are sourced. Select a number to see the evidence.</p>
        </div>
        <ul>
          {SHIFTS.map((s, i) => {
            const n = Math.round(s.touches[0] + (s.touches[1] - s.touches[0]) * (v / 100))
            return (
              <li key={s.id} className="border-t border-line py-7 first:border-0 first:pt-0">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6"><h3 className="t-head">{s.name}</h3><p className="t-ui text-soft">{s.metaphor}</p></div>
                <Thread n={n} seed={i} />
                <motion.div key={late ? 'b' : 'a'} initial={{ opacity: 0.2 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="mt-3 max-w-[62ch]">
                  <span className="sr-only">{late ? '2026: ' : '2025: '}</span><ClaimText claim={late ? s.y2026 : s.y2025} />
                </motion.div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
