// The light over Genomlyst's house. It shines on the paper from where it is, so the folds and balconies throw shadows that move, and in its middle one sees through.
// `map` says which way the paper faces (red, green) and how near it is (blue): design/tools/genomlyst_house.py. Lengths are in widths of the picture.
import { FINDS, HOMES } from "./genomlyst-finds";

const RATIO = 1.06, R = 0.215, FIRST = [0.52, 0.5] as const; // the same as --r, --x and --y in the css, where the picture stands before the script
const VERT = `#version 300 es
out vec2 p; void main(){ p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; gl_Position = vec4(p.x * 2. - 1., 1. - p.y * 2., 0, 1); }`;
const FRAG = `#version 300 es
precision highp float; in vec2 p; out vec4 c;
uniform sampler2D O, I, M; uniform vec3 L; uniform float lit, jolt, px, hot;
const float RATIO = ${RATIO}, DEEP = .523;
float grain(vec2 v){ return fract(52.9829189 * fract(dot(v, vec2(.06711056, .00583715)))); }
void main(){
  vec2 q = vec2(p.x, p.y * RATIO), s = p - vec2(0, jolt);
  vec4 o = texture(O, s); vec3 m = texture(M, s).rgb; vec2 n = m.xy * 2. - 1.; float z = m.b * DEEP, house = smoothstep(.04, .12, m.b);
  vec3 to = vec3(L.xy - q, .53 - z); float far = length(to), g = grain(gl_FragCoord.xy), dark = 0.;
  float face = max(0., dot(vec3(n.x, -n.y, sqrt(max(0., 1. - dot(n, n)))), to / far)), fall = 1. / (1. + pow(far / .27, 3.));
  if (house > .5 && fall > .02) for (int i = 0; i < 14; i++) { // towards the lamp: is something in the way?
    float t = (float(i) + .3 + g) / 14. * min(1., .2 / length(to.xy)); vec2 at = s + vec2(to.x, to.y / RATIO) * t;
    dark = max(dark, smoothstep(.006, .022, texture(M, at).b * DEEP - z - to.z * t));
  }
  vec3 col = o.rgb * (1. - lit * .2 + lit * fall * face * (1. - .85 * dark) * 1.3 * vec3(1., .93, .78));
  float a = mix(o.a * (1. - lit * .55 * fall), o.a, house);
  vec2 b = min(p, 1. - p); float room = smoothstep(0., .13, min(b.x, b.y)); // the glow on the wall ends before the picture does
  col += room * lit * (1. - house) * (1. - o.a * .7) * vec3(1., .62, .3) * .2 * fall;
  float d = length(q - L.xy), r = L.z, e = px * 1.4, k = smoothstep(r + e, r - e, d), x = min(1., d / r);
  vec2 bend = (q - L.xy) * pow(x, 7.) * -.16 + (L.xy - vec2(.5, .53)) * .022;
  vec3 seen = texture(I, s + vec2(bend.x, bend.y / RATIO)).rgb;
  seen = seen * (.96 + .4 * hot * smoothstep(1., .1, x)) + vec3(.16, .34, .5) * pow(x, 9.) * .6 + (g - .5) * .022;
  col = mix(col, seen, k); a = mix(a, 1., k);
  float ring = smoothstep(.0042 + e, .0042 - e, abs(d - r)), halo = mix(room, 1., house) * lit * .3 * exp(-max(0., d - r) * 17.) * (1. - k);
  col += halo * vec3(1., .84, .55); a = max(a, halo * .5);
  c = vec4(mix(col, vec3(.9, .97, 1.), ring), max(a, ring));
}`;

