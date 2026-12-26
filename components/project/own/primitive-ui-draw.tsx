"use client";

import { useEffect, useRef, useState } from "react";
import { css } from "./parts";

export type DrawWords = { steps: string[]; code: string[]; done: string; flips: string; hand: string; toggle: string; note: string };
const ALL = 8, TAKES = 5200; // eight steps, and how long they take when they draw themselves
// Where the handle is in each of the twelve pictures of a fifth of a second at 60 a second, on Flutter's easeInOut: cubic-bezier(.42, 0, .58, 1).
const ghosts = Array.from({ length: 12 }, (_, i) => {
  const at = (a: number, b: number, u: number) => 3 * (1 - u) ** 2 * u * a + 3 * (1 - u) * u * u * b + u ** 3;
  let lo = 0, hi = 1;
  for (let k = 0; k < 24; k++) { const u = (lo + hi) / 2; if (at(0.42, 0.58, u) < (i + 1) / 12) lo = u; else hi = u; }
  return Number(at(0, 1, lo).toFixed(4));
});

// The page is sent with everything drawn. If the drawing is still further down it is wiped, and draws itself once when one gets there, or as far as one pulls.
export function Draw({ t }: { t: DrawWords }) {
  const root = useRef<HTMLDivElement>(null), hand = useRef<HTMLInputElement>(null), own = useRef(false), to = useRef<(p: number) => void>(undefined);
  const [step, setStep] = useState(ALL), [on, setOn] = useState(true), [flips, setFlips] = useState(0);

  useEffect(() => {
    const box = root.current!, part = (name: string) => box.querySelector<SVGElement | HTMLElement>(`.pmu-${name}`)!.style;
    const show = (p: number) => {
      const q = (n: number) => Math.min(1, Math.max(0, p - n)), wipe = (v: number) => (v === 1 ? "" : `inset(-1% ${100 - v * 100}% -1% 0)`);
      part("shadow").opacity = String(q(0));
      part("card").clipPath = wipe(q(1));
      part("track").clipPath = wipe(q(2));
      part("thumb").clipPath = wipe(q(3));
      part("shade").opacity = String(q(4));
      part("cross").transform = `translate(${q(5) * 50}%, ${q(5) * 50}%) rotate(${q(6) * -90}deg)`;
      part("cross").opacity = String(Math.min(1, q(5) * 6) * (1 - Math.max(0, q(7) * 5 - 4)));
      part("arc").strokeDashoffset = String(72 * (1 - q(7)));
      part("arc").opacity = q(7) ? "1" : "0"; // a round end shows even on a line of no length
      const side = p / ALL;
      part("pulled").clipPath = `inset(0 ${100 - side * 100}% 0 0)`;
      part("grip").transform = `translateX(${side * 100}%)`;
      hand.current!.value = String(p);
      setStep(Math.min(ALL, Math.floor(p)));
    };
    to.current = show;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || box.getBoundingClientRect().top < innerHeight * 0.7) return;
    show(0);
    let frame = 0;
    const seen = new IntersectionObserver(([e]) => {
      if (!e!.isIntersecting) return;
      seen.disconnect();
      const from = performance.now(), go = (now: number) => {
        if (own.current) return;
        const p = Math.min(1, Math.max(0, (now - from) / TAKES)) * ALL;
        show(p);
        if (p < ALL) frame = requestAnimationFrame(go);
      };
      frame = requestAnimationFrame(go);
    }, { threshold: 0.55 });
    seen.observe(box);
    return () => { seen.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  const take = (p: number) => { own.current = true; to.current?.(p); }, whole = step === ALL;
  return (
    <div className="pmu-scene" data-off={!on || undefined} ref={root}>
      <div className="pmu-board">
        <span aria-hidden="true" className="pmu-plan" /><span aria-hidden="true" className="pmu-shadow" /><span aria-hidden="true" className="pmu-card" />
        <button aria-checked={on} aria-label={t.toggle} className="pmu-switch" disabled={!whole} onClick={() => { setOn(!on); setFlips(flips + 1); }} role="switch" type="button">
          <span className="pmu-plan" /><span className="pmu-track"><i /></span>
          {whole && flips > 0 && <span className="pmu-ghosts" key={flips}>{ghosts.map((x, i) => <i key={x} style={css({ "--x": on ? x : 1 - x, "--n": i })} />)}</span>}
          <span className="pmu-moves"><span className="pmu-thumb"><i /><i className="pmu-shade" /></span></span>
        </button>
        <span aria-hidden="true" className="pmu-ring">
          <span className="pmu-plan" />
          <svg viewBox="0 0 1000 1000"><circle className="pmu-arc" cx="500" cy="500" fill="none" pathLength="100" r="420" stroke="#9c27b0" strokeDasharray="72 100" strokeLinecap="round" strokeWidth="150" transform="rotate(-90 500 500)" /></svg>
          <span className="pmu-cross"><i /><i /></span>
        </span>
      </div>
      <div className="pmu-pull">
        <span aria-hidden="true" className="pmu-line" /><span aria-hidden="true" className="pmu-line pmu-pulled" /><span aria-hidden="true" className="pmu-grip"><i /></span>
        <input aria-label={t.hand} aria-valuetext={whole ? t.done : t.steps[step]} defaultValue={ALL} max={ALL} min="0" onChange={(e) => take(Number(e.target.value))} onKeyDown={(e) => {
          const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
          if (!by) return;
          e.preventDefault();
          const p = Number(e.currentTarget.value);
          take(Math.min(ALL, Math.max(0, by > 0 ? Math.floor(p) + 1 : Math.ceil(p) - 1)));
        }} onPointerDown={() => { own.current = true; }} ref={hand} step="0.01" type="range" />
      </div>
      <ol className="pmu-steps">
        {t.steps.map((s, i) => <li data-now={i === step || undefined} key={s}><b>{s}</b><code>{t.code[i]}</code></li>)}
        <li data-now={whole || undefined}><b role="status">{whole && flips ? t.flips : t.done}</b></li>
      </ol>
      <p className="pmu-note">{t.note}</p>
    </div>
  );
}
