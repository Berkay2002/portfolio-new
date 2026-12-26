"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export type Place = () => { y: number; speed: number };
export type SoundWords = { play: string; mute: string; music: string; engine: string };

const CROWN = 13.7; // where the file is on the long chord before the tower (design/tools/sound.py)
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (t: number) => t * t * (3 - 2 * t);

// The score of the film and the engine from Ignition Lab, only after a press. Everything follows the place on the page: in his glasses the
// music is far away and muffled, and it opens up as one goes through; it fades towards the engine, which revs with the scroll. All of it
// rests while the tab is hidden.
function begin(place: Place, level: (v: number[]) => void) {
  // The press asked for sound, so an iPhone plays it also with its side switch on silent.
  const session = (navigator as { audioSession?: { type: string } }).audioSession;
  if (session) session.type = "playback";
  const ctx = new AudioContext();
  const film = new Audio("/sound/meridian.m4a");
  film.loop = true;
  film.preload = "auto";
  const start = () => { if (film.currentTime < CROWN) film.currentTime = CROWN; };
  film.addEventListener("loadedmetadata", start, { once: true });
  const [score, engine, all] = [ctx.createGain(), ctx.createGain(), ctx.createGain()];
  score.gain.value = engine.gain.value = all.gain.value = 0;
  const glass = new BiquadFilterNode(ctx, { type: "lowpass", frequency: 500, Q: -3 }); // Q is in decibels here: no whistle at the edge
  const ear = new AnalyserNode(ctx, { fftSize: 256, smoothingTimeConstant: 0.75 });
  ctx.createMediaElementSource(film).connect(glass).connect(score).connect(all);
  engine.connect(all).connect(ear).connect(ctx.destination);
  let v8: AudioBufferSourceNode | undefined;
  let over = false;
  fetch("/sound/v8.wav")
    .then((r) => r.arrayBuffer())
    .then((b) => ctx.decodeAudioData(b))
    .then((buffer) => {
      if (over) return;
      v8 = new AudioBufferSourceNode(ctx, { buffer, loop: true });
      v8.connect(engine);
      v8.start();
    })
    .catch(() => {});
  film.play().catch(() => {});
  all.gain.setTargetAtTime(0.8, ctx.currentTime, 0.45);
  const bins = new Uint8Array(ear.frequencyBinCount);
  let revs = 0;
  let quiet = 0;
  const timer = setInterval(() => {
    const { y, speed } = place();
    const at = (lo: number, hi: number, soft: number) => Math.min(1, Math.max(0, (y - lo) / soft), Math.max(0, (hi - y) / soft));
    const through = ease(clamp((y - 0.3) / 1.05)); // 0 in his glasses, 1 in the city
    glass.frequency.setTargetAtTime(500 * 40 ** through, ctx.currentTime, 0.12);
    const loud = ease(at(-1, 4.65, 0.9)) * (0.42 + 0.58 * through);
    score.gain.setTargetAtTime(loud, ctx.currentTime, 0.25);
    // Far down the page the music waits where it was.
    quiet = loud ? 0 : quiet + 60;
    if (quiet > 1500 && !film.paused) film.pause();
    else if (loud && film.paused && !document.hidden) film.play().catch(() => {});
    revs += (Math.min(1, Math.abs(speed) * 0.55) - revs) * (Math.abs(speed) * 0.55 > revs ? 0.35 : 0.08);
    engine.gain.setTargetAtTime(ease(at(4.0, 7.3, 0.9)) * (0.48 + 0.15 * revs), ctx.currentTime, 0.25);
    v8?.playbackRate.setTargetAtTime(0.95 + revs * 1.7, ctx.currentTime, 0.09);
    ear.getByteFrequencyData(bins);
    level([[1, 3], [4, 9], [10, 24], [25, 60]].map(([a, b]) => { let s = 0; for (let i = a!; i <= b!; i++) s += bins[i]!; return s / (b! - a! + 1) / 255; }));
  }, 60);
  const rest = () => {
    if (document.hidden) {
      film.pause();
      ctx.suspend();
    } else {
      ctx.resume();
      quiet = 0;
      film.play().catch(() => {});
    }
  };
  document.addEventListener("visibilitychange", rest);
  return () => {
    over = true;
    document.removeEventListener("visibilitychange", rest);
    all.gain.cancelScheduledValues(ctx.currentTime);
    all.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    level([0, 0, 0, 0]);
    clearInterval(timer);
    setTimeout(() => {
      film.pause();
      film.removeAttribute("src");
      ctx.close();
    }, 600);
  };
}

// One sound, and a button at each place where it belongs: in the bar, by the film and by the engine.
export function Sound({ place, words }: { place: Place; words: SoundWords }) {
  const [on, setOn] = useState(false);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);
  const level = (v: number[]) => document.querySelectorAll<HTMLElement>(".bars i").forEach((b, i) => (b.style.transform = `scaleY(${(0.16 + 0.84 * Math.min(1, v[i % 4]! * 1.25)).toFixed(2)})`));
  const press = () => {
    stop.current?.();
    stop.current = on ? null : begin(place, level);
    setOn(!on);
  };
  const button = (slot: Element | null, className: string, say: string) =>
    slot ? createPortal(<button className={className} onClick={press} type="button">{on ? words.mute : say}<span aria-hidden="true" className={on ? "bars on" : "bars"}><i /><i /><i /><i /></span></button>, slot) : null;
  return (
    <>
      {button(document.getElementById("sound"), "tap", words.play)}
      {button(document.querySelector('[data-hear="the-meridian"]'), "link", words.music)}
      {button(document.querySelector('[data-hear="ignition-lab"]'), "link", words.engine)}
    </>
  );
}
