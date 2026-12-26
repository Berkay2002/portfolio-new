// The shape of VoxelCraft's land, as the game calculates it: world/TerrainGenerator.cpp with the numbers in world/WorldConfig.h, and the Perlin noise of FastNoiseLite 1.1.1
// (MIT, Jordan Peck) that it stands on. Endless in every direction, the same each time. Without the rivers, which are cut in afterwards.
const SEED = 12345, turn = (d: number) => [Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)] as const;
const ways = Array.from({ length: 128 }, (_, i) => turn(i < 120 ? 82.5 - 15 * (i % 24) : 67.5 - 45 * (i - 120)));
const X = 501125321, Y = 1136930381;
const slope = (seed: number, x: number, y: number, dx: number, dy: number) => {
  let h = Math.imul(seed ^ x ^ y, 0x27d4eb2d);
  h ^= h >> 15;
  const [a, b] = ways[(h >> 1) & 127]!;
  return dx * a + dy * b;
};
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10), mix = (a: number, b: number, t: number) => a + t * (b - a);
function noise(seed: number, x: number, y: number) {
  const x0 = Math.floor(x), y0 = Math.floor(y), dx = x - x0, dy = y - y0, u = ease(dx), a = Math.imul(x0, X), b = Math.imul(y0, Y), c = (a + X) | 0, d = (b + Y) | 0;
  return 1.4247691104677813 * mix(mix(slope(seed, a, b, dx, dy), slope(seed, c, b, dx - 1, dy), u), mix(slope(seed, a, d, dx, dy - 1), slope(seed, c, d, dx - 1, dy - 1), u), ease(dy));
}
export function height(x: number, z: number) {
  const t = Math.min(1, Math.max(0, (noise(SEED + 1000, x * 0.005, z * 0.005) + 0.2) / 0.5)), hills = t * t * (3 - 2 * t); // plains, hills, or something between
  return Math.trunc(45 * (1 - hills) + 65 * hills) + Math.trunc(noise(SEED, x * 0.02, z * 0.02) * Math.trunc(8 * (1 - hills) + 35 * hills));
}
