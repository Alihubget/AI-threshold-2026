import { useEffect, useRef, useState } from 'react'
import { useFrameLoop, useInView } from '../lib/hooks'
import { useApp } from '../state/store'
import { Slider } from './ui'

const HEAD = `precision highp float;
uniform vec2 R; uniform float T, A, B, C;
float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }
`
type Brief = { id: string; name: string; ask: string; labels: [string, string, string]; init: [number, number, number]; range: [number, number][]; body: string }
const BRIEFS: Brief[] = [
  { id: 'syrup', name: 'Syrup in low light', ask: '“Thick amber syrup folding over itself, lit from one side.”', labels: ['Folds', 'Thickness', 'Light angle'], init: [2.2, 1.6, 0.7], range: [[0.8, 5], [0.3, 3], [0, 6.28]],
    body: `float surface(vec2 p){
  vec2 q = vec2(fbm(p + T*.06), fbm(p + 5.2));
  return fbm(p + {B}*q - vec2(0., T*.10));
}
void main(){
  vec2 p = (gl_FragCoord.xy*2. - R)/R.y * {A};
  float e = .02, s = surface(p);
  vec3 N = normalize(vec3(s - surface(p+vec2(e,0)),
                          s - surface(p+vec2(0,e)), e*.55));
  vec3 L = normalize(vec3(cos({C}), sin({C}), .75));
  float d = max(dot(N,L), 0.);
  float shine = pow(max(reflect(-L,N).z, 0.), 42.);
  vec3 amber = mix(vec3(.10,.025,.01), vec3(.95,.48,.11), s*s*1.7);
  gl_FragColor = vec4(amber*(.22 + d) + shine*.85, 1.);
}` },
  { id: 'dunes', name: 'Dunes before dawn', ask: '“Rows of dunes fading into mist, sun not yet up.”', labels: ['Dune height', 'Mist', 'Dawn'], init: [0.34, 0.6, 0.45], range: [[0.1, 0.7], [0.1, 1], [0, 1]],
    body: `void main(){
  vec2 u = gl_FragCoord.xy/R.y;
  vec3 night = vec3(.03,.07,.10);
  vec3 dawn  = mix(vec3(.16,.27,.32), vec3(.98,.52,.33), {C});
  vec3 col = mix(dawn, night, smoothstep(.35, 1., u.y));
  for (float i=0.; i<8.; i++){
    float z = i/7.;                       // far to near
    float x = u.x*(1.+z*2.) + i*7.3 + T*.012*(1.+z*3.);
    float crest = .62 - z*.55 + {A}*(1.-abs(2.*fbm(vec2(x,i))-1.))*.42;
    float side = fbm(vec2(x*3., u.y*9. + i));
    vec3 sand = mix(dawn, vec3(.02,.035,.045), mix(z, 1., 1.-{B}) );
    sand += .05*side*(1.-z);
    col = mix(col, sand, smoothstep(.003, -.003, u.y - crest));
  }
  gl_FragColor = vec4(col, 1.);
}` },
  { id: 'ink', name: 'Ink in water', ask: '“Two inks meeting in clear water, seen from above.”', labels: ['Turbulence', 'Scale', 'Balance'], init: [2.6, 1.5, 0.5], range: [[0, 5], [0.6, 4], [0.2, 0.8]],
    body: `void main(){
  vec2 p = (gl_FragCoord.xy*2. - R)/R.y * {B};
  vec2 q = vec2(fbm(p + T*.07), fbm(p + vec2(3.1,T*.05)));
  vec2 r = vec2(fbm(p + {A}*q + 1.7), fbm(p + {A}*q + 8.3));
  float a = smoothstep({C}, {C}+.32, fbm(p + {A}*r));
  float b = smoothstep(.45, .85, length(r)*.9);
  vec3 water = vec3(.90,.91,.87);
  vec3 col = mix(water, vec3(.06,.38,.45), b);
  col = mix(col, vec3(.93,.36,.24), a*(1.-b*.5));
  col *= .86 + .28*fbm(p*3. + r*4.);
  gl_FragColor = vec4(col, 1.);
}` },
]

