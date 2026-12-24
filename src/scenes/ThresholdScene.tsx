import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { rng } from '../lib/hooks'

/**
 * The exhibition's founding image. In front of the doorway, short loops leave a person and
 * come straight back (question, answer). Beyond it, long threads branch towards goals.
 */
const HUMAN = new THREE.Color('#ff7d5e')
const MACHINE = new THREE.Color('#6fd0e0')
const DOOR = { w: 8.4, h: 12.5 }

const VERT = /* glsl */ `
attribute float aT; attribute float aSeed; attribute float aSize; attribute vec3 aColor; attribute float aKind;
uniform float uTime; uniform float uPx; uniform float uOpen;
varying vec3 vColor; varying float vA;
void main(){
  vec4 mv = modelViewMatrix * vec4(position,1.0);
  float speed = aKind < 0.5 ? 0.42 : 0.075;
  float head = fract(uTime*speed + aSeed);
  float d = head - aT; d = d < 0.0 ? d + 1.0 : d;
  float pulse = exp(-d * (aKind < 0.5 ? 5.0 : 9.0));
  float base = aKind < 0.5 ? 0.17 : 0.16 + 0.16*uOpen;
  if (aKind > 1.5) { base = 1.0; pulse = 0.0; }
  float dist = -mv.z;
  float fog = smoothstep(95.0, 12.0, dist) * smoothstep(0.4, 3.0, dist);
  vA = (base + pulse*0.95) * fog;
  vColor = aColor;
  gl_PointSize = min(aSize * uPx * (1.0 + pulse*0.9) * 520.0 / max(dist, 1.0), 22.0*uPx);
  gl_Position = projectionMatrix * mv;
}`
const FRAG = /* glsl */ `
varying vec3 vColor; varying float vA;
void main(){ float r = length(gl_PointCoord-0.5); float a = smoothstep(0.5, 0.08, r); gl_FragColor = vec4(vColor, a*vA); }`

function build() {
  const r = rng(2026)
  const pos: number[] = [], t: number[] = [], seed: number[] = [], size: number[] = [], col: number[] = [], kind: number[] = []
  const c = new THREE.Color()
  const put = (p: THREE.Vector3, tt: number, s: number, sz: number, color: THREE.Color, k: number) => { pos.push(p.x, p.y, p.z); t.push(tt); seed.push(s); size.push(sz); col.push(color.r, color.g, color.b); kind.push(k) }

  // Before: 170 short loops.
  for (let i = 0; i < 170; i++) {
    const side = r() < 0.5 ? -1 : 1
    const a = new THREE.Vector3(side * (0.9 + r() * r() * 21), 0, 2 + r() * 33)
    const h = 0.7 + r() * 2.3, w = 0.5 + r() * 1.5, s = r(), ang = r() * Math.PI
    for (let j = 0; j <= 64; j++) {
      const u = j / 64, th = u * Math.PI * 2
      const p = new THREE.Vector3(a.x + Math.cos(ang) * Math.sin(th) * w * 0.55, h * (1 - Math.cos(th)) * 0.5, a.z - Math.sin(ang) * Math.sin(th) * w * 0.55)
      c.copy(HUMAN).lerp(MACHINE, Math.sin(u * Math.PI))
      put(p, u, s, 0.1, c, 0)
    }
    put(a, 0, 0, 0.42, HUMAN, 2)
  }
  // After: 34 long threads, each with branches that end at a goal.
  for (let i = 0; i < 34; i++) {
    const o = new THREE.Vector3((r() - 0.5) * 15, 0, -2 - r() * 9)
    const end = new THREE.Vector3((r() - 0.5) * 74, 3 + r() * 26, -62 - r() * 34)
    const mid = new THREE.Vector3(o.x * 1.4 + (r() - 0.5) * 9, 1 + r() * 7, -20 - r() * 12)
    const curve = new THREE.CatmullRomCurve3([o, new THREE.Vector3(o.x, 1.2 + r() * 2, o.z - 5), mid, end])
    const s = r()
    put(o, 0, 0, 0.55, HUMAN, 2)
    const N = 420
    for (let j = 0; j <= N; j++) { const u = j / N; c.copy(HUMAN).lerp(MACHINE, Math.min(1, u * 9)); put(curve.getPoint(u), u, s, 0.12, c, 1) }
    put(end, 1, 0, 0.85, MACHINE, 2)
    const B = 3 + Math.floor(r() * 4)
    for (let b = 0; b < B; b++) {
      const u0 = 0.16 + r() * 0.55, from = curve.getPoint(u0), dir = curve.getTangent(u0)
      const to = from.clone().addScaledVector(dir, 12 + r() * 24).add(new THREE.Vector3((r() - 0.5) * 26, (r() - 0.35) * 13, 0))
      to.y = Math.max(0.5, to.y)
      const bc = new THREE.CatmullRomCurve3([from, from.clone().addScaledVector(dir, 6), to])
      for (let j = 0; j <= 130; j++) { const u = j / 130; put(bc.getPoint(u), u0 + u * (1 - u0), s, 0.085, MACHINE, 1) }
      put(to, 1, 0, 0.36, MACHINE, 2)
    }
  }
  const g = new THREE.BufferGeometry()
  const f = (a: number[], n: number) => new THREE.Float32BufferAttribute(a, n)
  g.setAttribute('position', f(pos, 3)); g.setAttribute('aT', f(t, 1)); g.setAttribute('aSeed', f(seed, 1)); g.setAttribute('aSize', f(size, 1)); g.setAttribute('aColor', f(col, 3)); g.setAttribute('aKind', f(kind, 1))
  return g
}

