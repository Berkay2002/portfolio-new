"use client";

import { useState } from "react";
import { closest, REPORT, spread } from "./animatch-like";

type Said = { weights: string[]; choose: string; near: string; reset: string; none: string };
const STEP = 9, LAST = 79, MOST = 7; // degrees between two arrows, the steepest one, and how many

// The chosen title lies along the ground, and the others stand at the angle the project measures between them.
export function Fan({ names, like, first, t }: { names: string[]; like: string; first: number; t: Said }) {
  const [base, setBase] = useState(first);
  const [weights, setWeights] = useState(REPORT);
  const [still, setStill] = useState(false); // from the keyboard nothing is animated
  const near = closest(like, names.length, base, weights, MOST);
  const at = spread(near.map((n) => n.angle), STEP, LAST);
  const place = new Map(near.map((n, i) => [n.id, { i, a: at[i]!, angle: Math.round(n.angle) }]));
  const own = weights.every((w, i) => w === REPORT[i]);

  return (
    <div className={`anif-play${still ? " still" : ""}`} onKeyDown={() => setStill(true)} onPointerDown={() => setStill(false)}>
      <div className="anif-fan">
        <ul>
          {names.map((name, id) => {
            const p = place.get(id), a = p?.a ?? (id === base ? 0 : 96);
            return (
              <li key={name} style={{ "--a": a } as React.CSSProperties}>
                <button className={p ? `anif-${p.i}` : "away"} disabled={!p} onClick={() => setBase(id)} style={{ transform: `rotate(${-a}deg)` }} type="button">
                  <span><b>{name}</b> <i>{p ? `${p.angle}°` : ""}</i></span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="anif-base">
          <select aria-label={t.choose} onChange={(e) => setBase(Number(e.target.value))} value={base}>
            {names.map((name, id) => <option key={name} value={id}>{name}</option>)}
          </select>
        </div>
        {near.length ? null : <p className="anif-none">{t.none}</p>}
      </div>
      <div className="anif-weights">
        {t.weights.map((name, f) => (
          <label key={name}>
            <span>{name}</span>
            <input max={50} min={0} onChange={(e) => setWeights(weights.map((w, i) => (i === f ? Number(e.target.value) : w)))} style={{ "--v": `${weights[f]! * 2}%` } as React.CSSProperties} type="range" value={weights[f]} />
          </label>
        ))}
        <button className="link" disabled={own} onClick={() => setWeights(REPORT)} type="button">{t.reset}</button>
      </div>
      <p aria-live="polite" className="vh">{near.length ? `${t.near} ${names[base]}: ${near.map((n) => names[n.id]).join(", ")}.` : ""}</p>
    </div>
  );
}
