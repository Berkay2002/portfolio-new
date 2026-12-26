"use client";

import { useRef, useState } from "react";
import { css } from "./parts";

type Source = { name: string; at: [number, number] };
type Said = { fits: string; trust: string; report: string; empty: string; move: string; goes: string; stays: string };

// The rule in the app's own research route: relevanceScore >= 5 && credibilityScore >= 5.
const LEAST = 5;
const into = ([x, y]: [number, number]) => x >= LEAST && y >= LEAST;
const mark = (n: number) => Math.min(10, Math.max(1, Math.round(n)));

// Each source has two marks from 1 to 10. It is moved with a finger, with the arrow keys, or by pressing it and then a place.
export function Marks({ sources, t }: { sources: Source[]; t: Said }) {
  const [at, setAt] = useState(() => sources.map((s) => s.at));
  const [live, setLive] = useState<{ id: number; at: [number, number] }>(); // the one under the finger and the marks it would get there
  const [chosen, setChosen] = useState<number>();
  const [top, setTop] = useState<number>(); // the last one moved lies on top
  const [still, setStill] = useState(false); // from the keyboard nothing is animated
  const stage = useRef<HTMLDivElement>(null);
  const from = useRef<{ x: number; y: number; id: number; pointer: number; moved: boolean }>(undefined);
  const now = at.map((a, i) => (live?.id === i ? live.at : a));
  const used = now.flatMap((a, i) => (into(a) ? [i] : []));
  const put = (id: number, to: [number, number]) => { setTop(id); setAt((all) => all.map((a, i) => (i === id ? to : a))); };
  const step = () => { const s = stage.current!, p = s.querySelector("button")!; return [(s.clientWidth - p.offsetWidth) / 9, (s.clientHeight - p.offsetHeight) / 9] as const; };
  const under = (e: React.PointerEvent) => {
    const f = from.current!, [w, h] = step(), [x, y] = at[f.id]!;
    const dx = Math.min((10 - x) * w, Math.max((1 - x) * w, e.clientX - f.x)), dy = Math.max((y - 10) * h, Math.min((y - 1) * h, e.clientY - f.y));
    return { dx, dy, to: [mark(x + dx / w), mark(y - dy / h)] as [number, number] };
  };
  const drop = (e: React.PointerEvent<HTMLButtonElement>) => {
    const f = from.current;
    if (f?.pointer !== e.pointerId) return;
    if (f.moved) { put(f.id, under(e).to); setChosen(undefined); } else setChosen(chosen === f.id ? undefined : f.id);
    e.currentTarget.style.translate = "";
    from.current = undefined;
    setLive(undefined);
  };

  return (
    <div className={`clai-play${still ? " still" : ""}`} onKeyDown={() => setStill(true)} onPointerDown={() => setStill(false)}>
      <div className="clai-field">
        {/* The press on a place is only a second way: every source is a button that also answers to the arrow keys. */}
        <div className={`clai-stage${chosen === undefined ? "" : " waits"}`} onClick={(e) => {
          if (chosen === undefined || (e.target as Element).closest("button")) return;
          const b = e.currentTarget.getBoundingClientRect(), [w, h] = step(), p = e.currentTarget.querySelector("button")!;
          put(chosen, [mark(1 + (e.clientX - b.left - p.offsetWidth / 2) / w), mark(1 + (b.bottom - e.clientY - p.offsetHeight / 2) / h)]);
          setChosen(undefined);
        }} ref={stage}>
          <i aria-hidden="true" className="clai-lit" />
          {sources.map((s, i) => (
            <button
              aria-label={`${s.name}. ${t.fits}: ${now[i]![0]}. ${t.trust}: ${now[i]![1]}. ${into(now[i]!) ? t.goes : t.stays}`}
              aria-pressed={chosen === i}
              className={`${into(now[i]!) ? "in" : ""}${live?.id === i ? " held" : top === i ? " on-top" : ""}`}
              key={s.name}
              onKeyDown={(e) => {
                const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
                if (!d) return;
                e.preventDefault();
                put(i, [mark(at[i]![0] + d[0]!), mark(at[i]![1] + d[1]!)]);
              }}
              onPointerCancel={(e) => { if (from.current?.pointer === e.pointerId) { from.current = undefined; e.currentTarget.style.translate = ""; setLive(undefined); } }}
              onPointerDown={(e) => { if (from.current || e.button) return; from.current = { x: e.clientX, y: e.clientY, id: i, pointer: e.pointerId, moved: false }; e.currentTarget.setPointerCapture(e.pointerId); }}
              onPointerMove={(e) => {
                const f = from.current;
                if (f?.pointer !== e.pointerId || (!f.moved && Math.hypot(e.clientX - f.x, e.clientY - f.y) < 4)) return;
                f.moved = true;
                const { dx, dy, to } = under(e);
                e.currentTarget.style.translate = `${dx}px ${dy}px`;
                if (live?.id !== i || live.at[0] !== to[0] || live.at[1] !== to[1]) setLive({ id: i, at: to });
              }}
              onPointerUp={drop}
              style={css({ "--x": at[i]![0], "--y": at[i]![1], "--turn": `${[-5, 4, -3, 6, -6][i % 5]}deg` })}
              type="button"
            >
              <span>{s.name}</span>
            </button>
          ))}
        </div>
        <span aria-hidden="true" className="clai-x">{t.fits}{live ? <b>{live.at[0]}</b> : null}</span>
        <span aria-hidden="true" className="clai-y">{t.trust}{live ? <b>{live.at[1]}</b> : null}</span>
      </div>
      <div aria-live="polite" className="clai-report">
        <h3>{t.report}</h3>
        {used.length ? <ol>{used.map((i) => <li key={sources[i]!.name}>{sources[i]!.name}</li>)}</ol> : <p>{t.empty}</p>}
      </div>
      <p className="vh">{t.move}</p>
    </div>
  );
}
