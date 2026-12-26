// Two short songs made of simple tones, four bars each at 120 beats a minute, in the same key. Each comes as [bass, the rest], so that the bass can be taken out.
const RATE = 22050, BEAT = 0.5, LONG = 16 * BEAT;
const hz = (n: number) => 440 * 2 ** ((n - 69) / 12);

export function songs(ctx: AudioContext) {
  const tape = () => new Float32Array(LONG * RATE);
  // One tone: n is a midi note, or a pitch that falls. What is longer than the tape goes on from its beginning.
  const tone = (to: Float32Array, beat: number, long: number, loud: number, n: number | ((s: number) => number), extra = 0, fade = 4) => {
    const from = Math.round(beat * BEAT * RATE), count = Math.round(long * BEAT * RATE);
    for (let i = 0, turn = 0; i < count; i++) {
      const s = i / RATE;
      turn += (2 * Math.PI * (typeof n === "number" ? hz(n) : n(s))) / RATE;
      to[(from + i) % to.length]! += loud * Math.min(1, s * 250) * Math.min(1, (count - i) / 200) * Math.exp(-fade * s) * (Math.sin(turn) + extra * Math.sin(2 * turn) + extra * 0.4 * Math.sin(3 * turn));
    }
  };
  let seed = 1, was = 0;
  const hiss = (to: Float32Array, beat: number, loud: number, fade: number) => {
    const from = Math.round(beat * BEAT * RATE);
    for (let i = 0; i < 0.12 * RATE; i++) {
      seed = (seed * 16807) % 2147483647;
      const now = seed / 1073741824 - 1;
      to[(from + i) % to.length]! += loud * Math.exp((-fade * i) / RATE) * (now - was);
      was = now;
    }
  };
  const kick = (to: Float32Array, beat: number) => tone(to, beat, 0.5, 0.75, (s) => 46 + 110 * Math.exp(-38 * s), 0, 11);
  const [low1, top1, low2, top2] = [tape(), tape(), tape(), tape()];
  const roots = [45, 41, 48, 43], chords = [[57, 60, 64, 67], [57, 60, 65, 69], [55, 60, 64, 67], [55, 59, 62, 69]];
  for (let bar = 0; bar < 4; bar++) {
    const at = bar * 4, root = roots[bar]!, chord = chords[bar]!;
    for (let b = 0; b < 4; b++) {
      kick(low1, at + b);
      kick(low2, at + b);
      hiss(top1, at + b + 0.5, 0.12, 45);
      for (let q = 0; q < 4; q++) hiss(top2, at + b + q / 4, q === 2 ? 0.1 : 0.04, 70);
      tone(low2, at + b + 0.5, 0.4, 0.3, root + (b % 2 ? 12 : 0), 0.5, 3); // song 2 jumps between the beats
    }
    for (const [b, long] of [[0, 1.4], [1.5, 1], [2.75, 1.2]] as const) tone(low1, at + b, long, 0.3, root, 0.5, 1.5); // song 1 stays low, but not lower than the speaker of a phone can play
    for (const n of chord) for (const b of [0, 2.5]) tone(top1, at + b, 2.6, 0.12, n, 0.25, 2.2);
    for (let q = 0; q < 16; q++) if (q % 8 !== 5) tone(top2, at + q / 4, 0.9, 0.14, chord[(q * 3) % 4]! + (q % 8 > 3 ? 24 : 12), 0.45, 7);
    for (const b of [1, 3]) hiss(top2, at + b, 0.3, 28);
  }
  return [[low1, top1], [low2, top2]].map((pair) => pair.map((d) => {
    const b = ctx.createBuffer(1, d.length, RATE);
    b.copyToChannel(d, 0);
    return b;
  }));
}
