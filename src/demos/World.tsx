import { Canvas, useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useInView } from '../lib/hooks'
import { hasWebGL } from '../lib/webgl'
import { useApp } from '../state/store'

/** Ordinary procedural graphics. There is no AI model here, and the interface says so. */
interface Preset { id: string; name: string; sky: string; fog: string; low: string; high: string; sun: string; amp: number; water: string | null; prop: 'tree' | 'rock' | 'pillar'; propColor: string; wind: number }
const PRESETS: Preset[] = [
  { id: 'coast', name: 'A volcanic coast at dusk', sky: '#e0876a', fog: '#c97b66', low: '#1c1f24', high: '#5a4a48', sun: '#ffd0a0', amp: 1.0, water: '#3c5a66', prop: 'rock', propColor: '#17181c', wind: 420 },
  { id: 'snow', name: 'A pine valley under snow', sky: '#b9ced6', fog: '#c5d6db', low: '#dfe8ea', high: '#ffffff', sun: '#fff6e6', amp: 1.35, water: null, prop: 'tree', propColor: '#2c4a45', wind: 760 },
  { id: 'ruin', name: 'Ruined columns in a red desert', sky: '#efc08c', fog: '#e2a877', low: '#a34b2c', high: '#d98a52', sun: '#fff0cc', amp: 0.55, water: null, prop: 'pillar', propColor: '#e9d5b4', wind: 300 },
]
const hash = (x: number, y: number, s: number) => { const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n) }
const noise = (x: number, y: number, s: number) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (hash(i, j, s) * (1 - f) + hash(i + 1, j, s) * f) * (1 - g) + (hash(i, j + 1, s) * (1 - f) + hash(i + 1, j + 1, s) * f) * g }
const height = (x: number, z: number, p: Preset, s: number) => { const b = noise(x * 0.028, z * 0.028, s) * 15 + noise(x * 0.09, z * 0.09, s + 3) * 3.2 + noise(x * 0.3, z * 0.3, s + 9) * 0.5; return (b - 9.2) * p.amp }
const ground = (x: number, z: number, p: Preset, s: number) => p.water ? Math.max(height(x, z, p, s), -1.6) : height(x, z, p, s)
const SIZE = 170, SEG = 120, MEMORY = 60

type Ctl = { keys: Set<string>; yaw: number; pitch: number; x: number; z: number; push: number; turn: number }