const PLANE_V = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`
// Light standing in the doorway, and the light it throws on the floor.
const VEIL_F = `varying vec2 vUv; uniform float uA; void main(){ float x = abs(vUv.x-0.5)*2.0; float g = 0.20 + 0.55*pow(x, 5.0) + 0.35*pow(1.0-vUv.y, 3.0); gl_FragColor = vec4(vec3(0.60,0.84,0.88), g*uA); }`
const SPILL_F = `varying vec2 vUv; uniform float uA; void main(){ float d = 1.0-vUv.y; float half_ = 0.17 + d*0.30; float x = abs(vUv.x-0.5); float edge = smoothstep(half_, half_-0.02-d*0.10, x); float a = edge*pow(1.0-d, 1.7)*0.34; gl_FragColor = vec4(vec3(0.72,0.88,0.88), a*uA); }`

function World({ progress, reduced }: { progress: { current: number }; reduced: boolean }) {
  const geo = useMemo(build, [])
  const { size, viewport, camera, invalidate } = useThree()
  const mat = useRef<THREE.ShaderMaterial>(null)
  const veil = useRef<THREE.ShaderMaterial>(null)
  const spill = useRef<THREE.ShaderMaterial>(null)
  const eased = useRef(0)
  const uniforms = useMemo(() => ({ uTime: { value: 3 }, uPx: { value: 1 }, uOpen: { value: 0 } }), [])
  const uv = useMemo(() => ({ uA: { value: 1 } }), [])
  const us = useMemo(() => ({ uA: { value: 1 } }), [])
  useEffect(() => () => geo.dispose(), [geo])
  useEffect(() => {
    if (!reduced) return
    const on = () => invalidate()
    addEventListener('scroll', on, { passive: true }); on()
    return () => removeEventListener('scroll', on)
  }, [reduced, invalidate])

  useFrame(({ clock, pointer }, dt) => {
    let p = progress.current
    if (reduced) { p = p < 0.24 ? 0 : p < 0.68 ? 0.42 : 1; eased.current = p } else eased.current += (p - eased.current) * Math.min(1, dt * 5)
    const e = eased.current
    const wide = size.width > 820
    const z = 31 - 45 * Math.pow(e, 1.25)
    const open = THREE.MathUtils.smoothstep(e, 0.45, 0.85)
    camera.position.set((reduced ? 0 : pointer.x * 0.5), 2.7 + open * 1.4 + (reduced ? 0 : pointer.y * 0.2), z)
    const away = (wide ? -9.5 : 0) * (1 - THREE.MathUtils.smoothstep(e, 0.05, 0.6))
    camera.lookAt(away, wide ? 4.2 + open * 3 : 1.8 + open * 6, z - 31)
    if (mat.current) { const u = mat.current.uniforms; if (!reduced) u.uTime.value = 3 + clock.elapsedTime; u.uPx.value = viewport.dpr * Math.min(1.25, size.height / 800); u.uOpen.value = open }
    const fade = 1 - THREE.MathUtils.smoothstep(e, 0.52, 0.7)
    if (veil.current) veil.current.uniforms.uA.value = fade
    if (spill.current) spill.current.uniforms.uA.value = fade
  })

  const bar = (key: string, x: number, y: number, w: number, h: number) => <mesh key={key} position={[x, y, 0]}><boxGeometry args={[w, h, 0.1]} /><meshBasicMaterial color="#f4f1e6" toneMapped={false} /></mesh>
  return (
    <>
      <points geometry={geo} frustumCulled={false}><shaderMaterial ref={mat} vertexShader={VERT} fragmentShader={FRAG} uniforms={uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} /></points>
      {bar('l', -DOOR.w / 2, DOOR.h / 2, 0.11, DOOR.h)}{bar('r', DOOR.w / 2, DOOR.h / 2, 0.11, DOOR.h)}{bar('t', 0, DOOR.h, DOOR.w + 0.11, 0.11)}
      <mesh position={[0, DOOR.h / 2, -0.05]}><planeGeometry args={[DOOR.w, DOOR.h]} /><shaderMaterial ref={veil} vertexShader={PLANE_V} fragmentShader={VEIL_F} uniforms={uv} transparent depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 14]}><planeGeometry args={[25, 28]} /><shaderMaterial ref={spill} vertexShader={PLANE_V} fragmentShader={SPILL_F} uniforms={us} transparent depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
    </>
  )
}

export default function ThresholdScene({ progress, active, reduced }: { progress: { current: number }; active: boolean; reduced: boolean }) {
  return (
    <Canvas frameloop={!active ? 'never' : reduced ? 'demand' : 'always'} dpr={[1, 1.75]} camera={{ fov: 52, near: 0.1, far: 140, position: [0, 2.7, 31] }} gl={{ antialias: true, powerPreference: 'high-performance' }} aria-hidden="true">
      <color attach="background" args={['#0a1113']} />
      <World progress={progress} reduced={reduced} />
    </Canvas>
  )
}
