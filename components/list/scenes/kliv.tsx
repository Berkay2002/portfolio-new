"use client";

import { useEffect, useRef } from "react";
import "./kliv.css";
import type { Ask } from "./kliv-worker";
import { useScene } from "./use-scene";

// KLIV IF: the seven bars of the club's mark, hung up over judo mats like punch bags (design/tools/kliv_bars.py). Each carries one of the seven things that the club's
// page says children have tried in the holidays (klivif.se/lovaktiviteter, 2026-12-26). The still picture is the swinging script's own first moment.
export function Bars({ lang, eager, sizes = "(orientation: portrait) min(92vw, 50svh), min(49vw, 107svh)", alt = "", pause }: { lang: "en" | "sv"; eager?: boolean; sizes?: string; alt?: string; pause?: [string, string] }) {
  const worker = useRef<Worker>(null);
  useEffect(() => () => worker.current?.terminate(), []);
  const { canvas, stopped, toggle } = useScene((el) => new Promise((done) => {
    if (!el.isConnected || !el.transferControlToOffscreen) return; // a browser that old keeps the picture
    const w = (worker.current = new Worker(new URL("./kliv-worker.ts", import.meta.url), { type: "module" })), ask = (a: Ask, give: Transferable[] = []) => w.postMessage(a, give);
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2), above = el.closest("[data-cover]") ? 0 : Math.max(0, -el.parentElement!.getBoundingClientRect().top - scrollY); // on its own page the chains go on over the page's top
      el.style.height = above ? `calc(100% - ${above}px)` : "";
      return [Math.round(el.clientWidth * dpr), Math.round(el.clientHeight * dpr)] as [number, number];
    };
    let steps = 0;
    w.onmessage = () => done(() => ({
      start: () => ask("start"), size: () => ask({ size: size() }), step: () => { steps++; }, draw: () => { if (steps) ask({ steps }); steps = 0; },
      point: (u, v) => ask({ point: [u, v] }), release: () => ask("release"),
    }));
    const first = size(), sheet = el.transferControlToOffscreen();
    ask({ canvas: sheet, sheet: `/images/list/kliv-${lang}-parts-${first[0] > 1300 ? 2000 : first[0] > 800 ? 1200 : 760}.avif`, size: first }, [sheet]);
  }));
  return (
    <div className="klbar">
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <span><img alt={alt} decoding="async" fetchPriority={eager ? "high" : undefined} height={3600} loading={eager ? "eager" : "lazy"} sizes={sizes} src={`/images/list/kliv-${lang}-1000.avif`} srcSet={[440, 580, 760, 1000, 1440, 2000].map((w) => `/images/list/kliv-${lang}-${w}.avif ${w}w`).join(", ")} width={2000} /></span>
        <canvas aria-hidden="true" ref={canvas} />
      </div>
      {pause ? <button className="klbar-pause" onClick={toggle} type="button">{pause[stopped ? 1 : 0]}</button> : null}
    </div>
  );
}
