"use client";

import { useEffect, useRef, useState } from "react";
import { css } from "./parts";

export type ChangeWords = Record<"pick" | "all" | "seen" | "s" | "member" | "drag" | "told" | "pace", string>;
const channels = ["game-night", "recipes", "cabin-weekend", "photos"]; // the channels of the pictures' demo server
const colours = ["#ff9585", "#ffc53d", "#ff9ecb", "#6fdca4"];
const ROWS = 27, ALL = 5000, SLOW = 1800, FAST = 120; // measured in the app, see lib/data/projects/vokko.ts

// 5,000 marks, 40 by 125. A pattern takes its colour from where it is written, so each drawing has its own.
const Marks = ({ id, className }: { id: string; className?: string }) => (
  <svg className={className} preserveAspectRatio="none" viewBox="0 0 400 625">
    <pattern height="5" id={id} patternUnits="userSpaceOnUse" width="10"><rect height="2.7" rx="1.1" width="7.6" x="1.2" y="1.1" /></pattern>
    <rect fill={`url(#${id})`} height="625" width="400" />
  </svg>
);

// One change of channel, made twice at the same time: on the left every member is drawn first, on the right only the rows that are seen.
export function Change({ t, lang }: { t: ChangeWords; lang: "en" | "sv" }) {
  const [want, setWant] = useState(0);
  const [left, setLeft] = useState(0); // the channel each column has reached
  const [right, setRight] = useState(0);
  const [top, setTop] = useState(0);
  const [run, setRun] = useState(0);
  const root = useRef<HTMLDivElement>(null), clock = useRef<HTMLElement>(null), track = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]), frame = useRef(0), touched = useRef(false);
  const n = (v: number) => v.toLocaleString(lang === "sv" ? "sv-SE" : "en-GB");
  const dec = (s: string) => (lang === "sv" ? s.replace(".", ",") : s);

  const go = (to: number) => {
    timers.current.forEach(clearTimeout);
    cancelAnimationFrame(frame.current);
    setWant(to);
    setRun((r) => r + 1);
    const from = performance.now();
    const tick = () => {
      const past = Math.min(SLOW, performance.now() - from);
      if (clock.current) clock.current.textContent = dec((past / 1000).toFixed(1));
      if (past < SLOW) frame.current = requestAnimationFrame(tick);
    };
    tick();
    timers.current = [window.setTimeout(() => setRight(to), FAST), window.setTimeout(() => setLeft(to), SLOW)];
  };
  // The first change makes itself when the columns are in the middle of the screen, unless the visitor was first or wants stillness.
  const first = useRef(go);
  useEffect(() => {
    first.current = go;
  });
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => {
      if (!e!.isIntersecting) return;
      seen.disconnect();
      if (!touched.current && !matchMedia("(prefers-reduced-motion: reduce)").matches) first.current(1);
    }, { rootMargin: "-46% 0px -46% 0px" });
    seen.observe(root.current!);
    const all = timers;
    return () => {
      seen.disconnect();
      all.current.forEach(clearTimeout);
      cancelAnimationFrame(frame.current);
    };
  }, []);

  const roll = (e: React.PointerEvent) => {
    const b = track.current!.getBoundingClientRect(), thumb = 64;
    setTop(Math.round(Math.max(0, Math.min(1, (e.clientY - b.top - thumb / 2) / (b.height - thumb))) * (ALL - ROWS)));
  };

  // Down is further down in the list, where a range would go back.
  const keys = (e: React.KeyboardEvent) => {
    const by = { ArrowDown: 1, ArrowUp: -1, PageDown: ROWS, PageUp: -ROWS }[e.key];
    if (!by) return;
    e.preventDefault();
    setTop((was) => Math.max(0, Math.min(ALL - ROWS, was + by)));
  };

  return (
    <div className="vkk-change" ref={root}>
      <fieldset className="vkk-channels" onPointerDown={() => (touched.current = true)}>
        <legend>{t.pick}</legend>
        {channels.map((c, i) => (
          <label key={c} style={css({ "--c": colours[i]! })}>
            <input
              checked={want === i}
              name="vkk-channel"
              onChange={() => {
                touched.current = true;
                go(i);
              }}
              type="radio"
            />
            <span><i aria-hidden="true">#</i>{c}</span>
          </label>
        ))}
      </fieldset>
      <div className="vkk-race">
        <div className="vkk-side" style={css({ "--c": colours[left]!, "--to": colours[want]! })}>
          <p>{t.all}</p>
          <div aria-hidden="true" className="vkk-field">
            <Marks id="vkk-was" />
            {run ? <Marks className="vkk-drawn" id="vkk-now" key={run} /> : null}
          </div>
          <p className="vkk-time"><b ref={clock}>{dec("1.8")}</b>{t.s}</p>
        </div>
        <div className="vkk-side" style={css({ "--c": colours[right]! })}>
          <p>{t.seen}</p>
          <div className="vkk-field vkk-rows">
            <ol aria-hidden="true" key={right}>
              {Array.from({ length: ROWS }, (_, i) => <li key={i}>{t.member} {n(top + i + 1)}</li>)}
            </ol>
            <div
              className="vkk-track"
              onPointerDown={(e) => {
                if (e.button) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                roll(e);
              }}
              onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && roll(e)}
              ref={track}
            >
              <input aria-label={t.drag} aria-valuetext={`${t.member} ${n(top + 1)}`} max={ALL - ROWS} min={0} onChange={(e) => setTop(Number(e.target.value))} onKeyDown={keys} type="range" value={top} />
              <i style={css({ "--at": top / (ALL - ROWS) })} />
            </div>
          </div>
          <p className="vkk-time"><b>{dec("0.12")}</b>{t.s}</p>
        </div>
      </div>
      <p aria-live="polite" className="vh">{run ? t.told.replace("{c}", channels[want]!) : ""}</p>
    </div>
  );
}
