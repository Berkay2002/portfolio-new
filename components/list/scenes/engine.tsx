"use client";

import { useEffect, useRef } from "react";
import { parts, sheet, size } from "./engine-parts";

const part = (n: number, of: number) => `${((n / of) * 100).toFixed(3)}%`;
const css = (o: Record<string, string>) => o as React.CSSProperties;

// Berkay's V8, open, drawn as on the start page. Every group of parts is a flat piece cut out of one picture, and goes the way it goes in the model when
// the engine opens. By itself it opens and closes a little; under the pointer it is put together from the right to the left.
export function Engine() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!, scene = el.parentElement!, root = scene.closest<HTMLElement>("[data-field]");
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !scene.closest("[data-on]")) return;
      const r = scene.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
      el.style.setProperty("--shut", x < 0 ? "0" : Math.min(1, Math.max(0, 1.15 - x * 1.3)).toFixed(3));
    };
    root?.addEventListener("pointermove", move);
    return () => root?.removeEventListener("pointermove", move);
  }, []);
  return (
    <div className="engine" ref={box}>
      {parts.map(({ name, at: [l, t, w, h, x, y], move }) => (
        <i key={name} style={css({ left: part(l, size), top: part(t, size), width: part(w, size), height: part(h, size), "--x": (move[0] * size / w).toFixed(2), "--y": (move[1] * size / h).toFixed(2) })}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="" decoding="async" height={sheet[1]} loading="lazy" sizes="(min-width: 760px) 58vw, 116vw" src="/images/own/v8-parts.avif" srcSet={`/images/own/v8-parts-md.avif ${sheet[0] / 2}w, /images/own/v8-parts.avif ${sheet[0]}w`} style={{ width: part(sheet[0], w), left: part(-x, w), top: part(-y, h) }} width={sheet[0]} />
        </i>
      ))}
    </div>
  );
}
