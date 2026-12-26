"use client";

import { useEffect, useRef, useState } from "react";
import { rise } from "./spotifast-rise";
import { songs } from "./spotifast-songs";

export type MixWords = Record<"play" | "stop" | "where" | "bar" | "bass" | "one" | "two", string> & { parts: string[] };
const LONG = 16, BEFORE = 2, AFTER = 4; // eight bars at 120 beats a minute, a bar before and two after
const colours = [[30, 215, 96], [243, 241, 234]], still = [47, 51, 59];
// The groove of a record: the bass near the middle in one broad wave, the treble furthest out in fine ones. [radius, waves, height, breadth]
const grooves = [[[0.5, 9, 0.05, 0.05]], [[0.64, 26, 0.024, 0.022], [0.72, 30, 0.022, 0.02]], [[0.81, 84, 0.012, 0.01], [0.865, 90, 0.012, 0.01], [0.92, 96, 0.012, 0.01]]] as const;

function draw(to: HTMLCanvasElement, heard: number[], song: number, turn: number) {
  const size = Math.round(to.clientWidth * Math.min(2, devicePixelRatio)), c = to.getContext("2d");
  if (!c || !size) return;
  if (to.width !== size) to.width = to.height = size;
  c.setTransform(size / 2, 0, 0, size / 2, size / 2, size / 2);
  c.clearRect(-1, -1, 2, 2);
  c.lineJoin = "round";
  grooves.forEach((rings, part) => {
    const g = heard[part]!, mix = Math.min(1, g * 1.6);
    c.strokeStyle = `rgb(${still.map((v, i) => v + (colours[song]![i]! - v) * mix)})`;
    for (const [r, waves, high, broad] of rings) {
      c.lineWidth = Math.max(0.005, broad * g);
      c.beginPath();
      const steps = waves * 10;
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * 2 * Math.PI, at = r + high * g * Math.sin(a * waves) * (0.55 + 0.45 * Math.sin(a * 5 + r * 40));
        c.lineTo(at * Math.cos(a + turn), at * Math.sin(a + turn));
      }
      c.closePath();
      c.stroke();
    }
  });
}

// The change between two songs. It follows the page until one takes the handle or starts the sound.
export function Mix({ t }: { t: MixWords }) {
  const root = useRef<HTMLDivElement>(null), one = useRef<HTMLCanvasElement>(null), two = useRef<HTMLCanvasElement>(null), hand = useRef<HTMLInputElement>(null), bass = useRef<HTMLSpanElement>(null);
  const move = useRef<(s: number) => void>(undefined), toggle = useRef<() => void>(undefined), rows = useRef<(HTMLElement | null)[]>([]);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const box = root.current!, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let at = calm ? 6 : 0, own = calm, seen = false, frame = 0, last = 0, turn = 0;
    let ctx: AudioContext | undefined, all: GainNode | undefined, sides: { low: GainNode; cut: BiquadFilterNode; volume: GainNode }[] = [];

    const show = () => {
      const p = Math.min(1, Math.max(0, at / LONG)), pair = rise(p);
      if (ctx) sides.forEach((s, i) => {
        const set = (a: AudioParam, v: number) => a.setTargetAtTime(v, ctx!.currentTime, 0.012);
        set(s.low.gain, pair[i]!.bass);
        set(s.cut.frequency, Math.min(10500, pair[i]!.cut));
        set(s.cut.Q, 20 * Math.log10(pair[i]!.q));
        set(s.volume.gain, pair[i]!.volume);
      });
      if (!seen) return;
      [one, two].forEach((c, i) => draw(c.current!, pair[i]!.heard, i, turn + at * 0.5 + i));
      [2, 1, 0].forEach((part, row) => {
        const a = pair[0].heard[part]!, b = pair[1].heard[part]!;
        rows.current[row]!.style.transform = `translateX(${(100 * b) / (a + b)}%)`;
      });
      const from = p < 0.5 ? t.one : t.two;
      hand.current!.value = String(p * LONG);
      hand.current!.setAttribute("aria-valuetext", `${t.bar.replace("{n}", String(Math.min(8, Math.floor(p * 8) + 1)))}. ${t.bass} ${from}`);
      bass.current!.textContent = from;
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      setOn(false);
      if (!ctx) return;
      const was = ctx;
      all!.gain.setTargetAtTime(0, was.currentTime, 0.06);
      setTimeout(() => was.close(), 400);
      ctx = undefined;
    };
    const go = (now: number) => {
      const s = Math.min(0.1, (now - last) / 1000);
      last = now;
      at += s;
      if (!calm) turn += s * 1.4;
      show();
      if (at > LONG + AFTER) stop();
      else frame = requestAnimationFrame(go);
    };
    toggle.current = () => {
      if (frame) return stop();
      own = true;
      if (at <= 0 || at >= LONG) at = -BEFORE;
      ctx = new AudioContext();
      const made = songs(ctx), soft = ctx.createDynamicsCompressor(), when = ctx.currentTime + 0.05;
      all = ctx.createGain();
      all.gain.value = 0.6;
      all.connect(soft).connect(ctx.destination);
      sides = made.map(([lowest, rest], i) => {
        const low = ctx!.createGain(), cut = ctx!.createBiquadFilter(), volume = ctx!.createGain();
        cut.type = i ? "lowpass" : "highpass";
        [lowest!, rest!].forEach((b, n) => {
          const s = ctx!.createBufferSource();
          s.buffer = b;
          s.loop = true;
          (n ? s : s.connect(low)).connect(cut);
          s.start(when, (at + LONG) % 8);
        });
        cut.connect(volume).connect(all!);
        return { low, cut, volume };
      });
      setOn(true);
      last = performance.now();
      frame = requestAnimationFrame(go);
    };
    move.current = (s) => {
      own = true;
      at = s;
      show();
    };
    const follow = () => {
      if (own || !seen) return;
      const b = box.getBoundingClientRect(), h = innerHeight;
      at = Math.min(1, Math.max(0, (h * 0.42 - b.top) / (h * 0.78))) * LONG;
      show();
    };
    const look = new IntersectionObserver(([e]) => {
      seen = e!.isIntersecting;
      if (!seen && frame) stop();
      follow();
      show();
    });
    look.observe(box);
    const hide = () => document.hidden && frame && stop();
    addEventListener("scroll", follow, { passive: true });
    addEventListener("resize", show);
    document.addEventListener("visibilitychange", hide);
    return () => {
      look.disconnect();
      removeEventListener("scroll", follow);
      removeEventListener("resize", show);
      document.removeEventListener("visibilitychange", hide);
      if (frame) stop();
    };
  }, [t]);

  return (
    <div className="spf-mix" ref={root}>
      <div aria-hidden="true" className="spf-decks"><span className="spf-disc"><canvas ref={one} /><b>1</b></span><span className="spf-disc"><canvas ref={two} /><b>2</b></span></div>
      <div aria-hidden="true" className="spf-parts">{t.parts.map((p, i) => <div key={p}><i ref={(e) => { rows.current[i] = e; }}><b>{p}</b></i></div>)}</div>
      <input aria-label={t.where} aria-valuetext={t.bar.replace("{n}", "1")} defaultValue="0" max={LONG} min="0" onChange={(e) => move.current?.(+e.target.value)} ref={hand} step="0.1" type="range" />
      <div className="spf-row">
        <button className="spf-play" onClick={() => toggle.current?.()} type="button">{on ? t.stop : t.play}</button>
        <p className="spf-now">{t.bass} <span ref={bass}>{t.one}</span></p>
      </div>
    </div>
  );
}
