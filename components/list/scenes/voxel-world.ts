// A piece of VoxelCraft's world in real 3D: 48 by 48 blocks that the game's own generator made (voxel-piece.ts), with a day that goes round it.
// Loaded only when the scene comes near (voxel-project.tsx). Nothing is drawn while it is out of sight.
import { move, mul, program, ready, turn, type Program } from "@/components/start/scene/gl";
import { HIGH, piece, WIDE } from "./voxel-piece";

const WATER = 4, CUT = 31, DAY = 24, FROM = 0.19; // seconds in a day, and where in it one arrives: before noon
export const START = { yaw: 0.14, pitch: 0.46 };
export const ROOM = [84, 96]; // the piece and its clouds take this much, in blocks of a piece 48 wide: the still picture is cut the same
type V3 = [number, number, number];

// Every side of a block that can be seen, as two triangles. Corners are darker where blocks meet, and caves the further in one gets.
function mesh() {
  const at = piece(), N = WIDE, H = HIGH, id = (x: number, y: number, z: number) => (x < 0 || z < 0 || y < 0 || x >= N || z >= N || y >= H ? CUT : at[(y * N + z) * N + x]!);
  const clear = (b: number) => b === 0 || b === WATER || b === CUT;
  const W = N + 2, light = new Uint8Array(W * W * (H + 2)), key = (x: number, y: number, z: number) => ((y + 1) * W + z + 1) * W + x + 1;
  let edge: V3[] = [];
  for (let y = -1; y <= H; y++) for (let z = -1; z <= N; z++) for (let x = -1; x <= N; x++) if (id(x, y, z) === CUT) { light[key(x, y, z)] = 15; edge.push([x, y, z]); }
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) for (let y = H - 1; y >= 0 && clear(id(x, y, z)); y--) { light[key(x, y, z)] = 15; edge.push([x, y, z]); }
  const ways: V3[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  for (let l = 14; l > 0; l--) {
    const next: V3[] = [];
    for (const [x, y, z] of edge) for (const [a, b, c] of ways) {
      const X = x + a, Y = y + b, Z = z + c;
      if (X < 0 || Y < 0 || Z < 0 || X >= N || Y >= H || Z >= N || light[key(X, Y, Z)] || !clear(id(X, Y, Z))) continue;
      light[key(X, Y, Z)] = l; next.push([X, Y, Z]);
    }
    edge = next;
  }
  const land: number[] = [], water: number[] = [];
  for (let y = 0; y < H; y++) for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
    const b = id(x, y, z);
    if (!b || b === CUT) continue;
    ways.forEach((n, f) => {
      const o = id(x + n[0], y + n[1], z + n[2]);
      if (b === WATER ? !(o === 0 || o === CUT) || f === 3 : !clear(o)) return;
      const a = f >> 1, u: V3 = [0, 0, 0], v: V3 = [0, 0, 0];
      u[(a + 1) % 3] = 1; v[(a + 2) % 3] = 1;
      const c = ([[0, 0], [1, 0], [1, 1], [0, 1]] as const).map(([i, j]) => {
        const p: V3 = [x, y, z];
        if (!(f & 1)) p[a]! += 1;
        for (let k = 0; k < 3; k++) p[k]! += u[k]! * i + v[k]! * j;
        let sum = 0, open = 0;
        for (const [q, r] of [[0, 0], [i * 2 - 1, 0], [0, j * 2 - 1], [i * 2 - 1, j * 2 - 1]] as const) {
          const X = x + n[0] + u[0] * q + v[0] * r, Y = y + n[1] + u[1] * q + v[1] * r, Z = z + n[2] + u[2] * q + v[2] * r;
          if (clear(id(X, Y, Z))) { open++; sum += X < -1 || Y < -1 || Z < -1 || X > N || Y > H || Z > N ? 15 : light[key(X, Y, Z)]!; }
        }
        const low = b === WATER && p[1] === y + 1 && id(x, y + 1, z) !== WATER ? 1 : 0;
        return [p[0] * 8, p[1] * 8 - low, p[2] * 8, f | (b << 8), Math.round((sum / Math.max(1, open)) * 17) | ((open * 60) << 8), 0];
      });
      const [A, B, C, D] = c as [number[], number[], number[], number[]], flip = (A[4]! >> 8) + (C[4]! >> 8) < (B[4]! >> 8) + (D[4]! >> 8); // the darker corner is split fairly
      const t = flip ? [B, C, D, B, D, A] : [A, B, C, A, C, D];
      if (f & 1) t.reverse();
      (b === WATER ? water : land).push(...t.flat());
    });
  }
  return { data: new Uint16Array([...land, ...water]), land: land.length / 6, water: water.length / 6 };
}

