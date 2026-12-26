"use client";

import { useRef, useState } from "react";
import { HIGH, LOW, prices, reached, when } from "./alertz-week";

export type LevelWords = {
  level: string;
  sent: string; // {n} {day} {hour}
  never: string;
  failed: string; // {n} {day} {hour}
  sentAgain: string;
  neverAgain: string;
  fail: string;
  arrive: string;
  days: readonly string[];
  short: readonly string[];
};
const ROOM = 9; // the levels stay this far apart, so that their handles can be told from each other
const y = (v: number) => ((HIGH - v) / (HIGH - LOW)) * 100;
const x = (i: number) => (i / prices.length) * 100;
const stairs = `M0 100V${y(prices[0]!)}${prices.map((p, i) => `V${y(p)}H${x(i + 1)}`).join("")}V100Z`;

const Letter = () => <svg aria-hidden="true" viewBox="0 0 60 42"><rect fill="#ffd23e" height="42" rx="6" width="60" /><path d="M4 6L30 25L56 6" fill="none" stroke="#282876" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5" /></svg>;

// A week of made-up prices and up to three levels. Every level can be moved, and shows the check that sends its email.
export function Levels({ t }: { t: LevelWords }) {
  const [levels, setLevels] = useState([226, 205, 180]);
  const [last, setLast] = useState(1);
  const [fails, setFails] = useState(false);
  const chart = useRef<HTMLDivElement>(null);
  const grip = useRef(0); // where on the handle the finger took hold

  const set = (n: number, v: number) => {
    const most = n ? levels[n - 1]! - ROOM : HIGH - 6, least = n < 2 ? levels[n + 1]! + ROOM : LOW + 6;
    setLast(n);
    setLevels(levels.map((l, i) => (i === n ? Math.max(least, Math.min(most, v)) : l)));
  };
  const mails = levels.map((l, n) => {
    const first = reached(Math.round(l)), again = fails && n === last && first >= 0 ? reached(Math.round(l), first) : undefined;
    return { first, again };
  });
  const tell = (n: number) => {
    const { first, again } = mails[n]!, put = (s: string, i: number) => { const w = when(i, t.days); return s.replace("{n}", String(n + 1)).replace("{day}", w.day).replace("{hour}", w.hour); };
    if (first < 0) return t.never.replace("{n}", String(n + 1));
    if (again === undefined) return put(t.sent, first);
    return `${put(t.failed, first)} ${again < 0 ? t.neverAgain : put(t.sentAgain, again)}`;
  };

  return (
    <div className="alz">
      <div className="alz-chart" onClick={(e) => (e.target as Element).closest("label") || set(last, at(chart.current!, e.clientY))} ref={chart}>
        <svg aria-hidden="true" className="alz-price" preserveAspectRatio="none" viewBox="0 0 100 100"><path d={stairs} /></svg>
        {levels.map((l, n) => {
          const { first, again } = mails[n]!, end = again ?? first, w = end >= 0 ? when(end, t.short) : undefined;
          return (
            <div className={n === last ? "alz-level on" : "alz-level"} key={n} style={{ top: `${y(l)}%` }}>
              <i style={{ transform: `scaleX(${end < 0 ? 1 : (end + 0.5) / prices.length})` }} />
              {again !== undefined ? <span aria-hidden="true" className="alz-mail lost" style={{ left: `${x(first + 0.5)}%` }}><Letter /></span> : null}
              {w ? <span aria-hidden="true" className={end > prices.length * 0.76 ? "alz-mail late" : "alz-mail"} style={{ left: `${x(end + 0.5)}%`, "--x": x(end + 0.5) } as React.CSSProperties}><Letter /><b>{w.day} {w.hour}</b></span> : null}
              <label
                onPointerDown={(e) => {
                  if (e.button) return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  grip.current = l - at(chart.current!, e.clientY);
                  setLast(n);
                }}
                onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && set(n, at(chart.current!, e.clientY) + grip.current)}
              >
                <span className="vh">{t.level} {n + 1}</span>
                <input aria-valuetext={`${Math.round(l)}. ${tell(n)}`} max={HIGH - 6} min={LOW + 6} onChange={(e) => set(n, Number(e.target.value))} onFocus={() => setLast(n)} step={1} type="range" value={Math.round(l)} />
                <span aria-hidden="true" className="alz-knob">{Math.round(l)}<svg viewBox="0 0 12 22"><path d="M1 8L6 2L11 8ZM1 14L6 20L11 14Z" /></svg></span>
              </label>
            </div>
          );
        })}
        <div aria-hidden="true" className="alz-days">{t.short.map((d) => <span key={d}>{d}</span>)}</div>
      </div>
      <div className="alz-foot">
        <p className="alz-says">{tell(last)}</p>
        <button className="link" onClick={() => setFails(!fails)} type="button">{fails ? t.arrive : t.fail}</button>
      </div>
    </div>
  );
}
const at = (el: Element, clientY: number) => { const b = el.getBoundingClientRect(); return HIGH - ((clientY - b.top) / b.height) * (HIGH - LOW); };
