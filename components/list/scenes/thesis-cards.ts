// Every test is a card in one large index: 11,366 of them, standing in rows from the reader's hand to the horizon. Drawn by the graphics card in one go.
// A wave is a search going through them: the cards rise where it passes. The pointer does the same where it is, as a finger does in a card index.
import { ACROSS, TESTS } from "./thesis-count";

const DEEP = 0.46, WIDE = 1.12, LOW = 3.1, FIRST = 3; // between two rows, between two cards, how high above them one stands, how far off the first row is
const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec2 corner; layout(location=1) in vec4 card; // where it stands (x, z), its colour, its own small difference
uniform vec4 view; uniform vec4 waves[4]; uniform vec3 hand; uniform float time; uniform vec3 paints[5]; uniform vec3 field; uniform int hits[3]; uniform vec3 lit; uniform float calm;
out vec2 at; out vec3 paint; out float big;
void main() {
  float up = 0.0;
  for (int i = 0; i < 4; i++) { float d = distance(card.xy, waves[i].xy) - waves[i].z; up += waves[i].w * exp(-d * d / (1.1 + waves[i].z * 0.09)); }
  float near = distance(card.xy, hand.xy); up += hand.z * exp(-near * near / 3.4);
  float on = 0.0; for (int i = 0; i < 3; i++) if (gl_InstanceID == hits[i]) on = lit[i];
  up = min(max(up, on * 1.5), 1.6);
  float lean = 0.72 - 0.72 * min(up, 1.0) + 0.05 * sin(card.x * 0.5 + card.y * 0.33 + time * 1.1) + (card.w - 0.5) * 0.2;
  float tall = card.w > 0.93 ? 1.22 : 1.0; // here and there one that divides them stands higher
  float x = card.x + corner.x, y = corner.y * tall * cos(lean) + up * 0.5, z = card.y + corner.y * tall * sin(lean);
  gl_Position = vec4(x * view.x, view.z * z + view.y * (y - ${LOW.toFixed(1)}), (z / 40.0 - 1.0) * z, z);
  float far = smoothstep(9.0, 56.0, card.y);
  vec3 c = paints[int(card.z)] * (0.9 + 0.12 * card.w) * mix(0.5, 1.0, smoothstep(0.1, 0.72, corner.y)) * mix(1.0, 0.62, calm * (1.0 - min(up, 1.0)));
  paint = mix(mix(c, vec3(1.0, 0.95, 0.82), on * 0.9), field, far * (1.0 - on * 0.6));
  at = vec2(corner.x + 0.5, corner.y / 0.72); big = view.x * view.w / z;
}`;
const fragment = `#version 300 es
precision mediump float;
in vec2 at; in vec3 paint; in float big; out vec4 color;
void main() { // a line or two is written on each card, where they are large enough to see
  float line = step(0.09, at.x) * (step(abs(at.y - 0.8), 0.05) * step(at.x, 0.62) + step(abs(at.y - 0.58), 0.025) * step(at.x, 0.86) + step(abs(at.y - 0.42), 0.025) * step(at.x, 0.7));
  color = vec4(mix(paint, paint * 0.62, line * smoothstep(30.0, 70.0, big)), 1.0);
}`;

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const random = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
// Cards of one colour stand together in patches, as the sections of an index do.
const patch = (x: number, y: number) => { const [i, j] = [Math.floor(x), Math.floor(y)], f = (t: number) => t * t * (3 - 2 * t), [u, v] = [f(x - i), f(y - j)], r = (a: number, b: number) => random(a * 17 + b * 59 + 3); return (r(i, j) * (1 - u) + r(i + 1, j) * u) * (1 - v) + (r(i, j + 1) * (1 - u) + r(i + 1, j + 1) * u) * v; };

export type Index = ReturnType<typeof index>;
export function index(canvas: HTMLCanvasElement, field: string, paints: string[]) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, powerPreference: "low-power" });
  if (!gl) return;
  const program = gl.createProgram()!;
  for (const [kind, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) { const s = gl.createShader(kind)!; gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(program, s); }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  // One card with round corners, as a fan of triangles.
  const r = 0.07, shape = [[0.43, 0.65, 0], [-0.43, 0.65, 1], [-0.43, 0.07, 2], [0.43, 0.07, 3]].flatMap(([x, y, q]) => [0, 1, 2, 3].flatMap((k) => { const a = ((q! + k / 3) * Math.PI) / 2; return [x! + r * Math.cos(a), y! + r * Math.sin(a)]; }));
  const cards = new Float32Array(TESTS * 4);
  for (let i = 0; i < TESTS; i++) {
    const col = i % ACROSS, row = Math.floor(i / ACROSS);
    cards.set([(col - (ACROSS - 1) / 2) * WIDE + (random(i + 0.2) - 0.5) * 0.09, FIRST + row * DEEP, Math.min(4, Math.floor(((patch(col / 6, row / 11) - 0.5) * 1.5 + 0.5 + (random(i) - 0.5) * 0.22) * 5 + 5) % 5), random(i + 0.5)], i * 4);
  }
  for (const [n, data, size, each] of [[0, new Float32Array(shape), 2, 0], [1, cards, 4, 1]] as const) { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); gl.enableVertexAttribArray(n); gl.vertexAttribPointer(n, size, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(n, each); }
  const u = (name: string) => gl.getUniformLocation(program, name), [view, waves, hand, time, hits, lit, calm] = ["view", "waves", "hand", "time", "hits", "lit", "calm"].map(u);
  gl.uniform3fv(u("field"), rgb(field)); gl.uniform3fv(u("paints"), paints.flatMap(rgb));
  gl.enable(gl.DEPTH_TEST);

  let w = 1, h = 1, sky = 0.34, near = 1; // sky: how much of the picture is above the horizon
  const state = { waves: new Float32Array(16), hand: [0, 0, 0], hits: [-1, -1, -1], lit: [0, 0, 0], calm: 1 };
  const F = 1.0;
  // From a place in the picture (0 to 1 each way) to the floor the cards stand on, and back.
  const floor = (x: number, y: number) => { const z = Math.min(54, (F * LOW) / Math.max(0.02, y - sky)); return [((x - 0.5) * z * w) / (F * h) / near, z] as const; };
  return {
    state, floor,
    size(horizon: number, closer: number) {
      const d = Math.min(devicePixelRatio, 2);
      sky = horizon; near = closer; w = canvas.offsetWidth; h = canvas.offsetHeight;
      canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); gl.viewport(0, 0, canvas.width, canvas.height);
    },
    // The card that stands at this place in the picture.
    find(x: number, y: number) { const [X, z] = floor(x, y), row = Math.max(0, Math.min(Math.floor(TESTS / ACROSS) - 1, Math.round((z - FIRST) / DEEP))), col = Math.max(0, Math.min(ACROSS - 1, Math.round(X / WIDE + (ACROSS - 1) / 2))); return row * ACROSS + col; },
    // Where on the picture a card is seen once it has risen, and how wide it is there, in pixels.
    seen(i: number) { const [x, z] = [cards[i * 4]!, cards[i * 4 + 1]!], k = (F * h) / z; return { x: w / 2 + x * k * near, y: sky * h - (1.1 - LOW) * k, wide: k * near, at: [x, z] as const }; },
    draw(now: number) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(view!, ((2 * F * h) / w) * near, 2 * F, 1 - 2 * sky, canvas.width / 2); gl.uniform4fv(waves!, state.waves); gl.uniform3fv(hand!, state.hand); gl.uniform1f(time!, now / 1000); gl.uniform1iv(hits!, state.hits); gl.uniform3fv(lit!, state.lit); gl.uniform1f(calm!, state.calm);
      gl.drawArraysInstanced(gl.TRIANGLE_FAN, 0, shape.length / 2, TESTS);
    },
    end: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}
