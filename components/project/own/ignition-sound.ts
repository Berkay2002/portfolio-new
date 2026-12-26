// The sound of Ignition Lab's V8, as the lab calculates it: every pulse goes through a short pipe with its echo and three tones of its own. Taken over from his
// src/exhaust-worklet.ts (MIT), with the settings the lab starts with. The page draws its waves with it and plays them with it, so what one sees is what one hears.
export const order = [1, 8, 4, 3, 6, 5, 7, 2]; // the firing order: eight pulses in two turns of the crank
export const banks = [0, 1, 1, 0, 1, 0, 0, 1]; // which side of the engine each of them is on: even in all, uneven on each side

class Tone {
  private last = 0; private older = 0; private a: number; private b: number; private gain: number;
  constructor(rate: number, hz: number, decay: number) {
    const r = Math.exp(-1 / (rate * decay)), w = (2 * Math.PI * hz) / rate;
    this.a = 2 * r * Math.cos(w); this.b = r * r; this.gain = (1 - r) * Math.sin(w);
  }
  next(x: number) {
    const y = x * this.gain + this.a * this.last - this.b * this.older;
    this.older = this.last; this.last = y;
    return y;
  }
}

class Pipe {
  private slow = 0; private fast = 0; private rough = 0; private low = 0; private low2 = 0; private back = 0; private dc = 0; private at = 0;
  private echo: Float32Array; private body: Tone; private bark: Tone; private throat: Tone;
  private slowly = 0; private cut = 0;
  constructor(private rate: number, private side: number) {
    this.echo = new Float32Array(Math.ceil(rate * 0.014));
    this.body = new Tone(rate, side ? 91 : 83, 0.018); this.bark = new Tone(rate, side ? 367 : 331, 0.006); this.throat = new Tone(rate, side ? 810 : 740, 0.003);
    this.tune(0.5);
  }
  tune(load: number) {
    this.slowly = Math.exp(-1 / (this.rate * (0.0024 - 0.0011 * load)));
    this.cut = 1 - Math.exp((-2 * Math.PI * (1100 + 3400 * load)) / this.rate);
  }
  fire(strength: number, since: number) {
    this.slow += strength * this.slowly ** since; this.fast += strength * Math.exp(-since / (0.00019 * this.rate)); this.rough += strength;
  }
  next(noise: number, load: number) {
    const { rate, echo } = this, source = this.slow - this.fast + noise * this.rough * (0.018 + 0.07 * load);
    this.slow *= this.slowly; this.fast *= Math.exp(-1 / (0.00019 * rate)); this.rough *= Math.exp(-1 / (0.004 * rate));
    this.low += this.cut * (source - this.low); this.low2 += this.cut * (this.low - this.low2);
    const read = (this.at - rate * (this.side ? 0.0053 : 0.0048) + echo.length) % echo.length, whole = Math.floor(read), part = read - whole;
    const returning = echo[whole]! * (1 - part) + echo[(whole + 1) % echo.length]! * part;
    this.back += (1 - Math.exp((-2 * Math.PI * 1800) / rate)) * (returning - this.back);
    echo[this.at] = this.low2 + 0.43 * this.back; this.at = (this.at + 1) % echo.length;
    const out = this.low2 - 0.58 * returning, full = out + 1.8 * this.body.next(out) + 1.4 * this.bark.next(out) + 8 * this.throat.next(out);
    this.dc += (1 - Math.exp((-2 * Math.PI * 140) / rate)) * (full - this.dc);
    return full - this.dc;
  }
}