function Land({ p, seed, ctl, stones, active }: { p: Preset; seed: number; ctl: React.RefObject<Ctl>; stones: [number, number][]; active: boolean }) {
  const mesh = useRef<THREE.Mesh>(null), props = useRef<THREE.InstancedMesh>(null)
  const last = useRef<[number, number, number]>([1e9, 1e9, -1])
  const geo = useMemo(() => { const g = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG).rotateX(-Math.PI / 2); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)); return g }, [])
  const propGeo = useMemo(() => p.prop === 'tree' ? new THREE.ConeGeometry(1.2, 5.4, 7).translate(0, 2.6, 0) : p.prop === 'rock' ? new THREE.DodecahedronGeometry(1.2, 0) : new THREE.CylinderGeometry(0.62, 0.75, 7, 10).translate(0, 3.2, 0), [p])
  useEffect(() => () => { geo.dispose() }, [geo])
  useEffect(() => () => { propGeo.dispose() }, [propGeo])
  const rebuild = (cx: number, cz: number) => {
    const pos = geo.attributes.position, col = geo.attributes.color, a = new THREE.Color(p.low), b = new THREE.Color(p.high), c = new THREE.Color(), step = SIZE / SEG
    for (let i = 0; i < pos.count; i++) { const gx = (i % (SEG + 1)) * step - SIZE / 2 + cx, gz = Math.floor(i / (SEG + 1)) * step - SIZE / 2 + cz; const h = height(gx, gz, p, seed); pos.setXYZ(i, gx, h, gz); c.copy(a).lerp(b, THREE.MathUtils.clamp(h / (7 * p.amp) + 0.35 + (hash(Math.round(gx), Math.round(gz), 1) - 0.5) * 0.14, 0, 1)); col.setXYZ(i, c.r, c.g, c.b) }
    pos.needsUpdate = col.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere()
    const im = props.current; if (!im) return
    const m = new THREE.Object3D(); let n = 0; const cell = 9, R = 8
    for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) { const gx = Math.round(cx / cell) + i, gz = Math.round(cz / cell) + j; const q = hash(gx, gz, seed + 20); if (q > (p.prop === 'tree' ? 0.72 : 0.3)) continue; const x = (gx + hash(gx, gz, 5) * 0.8) * cell, z = (gz + hash(gx, gz, 6) * 0.8) * cell, h = height(x, z, p, seed); if (p.water && h < -1) continue; const s = 0.55 + hash(gx, gz, 8) * 1.1; m.position.set(x, h - 0.2, z); m.scale.set(s, p.prop === 'pillar' ? s * (0.25 + hash(gx, gz, 9)) : s, s); m.rotation.set(p.prop === 'tree' ? 0 : (hash(gx, gz, 10) - 0.5) * 0.3, q * 20, 0); m.updateMatrix(); im.setMatrixAt(n++, m.matrix) }
    im.count = n; im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere()
  }
  useFrame(({ camera }, dt) => {
    const c = ctl.current; if (!c) return
    const d = Math.min(dt, 0.05), k = c.keys
    if (active) {
      const f = (k.has('ArrowUp') || k.has('w') ? 1 : 0) - (k.has('ArrowDown') || k.has('s') ? 1 : 0) + c.push
      const t = (k.has('ArrowLeft') || k.has('a') ? 1 : 0) - (k.has('ArrowRight') || k.has('d') ? 1 : 0) + c.turn
      c.yaw += t * d * 1.25; c.x -= Math.sin(c.yaw) * f * d * 8; c.z -= Math.cos(c.yaw) * f * d * 8
    }
    const l = last.current
    if (Math.hypot(c.x - l[0], c.z - l[1]) > 12 || l[2] !== seed + p.amp) { const q = SIZE / SEG; last.current = [c.x, c.z, seed + p.amp]; rebuild(Math.round(c.x / q) * q, Math.round(c.z / q) * q) }
    const y = ground(c.x, c.z, p, seed) + 2.6
    camera.position.set(c.x, THREE.MathUtils.lerp(camera.position.y, y, Math.min(1, d * 7 + (Math.abs(camera.position.y - y) > 9 ? 1 : 0))), c.z)
    camera.rotation.set(c.pitch, c.yaw, 0, 'YXZ')
  })
  return (
    <>
      <mesh ref={mesh} geometry={geo} frustumCulled={false}><meshStandardMaterial vertexColors roughness={0.95} flatShading /></mesh>
      <instancedMesh key={p.id} ref={props} args={[propGeo, undefined, 320]} frustumCulled={false}><meshStandardMaterial color={p.propColor} roughness={0.9} flatShading /></instancedMesh>
      {p.water && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.7, 0]}><planeGeometry args={[3000, 3000]} /><meshStandardMaterial color={p.water} roughness={0.25} metalness={0.3} /></mesh>}
      {stones.map(([x, z], i) => <mesh key={i} position={[x, ground(x, z, p, seed) + 0.9, z]}><octahedronGeometry args={[0.8, 0]} /><meshBasicMaterial color="#ff6a48" toneMapped={false} fog={false} /></mesh>)}
    </>
  )
}

