"use client";

import { useEffect, useRef, useState } from "react";

// What the scenes with a script of their own have in common: fetched when one is about to come to it, running only while it shows, following the mouse or a finger drawn
// sideways. The canvas lies in a box in a box; the outer one gets data-live while the script draws.
export type Live = { start(): void; size(): void; draw(): void; step(d: number): void; point(u: number, v: number): void; release(): void };
export const picture = async (src: string) => { const i = new Image(); i.src = src; await i.decode(); return i; };

// In the list the scenes near the top fetch what they need as soon as the page is there, but starting them takes time from it. So one that doesn't show waits until the visitor begins to move.
export const visitor = (cover: HTMLElement | null) => new Promise<void>((ok) => {
  if (!cover || scrollY > 0 || cover.hasAttribute("data-on")) return ok();
  const at = new AbortController(), shown = new MutationObserver(() => go()), go = () => { at.abort(); shown.disconnect(); ok(); };
  shown.observe(cover, { attributeFilter: ["data-on"] });
  for (const sign of ["scroll", "pointerdown", "pointermove", "keydown"]) addEventListener(sign, go, { passive: true, signal: at.signal });
});

// `fetched` gets the files and answers with what starts the scene.
export function useScene(fetched: (canvas: HTMLCanvasElement) => Promise<() => Live | null>) {
  const canvas = useRef<HTMLCanvasElement>(null), [stopped, setStopped] = useState(false), hold = useRef(false);
  useEffect(() => {
    const el = canvas.current!, box = el.parentElement!.parentElement!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // In the list the scene is always in its place, hidden: its name says when it is near, and data-on when it is the one that shows.
    const cover = el.closest<HTMLElement>("[data-cover]"), list = cover?.closest<HTMLElement>(".names"), name = cover && list!.querySelectorAll("[data-name]")[[...cover.parentElement!.children].indexOf(cover)];
    let made: Live | null = null, gone = false, seen = !!cover, frame = 0, last = 0, rest = 0;
    let from: { x: number; id: number } | null = null, dragged = false;
    const STEP = 1 / 240;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      rest += Math.min(0.05, last ? (now - last) / 1000 : 0); last = now;
      if (hold.current) { rest = 0; return; }
      for (; rest >= STEP; rest -= STEP) made!.step(STEP);
      made!.draw();
    };
    const run = () => {
      const on = !gone && !!made && seen && !document.hidden && (!cover || (cover.hasAttribute("data-on") && !list!.hasAttribute("data-away")));
      if (on && !frame) { made!.size(); made!.draw(); last = 0; frame = requestAnimationFrame(tick); box.dataset.live = ""; }
      else if (!on && frame) {
        cancelAnimationFrame(frame); frame = 0;
        if (cover && !cover.hasAttribute("data-on")) { made!.start(); delete box.dataset.live; } // the next time it begins from the picture again
      }
    };
    const load = async () => {
      if (document.readyState !== "complete") await new Promise((r) => addEventListener("load", r, { once: true })); // the picture comes first
      const start = await fetched(el);
      await visitor(cover);
      if (!gone) { made = start(); run(); }
    };
    const ahead = new IntersectionObserver(([x]) => { if (x!.isIntersecting) { ahead.disconnect(); load().catch(() => {}); } }, { rootMargin: cover ? "90% 0px" : "30% 0px" }); // without them the picture stays
    ahead.observe(name ?? el);
    const here = new IntersectionObserver(([x]) => { seen = x!.isIntersecting; run(); }), told = new MutationObserver(run), room = new ResizeObserver(() => { if (made && frame) { made.size(); made.draw(); } });
    if (cover) { told.observe(cover, { attributeFilter: ["data-on"] }); told.observe(list!, { attributeFilter: ["data-away"] }); } else here.observe(el);
    room.observe(el);
    // The mouse is always followed; a finger when it is drawn sideways. Up and down is still the page's.
    const look = (e: PointerEvent) => {
      if (!frame || hold.current || (e.pointerType !== "mouse" && !from)) return;
      if (from) { if (Math.abs(e.clientX - from.x) > 6) dragged = true; if (!dragged) return; }
      const r = el.getBoundingClientRect(), u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height;
      if (u > -0.25 && u < 1.1 && v > -0.1 && v < 1.1) made!.point(u, v);
    };
    const take = (e: PointerEvent) => { dragged = false; if (!e.button && frame && e.pointerType !== "mouse") from = { x: e.clientX, id: e.pointerId }; };
    const drop = () => { if (from && dragged) made?.release(); from = null; };
    const press = (e: MouseEvent) => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }; // playing is not pressing
    const at = new AbortController(), o = { signal: at.signal };
    addEventListener("pointermove", look, { ...o, passive: true }); el.addEventListener("pointerdown", take, o); el.addEventListener("click", press, o);
    for (const end of ["pointerup", "pointercancel"] as const) addEventListener(end, drop, o);
    document.addEventListener("visibilitychange", run, o);
    return () => { gone = true; at.abort(); cancelAnimationFrame(frame); [ahead, here, told, room].forEach((x) => x.disconnect()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `fetched` is only asked once
  }, []);
  return { canvas, stopped, toggle: () => { hold.current = !stopped; setStopped(!stopped); } };
}
