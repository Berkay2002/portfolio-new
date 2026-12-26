// The ball on Albyrådet's square: where it is, the net it falls through, and how both are drawn over the picture. The picture, the front of the hoop and the ball's
// 24 pictures come from design/tools/alby_square.py, which also gives the numbers of its camera (camera.json). Metres; x to the right, y away, z up.
const SEE = [[4.464695, -1.987811, 0, -0.16329], [1.075624, 2.41589, 3.776769, -3.63475], [0.333179, 0.748333, -0.573576, 13.373489]] as const;
const HOOP = [0.78, 0.62, 2.2] as const, RIM = 0.39, BALL = 0.225, G = 8.6, SUN = [0.496, 0.336] as const; // how far a shadow falls for every metre up
const EYE = [-0.407, -0.914]; // the way to the camera, along the ground
const FREE = { x: [-0.95, 0.12], y: [-1.4, 0.55] } as const; // where nothing stands; in front of the four in a row there is more room to the left
const HOLD = 0.27; // from a little above the ring, on its way down, the ball belongs behind the ring's front
const FRONT = [0.501, 0.21981, 0.161, 0.04717] as const; // where the ring's front lies in the picture
const FRAMES = 24, N = 14, ROWS = 6, LONG = 0.52;
type P3 = readonly [number, number, number];

