// AniMatch's comparison: every field has its own similarity, and the weights say how much each one counts.
const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
export const FIELDS = 4;
export const REPORT = [25, 25, 15, 10]; // the weights in the course report, in hundredths. Theme had 25 too

function alike(like: string, a: number, b: number, field: number) {
  const [hi, lo] = a > b ? [a, b] : [b, a];
  const at = 2 * (((hi * (hi - 1)) / 2 + lo) * FIELDS + field);
  return (abc.indexOf(like[at]!) * 64 + abc.indexOf(like[at + 1]!)) / 4095;
}

// The titles closest to one of them, nearest first, each with its angle in degrees. Nothing to compare when no field counts.
export function closest(like: string, count: number, base: number, weights: number[], most: number) {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (!sum) return [];
  return Array.from({ length: count }, (_, i) => i)
    .filter((i) => i !== base)
    .map((id) => ({ id, angle: (Math.acos(Math.min(1, weights.reduce((s, w, f) => s + w * alike(like, base, id, f), 0) / sum)) * 180) / Math.PI }))
    .sort((a, b) => a.angle - b.angle || a.id - b.id)
    .slice(0, most);
}

// Where the arrows are drawn: at their own angle, or next to the one before when two would lie on each other. The ground is a thicker arrow, so the first keeps 3 degrees more.
export function spread(angles: number[], step: number, last: number) {
  const at: number[] = [];
  angles.forEach((a, i) => at.push(Math.min(last - (angles.length - 1 - i) * step, Math.max(a, (at[i - 1] ?? 3) + step))));
  return at;
}
