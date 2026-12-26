import { EVERY, FROM, PIECE, RATE, runs, turns } from "./formula-lap";

export { RATE };
export type Spot = { x: number; y: number; a: number };
const add = (list: number[]) => { let n = 0; return list.map((v) => (n += v)); };
const cars = runs.map(([along, right]) => [add(along), add(right)] as const);
export const CARS = cars.length, STEPS = (cars[0]![0].length - 2) * EVERY;

// The middle of the road, piece by piece, and which way it points in each joint.
const way = [0, ...add(turns).map((t) => t / 1000)];
const joints = way.reduce<[number, number][]>((all, a) => [...all, [all.at(-1)![0] + PIECE * Math.cos(a), all.at(-1)![1] + PIECE * Math.sin(a)]], [[0, 0]]);
const points = joints.map((_, i) => ((way[i - 1] ?? way[0]!) + (way[i] ?? way.at(-1)!)) / 2);

// A place so many metres along the road and so many to the right of its middle.
export function onRoad(along: number, right = 0): Spot {
  const u = Math.max(0, Math.min(way.length - 0.001, (along - FROM) / PIECE)), i = Math.floor(u), t = u - i, [p, q] = [joints[i]!, joints[i + 1]!];
  const a = points[i]! * (1 - t) + points[i + 1]! * t;
  return { x: p[0] * (1 - t) + q[0] * t - Math.sin(a) * right, y: p[1] * (1 - t) + q[1] * t + Math.cos(a) * right, a };
}
// The same road without its bends, for those who have asked for less motion.
export const onLine = (along: number, right = 0): Spot => ({ x: along, y: right, a: 0 });

function between(list: number[], step: number) {
  const u = Math.max(0, Math.min(STEPS, step)) / EVERY, i = Math.floor(u), t = u - i, p = list[Math.max(0, i - 1)]!, q = list[i]!, r = list[i + 1]!, s = list[i + 2] ?? r;
  return (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t * t * t) / 200;
}
export const along = (car: number, step: number) => between(cars[car]![0], step);
export const right = (car: number, step: number) => between(cars[car]![1], step);

// Which calculation the car had come to when it was here.
export function stepAt(car: number, metres: number) {
  let low = 0, high = STEPS;
  while (high - low > 0.01) { const mid = (low + high) / 2; if (along(car, mid) < metres) low = mid; else high = mid; }
  return low;
}