export function ball(canvas: HTMLCanvasElement, pictures: { rim: HTMLImageElement; ball: HTMLImageElement }) {
  const g = canvas.getContext("2d");
  if (!g) return null;
  let W = 0, H = 0;
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2.5), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (w && h && (w !== W || h !== H)) { W = canvas.width = w; H = canvas.height = h; }
  };
  const see = ([x, y, z]: P3): P3 => {
    const [a, b, c] = SEE.map((r) => r[0] * x + r[1] * y + r[2] * z + r[3]) as [number, number, number];
    return [(a / c + 1) * W / 2, (1 - b / c) * H / 2, 4.887 * W / 2 / c]; // where it is, and how many pixels a metre is there
  };
  // The point of the ground under a place in the picture (0 to 1), kept to where nothing stands.
  const ground = (u: number, v: number): [number, number] => {
    const X = u * 2 - 1, Y = 1 - v * 2, [a, b, c] = SEE;
    const p = a[0] - X * c[0], q = a[1] - X * c[1], r = X * c[3] - a[3], s = b[0] - Y * c[0], t = b[1] - Y * c[1], w = Y * c[3] - b[3], d = p * t - q * s;
    const y = Math.min(FREE.y[1], Math.max(FREE.y[0], (p * w - r * s) / d));
    return [Math.min(FREE.x[1], Math.max(FREE.x[0] - Math.min(0.62, Math.max(0, -y * 0.9)), (r * t - q * w) / d)), y];
  };

  // It begins over the ring, about to fall through: that is also the still picture.
  let at: [number, number, number], speed: [number, number, number], turn: number, spin: number, mode: "play" | "throw" | "fall" | "out", count: number, want: [number, number] | null, shoot: boolean, idle: number;
  type Knot = { a: number; row: number; out: number; dz: number; vo: number; vz: number };
  const net: Knot[] = [];
  const start = () => {
    at = [HOOP[0], HOOP[1], HOOP[2] + 0.36]; speed = [0, 0, -0.6]; turn = 7; spin = -5; mode = "fall"; count = 0; want = null; shoot = false; idle = 9;
    net.length = 0;
    for (let row = 0; row <= ROWS; row++) for (let i = 0; i < N; i++) net.push({ a: ((i + (row % 2) / 2) / N) * Math.PI * 2, row, out: 0, dz: 0, vo: 0, vz: 0 });
  };
  start();
  const wide = (row: number) => RIM - 0.008 - (RIM - 0.215) * Math.sin((row / ROWS) * 1.75) / Math.sin(1.571); // drawn together towards its end
  const hop = (to: readonly [number, number], t: number) => { speed = [(to[0] - at[0]) / t, (to[1] - at[1]) / t, G * t / 2]; spin = -(2.4 + Math.hypot(speed[0], speed[1]) * 2.2) * (speed[1] > 0 ? -1 : 1); };
  const landed = () => {
    count++;
    if (mode === "out" || mode === "fall") { mode = "play"; count = 0; }
    if (!want && (shoot || count > 1)) { // up to a good bit over the ring, and down in the middle of it
      const over = HOOP[2] + 0.62, up = Math.sqrt(2 * G * (over - at[2])), t = up / G + Math.sqrt((2 * (over - HOOP[2])) / G);
      speed = [(HOOP[0] - at[0]) / t, (HOOP[1] - at[1]) / t, up]; spin = -7; mode = "throw"; shoot = false; count = 0;
    } else hop(want ?? (count ? [-0.42, -0.62] : [-0.1, 0.02]), want ? 0.6 : 0.68);
  };
  const step = (d: number) => {
    idle += d;
    if (idle > 1.5) want = null;
    if (want && mode === "play") { // it turns in the air towards where one points
      const fall = (speed[2] + Math.sqrt(Math.max(0, speed[2] ** 2 + 2 * G * (at[2] - BALL)))) / G, k = 1 - Math.exp(-d * 9);
      if (fall > 0.05) for (const i of [0, 1] as const) speed[i] += (Math.max(-5, Math.min(5, (want[i] - at[i]) / fall)) - speed[i]) * k;
    }
    speed[2] -= G * d;
    if (mode === "throw" && speed[2] < 0 && at[2] < HOOP[2] + HOLD) mode = "fall";
    if (mode === "fall") {
      const deep = HOOP[2] - at[2]; // in the net: held back, and led to the middle
      for (const i of [0, 1] as const) { speed[i] += (HOOP[i] - at[i]) * 60 * d; speed[i] *= Math.exp(-d * 9); }
      if (deep > 0 && deep < LONG + BALL) speed[2] += (-2.1 - speed[2]) * (1 - Math.exp(-d * 9));
      if (deep > LONG + BALL * 1.6) { mode = "out"; spin = -3; }
    }
    for (const i of [0, 1, 2] as const) at[i] += speed[i] * d;
    turn += spin * d * (FRAMES / Math.PI);
    if (at[2] < BALL && speed[2] < 0) { at[2] = BALL; landed(); }
    for (const [i, k] of net.entries()) {
      if (!k.row) continue;
      const z = HOOP[2] - (k.row / ROWS) * LONG + k.dz, dz = z - at[2], inside = mode === "fall" && Math.abs(dz) < BALL;
      const press = inside ? Math.max(0, Math.sqrt(BALL * BALL - dz * dz) + 0.012 - wide(k.row)) : 0;
      const up = net[i - N]!; // the row above pulls it along
      k.vo += ((up.out * 0.55 - k.out) * 210 - k.vo * 7) * d; k.vz += ((up.dz * 0.75 - k.dz) * 260 - k.vz * 6.5) * d;
      if (press > k.out) { k.vo = Math.max(k.vo, (press - k.out) / d * 0.5); k.out = press; k.vz += (-1.6 - k.vz) * Math.min(1, d * 14); }
      k.out += k.vo * d; k.dz += k.vz * d;
      k.dz = Math.max(-0.12, Math.min(0.2, k.dz)); k.out = Math.max(-0.1, Math.min(0.16, k.out));
    }
  };

  const strings = (front: boolean) => {
    const place = (k: Knot): P3 => { const r = wide(k.row) + k.out; return [HOOP[0] + Math.cos(k.a) * r, HOOP[1] + Math.sin(k.a) * r, HOOP[2] - (k.row / ROWS) * LONG + k.dz]; };
    const path = new Path2D(), scale = see(HOOP)[2];
    for (let row = 1; row <= ROWS; row++) for (let i = 0; i < N; i++) {
      const k = net[row * N + i]!, side = row % 2 ? [i, i + 1] : [i - 1, i];
      for (const j of side) {
        const u = net[(row - 1) * N + ((j + N) % N)]!, mid = Math.cos(k.a) * EYE[0]! + Math.sin(k.a) * EYE[1]!;
        if ((mid > 0) !== front) continue;
        const [a, b] = see(place(u)), [c, e] = see(place(k));
        path.moveTo(a, b); path.lineTo(c, e);
      }
    }
    g.lineCap = "round";
    g.strokeStyle = front ? "rgb(96 74 20 / 0.5)" : "rgb(96 74 20 / 0.3)"; g.lineWidth = scale * 0.024; g.stroke(path);
    g.strokeStyle = front ? "#fff" : "#e9e4d6"; g.lineWidth = scale * 0.0145; g.stroke(path);
  };
  const draw = () => {
    if (!W) return;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    // The shadow lies on the ground, so it is drawn in the ground's own directions.
    const z = at[2] - BALL, sx = at[0] + SUN[0] * at[2], sy = at[1] + SUN[1] * at[2], [x0, y0] = see([sx, sy, 0]), [x1, y1] = see([sx + 0.1, sy, 0]), [x2, y2] = see([sx, sy + 0.1, 0]);
    const dark = 0.46 * Math.max(0, 1 - z / 1.25) ** 1.3, r = BALL * (1.12 + z * 0.55);
    if (dark > 0.01) {
      const soft = g.createRadialGradient(0, 0, r * Math.max(0.1, 0.62 - z * 0.5), 0, 0, r * (1.1 + z * 0.2));
      soft.addColorStop(0, `rgb(28 22 10 / ${dark})`); soft.addColorStop(1, "rgb(28 22 10 / 0)");
      g.setTransform((x1 - x0) * 10, (y1 - y0) * 10, (x2 - x0) * 10, (y2 - y0) * 10, x0, y0);
      g.fillStyle = soft; g.beginPath(); g.ellipse(0, 0, r * 1.5, r * 1.4, 0, 0, Math.PI * 2); g.fill(); g.setTransform(1, 0, 0, 1, 0, 0);
    }
    const [x, y, m] = see(at), d = BALL * m * 2 * 1.02, one = pictures.ball.naturalWidth / FRAMES, frame = ((Math.floor(turn) % FRAMES) + FRAMES) % FRAMES;
    const round = () => g.drawImage(pictures.ball, frame * one, 0, one, one, x - d / 2, y - d / 2, d, d);
    const inside = mode === "fall" || mode === "out";
    strings(false); if (inside) round(); strings(true); g.drawImage(pictures.rim, FRONT[0] * W, FRONT[1] * H, FRONT[2] * W, FRONT[3] * H); if (!inside) round();
  };
  return {
    start, size, draw, step,
    point(u: number, v: number) {
      const [x, y] = see(HOOP).map((n, i) => n / (i ? H : W)) as [number, number];
      if (Math.hypot(u - x, (v - y) * 1.06) < 0.17) { shoot = true; want = null; } // pointing at the hoop is asking for a throw
      else { want = ground(u, v); idle = 0; }
    },
    release() { want = null; shoot = true; },
  };
}
