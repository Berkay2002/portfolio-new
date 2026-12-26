"use client";

import { useEffect, useRef, useState } from "react";
import "./albyradet.css";

// Albyrådet: the organisation's own page laid down like the square they play on, with the real things from Botkyrka Chill standing on it (design/tools/alby_square.py).
// The ball bounces to where one points, and goes through the hoop. Pictures first; the ball's script is fetched when one is about to come to it.
const set = (w: number) => `/images/list/alby-square-${w}.avif ${w}w`;

export function Square({ eager, sizes = "(orientation: portrait) 47svh, min(48vw, 83svh)", alt = "", pause }: { eager?: boolean; sizes?: string; alt?: string; pause?: [string, string] } = {}) {
  const canvas = useRef<HTMLCanvasElement>(null), [stopped, setStopped] = useState(false), hold = useRef(false);
  useEffect(() => {
    const el = canvas.current!, box = el.closest<HTMLElement>(".alsq")!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // In the list the scene is always in its place, hidden: its name says when it is near, and data-on when it is the one that shows.
    const cover = el.closest<HTMLElement>("[data-cover]"), list = cover?.closest<HTMLElement>(".names"), name = cover && list!.querySelectorAll("[data-name]")[[...cover.parentElement!.children].indexOf(cover)];
    let made: ReturnType<typeof import("./albyradet-ball").ball> = null, gone = false, seen = !!cover, frame = 0, last = 0, rest = 0;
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
      const picture = async (src: string) => { const i = new Image(); i.src = src; await i.decode(); return i; };
      const [{ ball }, rim, round] = await Promise.all([import("./albyradet-ball"), picture("/images/list/alby-rim.webp"), picture("/images/list/alby-ball.avif")]);
      if (!gone) { made = ball(el, { rim, ball: round }); run(); }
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
  }, []);
  return (
    <div className="alsq">
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt={alt} decoding="async" fetchPriority={eager ? "high" : undefined} height={2120} loading={eager ? "eager" : "lazy"} sizes={sizes} src="/images/list/alby-square-1000.avif" srcSet={[480, 720, 1000, 1440, 2000].map(set).join(", ")} width={2000} />
        {/* The ball over the ring and the net, as the script draws them in its first moment. */}
        <span className="alsq-still">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="" decoding="async" height={428} loading={eager ? "eager" : "lazy"} src="/images/list/alby-still.avif" width={322} />
        </span>
        <canvas aria-hidden="true" ref={canvas} />
      </div>
      {pause ? <button className="alsq-pause" onClick={() => { hold.current = !stopped; setStopped(!stopped); }} type="button">{pause[stopped ? 1 : 0]}</button> : null}
    </div>
  );
}
