import { bind, move, mul, type Program, texture, turn } from './gl'

// Berkay's V8, drawn as the rest of the site is drawn: flat colours in three hard steps, and a line where two pieces meet. This is the only
// place that says how it looks. The start page draws it live, and design/tools/engine_draw.mjs makes every film and picture of it with this same code.
type Vec = [number, number]
type Vec3 = [number, number, number]
type Tones = [light: string, middle: string, dark: string]

// What a piece is decides its colour, everywhere. In the order of ROLES in design/tools/engine_bake.py.
const CREAM: Tones = ['#fff6e8', '#ffe3bd', '#f0bd84'], PEACH: Tones = ['#ffe3bd', '#ffc98a', '#e59a4e'], ORANGE: Tones = ['#ffb765', '#e8730c', '#a94a05'], RUST: Tones = ['#d4561a', '#a83a0c', '#742305']
const VIOLET: Tones = ['#4a3a86', '#35245f', '#271848'], DARK: Tones = ['#35245f', '#271848', '#1b0f35']
export const COLOURS: Record<string, Tones> = {
  cover: CREAM, // the covers and the intake are what stands before the violet letters: never violet
  intake: RUST,
  head: PEACH,
  block: VIOLET,
  crank: CREAM,
  piston: ORANGE,
  belt: ORANGE,
  sump: DARK,
  exhaust: RUST,
  rubber: DARK,
  steel: PEACH,
  accent: ORANGE,
  mark: ORANGE,
  hole: DARK,
  coil: DARK, // the wire of a valve spring
  weight: VIOLET, // the crankshaft's own
}
export const INK = '#1b0f35' // every line
export const LINE = 1.5, OUTLINE = 2.6 // points on the screen: between two pieces, and round the whole engine
export const SMALL = 7 // a piece that is less wide than this, in points, has no line of its own

const LIGHT = [0.12, 0.86, -0.5], STEPS = [0.6, 0.02]

const PIECES_VS = `
layout(location=0) in vec3 pos; layout(location=1) in vec3 nor; layout(location=2) in uint piece; layout(location=3) in uint role;
uniform mat4 vp,model,part; uniform float scale,points; out vec3 N; out float far; flat out uvec2 what;
void main(){ vec4 w=model*part*vec4(pos*scale,1); N=mat3(part)*nor; gl_Position=vp*w; far=-w.z;
  float wide=.002*exp2(float(piece>>11u)*.25)*points; if(role==${Object.keys(COLOURS).indexOf('coil')}u&&wide<${SMALL.toFixed(1)}) gl_Position=vec4(2,2,2,1); what=uvec2((piece&2047u)|(wide<${SMALL.toFixed(1)}?2048u:0u),role); }`
const PIECES_FS = `
in vec3 N; in float far; flat in uvec2 what; layout(location=0) out vec4 o; layout(location=1) out uvec4 id; uniform vec4 tones[${Object.keys(COLOURS).length * 3}]; uniform vec4 light; uniform vec2 steps;
void main(){ float l=dot(normalize(N),light.xyz), w=max(fwidth(l)*.7,.004); int r=int(what.y)*3;
  vec3 c=mix(tones[r+2].rgb,tones[r+1].rgb,smoothstep(-w,w,l-steps.y)); c=mix(c,tones[r].rgb,smoothstep(-w,w,l-steps.x));
  o=vec4(c,1); id=uvec4(what.x,uint(clamp(far*.25+.5,0.,1.)*65535.),0u,0u); }`

// The pieces are drawn finer than the screen (`finer` in lines()). Every pixel of the screen asks which piece is at 24 places round it, out to
// half the outline, and the 8 nearest of them reach half a line. The share that is another piece says how much of a line the pixel has.
const DISC = Array.from({ length: 24 }, (_, i) => [Math.sqrt((i + 0.5) / 24), i * 2.39996]).map(([r, a]) => `vec2(${(r! * Math.cos(a!)).toFixed(4)},${(r! * Math.sin(a!)).toFixed(4)})`).join(',')
const INK_FS = `in vec2 px; out vec4 o; uniform sampler2D colour; uniform highp usampler2D ids; uniform vec3 ink; uniform vec2 reach,gain; uniform float finer,gap;
const vec2 D[24]=vec2[24](${DISC});
uvec2 at(vec2 p){ return texelFetch(ids,clamp(ivec2(p),ivec2(0),textureSize(ids,0)-1),0).xy; }
void main(){ vec2 g=gl_FragCoord.xy*finer; uvec2 c=at(g); float line=0.,edge=0.; bool body=c.x!=0u, loud=(c.x&2048u)==0u, mixed=false; vec2 from=g;
  bool still=true; // nothing else near: most of the picture is done with a third of the questions
  for(int i=16;i<24;i++){ uvec2 s=at(g+D[i]*reach.y); if(s.x!=c.x||abs(float(s.y)-float(c.y))>gap*.5) still=false; }
  if(still){ o=vec4(texelFetch(colour,ivec2(g),0).rgb,body?1.:0.); return; }
  for(int i=0;i<24;i++){ vec2 d=D[i]*reach.y; uvec2 s=at(g+d); if((s.x!=0u)!=body){ edge++; if(!body) from=g+d; }
    if(i<8&&body){ d=D[i]*1.732*reach.x; s=at(g+d); if(s.x!=c.x){ mixed=true; if(s.x!=0u&&loud&&(s.x&2048u)==0u) line++; }
      else if(loud){ uvec2 b=at(g-d); if(b.x==c.x&&abs(float(s.y)+float(b.y)-2.*float(c.y))>gap) line++; } } }
  vec2 one=1./vec2(textureSize(colour,0)); vec3 col=texelFetch(colour,ivec2(from),0).rgb;
  if(body&&(mixed||finer>1.)){ col=vec3(0); float n=0.; for(int i=0;i<4;i++){ vec4 t=texture(colour,(g+finer*vec2(i<2?-.25:.25,(i&1)==0?-.25:.25))*one); col+=t.rgb; n+=t.a; } col/=n; }
  float out_=min(edge/24.*gain.y,1.); o=vec4(mix(col,ink,body?max(out_,min(line/8.*gain.x,1.)):1.),body?1.:out_); }`
