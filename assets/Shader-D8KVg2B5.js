import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{St as t,g as n,l as r,u as i,xt as a}from"./index-CfFcvM1l.js";import{t as o}from"./ui-C3C233hE.js";var s=e(t(),1),c=a(),l=`precision highp float;
uniform vec2 R; uniform float T, A, B, C;
float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }
`,u=[{id:`syrup`,name:`Syrup in low light`,ask:`“Thick amber syrup folding over itself, lit from one side.”`,labels:[`Folds`,`Thickness`,`Light angle`],init:[2.2,1.6,.7],range:[[.8,5],[.3,3],[0,6.28]],body:`float surface(vec2 p){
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
}`},{id:`dunes`,name:`Dunes before dawn`,ask:`“Rows of dunes fading into mist, sun not yet up.”`,labels:[`Dune height`,`Mist`,`Dawn`],init:[.34,.6,.45],range:[[.1,.7],[.1,1],[0,1]],body:`void main(){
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
}`},{id:`ink`,name:`Ink in water`,ask:`“Two inks meeting in clear water, seen from above.”`,labels:[`Turbulence`,`Scale`,`Balance`],init:[2.6,1.5,.5],range:[[0,5],[.6,4],[.2,.8]],body:`void main(){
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
}`}];function d(){let[e,t]=s.useState(u[0]),[a,d]=s.useState(u[0].init),[f,p]=i(),m=n(e=>e.reduced),h=s.useRef(null),g=s.useRef(null),[_,v]=s.useState(!1),y=s.useRef(9);s.useEffect(()=>{let t=h.current.getContext(`webgl`,{preserveDrawingBuffer:!0});if(!t){v(!0);return}let n=t.createProgram();[`attribute vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`,l+e.body.replaceAll(`{A}`,`A`).replaceAll(`{B}`,`B`).replaceAll(`{C}`,`C`)].forEach((e,r)=>{let i=t.createShader(r?t.FRAGMENT_SHADER:t.VERTEX_SHADER);t.shaderSource(i,e),t.compileShader(i),t.getShaderParameter(i,t.COMPILE_STATUS)||console.error(t.getShaderInfoLog(i)),t.attachShader(n,i)}),t.linkProgram(n),t.useProgram(n),t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW);let r=t.getAttribLocation(n,`a`);return t.enableVertexAttribArray(r),t.vertexAttribPointer(r,2,t.FLOAT,!1,0,0),g.current={g:t,p:n},b(),()=>{t.deleteProgram(n),g.current=null}},[e]);let b=()=>{let e=h.current,t=g.current;if(!e||!t)return;let n=Math.min(900,Math.round(e.clientWidth*Math.min(1.25,devicePixelRatio))),r=Math.round(n*.6);e.width!==n&&(e.width=n,e.height=r,t.g.viewport(0,0,n,r));let i=e=>t.g.getUniformLocation(t.p,e);t.g.uniform2f(i(`R`),n,r),t.g.uniform1f(i(`T`),y.current),[`A`,`B`,`C`].forEach((e,n)=>t.g.uniform1f(i(e),a[n])),t.g.drawArrays(t.g.TRIANGLES,0,3)};r(p&&!m,e=>{y.current+=e,b()}),s.useEffect(b);let x=e.body.split(/(\{[ABC]\})/);return c.jsxs(`div`,{ref:f,children:[c.jsx(`canvas`,{ref:h,className:`aspect-[5/3] w-full rounded-t-2xl`,role:`img`,"aria-label":`Generated picture: ${e.name}`}),_&&c.jsx(`p`,{className:`p-6`,children:`This browser has WebGL switched off, so the picture cannot be drawn. The program below is still complete.`}),c.jsxs(`div`,{className:`p-5 sm:p-8`,children:[c.jsx(`div`,{className:`flex flex-wrap gap-2`,children:u.map(n=>c.jsx(`button`,{className:`btn small`,"aria-pressed":n===e,onClick:()=>{t(n),d(n.init)},children:n.name},n.id))}),c.jsx(`p`,{className:`t-lead mt-4 text-paper`,children:e.ask}),c.jsx(`div`,{className:`mt-4 grid gap-x-8 sm:grid-cols-3`,children:e.labels.map((t,n)=>c.jsx(o,{id:`sh${n}`,label:t,min:e.range[n][0],max:e.range[n][1],step:.01,value:a[n],show:a[n].toFixed(2),onChange:e=>d(a.map((t,r)=>r===n?e:t))},e.id+t))}),c.jsx(`h5`,{className:`t-ui mt-5 text-soft`,children:`The whole picture, as a program`}),c.jsx(`pre`,{tabIndex:0,className:`scroll-x mt-2 max-h-72 overflow-y-auto rounded-lg bg-raise p-4 font-mono text-[0.85rem] leading-relaxed text-soft`,children:x.map((e,t)=>{let n=`{A}{B}{C}`.indexOf(e)/3;return/^\{[ABC]\}$/.test(e)?c.jsx(`b`,{className:`rounded bg-paper px-1 text-ground`,children:a[n].toFixed(2)},t):e})})]})]})}export{d as default};