const LAND_VS = `layout(location=0) in vec3 p; layout(location=1) in uvec4 a;
uniform mat4 cam, sun; uniform vec3 mid; out vec3 at; out vec3 q; flat out uvec2 k; out vec2 l;
void main() { at = p / 8.; k = a.xy; l = vec2(a.zw) / vec2(255., 240.); q = (sun * vec4(at, 1)).xyz; gl_Position = cam * vec4(at, 1); }`;
const LAND_FS = `in vec3 at; in vec3 q; flat in uvec2 k; in vec2 l; out vec4 o;
uniform highp sampler2D shade; uniform mat4 sun; uniform vec3 to, beam, air; uniform float t, size;
float hash(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
vec3 c(int h) { return pow(vec3(h >> 16, (h >> 8) & 255, h & 255) / 255., vec3(2.2)); }
void main() {
  int f = int(k.x), b = int(k.y);
  vec3 n = vec3(0); n[f >> 1] = (f & 1) == 0 ? 1. : -1.;
  vec3 in3 = at - n * .01, cell = floor(in3), r = in3 - cell;
  vec2 uv = f < 2 ? r.zy : f < 4 ? r.xz : r.xy;
  vec2 e = floor(uv * 8.); float grain = clamp(1.6 - 8. / size, 0., 1.);
  float h = hash(cell * 8. + vec3(e, float(f) * 7.)), g = hash(cell + 3.7), m = h - .5;
  vec3 s; float a = 1.;
  if (b == 1) { float d = 2. + floor(hash(vec3(cell.xz * 8. + e.x, 5.)) * 2.4); bool top = f == 2 || (f != 3 && e.y >= 8. - d);
    s = top ? mix(c(0x539a30), c(0x78b43e), g * .7 + m * .5 * grain) : c(0x8d5c34) * (1. + m * .42 * grain); if (top && f != 2) s *= .9; }
  else if (b == 2) s = c(0x8d5c34) * (.94 + g * .12 + m * .42 * grain);
  else if (b == 4) { float w = sin(floor(in3.x * 4.) * .8 + floor(in3.z * 4.) * 1.3 + t * 1.7) * sin(floor(in3.z * 4.) * .7 - t * 1.1); s = mix(c(0x1f78e6), c(0x57b8ff), step(.62, w) * .8 + .15); a = f == 2 ? .82 : .74; }
  else { s = c(0x83858b) * (.86 + g * .22 + m * .26 * grain);
    if (b > 11) {
      vec2 w = floor(uv * 4.); float z = hash(cell + 9.); if (z > .5) w = w.yx; if (fract(z * 8.) > .5) w.x = 3. - w.x;
      bool speck = ((0xD4B2 >> (int(w.y) * 4 + int(w.x))) & 1) == 1; // where the specks are, four by four
      vec3 ore = b == 12 ? c(0x1d2026) : b == 13 ? c(0xe8b48e) : b == 14 ? c(0xffd028) : b == 15 ? c(0x3fe8ee) : b == 16 ? c(0xf07a3c) : c(0x22e06a);
      s = mix(s, ore * (1. + m * .3 * grain), speck ? 1. : b == 12 ? .1 : .16);
    } }
  vec3 snap = cell + (floor(r * 8.) + .5) / 8.; snap = mix(snap, floor(at) + r, abs(n)); snap += n * .06; // shadows fall in the same small squares as everything is made of
  vec3 z = (sun * vec4(snap, 1)).xyz * .5 + .5; float facing = max(dot(n, to), 0.), lit = 0.;
  vec2 px = .7 / vec2(textureSize(shade, 0));
  for (int i = 0; i < 4; i++) lit += step(z.z - .0012 - .004 * (1. - facing), texture(shade, z.xy + px * vec2(i & 1, i >> 1) * 2. - px).r) * .25;
  float open = pow(l.x, 1.7), corner = mix(.42, 1., l.y * l.y);
  vec3 side = f == 2 ? vec3(1) : f == 3 ? vec3(.45) : f < 2 ? vec3(.74) : vec3(.62);
  vec3 lamp = air * side * open * corner + beam * facing * lit * mix(.7, 1., corner) * smoothstep(.2, .7, l.x) + vec3(.05, .045, .06) * corner;
  if (b == 4 && f == 2) lamp += beam * lit * .25;
  o = vec4(pow(s * lamp, vec3(1. / 2.2)) * a, a);
}`;
const DEPTH_FS = "void main() {}";
// Clouds, the sun and the moon: boxes, drawn without a list of corners.
const BOX_VS = `layout(location=0) in vec4 box; uniform mat4 cam; uniform vec3 mid; flat out float up;
void main() { int f = gl_VertexID / 6, i = int[6](0, 1, 2, 0, 2, 3)[gl_VertexID % 6]; vec3 v = vec3(0); float s = (f & 1) == 0 ? .5 : -.5; int a = f >> 1;
  v[a] = s; v[(a + 1) % 3] = (i == 1 || i == 2 ? .5 : -.5) * sign(s); v[(a + 2) % 3] = i > 1 ? .5 : -.5;
  up = a == 1 ? (s > 0. ? 1. : .8) : a == 0 ? .95 : .9;
  gl_Position = cam * vec4(mid + box.xyz + v * vec3(4, 1.8, 4) * box.w, 1); }`;
