"use client";

import { useEffect, useRef, useState } from "react";

const PAGES = [26, 44, 47, 50, 51, 54], ACROSS = 4, DOWN = 6;
const src = (n: number, size = "") => `/images/own/inkwell/${n}${size}.webp`;

// Pages of the thesis in tiles, with the engine's own order: what is seen now is drawn first, one tile at a time, and a tile that has left the screen
// before its turn is dropped. Until a tile is drawn, a small old picture lies in its place. How many are dropped is up to the visitor's own speed.
export function Tiles({ t, label, children }: { t: { none: string; one: string; many: string }; label: string; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [dropped, setDropped] = useState<number>();

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const queue = new Set<Element>();
    const each = innerWidth < 760 ? 14 : 7; // ms a tile: a computer sees three pages at once
    let frame = 0, last = 0, lost = 0, rest: ReturnType<typeof setTimeout> | undefined;
    const draw = (now: number) => {
      const most = Math.min(5, Math.max(1, Math.round((now - last) / each))); // the same speed whatever the screen's own is
      last = now;
      [...queue].slice(-most).forEach((i) => { queue.delete(i); i.toggleAttribute("data-drawn", true); });
      frame = queue.size ? requestAnimationFrame(draw) : 0;
    };
    const seen = new IntersectionObserver((all) => {
      all.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) { if (!target.hasAttribute("data-drawn")) queue.add(target); return; }
        if (queue.delete(target)) lost++;
        target.removeAttribute("data-drawn");
      });
      if (queue.size && !frame) { last = performance.now(); frame = requestAnimationFrame(draw); }
      clearTimeout(rest);
      rest = setTimeout(() => setDropped(lost), 240);
    });
    // The tiles exist only when something can draw them. Without a script the pages are simply there.
    el.toggleAttribute("data-live", true);
    el.querySelectorAll(".inkp-tile").forEach((i) => seen.observe(i));
    return () => { seen.disconnect(); cancelAnimationFrame(frame); clearTimeout(rest); };
  }, []);

  const [problem, choice] = Array.isArray(children) ? children : [children];
  return (
    <div className="inkp-tiles" ref={root}>
      <div className="inkp-why">{problem}</div>
      <div aria-label={label} className="inkp-pages" role="img">
        {PAGES.map((n) => (
          <div className="inkp-page" key={n}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="" height={1754} loading="lazy" sizes="(max-width: 759px) 88vw, 31vw" src={src(n)} srcSet={`${src(n, "-sm")} 780w, ${src(n)} 1240w`} width={1240} />
            <div>{Array.from({ length: ACROSS * DOWN }, (_, i) => <i className="inkp-tile" key={i} style={{ backgroundImage: `url(${src(n, "-soft")})`, backgroundPosition: `${((i % ACROSS) / (ACROSS - 1)) * 100}% ${(Math.floor(i / ACROSS) / (DOWN - 1)) * 100}%` }} />)}</div>
          </div>
        ))}
      </div>
      <div className="inkp-how2">{choice}<p className="inkp-count">{dropped === undefined ? null : dropped === 0 ? t.none : dropped === 1 ? t.one : t.many.replace("{n}", String(dropped))}</p></div>
    </div>
  );
}
