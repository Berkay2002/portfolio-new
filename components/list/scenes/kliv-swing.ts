import made from "./kliv-bars.json";

// How KLIV IF's seven bars swing. Runs in a worker (kliv-worker.ts). The pictures of them, and the numbers in kliv-bars.json, come from design/tools/kliv_bars.py and kliv_pack.py.
// Metres; x along the row, y away, z up. A bar's place is how far its middle has swung out along the row.
type P2 = readonly [number, number];
type Bar = { at: number; v: number; bend: number; vb: number }; // bend: how much the bar itself turns under its ring
type Knot = { x: number; z: number; px: number; pz: number };
const { view: SEE, x: X, top: TOP, pivot: PIVOT, low: LOW, front: FRONT, knot: KNOT, long: LONG, hang: HANG } = made, parts: Record<string, number[]> = { ...made.parts };
const N = X.length, WIDE = 0.36, DEEP = 0.27, GAP = X[1]! - X[0]! - WIDE - 0.012, MID = 1.35, ARM = PIVOT - MID, RING = TOP + 0.42;
const PULL = (2 * Math.PI / 2.9) ** 2, SLOW = 0.16, GIVE = 0.55, FAR = 0.34; // one swing takes 2.9 s; how much is left after a knock; how far out one may come
const LINKS = 7, TIED = 3, DANGLE = [[0, 0.42], [6, 0.36]] as const; // under which bars something hangs, and how far down its weight is