const BOX_FS = `flat in float up; uniform vec3 tint; out vec4 o; void main() { o = vec4(tint * up, 1); }`;
const SKY_VS = `uniform vec4 put; out vec2 uv; void main() { vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; uv = p; gl_Position = vec4(put.xy + p * put.zw, .9999, 1); }`;
// Night comes and goes in blocks, with stars in it, and is gone before it gets to the words.
const SKY_FS = `in vec2 uv; uniform vec2 wh, mid, sunset; uniform vec4 fade; uniform float cell, night, dusk, t; out vec4 o;
float hash(vec2 p) { uvec2 q = uvec2(ivec2(p) + ivec2(4111, 4096)); uint n = q.x * 1597334677u ^ q.y * 3812015801u; n = (n ^ n >> 15) * 2246822519u; n = (n ^ n >> 13) * 3266489917u; return float((n ^ n >> 16) >> 8) / 16777216.; }
void main() { vec2 p = (uv * .5 + .5) * wh - mid, c = floor(p / cell), r = (c + .5) * cell + mid; float h = hash(c);
  vec4 e = mix(vec4(r.x, wh.y - r.y, wh.x - r.x, r.y) / fade, vec4(1), vec4(lessThan(fade, vec4(2)))); float room = clamp(min(min(e.x, e.y), min(e.z, e.w)) * 1.2 - .2, 0., 1.); room = pow(room, 1.3);
  float there = night * room * 1.12, a = smoothstep(h * .95 + .02, h * .95 + .14, there);
  vec3 s = mix(vec3(.12, .15, .42), vec3(.05, .06, .22), clamp((r.y - mid.y) / wh.y + .5, 0., 1.)) + (hash(c + 7.) - .5) * .016;
  vec2 q = fract(p / cell) * 8.; float star = step(.86, hash(c + 31.)) * step(max(abs(q.x - 4.), abs(q.y - 4.)), .55 + step(.95, hash(c + 31.)));
  s = mix(s, vec3(1., .97, .88), star * (.55 + .45 * sin(t * 1.4 + h * 40.)));
  float g = dusk * smoothstep(1., .1, length((r - sunset) / vec2(cell * 17., cell * 11.))) * min(1., room * 1.4), w = smoothstep(h * .95 + .02, h * .95 + .2, g * 1.15) * (1. - a);
  vec3 warm = mix(vec3(1., .62, .36), vec3(1., .80, .52), h);
  o = vec4(s * a + warm * w, a + w); }`;