export default function Shader() {
  const [b, setB] = useState(BRIEFS[0])
  const [v, setV] = useState<number[]>(BRIEFS[0].init)
  const [box, inView] = useInView<HTMLDivElement>()
  const reduced = useApp((s) => s.reduced)
  const cv = useRef<HTMLCanvasElement>(null)
  const gl = useRef<{ g: WebGLRenderingContext; p: WebGLProgram } | null>(null)
  const [bad, setBad] = useState(false)
  const t = useRef(9)
  useEffect(() => {
    const g = cv.current!.getContext('webgl', { preserveDrawingBuffer: true })
    if (!g) { setBad(true); return }
    const p = g.createProgram()!
    const src = [`attribute vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`, HEAD + b.body.replaceAll('{A}', 'A').replaceAll('{B}', 'B').replaceAll('{C}', 'C')]
    src.forEach((s, i) => { const sh = g.createShader(i ? g.FRAGMENT_SHADER : g.VERTEX_SHADER)!; g.shaderSource(sh, s); g.compileShader(sh); if (!g.getShaderParameter(sh, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(sh)); g.attachShader(p, sh) })
    g.linkProgram(p); g.useProgram(p)
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW)
    const l = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0)
    gl.current = { g, p }; draw()
    return () => { g.deleteProgram(p); gl.current = null }
  }, [b])
  const draw = () => {
    const c = cv.current, G = gl.current; if (!c || !G) return
    const w = Math.min(900, Math.round(c.clientWidth * Math.min(1.25, devicePixelRatio))), h = Math.round(w * 0.6)
    if (c.width !== w) { c.width = w; c.height = h; G.g.viewport(0, 0, w, h) }
    const u = (n: string) => G.g.getUniformLocation(G.p, n)
    G.g.uniform2f(u('R'), w, h); G.g.uniform1f(u('T'), t.current); (['A', 'B', 'C'] as const).forEach((n, i) => G.g.uniform1f(u(n), v[i])); G.g.drawArrays(G.g.TRIANGLES, 0, 3)
  }
  useFrameLoop(inView && !reduced, (dt) => { t.current += dt; draw() })
  useEffect(draw)
  const parts = b.body.split(/(\{[ABC]\})/)
  return (
    <div ref={box}>
      <canvas ref={cv} className="aspect-[5/3] w-full rounded-t-2xl" role="img" aria-label={`Generated picture: ${b.name}`} />
      {bad && <p className="p-6">This browser has WebGL switched off, so the picture cannot be drawn. The program below is still complete.</p>}
      <div className="p-5 sm:p-8">
        <div className="flex flex-wrap gap-2">{BRIEFS.map((x) => <button key={x.id} className="btn small" aria-pressed={x === b} onClick={() => { setB(x); setV(x.init) }}>{x.name}</button>)}</div>
        <p className="t-lead mt-4 text-paper">{b.ask}</p>
        <div className="mt-4 grid gap-x-8 sm:grid-cols-3">{b.labels.map((l, i) => <Slider key={b.id + l} id={`sh${i}`} label={l} min={b.range[i][0]} max={b.range[i][1]} step={0.01} value={v[i]} show={v[i].toFixed(2)} onChange={(x) => setV(v.map((y, j) => (j === i ? x : y)))} />)}</div>
        <h5 className="t-ui mt-5 text-soft">The whole picture, as a program</h5>
        <pre tabIndex={0} className="scroll-x mt-2 max-h-72 overflow-y-auto rounded-lg bg-raise p-4 font-mono text-[0.85rem] leading-relaxed text-soft">{parts.map((p, i) => { const k = '{A}{B}{C}'.indexOf(p) / 3; return /^\{[ABC]\}$/.test(p) ? <b key={i} className="rounded bg-paper px-1 text-ground">{v[k].toFixed(2)}</b> : p })}</pre>
      </div>
    </div>
  )
}