export async function light(canvas: HTMLCanvasElement, box: HTMLElement, pictures: { out: HTMLImageElement; inside: HTMLImageElement; map: HTMLImageElement }) {
  const g = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
  if (!g) return null;
  const prog = g.createProgram();
  for (const [kind, text] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, FRAG]] as const) { const s = g.createShader(kind)!; g.shaderSource(s, text); g.compileShader(s); g.attachShader(prog, s); }
  g.linkProgram(prog);
  // One picture at a time, so the page can answer in between; the browser gets the program ready meanwhile.
  const rest = () => new Promise((ok) => setTimeout(ok, 20));
  for (const [i, img] of [pictures.out, pictures.inside, pictures.map].entries()) {
    await rest();
    g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture());
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !i);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img); g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, i === 2 ? g.LINEAR : g.LINEAR_MIPMAP_LINEAR);
    for (const w of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, w, g.CLAMP_TO_EDGE);
  }
  await rest();
  if (!g.getProgramParameter(prog, g.LINK_STATUS)) return null;
  g.useProgram(prog);
  const at = (n: string) => g.getUniformLocation(prog, n), uL = at("L"), uLit = at("lit"), uJolt = at("jolt"), uPx = at("px"), uHot = at("hot");
  for (const i of [0, 1, 2]) g.uniform1i(at("OIM"[i]!), i);
  const tabs = new Map([...box.querySelectorAll<HTMLElement>("[data-find]")].map((t) => [t.dataset.find!, t]));

  type Find = (typeof FINDS)[number] | typeof HOMES;
  let x = 0, y = 0, vx = 0, vy = 0, clock = 0, stay = 0, lit = 0, hot = 0, graded = -1, idle = 9, want: [number, number] | null = null;
  let goal: Find = FINDS[0], before: Find = goal, over: Find | null = null, gone = 1, from = [0, 0], by = [0, 0], tilt = [0, 0], to = [0, 0]; // on its way: from, past `by`, to the goal, and how much of the way is gone
  const seen = new Set<string>();
  const turn = (tab: Element, n: number) => [...tab.children].forEach((p, i) => p.toggleAttribute("data-up", i === n));
  const start = () => {
    [x, y] = FIRST; vx = vy = clock = stay = lit = hot = 0; graded = -1; idle = 9; want = over = null; goal = before = FINDS[0]; gone = 1; tilt = [0, 0]; to = [0, 0]; seen.clear();
    tabs.forEach((t) => { t.removeAttribute("data-seen"); t.removeAttribute("data-now"); turn(t, 0); }); delete box.dataset.graded;
  };
  // After the grade: to any find but the two last ones, in a wide curve through the house that is never the same.
  const leave = () => {
    const all = [...FINDS, HOMES].filter((f) => f !== goal && f !== before && (f !== HOMES || tabs.get(f.key)?.offsetParent)), side = (Math.random() < 0.5 ? -1 : 1) * (0.25 + Math.random() * 0.3);
    before = goal; goal = all[Math.floor(Math.random() * all.length)] ?? FINDS[0];
    const [gx, gy] = goal.at; from = [x, y]; by = [Math.min(0.85, Math.max(0.15, (x + gx) / 2 - (gy - y) * side)), Math.min(0.85, Math.max(0.15, (y + gy) / 2 + (gx - x) * side))]; gone = stay = 0;
  };
  start();
  const draw = () => {
    if (!canvas.width) return;
    const t = clock - graded - 0.2, jolt = graded >= 0 && t > 0 ? 0.011 * Math.exp(-t * 8) * Math.cos(t * 42) : 0;
    g.uniform3f(uL, x, y * RATIO, R + Math.sin(clock * 1.7) * 0.002); g.uniform1f(uLit, lit); g.uniform1f(uJolt, jolt); g.uniform1f(uPx, 1 / canvas.width); g.uniform1f(uHot, hot);
    g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, 3);
  };
  const near = (f: Find) => Math.hypot(f.at[0] - x, (f.at[1] - y) * RATIO);
  const step = (d: number) => {
    clock += d; idle += d; lit = Math.min(1, lit + d * 2.2); hot *= Math.exp(-d * 2.6);
    if (want && idle > 1.8) { want = null; if (graded >= 0) leave(); }
    const calm = graded >= 0; gone = Math.min(1, gone + d / 2.4); tilt = tilt.map((v, i) => v + (to[i]! - v) * Math.min(1, d * 7));
    const k = calm ? gone * gone * (3 - 2 * gone) : 1, way = (i: 0 | 1) => (1 - k) ** 2 * from[i]! + 2 * k * (1 - k) * by[i]! + k * k * goal.at[i]!;
    const [tx, ty] = want ?? [way(0) + tilt[0]! + (calm ? Math.sin(clock * 0.9) * 0.025 : 0), way(1) + tilt[1]! + (calm ? Math.cos(clock * 0.7) * 0.02 : 0)];
    const pull = want ? 130 : calm ? 40 : 62, drag = 2 * Math.sqrt(pull); // critically damped: it glides, and never swings past
    vx += ((tx - x) * pull - vx * drag) * d; vy += ((ty - y) * pull - vy * drag) * d; x += vx * d; y += vy * d;
    if (over && near(over) > R * 0.9) over = null;
    for (const one of [...FINDS, HOMES]) {
      const tab = tabs.get(one.key);
      if (one === over || near(one) > R * 0.62 || !tab || (one === HOMES && (!calm || !tab.offsetParent))) continue;
      if (over && near(over) < near(one)) continue;
      over = one; hot = 1; tabs.forEach((t) => t.toggleAttribute("data-now", t === tab));
      if (!seen.has(one.key)) { seen.add(one.key); tab.setAttribute("data-seen", ""); }
      else if (calm) turn(tab, ([...tab.children].findIndex((p) => p.hasAttribute("data-up")) + 1) % tab.children.length);
    }
    // By itself it goes from find to find, those it hasn't seen first; when all are found it takes its time.
    if (!want && gone === 1 && Math.hypot(tx - x, ty - y) < 0.06 && (stay += d) > (calm ? 1.5 : 0.16)) { if (calm) leave(); else { stay = 0; goal = FINDS.find((f) => !seen.has(f.key)) ?? goal; } }
    if (graded < 0 && FINDS.every((f) => seen.has(f.key)) && hot < 0.4) { graded = clock; box.dataset.graded = ""; from = [x, y]; stay = 0.6; }
    draw();
  };
  return {
    start, step, draw,
    size() {
      const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
      if (w && h && (w !== canvas.width || h !== canvas.height)) { canvas.width = w; canvas.height = h; g.viewport(0, 0, w, h); }
    },
    point(u: number, v: number) { want = [Math.min(0.99 - R, Math.max(R + 0.01, u)), Math.min(0.99 - R / RATIO, Math.max(0.01 + R / RATIO, v))]; idle = 0; stay = 0; },
    lean(u: number, v: number) { to = [(u - 0.5) * 0.24, (v - 0.5) * 0.2]; },
    stop() { g.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}