export const SHADERS = { pieces: [PIECES_VS, PIECES_FS], ink: INK_FS } as const

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
export type Part = { vao: WebGLVertexArrayObject; n: number; kind: string; id: number }
export type Engine = { scale: number; parts: Part[] }
type GL = WebGL2RenderingContext

export async function read(gl: GL, info: { scale: number; groups: { name: string; v: number; i: number }[] }, data: ArrayBuffer, breathe: () => Promise<void>): Promise<Engine> {
  const parts: Part[] = []
  let off = 0
  const buffer = (kind: number, bytes: Uint8Array<ArrayBuffer>) => { gl.bindBuffer(kind, gl.createBuffer()); gl.bufferData(kind, bytes, gl.STATIC_DRAW); off += bytes.length }
  for (const g of info.groups) {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao)
    buffer(gl.ARRAY_BUFFER, new Uint8Array(data, off, g.v * 12))
    for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(0, 3, gl.SHORT, true, 12, 0); gl.vertexAttribIPointer(2, 1, gl.UNSIGNED_SHORT, 12, 6); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 12, 8); gl.vertexAttribIPointer(3, 1, gl.UNSIGNED_BYTE, 12, 11)
    buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(data, off, g.i * 2))
    const [kind, n] = g.name.split(':')
    parts.push({ vao, n: g.i, kind: kind!, id: Number(n ?? 0) })
    await breathe()
  }
  return { scale: info.scale, parts }
}

// ---- how it moves
export const ORDER = [1, 8, 4, 3, 6, 5, 7, 2], R0 = 0.043, ROD = 0.143
const rad = Math.PI / 180
export function piston(crank: number, id: number) { // the slider-crank from his own engine.ts
  const bank = (id % 2 ? -1 : 1) * Math.PI / 4, a = (((crank - ORDER.indexOf(id) * 90 + 360) % 720) + 720) % 720 * rad
  const u: Vec = [Math.sin(bank), Math.cos(bank)], n: Vec = [Math.cos(bank), -Math.sin(bank)]
  return { u, pin: [R0 * (u[0] * Math.cos(a) - n[0] * Math.sin(a)), R0 * (u[1] * Math.cos(a) - n[1] * Math.sin(a))] as Vec, d: R0 * Math.cos(a) + Math.sqrt(ROD ** 2 - R0 ** 2 * Math.sin(a) ** 2) }
}
export function partMatrix({ kind, id }: Part, crank: number, e: number) {
  const q = Math.SQRT1_2
  if (kind === 'crank') return turn('z', crank * rad)
  if (kind === 'flywheel') return mul(move(0, 0, 0.16 * e), turn('z', crank * rad))
  if (kind === 'piston') { const a = piston(0, id), b = piston(crank, id); return move(b.u[0] * (b.d - a.d), b.u[1] * (b.d - a.d), 0) }
  if (kind === 'rod') {
    const a = piston(0, id), b = piston(crank, id), ang = (k: typeof a) => Math.atan2(k.u[1] * k.d - k.pin[1], k.u[0] * k.d - k.pin[0])
    return mul(move(b.pin[0], b.pin[1], 0), mul(turn('z', ang(b) - ang(a)), move(-a.pin[0], -a.pin[1], 0)))
  }
  // how far each group moves when the engine opens, also his own numbers
  const apart: Record<string, Vec3> = { block: [0, 0.115, 0], bearings: [0, -0.075, 0], pan: [0, -0.19, 0], heads: [id * q * 0.12, 0.15 + q * 0.12, 0], valves: id ? [id * q * 0.17, 0.18 + q * 0.17, 0] : [0, 0.05, 0],
    covers: [id * q * 0.23, 0.25 + q * 0.23, 0], intake: [0, 0.39, 0], exhaust: [id * 0.19, 0, 0], timing: [0, 0, -0.16] }
  const [x, y, z] = apart[kind] ?? [0, 0, 0]
  return move(x * e, y * e, z * e)
}

