// Drawn once on the server. Everything is measured in the box 840 x 900 of a scene.
const at = (...p: number[][]) => p.map(([x, y]) => `${x!.toFixed(0)} ${y!.toFixed(0)}`).join("L");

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