export function swing(canvas: OffscreenCanvas, sheet: ImageBitmap) {
  const g = canvas.getContext("2d");
  if (!g) return null;
  let W = 0, H = 0, cut = 0; // the whole picture, and how much of its top the canvas leaves out: it stands on the picture's lower edge
  const size = (w: number, h: number) => { if (w !== canvas.width) canvas.width = w; if (h !== canvas.height) canvas.height = h; W = w; H = Math.round(w * 1.8); cut = H - h; };
  const see = (x: number, y: number, z: number): P2 => {
    const [a, b, c] = SEE.map((r) => r[0]! * x + r[1]! * y + r[2]! * z + r[3]!) as [number, number, number];
    return [(a / c + 1) * W / 2, (1 - b / c) * H / 2];
  };
  // The place in the hall under a point of the picture, in the plane of the bars' fronts.
  const hall = (u: number, v: number): P2 => {
    const f = (r: number, k: number) => { const s = SEE[r]!, c = SEE[2]!; return [s[0]! - k * c[0]!, s[2]! - k * c[2]!, k * (c[1]! * FRONT + c[3]!) - s[1]! * FRONT - s[3]!] as const; };
    const [a, b, e] = f(0, u * 2 - 1), [c, d, h] = f(1, 1 - v * 2), k = a * d - b * c;
    return [(e * d - b * h) / k, (a * h - e * c) / k];
  };

  let bars: Bar[], ends: Knot[][], hung: { a: number; v: number }[], idle: number, next: number, kind = 0, hand: { x: number; z: number; v: number; t: number } | null = null, clock = 0; const was: number[] = [];
  // Where a point that hangs still at (x, z) is now, on the bar or on its chain.
  const now = (i: number, x: number, z: number, chain = false): P2 => {
    const b = bars[i]!, a = b.at / ARM, turn = (x: number, z: number, h: number, a: number): P2 => { const dx = x - X[i]!, dz = h - z; return [X[i]! + dx * Math.cos(a) + dz * Math.sin(a), h - dz * Math.cos(a) + dx * Math.sin(a)]; };
    if (!chain) [x, z] = turn(x, z, RING, b.bend);
    return turn(x, z, PIVOT, a);
  };
  const start = () => {
    // The first swing is under way: the outermost bar on its way back in, and the other end on its way out. The still picture shows this moment.
    bars = [[-0.34, 0], [-0.05, -0.1], [0, 0], [0, 0], [0.015, 0.05], [0.08, 0.25], [0.21, 0.4]].map(([at, v]) => ({ at: at!, v: v!, bend: 0, vb: 0 }));
    idle = 0; next = 4.2; kind = 0; hand = null; was.length = 0; hung = [{ a: 0.16, v: 0 }, { a: -0.1, v: -0.2 }];
    ends = KNOT.map(([x, , z], e) => Array.from({ length: LINKS }, (_, k) => { const p = z! - LONG[e]! * k / (LINKS - 1); return { x: x!, z: p, px: x!, pz: p }; }));
    for (let k = 0; k < 400; k++) belt(1 / 240);
  };
  const belt = (d: number) => {
    for (const [e, end] of ends.entries()) {
      const link = LONG[e]! / (LINKS - 1), [x, z] = now(TIED, KNOT[e]![0]!, KNOT[e]![2]!), out = e ? 0.2 : -0.16; // a stiff new belt: the ends stand out a little to each side
      for (const [k, p] of end.entries()) {
        if (!k) { p.x = p.px = x; p.z = p.pz = z; continue; }
        const u = end[k - 1]!, vx = (p.x - p.px) * (1 - 1.6 * d), vz = (p.z - p.pz) * (1 - 1.6 * d); p.px = p.x; p.pz = p.z;
        p.x += vx + (u.x + out * link * (1.6 - k / LINKS) - p.x) * 26 * d * d; p.z += vz - 9 * d * d;
        if (hand && Math.abs(p.x - hand.x) < 0.09 && Math.abs(p.z - hand.z) < 0.09) p.x += hand.v * d * 0.7;
      }
      for (let n = 0; n < 5; n++) for (let k = 1; k < LINKS; k++) {
        const a = end[k - 1]!, b = end[k]!, dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, m = (l - link) / l, s = k === 1 ? 1 : 0.5;
        b.x -= dx * m * s; b.z -= dz * m * s; if (k > 1) { a.x += dx * m * s; a.z += dz * m * s; }
      }
    }
  };
  const step = (d: number) => {
    clock += d; idle += d;
    if (hand && clock - hand.t > 0.09) hand = null;
    if (idle > next) { // by itself, every few seconds, somebody gives the row a push, never the same as the last one
      kind = (kind + 1 + Math.floor(Math.random() * 4)) % 5; const k = 0.92 + Math.random() * 0.16;
      const push = [[-0.74, -0.2], [0, 0, 0, 0, 0, 0.3, 0.7], [-0.72, -0.5, -0.24, 0, 0.24, 0.5, 0.7], [0.62, 0.62, 0.62], [0, 0, 0, 0, -0.6, -0.66, -0.7]][kind]!; // the first one drawn out; the last one; from the middle; two waves
      for (const [i, v] of push.entries()) { bars[i]!.v += v * k; bars[i]!.vb += v * k * 0.18; }
      idle = 0; next = 3.6 + Math.random() * 1.4;
    }
    for (const [i, b] of bars.entries()) {
      const over = Math.max(0, Math.abs(b.at) - FAR) * Math.sign(b.at);
      b.v += (-PULL * b.at - SLOW * b.v - over * 90) * d;
      b.vb += (-95 * b.bend - 3.2 * b.vb) * d;
      if (hand && hand.z > LOW[i]! - 0.1 && hand.z < TOP + 0.3) { // a hand that is drawn over a bar takes it along
        const [x] = now(i, X[i]!, hand.z);
        if (Math.abs(hand.x - x) < WIDE / 2 + 0.04 && Math.abs(hand.v) > Math.abs(b.v) * Math.sign(b.v * hand.v)) { const f = (hand.v - b.v) * (1 - Math.exp(-d * 11)); b.v += f; b.vb += f * 0.16; }
      }
      b.at += b.v * d; b.bend = Math.max(-0.04, Math.min(0.04, b.bend + b.vb * d));
    }
    for (let i = 0; i < N - 1; i++) {
      const a = bars[i]!, b = bars[i + 1]!, deep = a.at - b.at - GAP;
      if (deep <= 0) continue;
      a.at -= deep / 2; b.at += deep / 2;
      const hit = a.v - b.v;
      if (hit > 0) { const f = hit * (1 + (hit > 0.06 ? GIVE : 0)) / 2; a.v -= f; b.v += f; a.vb -= f * 0.3; b.vb += f * 0.3; }
    }
    belt(d);
    for (const [k, h] of hung.entries()) { // gloves and ball hang from their bar, and come after it
      const [i, l] = DANGLE[k]!, b = bars[i]!, [x, z] = now(i, HANG[k]![0]!, HANG[k]![2]!), pull = (b.v - (was[k] ?? b.v)) / d; was[k] = b.v;
      if (hand && Math.abs(hand.x - x - h.a * l) < 0.2 && hand.z < z && hand.z > z - 0.62) h.v += (hand.v / l - h.v) * (1 - Math.exp(-d * 11));
      h.v += (-9.5 / l * h.a - Math.max(-9, Math.min(9, pull)) / l - 0.9 * h.v) * d; h.a = Math.max(-0.6, Math.min(0.6, h.a + h.v * d));
    }
  };

  // Lays a part where its three points have come to: from where they are in the picture to where they are now.
  const lay = (from: readonly [P2, P2, P2], to: readonly [P2, P2, P2]) => {
    const [[ax, ay], [bx, by], [cx, cy]] = from, [[px, py], [qx, qy], [rx, ry]] = to, x1 = bx - ax, y1 = by - ay, x2 = cx - ax, y2 = cy - ay, k = x1 * y2 - x2 * y1;
    const a = ((qx - px) * y2 - (rx - px) * y1) / k, c = ((rx - px) * x1 - (qx - px) * x2) / k, b = ((qy - py) * y2 - (ry - py) * y1) / k, e = ((ry - py) * x1 - (qy - py) * x2) / k;
    g.setTransform(a, b, c, e, px - a * ax - c * ay, py - b * ax - e * ay - cut);
  };
  const put = (name: string, from = 0, to = 1, of: ImageBitmap | OffscreenCanvas = sheet) => {
    const [sx, sy, sw, sh, x0, y0, x1, y1] = parts[name] as [number, number, number, number, number, number, number, number], h = (y1 - y0) * H;
    g.drawImage(of, sx * of.width, (sy + sh * from) * of.height, sw * of.width, sh * (to - from) * of.height, x0 * W, y0 * H + h * from, (x1 - x0) * W, h * (to - from));
  };
  // The dark that a bar's neighbour leaves on its left side: the bar's own outline, black, and gone where its front begins.
  const dark = new OffscreenCanvas(sheet.width * 0.4, sheet.height * 0.4), soft = dark.getContext("2d")!;
  soft.drawImage(sheet, 0, 0, dark.width, dark.height); soft.globalCompositeOperation = "source-in";
  for (let i = 1; i < N; i++) {
    const [sx, sy, sw, sh, x0, y0, x1, y1] = parts[`bar${i}`] as [number, number, number, number, number, number, number, number], [a, , c] = SEE.map((r) => r[0]! * (X[i]! - WIDE / 2 + 0.05) - r[1]! * DEEP / 2 + r[2]! * MID + r[3]!) as [number, number, number];
    const part = ((a / c + 1) / 2 - x0) / (x1 - x0), from = sx * dark.width, side = soft.createLinearGradient(from, 0, from + part * sw * dark.width, 0);
    parts[`side${i}`] = [sx, sy, sw * part, sh, x0, y0, x0 + (x1 - x0) * part, y1];
    for (const [at, k] of [[0, 0.85], [0.5, 0.75], [1, 0]] as const) side.addColorStop(at, `rgb(6 3 3 / ${k})`);
    soft.save(); soft.beginPath(); soft.rect(from, sy * dark.height, sw * dark.width, sh * dark.height); soft.clip(); soft.fillStyle = side; soft.fill(); soft.restore();
  }
  const flat = () => g.setTransform(1, 0, 0, 1, 0, -cut);
  const draw = () => {
    if (!W) return;
    flat(); g.clearRect(0, 0, W, H); put("floor");
    for (const [i, b] of bars.entries()) { const [x, y] = see(X[i]!, 0.4, 0), [p, q] = see(X[i]! + b.at * 1.1, 0.4, 0); g.setTransform(1, 0, 0, 1, p - x, q - y - cut); put(`shadow${i}`); }
    flat(); g.globalCompositeOperation = "destination-out"; // no shadow is cut off by the picture's edge
    for (const [from, to] of [[0, 0.055], [1, 0.925]] as const) { const out = g.createLinearGradient(from * W, 0, to * W, 0); out.addColorStop(0, "#000"); out.addColorStop(1, "rgb(0 0 0 / 0)"); g.fillStyle = out; g.fillRect(Math.min(from, to) * W, 0.74 * H, Math.abs(to - from) * W, 0.23 * H); }
    g.globalCompositeOperation = "source-over";
    for (let i = N - 1; i >= 0; i--) { // the camera stands to the left, so the left ones are in front
      const x = X[i]!, x3 = X[TIED]!, low = LOW[i]!, spot = (i: number, x: number, z: number, chain = false) => { const p = now(i, x, z, chain); return see(p[0], chain ? 0 : -DEEP / 2, p[1]); };
      lay([see(x3, 0, PIVOT), see(x3, 0, RING), see(x3 + 0.2, 0, RING)], [spot(i, x, PIVOT, true), spot(i, x, RING, true), spot(i, x + 0.2, RING, true)]); put("chain");
      const k = DANGLE.findIndex(([n]) => n === i);
      if (k >= 0) {
        const [hx, , hz] = HANG[k] as [number, number, number], [px, pz] = now(i, hx, hz), a = hung[k]!.a, c = Math.cos(a) * 0.5, s = Math.sin(a) * 0.5;
        lay([see(hx, 0, hz), see(hx, 0, hz - 0.5), see(hx + 0.5, 0, hz)], [see(px, 0, pz), see(px + s, 0, pz - c), see(px + c, 0, pz + s)]); put(`hang${k}`);
      }
      lay([see(x, -DEEP / 2, TOP), see(x, -DEEP / 2, low), see(x + 0.2, -DEEP / 2, low)], [spot(i, x, TOP), spot(i, x, low), spot(i, x + 0.2, low)]); put(`bar${i}`);
      if (i) { g.globalAlpha = Math.max(0, 1 - Math.max(0, bars[i]!.at - bars[i - 1]!.at + GAP) / 0.32) ** 1.5; put(`side${i}`, 0, 1, dark); g.globalAlpha = 1; } // the nearer the one beside it hangs, the darker the side between them
    }
    for (const [e, end] of ends.entries()) {
      const [kx, ky, kz] = KNOT[e] as [number, number, number], long = LONG[e]!, y = ky - 0.014;
      const [, , , , , top, , foot] = parts[`end${e}`]!, M = 14, at = (t: number): P2 => { const n = Math.min(LINKS - 1.001, t * (LINKS - 1)), k = Math.floor(n), f = n - k, a = end[k]!, b = end[k + 1]!; return [a.x + (b.x - a.x) * f, a.z + (b.z - a.z) * f]; };
      const share = (z: number) => (see(kx, y, z)[1] / H - top!) / (foot! - top!);
      for (let k = 0; k < M; k++) {
        const z0 = kz - long * k / M, z1 = kz - long * (k + 1) / M, p = at(k / M), q = at((k + 1) / M), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l * 0.05, nz = (q[0] - p[0]) / l * 0.05;
        lay([see(kx, y, z0), see(kx, y, z1), see(kx + 0.05, y, z0)], [see(p[0], y, p[1]), see(q[0], y, q[1]), see(p[0] + nx, y, p[1] + nz)]);
        put(`end${e}`, k ? Math.max(0, share(z0) - 0.006) : 0, k === M - 1 ? 1 : Math.min(1, share(z1) + 0.012));
      }
    }
    flat();
  };
  start();
  return {
    start, size, draw, step,
    point(u: number, v: number) {
      const [x, z] = hall(u, (v * canvas.height + cut) / H), t = clock, last = hand;
      const fast = last && t > last.t ? (x - last.x) / (t - last.t) : last?.v ?? 0;
      hand = { x, z, t, v: Math.max(-1.7, Math.min(1.7, last ? last.v + (fast - last.v) * 0.6 : 0)) };
      if (hand.v) { idle = 0; next = 4.5; }
    },
    release() { hand = null; },
  };
}
