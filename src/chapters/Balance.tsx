import { motion } from 'motion/react'
import { useState } from 'react'
import { ChapterHead } from '../components/Chrome'
import { ClaimText } from '../components/Evidence'
import { CAPABILITIES_SCALE, FINAL_MESSAGE, RESPONSIBILITIES } from '../content/responsibilities'
import { useInView, useWidth } from '../lib/hooks'
import { scrollToTarget, useApp } from '../state/store'

const TOTAL = RESPONSIBILITIES.reduce((a, r) => a + r.weight, 0)

/** Capability is already on the scale. Visitors add the safeguards. Weights are illustrative. */
function Scale({ on }: { on: Set<string> }) {
  const [ref, w] = useWidth<HTMLDivElement>()
  const H = w < 520 ? 330 : 500, cx = w / 2, arm = w * 0.27, py = 54, pan = Math.min(w * 0.42, 250), bh = w < 520 ? 14 : 23
  const added = RESPONSIBILITIES.filter((r) => on.has(r.id))
  const tilt = -13 * (1 - added.reduce((a, r) => a + r.weight, 0) / TOTAL)
  const rad = (tilt * Math.PI) / 180, dy = Math.sin(rad) * arm, dx = Math.cos(rad) * arm
  const drop = H - 54 - 130 - (w < 520 ? 0 : 20)
  const spring = { type: 'spring' as const, stiffness: 60, damping: 11 }
  const Pan = ({ items, color, side }: { items: string[]; color: string; side: -1 | 1 }) => (
    <motion.g initial={false} animate={{ x: cx + side * dx, y: py + side * dy }} transition={spring}>
      <path d={`M0 0 L${-pan / 2} ${drop} M0 0 L${pan / 2} ${drop}`} stroke="var(--color-faint)" strokeWidth="1.5" fill="none" />
      <path d={`M${-pan / 2 - 6} ${drop}H${pan / 2 + 6}`} stroke="var(--color-paper)" strokeWidth="4" strokeLinecap="round" />
      {items.map((t, i) => (
        <motion.g key={t} initial={{ y: drop - 160, opacity: 0 }} animate={{ y: drop - 4 - (i + 1) * (bh + 2), opacity: 1 }} transition={{ type: 'spring', stiffness: 120, damping: 15 }}>
          <rect x={-pan / 2 + 6} width={pan - 12} height={bh} rx="3" fill={color} />
          {w >= 520 && <text x="0" y="16" textAnchor="middle" fontSize="13" fontWeight="600" className="t-ui" fill="var(--color-ground)">{t}</text>}
        </motion.g>))}
    </motion.g>)
  return (
    <div ref={ref}>
      {w > 0 && <svg width={w} height={H} role="img" aria-label={`A scale. Capability on one side, ${added.length} of ${RESPONSIBILITIES.length} safeguards on the other. ${added.length === RESPONSIBILITIES.length ? 'It is level.' : 'It leans towards capability.'}`}>
        <path d={`M${cx} ${py}V${H - 14}M${cx - 60} ${H - 14}H${cx + 60}`} stroke="var(--color-paper)" strokeWidth="3" strokeLinecap="round" />
        <motion.line initial={false} animate={{ x1: cx - dx, y1: py - dy, x2: cx + dx, y2: py + dy }} transition={spring} stroke="var(--color-paper)" strokeWidth="5" strokeLinecap="round" />
        <circle cx={cx} cy={py} r="8" fill="var(--color-paper)" />
        <Pan side={-1} color="var(--color-machine)" items={CAPABILITIES_SCALE} />
        <Pan side={1} color="var(--color-human)" items={added.map((r) => r.safeguard)} />
      </svg>}
    </div>
  )
}