export default function World() {
  const [p, setP] = useState(PRESETS[0])
  const [seed, setSeed] = useState(4)
  const [left, setLeft] = useState(MEMORY)
  const [stones, setStones] = useState<[number, number][]>([])
  const [msg, setMsg] = useState('Walk with the arrow keys or the buttons. Leave a marker, then see how long the world remembers it.')
  const [sound, setSound] = useState(false)
  const [started, setStarted] = useState(false)
  const [box, inView] = useInView<HTMLDivElement>('0px')
  const reduced = useApp((s) => s.reduced)
  const ctl = useRef<Ctl>({ keys: new Set(), yaw: 0.6, pitch: -0.06, x: 0, z: 0, push: 0, turn: 0 })
  const audio = useRef<{ ctx: AudioContext; f: BiquadFilterNode; g: GainNode } | null>(null)

  const forget = () => { setSeed((s) => s + 1); setStones([]); setLeft(MEMORY); setMsg('A minute has passed. The world has drifted: the ground has changed and your markers are gone.') }
  useEffect(() => { if (!started || !inView) return; const id = setInterval(() => setLeft((l) => l - 1), 1000); return () => clearInterval(id) }, [started, inView])
  useEffect(() => { if (left <= 0) forget() }, [left])
  useEffect(() => {
    const a = audio.current
    if (!sound || !inView) { a?.g.gain.setTargetAtTime(0, a.ctx.currentTime, 0.2); return }
    if (!a) {
      const ctx = new AudioContext(), buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), d = buf.getChannelData(0); let b = 0
      for (let i = 0; i < d.length; i++) { b = b * 0.985 + (Math.random() * 2 - 1) * 0.12; d[i] = b }
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.7; const g = ctx.createGain(); g.gain.value = 0
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.13; lg.gain.value = 130; lfo.connect(lg).connect(f.frequency); lfo.start()
      src.connect(f).connect(g).connect(ctx.destination); src.start(); audio.current = { ctx, f, g }
    }
    const n = audio.current!; void n.ctx.resume(); n.f.frequency.setTargetAtTime(p.wind, n.ctx.currentTime, 0.3); n.g.gain.setTargetAtTime(0.5, n.ctx.currentTime, 0.4)
  }, [sound, p, inView])
  useEffect(() => () => { void audio.current?.ctx.close() }, [])

  const hold = (k: 'push' | 'turn', v: number) => ({
    onPointerDown: (e: React.PointerEvent) => { e.currentTarget.setPointerCapture(e.pointerId); ctl.current[k] = v; setStarted(true) }, onPointerUp: () => { ctl.current[k] = 0 }, onPointerCancel: () => { ctl.current[k] = 0 },
    onKeyDown: (e: React.KeyboardEvent) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { ctl.current[k] = v; setStarted(true) } }, onKeyUp: () => { ctl.current[k] = 0 }, onBlur: () => { ctl.current[k] = 0 },
  })
  const key = (e: React.KeyboardEvent) => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(k)) { e.preventDefault(); ctl.current.keys.add(k); setStarted(true) } }
  const drag = useRef<[number, number] | null>(null)
  return (
    <div ref={box}>
      <div data-keys tabIndex={0} role="application" aria-label="Walkable landscape. Use the arrow keys to move." className="relative aspect-[16/10] w-full touch-pan-y overflow-hidden rounded-t-2xl" style={{ background: `linear-gradient(${p.sky} 8%, ${p.fog} 47%)`, cursor: 'grab' }}
        onKeyDown={key} onKeyUp={(e) => ctl.current.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key)} onBlur={() => ctl.current.keys.clear()}
        onPointerDown={(e) => { drag.current = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture(e.pointerId) }} onPointerMove={(e) => { if (!drag.current) return; const c = ctl.current; c.yaw += (e.clientX - drag.current[0]) * 0.004; c.pitch = Math.max(-0.5, Math.min(0.5, c.pitch + (e.clientY - drag.current[1]) * 0.003)); drag.current = [e.clientX, e.clientY] }} onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }}>
        {hasWebGL() ? <Canvas dpr={[1, 1.5]} frameloop={inView ? 'always' : 'never'} camera={{ fov: 62, near: 0.1, far: 260 }}>
          <fog attach="fog" args={[p.fog, 12, 82]} /><hemisphereLight args={[p.sky, p.low, 1.5]} /><directionalLight color={p.sun} intensity={2.6} position={[-40, 26, -50]} />
          <Land p={p} seed={seed} ctl={ctl} stones={stones} active={inView} />
        </Canvas> : <p className="p-6 text-ground">This room needs WebGL, which is switched off in this browser.</p>}
        <p className="t-ui pointer-events-none absolute left-3 top-3 rounded bg-ground px-2.5 py-1">Procedural graphics, not Genie 4</p>
      </div>
      <div className="p-5 sm:p-8">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Describe a world">{PRESETS.map((x) => <button key={x.id} className="btn small" aria-pressed={x === p} onClick={() => { setP(x); setSeed((s) => s + 10); setStones([]); setLeft(MEMORY); setMsg(`${x.name}.`) }}>{x.name}</button>)}</div>
        <div className="mt-5 flex flex-wrap gap-2"><button className="btn" {...hold('turn', 1)}>Turn left</button><button className="btn solid" {...hold('push', 1)}>Walk</button><button className="btn" {...hold('turn', -1)}>Turn right</button>
          <button className="btn" onClick={() => { const c = ctl.current; setStarted(true); setStones((s) => [...s.slice(-11), [c.x - Math.sin(c.yaw) * 7, c.z - Math.cos(c.yaw) * 7]]); setMsg('Marker placed. It will be there if you come back in time.') }}>Leave a marker</button><button className="btn" aria-pressed={sound} onClick={() => setSound(!sound)}>Wind sound</button></div>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2"><div className="min-w-52 flex-1"><p className="t-ui flex justify-between"><span>The world remembers for</span><b className="num">{Math.floor(left / 60)}:{String(Math.max(0, left % 60)).padStart(2, '0')}</b></p><div className="mt-2 h-2 rounded-full bg-lift"><div className="h-full rounded-full bg-machine" style={{ width: `${(left / MEMORY) * 100}%`, transition: reduced ? 'none' : 'width 1s linear' }} /></div></div><button className="btn small" onClick={forget}>Skip to the end</button></div>
        <p className="mt-3 text-[1.02rem]" aria-live="polite">{msg}</p>
      </div>
    </div>
  )
}
