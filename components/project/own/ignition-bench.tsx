"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { banks, Engine, order, running as drawn, throttleAt } from "./ignition-sound";
import { css } from "./parts";

export type BenchWords = { cylinder: string; one: string; lame: string; start: string; stop: string; speed: string; unit: string; locale: string };
const SLOW = 700, FAST = 6500;

// The sound: calculated in pieces of 40 ms, a fifth of a second ahead, on the page's own thread.
// shortcut: a page that stands still for longer than that would leave a gap in the sound; if it is ever heard, move Engine.next into an AudioWorklet as in the lab.
let ctx: AudioContext | undefined;
function play(e: Engine, running: boolean, ended?: () => void) {
  if ("audioSession" in navigator) (navigator.audioSession as { type: string }).type = "playback"; // an iPhone with its ringer off plays it too
  ctx ??= new AudioContext();
  const c = ctx, out = c.createGain();
  void c.resume();
  out.connect(c.destination);
  let at = 0, timer = 0, over = false;
  const piece = (n: number) => {
    const b = c.createBuffer(2, n, c.sampleRate), s = c.createBufferSource();
    e.next(n, running).forEach((wave, i) => b.copyToChannel(wave as Float32Array<ArrayBuffer>, i));
    s.buffer = b; s.connect(out); at = Math.max(at, c.currentTime + 0.03); s.start(at); at += n / c.sampleRate;
    return s;
  };
  const stop = () => {
    if (over) return;
    over = true;
    clearInterval(timer); document.removeEventListener("visibilitychange", hush); document.removeEventListener("play", other, true);
    out.gain.setTargetAtTime(0, c.currentTime, 0.03);
    setTimeout(() => out.disconnect(), 300);
    ended?.();
  };
  const hush = () => { if (document.hidden) stop(); }, other = (x: Event) => { if (!(x.target as HTMLMediaElement).muted) stop(); };
  if (!running) { piece(Math.round(c.sampleRate * 0.5)).onended = stop; return stop; }
  const fill = () => { if (c.state === "running") while (at < c.currentTime + 0.2) piece(Math.round(c.sampleRate * 0.04)); };
  fill(); timer = window.setInterval(fill, 30);
  document.addEventListener("visibilitychange", hush); document.addEventListener("play", other, true);
  return stop;
}
const rate = () => (ctx ??= new AudioContext()).sampleRate;

// Eight cylinders in the order they fire. Each is a button beside its own pulse; as one scrolls they fall into one line, and that is the wave of the whole engine.
export function Bench({ t, pulses, children }: { t: BenchWords; pulses: string[]; children: React.ReactNode }) {
  const [on, setOn] = useState(false), [rpm, setRpm] = useState(900), [off, setOff] = useState<number[]>([]);
  const engine = useRef<Engine>(undefined), quiet = useRef<() => void>(undefined), stage = useRef<HTMLDivElement>(null);
  const wave = useMemo(() => drawn(rpm, off), [rpm, off]);
  const stop = useCallback(() => { quiet.current?.(); quiet.current = undefined; }, []);

  useEffect(() => {
    const away = new IntersectionObserver(([x]) => { if (!x!.isIntersecting) stop(); });
    away.observe(stage.current!);
    return () => { away.disconnect(); stop(); };
  }, [stop]);

  const start = () => {
    if (on) return stop();
    const e = new Engine(rate(), rpm, throttleAt(rpm));
    e.off = off; engine.current = e;
    quiet.current = play(e, true, () => { engine.current = undefined; setOn(false); });
    setOn(true);
  };
  const press = (i: number, row: HTMLElement) => {
    const n = order[i]!;
    if (on) {
      const next = off.includes(n) ? off.filter((x) => x !== n) : [...off, n];
      if (engine.current) engine.current.off = next;
      return setOff(next);
    }
    if (off.includes(n)) return setOff(off.filter((x) => x !== n)); // put back, before one hears it alone again
    const e = new Engine(rate(), 900, 0.6);
    e.thump(i); play(e, false);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) row.querySelector("path")!.animate([{ transform: "scaleY(1.9)" }, { transform: "none" }], { duration: 480, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
  };
  const speed = (v: number) => { setRpm(v); if (engine.current) { engine.current.rpm = v; engine.current.throttle = throttleAt(v); } };

  return (
    <div className="iglb-stage" ref={stage}>
      <div className="iglb-pin">
        <div className="iglb-said">{children}</div>
        <div className="iglb-play" data-on={on || undefined}>
          <ol>
            {order.map((n, i) => (
              <li data-off={off.includes(n) || undefined} data-side={banks[i]} key={n} style={css({ "--i": i })}>
                <svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 400 100"><path d={pulses[banks[i]!]} /></svg>
                <button aria-label={`${t.cylinder} ${n}`} aria-pressed={on ? !off.includes(n) : undefined} onClick={(e) => press(i, e.currentTarget.parentElement!)} type="button"><b>{n}</b></button>
              </li>
            ))}
          </ol>
          <svg aria-hidden="true" className="iglb-wave" preserveAspectRatio="none" viewBox="0 0 800 100"><path d={wave} /></svg>
        </div>
        <div className="iglb-hands">
          <p><span aria-hidden={on}>{t.one}</span><span aria-hidden={!on}>{t.lame}</span></p>
          <button onClick={start} type="button"><span aria-hidden={on}>{t.start}</span><span aria-hidden={!on}>{t.stop}</span></button>
          <label><span>{t.speed} <output>{rpm.toLocaleString(t.locale).replace(/\s/g, "\u00a0")}{"\u00a0"}{t.unit}</output></span><input max={FAST} min={SLOW} onChange={(e) => speed(+e.target.value)} step={50} type="range" value={rpm} /></label>
        </div>
      </div>
    </div>
  );
}
