export function Slider({ id, label, value, min, max, step = 1, onChange, show }: { id: string; label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; show?: string }) {
  return (
    <div><label htmlFor={id} className="t-ui flex justify-between gap-3"><span>{label}</span><b className="num font-semibold">{show ?? value}</b></label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} /></div>
  )
}
export const Stat = ({ v, l }: { v: React.ReactNode; l: string }) => <div><div className="t-head num">{v}</div><div className="t-ui text-soft">{l}</div></div>
