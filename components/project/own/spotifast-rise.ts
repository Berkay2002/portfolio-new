// How Spotifast changes song on the beat: its preset Rise, from src/transition/preset.rs, curve.rs and dsp.rs in github.com/Berkay2002/spotifast.
// t runs from 0 to 1 over eight bars. Song 1 goes out and song 2 comes in.
const LOW = 300, HIGH = 6000; // two notes to measure the filters at: one between the app's 200 and 2,500 Hz, one above
// Four points at 0, 1/3, 2/3 and 1 are the heights of a cubic Bézier.
const bend = (t: number, from: number, to: number, [a, b, c, d]: number[]) => {
  const x = Math.min(1, Math.max(0, (t - from) / (to - from))), y = 1 - x;
  return a! * y * y * y + 3 * b! * y * y * x + 3 * c! * y * x * x + d! * x * x * x;
};
// What is left of a tone after a filter of the second order.
const through = (hz: number, cut: number, q: number, high: boolean) => {
  const r = hz / cut;
  return (high ? r * r : 1) / Math.hypot(1 - r * r, r / q);
};
const KILL = 10 ** (-26 / 20);

export function rise(t: number) {
  const out = { volume: bend(t, 0.75, 1, [1, 0.9, 0.5, 0]), bass: t < 0.5 ? 1 : KILL, cut: bend(t, 0.5, 1, [20, 60, 400, 1200]), q: t < 0.5 ? 0.707 : 0.707 + (t - 0.5) * 0.986 };
  const into = { volume: bend(t, 0, 0.25, [0, 0.5, 0.9, 1]), bass: t < 0.5 ? KILL : 1, cut: bend(t, 0, 0.5, [400, 1500, 9000, 20000]), q: 0.707 };
  const heard = (s: typeof out, high: boolean) => [s.volume * s.bass, ...[LOW, HIGH].map((hz) => Math.min(1, s.volume * through(hz, s.cut, s.q, high)))];
  return [{ ...out, heard: heard(out, true) }, { ...into, heard: heard(into, false) }] as const; // heard: bass, middle, treble
}