export class Engine {
  off: readonly number[] = []; // cylinders that don't fire
  private speed: number; private load: number; private phase = 0; private event = 0; private seed = 0x21f0aaad; private pipes: [Pipe, Pipe];
  constructor(private rate: number, public rpm: number, public throttle: number) { this.speed = rpm; this.load = throttle; this.pipes = [new Pipe(rate, 0), new Pipe(rate, 1)]; }
  private noise() { let s = this.seed; s ^= s << 13; s ^= s >>> 17; s ^= s << 5; this.seed = s; return (s >>> 0) / 2147483648 - 1; }
  private strength() { return (0.15 * Math.sqrt(this.load) + 0.85 * this.load) * (1 + this.noise() * (0.035 + 0.045 * (1 - this.load))); }
  // One cylinder, once.
  thump(event: number) { this.pipes[banks[event] as 0 | 1].fire(this.strength(), 0); }
  // The next n samples, left and right. Between them the speed and the load glide to where they have been set.
  next(n: number, running = true) {
    const out = [new Float32Array(n), new Float32Array(n)] as const, [left, right] = this.pipes, fast = 1 - Math.exp(-1 / (0.09 * this.rate)), soon = 1 - Math.exp(-1 / (0.045 * this.rate));
    left.tune(this.load); right.tune(this.load);
    for (let i = 0; i < n; i++) {
      this.speed += fast * (this.rpm - this.speed); this.load += soon * (this.throttle - this.load);
      const step = this.speed / (15 * this.rate); // a pulse every quarter of a turn
      if (running && (this.phase += step) >= 1) {
        this.phase -= 1;
        const power = this.strength();
        if (!this.off.includes(order[this.event]!)) this.pipes[banks[this.event] as 0 | 1].fire(power, this.phase / step);
        this.event = (this.event + 1) % 8;
      }
      const l = left.next(this.noise(), this.load), r = right.next(this.noise(), this.load);
      out[0][i] = 0.82 * Math.tanh(2.7 * (l + 0.27 * r)); out[1][i] = 0.82 * Math.tanh(2.7 * (r + 0.27 * l));
    }
    return out;
  }
}
export const throttleAt = (rpm: number) => 0.35 + (0.45 * (rpm - 700)) / 5800;

const RATE = 24000; // enough for a drawing
// A wave as a filled shape in a box of 800 x 100, with its zero line in the middle.
function shape(wave: Float32Array, points: number, from = 0, wide = 800, high = 1) {
  const d: string[] = [];
  for (let i = 0; i <= points; i++) d.push(`${(from + (i / points) * wide).toFixed(1)} ${(50 - high * 50 * wave[Math.min(wave.length - 1, Math.round((i / points) * wave.length))]!).toFixed(1)}`);
  return `M${from} 50L${d.join("L")}L${from + wide} 50Z`;
}
// One pulse, drawn at 900 revolutions a minute: an eighth of the box is a quarter of a turn. It ends where it has died away. As tall as two rows.
export const alone = (side: 0 | 1) => { const e = new Engine(RATE, 900, 0.6); e.thump(side); const w = e.next((RATE * 60) / 900, false)[side], top = w.reduce((m, v) => Math.max(m, Math.abs(v)), 0), end = w.findLastIndex((v) => Math.abs(v) > top / 25); return shape(w.slice(0, end), 130, 0, (400 * end) / w.length, 2.1 / top); };
// Two whole turns of the running engine, both sides together, after it has run itself in. `edge` gives the line only, for a field that ends in it.
export function turns(rpm: number, off: readonly number[] = []) {
  const e = new Engine(RATE, rpm, throttleAt(rpm)), n = Math.round((RATE * 120) / rpm); e.off = off;
  e.next(n * Math.ceil(rpm / 900 + 1) + Math.round(n / 16)); // so that each cylinder fires in the middle of its eighth
  const [l, r] = e.next(n);
  return l.map((v, i) => (v + r[i]!) / 2);
}
export const running = (rpm: number, off?: readonly number[]) => shape(turns(rpm, off), 420, 0, 800, 1.5);
export const edge = (rpm: number) => shape(turns(rpm), 260).replace("M0 50", "M-1 101L-1 50").replace(/L800 50Z$/, "L801 50V101Z");
