import type { turns } from "./fasttalk-voice";

// One line from edge to edge, and it is time: a second is equally long everywhere. Where somebody speaks it swings as loud as the voice is,
// and between the two voices it lies still for as long as the wait was: 0.49 seconds.
export type Turn = (typeof turns)[number];
export const SPAN = 3.9, PAUSE = 0.49, ASKED = 1.86, ANSWER = ASKED + PAUSE; // seconds from the left edge
const X = 1000 / SPAN, MID = 500, HIGH = 480;
const at = (s: number) => (s * X).toFixed(1);

// The voice grows up behind the pen, goes a little too far and settles.
const swell = (since: number) => (since <= 0 ? 0 : 1 - Math.exp(-since / 0.075) * Math.cos(since * 21));
function voice(from: number, long: number, loud: number[], pen: number) {
  if (pen <= from) return "";
  const step = long / loud.length, end = Math.min(pen, from + long);
  let d = `M${at(from)} ${MID}`, x = from, y = MID;
  const to = (nx: number, ny: number) => { const m = at((x + nx) / 2); d += `C${m} ${y.toFixed(1)} ${m} ${ny.toFixed(1)} ${at(nx)} ${ny.toFixed(1)}`; x = nx; y = ny; };
  loud.forEach((l, i) => { const t = from + (i + 0.5) * step; if (t < end) to(t, MID + (i % 2 ? 1 : -1) * Math.min(1, (l / 100) * swell(pen - t)) * HIGH); });
  to(end, MID);
  return d;
}
const flat = (from: number, to: number) => (to > from ? `M${at(from)} ${MID}H${at(to)}` : "");

// The whole drawing at one moment. `pen` is where in time one is.
export const draw = (t: Turn, pen: number) => ({
  before: flat(0, Math.min(pen, ASKED - t.asks)), ask: voice(ASKED - t.asks, t.asks, t.q, pen), wait: flat(ASKED, Math.min(pen, ANSWER)),
  answer: voice(ANSWER, t.answers, t.a, pen), after: flat(ANSWER + t.answers, pen), pen: `M${at(pen)} ${MID}h0.01`,
});
export const parts = ["before", "ask", "wait", "answer", "after", "pen"] as const;
export const waited = (pen: number) => Math.max(0, Math.min(PAUSE, pen - ASKED));

// When each word is said, by how far into the line it stands.
export const words = (text: string, from: number, long: number) => { let n = 0; return text.split(" ").map((w) => { const s = from + (n / text.length) * long; n += w.length + 1; return { w, s }; }); };
