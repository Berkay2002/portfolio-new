import { runs } from "@/components/playground/data";

// Drawn once on the server. Everything is measured in the box 840 x 900 of a scene.
const at = (...p: number[][]) => p.map(([x, y]) => `${x!.toFixed(0)} ${y!.toFixed(0)}`).join("L");

// A flight of wooden steps seen from below: treads of three boards, fronts and the side.
export const steps = (() => {
  const point = (t: number, w: number, h: number) => [10 + 0.87 * t + 0.87 * w, 640 - 0.5 * t + 0.5 * w - h];
  const n = 9, run = 150, rise = 84, wide = 560;
  return Array.from({ length: n }, (_, i) => n - 1 - i).map((k) => {
    const a = k * run, b = a + run, h = (k + 1) * rise, board = run / 3;
    return {
      side: `M${at(point(a, wide, 0), point(b, wide, 0), point(b, wide, h), point(a, wide, h))}Z`,
      front: `M${at(point(a, 0, h - rise), point(a, wide, h - rise), point(a, wide, h), point(a, 0, h))}Z`,
      boards: [0, 1, 2].map((j) => `M${at(point(a + j * board, 0, h), point(a + j * board, wide, h), point(a + (j + 1) * board - 7, wide, h), point(a + (j + 1) * board - 7, 0, h))}Z`),
    };
  });
})();

// One pull with a dry brush: a ragged band that thins out at its end.
export function brush(x: number, y: number, long: number, high: number, seed: number) {
  let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const n = 26;
  const top: string[] = [], low: string[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, thin = 0.5 * (1 - 0.35 * t) * Math.min(1, 0.55 + t * 9), bow = Math.sin(t * 2.6) * high * 0.22;
    top.push(`${(x + long * t).toFixed(0)} ${(y - bow - high * (thin + rnd() * 0.09)).toFixed(1)}`);
    low.unshift(`${(x + long * (t - 0.012 + rnd() * 0.02)).toFixed(0)} ${(y - bow + high * (thin * 0.9 + rnd() * 0.12)).toFixed(1)}`);
  }
  const hairs = Array.from({ length: 7 }, (_, i) => `M${(x + long * (0.93 + rnd() * 0.05)).toFixed(0)} ${(y - high * 0.42 + i * high * 0.13).toFixed(1)}l${(long * (0.05 + rnd() * 0.1)).toFixed(0)} ${(rnd() * 5 - 1).toFixed(1)}v${(3 + rnd() * 5).toFixed(1)}l-${(long * 0.1).toFixed(0)} 1Z`);
  return `M${top.join("L")}L${low.join("L")}Z${hairs.join("")}`;
}

// The sixty measured waits of the FastTalk benchmark, one bar each, model by model in turn, so they read as a voice.
export const voice = Array.from({ length: 20 }, (_, i) => runs.map((r) => r[i]!)).flat();

// 11,366 tests, one dot each.
export const TESTS = 11366, ACROSS = 94;
// The few that matter: cells of the enlarged field, spread so that two to four are under the glass wherever it is.
export const found = [[4, 4], [8, 7], [5, 9], [9, 3], [12, 6], [1, 6], [11, 11], [2, 1], [7, 13], [14, 2], [15, 9], [-2, 3], [-3, 9], [3, 14], [12, 15], [7, 0], [-1, 12], [16, 13], [10, -3], [4, -4], [-4, -1], [15, -4]];

// Two weeks of a chart: from what place to what place. The first one climbs from nine to one.
export const ribbons = ([[9, 1], [1, 3], [2, 5], [4, 2], [3, 7]] as const).map(([a, b]) => {
  const y = (p: number) => 40 + p * 94;
  return `M-40 ${y(a)}H120C380 ${y(a)} 380 ${y(b)} 640 ${y(b)}H900`;
});

// A piece of belt along a curve, with its stitches, so that one sees which way each piece runs in the knot.
function band(from: number[], over: number[], to: number[], wide: number, cut = 0) {
  const on = (t: number, side: number) => {
    const [x, y] = [0, 1].map((k) => (1 - t) ** 2 * from[k]! + 2 * t * (1 - t) * over[k]! + t * t * to[k]!) as [number, number];
    const [dx, dy] = [0, 1].map((k) => (1 - t) * (over[k]! - from[k]!) + t * (to[k]! - over[k]!)) as [number, number], l = Math.hypot(dx, dy), out = t === 1 ? (side / wide) * 2 * cut : 0;
    return [x - (dy / l) * side + (dx / l) * out, y + (dx / l) * side + (dy / l) * out];
  };
  const edge = (side: number, a = 0) => Array.from({ length: 13 - 2 * a }, (_, i) => on((i + a) / 12, side));
  return { d: `M${at(...edge(wide / 2), ...edge(-wide / 2).reverse())}Z`, seams: [-0.36, -0.18, 0, 0.18, 0.36].map((o) => `M${at(...edge(o * wide, 1))}`).join("") };
}
export const belt = { round: band([40, 606], [420, 700], [800, 606], 122), right: band([400, 640], [545, 672], [672, 862], 112, 16), left: band([440, 650], [300, 684], [178, 872], 112, -16), knot: band([497, 574], [452, 652], [350, 722], 104) };
