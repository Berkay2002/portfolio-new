"use client";

import { useEffect, useRef, useState } from "react";
import { visitor } from "./use-scene";
import "./voxel-project.css";

// VoxelCraft: a piece of its world, cut out of the ground and floating in the sky, while a day goes round it. The picture is the same piece at the same moment
// (design/tools/voxel_still.mjs): it stands there first, and stays for those who want no motion or have no WebGL. The script is fetched when one is about to come to it.
const still = (w: number) => `/images/list/voxel-${w}.webp ${w}w`;

export function VoxelWorld({ eager, sizes = "(orientation: portrait) 47svh, min(48vw, 77svh)", alt = "", pause }: { eager?: boolean; sizes?: string; alt?: string; pause?: [string, string] } = {}) {
  const canvas = useRef<HTMLCanvasElement>(null), [stopped, setStopped] = useState(false), hold = useRef(false);
  useEffect(() => {
    const el = canvas.current!, box = el.parentElement!, calm = matchMedia("(prefers-reduced-motion: reduce)");
    if (calm.matches) return;
    // In the list the scene is always in its place, hidden: its name says when it is near, and data-on when it is the one that shows.
    const cover = el.closest<HTMLElement>("[data-cover]"), list = cover?.closest<HTMLElement>(".names"), name = cover && list!.querySelectorAll("[data-name]")[[...cover.parentElement!.children].indexOf(cover)];
    let made: Awaited<ReturnType<typeof import("./voxel-world").world>> = null, start = { yaw: 0, pitch: 0 }, gone = false, near = false, seen = !!cover;
    let frame = 0, last = 0, time = 0, clock = 0, slow = 0, frames = 0;
    let yaw = 0, pitch = 0, aim = 0, nod = 0, spin = 0, from: { x: number; at: number; id: number } | null = null, dragged = false, led = false;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const d = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
      if (++frames > 12 && frames < 60) { slow += d; if (frames === 59 && slow / 47 > 0.024) { made!.coarser(); frames = 0; slow = 0; } } // a weak graphics card gets fewer pixels instead of fewer pictures
      if (!hold.current) { clock += d; time += d / made!.DAY; }
      if (!from) { aim += spin * d; spin *= Math.exp(-d * 2.4); }
      const sway = led || from || hold.current ? 0 : Math.sin(clock * 0.42) * 0.3, k = 1 - Math.exp(-d * (from ? 18 : 5));
      yaw += (aim + sway - yaw) * k; pitch += (nod - pitch) * k;
      made!.draw(time, start.yaw + yaw, start.pitch + pitch, clock);
    };
    const run = () => {
      const on = !gone && !!made && seen && !document.hidden && (!cover || (cover.hasAttribute("data-on") && !list!.hasAttribute("data-away")));
      if (on && !frame) { made!.size(); last = 0; frames = slow = 0; frame = requestAnimationFrame(tick); box.dataset.live = ""; }
      else if (!on && frame) {
        cancelAnimationFrame(frame); frame = 0;
        if (cover && !cover.hasAttribute("data-on")) { time = clock = yaw = pitch = aim = nod = spin = 0; delete box.dataset.live; } // the next time it begins from the picture again
      }
    };
    const load = async () => {
      if (near) return;
      near = true;
      const { world, START } = await import("./voxel-world");
      await visitor(cover ?? null);
      if (gone) return;
      const w = await world(el, box); start = START;
      if (gone) { w?.stop(); return; }
      made = w;
      if (made) { made.size(); made.draw(0, START.yaw, START.pitch, 0); run(); }
    };
    const ahead = new IntersectionObserver(([x]) => { if (x!.isIntersecting) { ahead.disconnect(); load(); } }, { rootMargin: cover ? "90% 0px" : "30% 0px" });
    ahead.observe(name ?? el);
    const here = new IntersectionObserver(([x]) => { seen = x!.isIntersecting; run(); }), told = new MutationObserver(run), room = new ResizeObserver(() => { made?.size(); if (made && !frame && box.dataset.live !== undefined) made.draw(time, start.yaw + yaw, start.pitch + pitch, clock); });
    if (cover) { told.observe(cover, { attributeFilter: ["data-on"] }); told.observe(list!, { attributeFilter: ["data-away"] }); } else here.observe(el);
    room.observe(box);
    // The mouse turns the piece from wherever it is. A finger, or a pressed mouse, takes hold of it and turns it all the way round; up and down is still the page's.
    const look = (e: PointerEvent) => {
      if (from) {
        const x = e.clientX - from.x;
        if (Math.abs(x) > 6) dragged = true;
        const next = from.at + (x / box.clientWidth) * 3.4, d = Math.max(0.008, (e.timeStamp - was) / 1000);
        spin = Math.max(-5, Math.min(5, (next - aim) / d)); was = e.timeStamp; aim = next;
      } else if (e.pointerType === "mouse" && frame) { led = true; aim = (e.clientX / innerWidth - 0.5) * -1.5; nod = (e.clientY / innerHeight - 0.5) * 0.36; }
    };
    let was = 0;
    const take = (e: PointerEvent) => { dragged = false; if (e.button || !frame || (cover && e.pointerType === "mouse")) return; from = { x: e.clientX, at: aim, id: e.pointerId }; was = e.timeStamp; spin = 0; };
    const drop = () => { from = null; };
    const press = (e: MouseEvent) => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }; // turning it is not pressing it
    const lost = () => { cancelAnimationFrame(frame); frame = 0; made = null; delete box.dataset.live; };
    const at = new AbortController(), o = { signal: at.signal };
    addEventListener("pointermove", look, { ...o, passive: true }); el.addEventListener("pointerdown", take, o); el.addEventListener("click", press, o); el.addEventListener("webglcontextlost", lost, o);
    for (const end of ["pointerup", "pointercancel"] as const) addEventListener(end, drop, o);
    document.addEventListener("visibilitychange", run, o);
    return () => { gone = true; at.abort(); cancelAnimationFrame(frame); [ahead, here, told, room].forEach((x) => x.disconnect()); made?.stop(); };
  }, []);
  return (
    <div className="vxl">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt={alt} decoding="async" fetchPriority={eager ? "high" : undefined} height={2280} loading={eager ? "eager" : "lazy"} sizes={sizes} src="/images/list/voxel-1000.webp" srcSet={[480, 720, 1000, 1440, 1995].map(still).join(", ")} width={1995} />
      <canvas aria-hidden="true" ref={canvas} />
      {pause ? <button className="vxl-pause" onClick={() => { hold.current = !stopped; setStopped(!stopped); }} type="button">{pause[stopped ? 1 : 0]}</button> : null}
    </div>
  );
}