export default function Balance() {
  const [on, setOn] = useState<Set<string>>(new Set())
  const [open, setOpen] = useState<string | null>('hallucination')
  const toggle = (id: string) => setOn((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })
  const n = on.size, all = n === RESPONSIBILITIES.length
  return (
    <>
      <section id="balance" tabIndex={-1} className="chapter outline-none">
        <div className="wrap">
          <ChapterHead n={7} title="Beyond the breakthroughs" lead="Capability arrived on its own this year. Responsibility did not. Add safeguards to the scale and see how many it takes to level it." />
          <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,6fr)]">
            <div className="z-10 self-start bg-ground lg:sticky lg:top-20">
              <Scale on={on} />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="t-sub" aria-live="polite">{n === 0 ? 'Nothing holds the other side yet.' : all ? 'Level, for as long as people keep it so.' : `${n} of ${RESPONSIBILITIES.length} safeguards in place.`}</p>
                <button className="btn small" onClick={() => setOn(all ? new Set() : new Set(RESPONSIBILITIES.map((r) => r.id)))}>{all ? 'Clear the scale' : 'Add all ten'}</button>
              </div>
              <p className="t-ui mt-3 text-faint">A metaphor, not a model. The weights are illustrative.</p>
            </div>
            <ul>
              {RESPONSIBILITIES.map((r) => { const has = on.has(r.id), op = open === r.id; return (
                <li key={r.id} className="border-t border-line first:border-0">
                  <div className="flex items-center justify-between gap-4 py-3">
                    <button className="flex min-h-11 flex-1 items-center gap-3 text-left" aria-expanded={op} onClick={() => setOpen(op ? null : r.id)}>
                      <svg width="12" height="12" viewBox="0 0 12 12" className={`shrink-0 transition-transform ${op ? 'rotate-90' : ''}`} aria-hidden="true"><path d="m3 1 6 5-6 5" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg><span className="t-head">{r.issue}</span></button>
                    <button className={`t-ui min-h-11 rounded-full border px-4 font-semibold transition-colors ${has ? 'border-human bg-human text-ground' : 'border-line hover:border-human'}`} aria-pressed={has} onClick={() => { toggle(r.id); setOpen(r.id) }}>{r.safeguard}</button>
                  </div>
                  {op && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pb-6 pl-6"><ClaimText claim={r.claim} /><p className="mt-2 text-soft">{r.so}</p></motion.div>}
                </li>) })}
            </ul>
          </div>
        </div>
      </section>
      <Finale />
    </>
  )
}

/** The doorway again, seen from the other side: every thread returns to a person. */
function Finale() {
  const [ref, seen] = useInView<HTMLElement>('-25%')
  const touring = useApp((s) => s.touring)
  const [box, w] = useWidth<HTMLDivElement>()
  const ox = w > 900 ? 380 : 0 // on wide screens the door stands clear of the words
  const threads = Array.from({ length: 26 }, (_, i) => { const a = i / 25, x = 700 + ox + a * 180, sx = -300 + a * 2180; return `M${sx} ${-40 + Math.abs(a - 0.5) * 160} C ${sx * 0.6 + 320 + ox * 0.4} 260, ${x} 300, ${x} 470 S ${790 + ox} 640 ${790 + ox} 742` })
  return (
    <section id="finale" ref={ref} tabIndex={-1} aria-label="Closing message" className="relative w-full flex min-h-svh flex-col justify-end overflow-hidden outline-none">
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <defs><linearGradient id="door" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#93dbe7" stopOpacity=".08" /><stop offset="1" stopColor="#93dbe7" stopOpacity=".34" /></linearGradient></defs>
        <path d={`M${690 + ox} 560V150h200v410`} fill="url(#door)" stroke="#eeece4" strokeWidth="3" />
        {threads.map((d, i) => <motion.path key={i} d={d} fill="none" stroke="var(--color-machine)" strokeOpacity=".6" strokeWidth="1.4" initial={{ pathLength: 0 }} animate={{ pathLength: seen ? 1 : 0 }} transition={{ duration: 2.6, delay: i * 0.03, ease: [0.3, 0, 0.2, 1] }} />)}
        <motion.circle cx={790 + ox} cy="742" fill="var(--color-human)" initial={{ r: 0 }} animate={{ r: seen ? 13 : 0 }} transition={{ delay: 2.1, duration: 0.7 }} />
      </svg>
      <div ref={box} className="absolute inset-x-0 top-0 h-0" /><div className="absolute inset-0 bg-linear-to-t from-ground via-ground/75 via-45% to-transparent lg:hidden" /><div className="absolute inset-0 hidden bg-linear-to-r from-ground via-ground/70 via-45% to-transparent lg:block" />
      <div className={`wrap relative ${touring ? 'pb-56' : 'pb-[10vh]'}`}>
        <motion.p className="t-title max-w-[26ch] !text-[clamp(1.75rem,3.9vw,3.7rem)] !leading-[1.08]" initial={{ opacity: 0, y: 24 }} animate={{ opacity: seen ? 1 : 0, y: seen ? 0 : 24 }} transition={{ duration: 1.1, delay: 0.5 }}>{FINAL_MESSAGE}</motion.p>
        {!touring && <div className="mt-9 flex flex-wrap gap-3"><button className="btn solid" onClick={() => scrollToTarget('references')}>Check the evidence</button><button className="btn" onClick={() => scrollToTarget('threshold')}>Return to the beginning</button></div>}
      </div>
    </section>
  )
}
