// bun components/project/own/ignition-check.ts   the sound the page draws and plays: is it as loud as it should be, does it repeat every two turns, and does a cylinder that is off leave a hole?
import { Engine, order, running, throttleAt, turns } from "./ignition-sound";

const top = (w: Float32Array, a = 0, b = 1) => w.slice(Math.floor(a * w.length), Math.floor(b * w.length)).reduce((m, v) => Math.max(m, Math.abs(v)), 0);
const bad: string[] = [], must = (ok: boolean, what: string) => { if (!ok) bad.push(what); };
for (const rpm of [700, 1500, 3000, 6500]) {
  const w = turns(rpm);
  console.log(rpm, "rpm: loudest", top(w).toFixed(2), " middle", (w.reduce((s, v) => s + v, 0) / w.length).toFixed(4));
  must(top(w) > 0.15 && top(w) <= 0.82, `${rpm}: too quiet or cut off`);
  must(w.every(Number.isFinite), `${rpm}: not a number`);
}
const e = new Engine(48000, 700, throttleAt(700)); e.next(48000);
must(top(e.next(48000)[0]) > 0.15, "dies away while it runs");
// 700 rpm: pulses are 21 ms apart, so each eighth of the picture belongs to one cylinder.
const whole = turns(700), gap = turns(700, [order[2]!]), eighths = (w: Float32Array) => order.map((_, i) => top(w, i / 8, (i + 1) / 8).toFixed(2));
console.log("all eight  ", eighths(whole).join(" ")); console.log(`without ${order[2]}  `, eighths(gap).join(" "));
must(order.filter((_, i) => top(gap, i / 8, (i + 1) / 8) < 0.55 * top(whole, i / 8, (i + 1) / 8)).length === 1, "one cylinder off is not one hole");
console.log("path", running(900).length, "characters"); let t = performance.now(); running(700); running(6500); console.log("drawn in", (performance.now() - t).toFixed(1), "ms"); t = performance.now(); new Engine(48000, 3000, 0.5).next(48000); console.log("a second of sound in", (performance.now() - t).toFixed(1), "ms");
console.log(bad.length ? bad.join("\n") : "ok"); process.exit(bad.length ? 1 : 0);