// ---- drawing: first which piece is where and its flat colour, then the lines. `points` is how many points on the screen one metre of the engine is.
export type View = { vp: Float32Array; model: Float32Array; points: number; crank: number; open: number; only?: (p: Part) => boolean }
export function painter(gl: GL, pieces: Program, ink: Program, colours = COLOURS) {
  const colour = texture(gl), ids = texture(gl, gl.NEAREST), z = gl.createRenderbuffer(), sheet = gl.createFramebuffer(), empty = gl.createVertexArray()
  gl.bindTexture(gl.TEXTURE_2D, ids); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
  const tones = new Float32Array(Object.values(colours).flatMap((t) => t.flatMap((h) => [...rgb(h), 1])))
  let w = 0, h = 0, box = [0, 0, 1, 1] // where in the picture it is: left, bottom, right, top
  // `W` x `H` are the pixels of the picture it is for
  return {
    pieces(W: number, H: number, dpr: number, { scale, parts }: Engine, v: View) {
      const finer = Math.max(1, Math.min(2, 2.4 / dpr, Math.sqrt(8e6 / W / H))) // no more memory than a smooth edge of the usual kind takes
      W = Math.round(W * finer); H = Math.round(H * finer)
      gl.bindFramebuffer(gl.FRAMEBUFFER, sheet)
      if (W !== w || H !== h) {
        w = W; h = H
        gl.bindTexture(gl.TEXTURE_2D, colour); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
        gl.bindTexture(gl.TEXTURE_2D, ids); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16UI, w, h, 0, gl.RG_INTEGER, gl.UNSIGNED_SHORT, null)
        gl.bindRenderbuffer(gl.RENDERBUFFER, z); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h)
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, colour, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, ids, 0)
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1])
      }
      gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST)
      gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]); gl.clearBufferuiv(gl.COLOR, 1, [0, 0, 0, 0]); gl.clear(gl.DEPTH_BUFFER_BIT)
      bind(gl, pieces, { ...v, scale, light: [...LIGHT.map((x) => x / Math.hypot(...LIGHT)), 0], steps: STEPS, 'tones[0]': tones })
      const loc = pieces.u.part![0]
      for (const p of parts) if (!v.only || v.only(p)) { gl.uniformMatrix4fv(loc, false, partMatrix(p, v.crank, v.open)); gl.bindVertexArray(p.vao); gl.drawElements(gl.TRIANGLES, p.n, gl.UNSIGNED_SHORT, 0) }
      const at = mul(v.vp, v.model), e = v.open, ends = [-1, 1].flatMap((x) => [-0.23 - 0.19 * e, 0.36 + 0.42 * e].flatMap((y) => [-1, 1].map((z) => { // the corners of a box round it, with the parts out
        const p = [x * (0.3 + 0.2 * e), y, z * (0.42 + 0.16 * e), 1], [cx, cy, cw] = [0, 1, 3].map((r) => p.reduce((a, q, k) => a + q * at[k * 4 + r]!, 0)) as Vec3
        return [cx / cw / 2 + 0.5, cy / cw / 2 + 0.5] as Vec
      })))
      box = [Math.min(...ends.map((p) => p[0])) - 0.01, Math.min(...ends.map((p) => p[1])) - 0.01, Math.max(...ends.map((p) => p[0])) + 0.01, Math.max(...ends.map((p) => p[1])) + 0.01]
      gl.disable(gl.DEPTH_TEST); gl.invalidateFramebuffer(gl.FRAMEBUFFER, [gl.DEPTH_ATTACHMENT])
    },
    // over what is already drawn, with `dpr` pixels to a point
    lines(dpr: number, W: number, H: number) {
      const finer = w / W, reach = [LINE, OUTLINE].map((l) => l * dpr / 2 + 0.5), soft = dpr > 1.5 ? 1.5 : 1
      const share = (t: number) => (Math.acos(t) - t * Math.sqrt(1 - t * t)) / Math.PI // of a disc, beyond a straight edge
      gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      bind(gl, ink, { size: [W, H], colour, ids, ink: rgb(INK), reach: reach.map((r) => r * finer), gain: reach.map((r) => 1 / share(Math.max(0, r - soft) / r)), finer, gap: 400 })
      const [l, b, r, t] = box as [number, number, number, number], px = (x: number, all: number) => Math.round(clamp(x) * all)
      gl.enable(gl.SCISSOR_TEST); gl.scissor(px(l, W), px(b, H), Math.max(0, px(r, W) - px(l, W)), Math.max(0, px(t, H) - px(b, H)))
      gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST)
    },
  }
}