const DISC_FS = `in vec2 uv; uniform float moon, phase, show; out vec4 o;
void main() { vec2 e = floor((uv * .5 + .5) * 8.); vec2 m = abs(e - 3.5); float far = max(m.x, m.y); vec3 s; float a = 1.;
  if (moon < .5) { a = far > 3. ? .35 : 1.; s = far > 3. ? vec3(1., .86, .42) : far > 2. ? vec3(1., .85, .32) : vec3(1., .95, .66); }
  else { float x = e.x / 7.; bool lit = phase < .5 ? x > 1. - phase * 2. : x < 2. - phase * 2.; bool hole = (e.x == 2. && e.y == 5.) || (e.x == 5. && e.y == 2.) || (e.x == 4. && e.y == 5.); s = lit ? (hole ? vec3(.76, .79, .88) : vec3(.95, .96, 1.)) : vec3(.20, .23, .42); }
  o = vec4(s, 1) * a * show; }`;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t, step = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// `box` is where the piece stands; the canvas may be larger, for the sky. --fade: how far from the left, top, right and bottom of the canvas the night is whole, in hundredths of the window's width. In the outer sixth there is none; 0 is dark to the edge.
export async function world(canvas: HTMLCanvasElement, box: HTMLElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!gl) return null;
  const progs = [[LAND_VS, LAND_FS], [LAND_VS, DEPTH_FS], [BOX_VS, BOX_FS], [SKY_VS, SKY_FS], [SKY_VS, DISC_FS]].map(([v, f]) => program(gl, v!, f!)) as [Program, Program, Program, Program, Program];
  const [LAND, DEPTH, BOX, SKY, DISC] = progs, rest = () => new Promise((ok) => setTimeout(ok, 30));
  // The browser gets the programs ready meanwhile, and the page can answer in between.
  await rest(); const m = mesh(); await rest();
  for (const p of progs) { ready(gl, p); await rest(); }
  const set = (p: Program, vals: Record<string, number | ArrayLike<number>>) => {
    gl.useProgram(p.p);
    for (const k in vals) {
      const u = p.u[k], v = vals[k]!;
      if (!u) continue;
      if (typeof v === "number") { if (u[1] === gl.SAMPLER_2D) gl.uniform1i(u[0], v); else gl.uniform1f(u[0], v); }
      else if (v.length === 16) gl.uniformMatrix4fv(u[0], false, v as Float32Array);
      else if (v.length === 4) gl.uniform4fv(u[0], v as number[]);
      else if (v.length === 3) gl.uniform3fv(u[0], v as number[]);
      else gl.uniform2fv(u[0], v as number[]);
    }
  };
  const lands = gl.createVertexArray(), boxes = gl.createVertexArray();
  gl.bindVertexArray(lands); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, m.data, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, false, 12, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribIPointer(1, 4, gl.UNSIGNED_BYTE, 12, 6);
  // Clouds of cells, as in the game. They drift past one's eyes, and each cell shrinks away where the picture ends.
  const cell = 4, sky = ([[-21, 33, -5, "0110 1111 0111"], [4, 35, -14, "0111 1110"], [29, 28, -8, "110 111 011"]] as const).flatMap(([x, y, z, rows]) => rows.split(" ").flatMap((r, j) => [...r].flatMap((c, i) => (c === "1" ? [[x, y, z, i * cell, j * cell]] : [])))) as [number, number, number, number, number][];
  const clouds = new Float32Array(sky.length * 4), side = [Math.cos(START.yaw + Math.PI / 4), Math.sin(START.yaw + Math.PI / 4)] as const;
  const boxed = gl.createBuffer();
  gl.bindVertexArray(boxes); gl.bindBuffer(gl.ARRAY_BUFFER, boxed); gl.bufferData(gl.ARRAY_BUFFER, clouds.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(0, 1);
  const S = innerWidth < 760 ? 1024 : 2048, shade = gl.createTexture(), under = gl.createFramebuffer();
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, shade); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, S, S);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, under); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shade, 0); gl.drawBuffers([gl.NONE]);
  gl.enable(gl.CULL_FACE); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const mid: V3 = [WIDE / 2, HIGH * 0.46, WIDE / 2], FAR = 260, u = WIDE / 48;
  let W = 0, H = 0, scale = 1, cx = 0, cy = 0, fine = 1, fade = [1, 1, 1, 1];
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, innerWidth < 760 ? 2 : 3) * fine, w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (w !== W || h !== H) { canvas.width = W = w; canvas.height = H = h; }
    // Measured without the transforms that the list puts on the scene.
    const bw = box.clientWidth * dpr, bh = box.clientHeight * dpr;
    scale = Math.min(bw / ROOM[0], bh / ROOM[1]) / u; cx = -canvas.offsetLeft * dpr + bw / 2; cy = -canvas.offsetTop * dpr + bh / 2 + 14 * scale * u;
    fade = getComputedStyle(canvas).getPropertyValue("--fade").split(" ").map((v) => Math.max(1, ((parseFloat(v) || 0) / 100) * innerWidth * dpr));
  };
  // `time` in days since the first noon, `yaw` and `pitch` where one looks from.
  const draw = (time: number, yaw: number, pitch: number, now: number) => {
    if (!W || !H) return;
    const part = (time + FROM) % 1, a = Math.PI * (part < 0.62 ? part / 0.62 : 1 + (part - 0.62) / 0.38), high = Math.sin(a), day = step(-0.12, 0.2, high), low = Math.max(0, 1 - Math.abs(high - 0.1) / 0.32); // the nights are shorter than the days
    const turnY = turn("y", yaw + Math.PI / 4), tilt = turn("x", pitch), look = mul(tilt, turnY);
    const f = (2 * scale * FAR) / W, g = (2 * scale * FAR) / H, near = 120, end = 420;
    const proj = new Float32Array([f, 0, 0, 0, 0, g, 0, 0, 1 - (2 * cx) / W, (2 * cy) / H - 1, (end + near) / (near - end), -1, 0, 0, (2 * end * near) / (near - end), 0]);
    const cam = mul(proj, mul(move(0, 0, -FAR), mul(look, move(-mid[0], -mid[1], -mid[2]))));
    // The light comes from where the sun or the moon stands, a little from one's own side. It turns with the piece's sky, not with one's eyes.
    const up = high > 0 ? 1 : -1, d: V3 = [-Math.cos(a) * up, Math.max(0.16, high * up) * 0.95, 0.55], len = Math.hypot(...d);
    const e = d.map((v) => v / len) as V3, c = Math.cos(START.yaw + Math.PI / 4), s = Math.sin(START.yaw + Math.PI / 4), to: V3 = [e[0] * c - e[2] * s, e[1], e[0] * s + e[2] * c];
    const pole = Math.abs(to[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], cross = (p: number[], q: number[]): V3 => [p[1]! * q[2]! - p[2]! * q[1]!, p[2]! * q[0]! - p[0]! * q[2]!, p[0]! * q[1]! - p[1]! * q[0]!];
    let x = cross(pole, to); const xl = Math.hypot(...x); x = x.map((v) => v / xl) as V3;
    const y = cross(to, x), R = 46 * u, row = (v: V3, k: number) => [v[0] / k, v[1] / k, v[2] / k, -(v[0] * mid[0] + v[1] * mid[1] + v[2] * mid[2]) / k];
    const [p, q, z] = [row(x, R), row(y, R), row(to, -70 * u)] as [number[], number[], number[]], sun = new Float32Array([p[0]!, q[0]!, z[0]!, 0, p[1]!, q[1]!, z[1]!, 0, p[2]!, q[2]!, z[2]!, 0, p[3]!, q[3]!, z[3]!, 1]);
    const strong = step(0.02, 0.22, Math.abs(high)); // at the change from sun to moon there is no beam, so the shadows never jump
    const beam = (high > 0 ? mix3([1.5, 0.62, 0.22], [1.42, 1.28, 1.04], step(0.12, 0.6, high)) : [0.3, 0.4, 0.74]).map((v) => v * strong) as V3, air = mix3([0.1, 0.14, 0.36], mix3([0.44, 0.38, 0.5], [0.5, 0.62, 0.84], step(0.1, 0.55, high)), day);

    gl.bindFramebuffer(gl.FRAMEBUFFER, under); gl.viewport(0, 0, S, S); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.bindVertexArray(lands);
    set(DEPTH, { cam: sun, sun }); gl.drawArrays(gl.TRIANGLES, 0, m.land);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.bindVertexArray(null); gl.disableVertexAttribArray(0);
    const r = scale * u * 5.6, soft = (v: number, k: number) => Math.sign(v) * Math.abs(v) ** k, way = (b: number) => [cx - soft(Math.cos(b), 0.5) * scale * u * 34, cy - soft(Math.sin(b), 0.6) * scale * u * 43] as const, [sx, sy] = way(a); // the sun and the moon go round the corners of the piece
    if (day < 1 || low > 0) { set(SKY, { put: [0, 0, 1, 1], wh: [W, H], mid: [cx, H - cy], fade, sunset: [sx, H - sy], cell: Math.max(6, Math.round(scale * 2.4)), night: 1 - day, dusk: low * 0.9, t: now }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    for (const moon of [0, 1]) {
      const b = a + moon * Math.PI, h = Math.sin(b), [x, y] = way(b), show = step(-0.3, -0.05, h);
      if (show) { set(DISC, { put: [(2 * x) / W - 1, 1 - (2 * y) / H, r / W, r / H], moon, phase: (Math.floor(time + FROM) * 0.125 + 0.62) % 1, show }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    }
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    sky.forEach(([x, y, z, i, j], n) => {
      const over = ((((x + now * 0.55 + 37) % 74) + 74) % 74) - 37, X = over * side[0] - z * side[1] + i, Z = over * side[1] + z * side[0] + j, off = X * side[0] + Z * side[1];
      clouds.set([X, y, Z, step(27, 23, Math.abs(off))], n * 4);
    });
    gl.bindVertexArray(boxes); gl.bindBuffer(gl.ARRAY_BUFFER, boxed); gl.bufferSubData(gl.ARRAY_BUFFER, 0, clouds); set(BOX, { cam, mid, tint: mix3([0.2, 0.24, 0.46], mix3([1, 0.82, 0.72], [1, 1, 1], step(0.1, 0.55, high)), day) }); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, sky.length);
    gl.bindVertexArray(lands); set(LAND, { cam, sun, mid, to, beam, air, t: now, size: scale, shade: 0 }); gl.drawArrays(gl.TRIANGLES, 0, m.land);
    gl.enable(gl.BLEND); gl.drawArrays(gl.TRIANGLES, m.land, m.water);
  };
  return { size, draw, coarser: () => { fine = Math.max(1 / Math.max(1, devicePixelRatio || 1), fine * 0.75); size(); }, stop: () => gl.getExtension("WEBGL_lose_context")?.loseContext(), DAY };
}
