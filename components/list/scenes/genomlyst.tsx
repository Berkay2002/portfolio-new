"use client";

import { useEffect, useRef, useState } from "react";
import { example, grade, type Key, level, show } from "@/components/project/own/genomlyst-rules";
import type { Locale } from "@/types";
import { FINDS, HOMES } from "./genomlyst-finds";
import { visitor } from "./use-scene";
import "./genomlyst.css";

// Genomlyst, "X-rayed": a sheet of the annual report cut and folded into a house, and a light that sees through it. Two pictures from the same camera
// (design/tools/genomlyst_house.py) and what the light finds, with the example report's own figures. Without the script or with reduced motion everything is found already.
const set = (kind: "out" | "in") => [480, 720, 1000, 1440, 2000].map((w) => `/images/list/genomlyst-${kind}-${w}.avif ${w}w`).join(", ");
const words = {
  en: { cash: "Cash", energy: "Energy/m²", debt: "Debt/m²", saving: "Saving/m²", sensitive: "Rate sensitivity", flow: "Cash flow", fees: "Share from fees", interest: "Interest cost", shock: "Rate shock", loss: "Saving below 0", years: "3 years", p: "p." },
  sv: { cash: "Kassa", energy: "Energi/kvm", debt: "Skuld/kvm", saving: "Sparande/kvm", sensitive: "Räntekänslighet", flow: "Kassaflöde", fees: "Årsavgifter", interest: "Räntekostnad", shock: "Räntechock", loss: "Minussparande", years: "3 år", p: "sid" },
};
// What more rests on the same thing: the loan carries the interest, and the pig is empty because nothing is left over.
const more: Partial<Record<Key, readonly (Key | "loss")[]>> = { debt: ["sensitive", "interest", "shock"], saving: ["loss", "flow"] };

export function House({ lang, eager, sizes = "(orientation: portrait) 47svh, min(48vw, 83svh)", alt = "", pause }: { lang: Locale; eager?: boolean; sizes?: string; alt?: string; pause?: [string, string] }) {
  const canvas = useRef<HTMLCanvasElement>(null), [stopped, setStopped] = useState(false), hold = useRef(false);
  useEffect(() => {
    const el = canvas.current!, box = el.closest<HTMLElement>(".gnh")!, [out, inside] = el.parentElement!.querySelectorAll("img");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // In the list the scene is always in its place, hidden: its name says when it is near, and data-on when it is the one that shows.
    const cover = el.closest<HTMLElement>("[data-cover]"), list = cover?.closest<HTMLElement>(".names"), name = cover && list!.querySelectorAll("[data-name]")[[...cover.parentElement!.children].indexOf(cover)];
    let made: Awaited<ReturnType<typeof import("./genomlyst-light").light>> = null, gone = false, seen = !!cover, frame = 0, last = 0;
    let from: { x: number } | null = null, dragged = false;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const d = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now;
      if (!hold.current) made!.step(d);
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
      const map = new Image(); map.src = `/images/list/genomlyst-map-${el.clientWidth * devicePixelRatio > 900 ? 1000 : 512}.avif`;
      for (const i of [out!, inside!]) i.loading = "eager";
      const [{ light }] = await Promise.all([import("./genomlyst-light"), map.decode(), out!.decode(), inside!.decode()]);
      await visitor(cover ?? null);
      if (gone) return;
      const lit = await light(el, box, { out: out!, inside: inside!, map });
      if (gone) { lit?.stop(); return; }
      made = lit;
      if (made) run(); else box.dataset.done = "";
    };
    const ahead = new IntersectionObserver(([x]) => { if (x!.isIntersecting) { ahead.disconnect(); load().catch(() => { box.dataset.done = ""; }); } }, { rootMargin: cover ? "90% 0px" : "30% 0px" });
    ahead.observe(name ?? el);
    const here = new IntersectionObserver(([x]) => { seen = x!.isIntersecting; run(); }), told = new MutationObserver(run), room = new ResizeObserver(() => { if (made && frame) { made.size(); made.draw(); } });
    if (cover) { told.observe(cover, { attributeFilter: ["data-on"] }); told.observe(list!, { attributeFilter: ["data-away"] }); } else here.observe(el);
    room.observe(el);
    // The light follows the mouse, and a finger when it is drawn sideways. Up and down is still the page's.
    const look = (e: PointerEvent) => {
      if (!frame || hold.current || (e.pointerType !== "mouse" && !from)) return;
      if (from) { if (Math.abs(e.clientX - from.x) > 6) dragged = true; if (!dragged) return; }
      const r = el.getBoundingClientRect(), u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height;
      if (u > -0.1 && u < 1.1 && v > -0.1 && v < 1.1) made!.point(u, v); else made!.lean(e.clientX / innerWidth, e.clientY / innerHeight); // further off it only leans that way, and goes on looking
    };
    const take = (e: PointerEvent) => { dragged = false; if (!e.button && frame && e.pointerType !== "mouse") from = { x: e.clientX }; };
    const drop = () => { from = null; };
    const press = (e: MouseEvent) => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }; // moving the light is not pressing
    const lost = () => { cancelAnimationFrame(frame); frame = 0; made = null; delete box.dataset.live; box.dataset.done = ""; };
    const at = new AbortController(), o = { signal: at.signal };
    addEventListener("pointermove", look, { ...o, passive: true }); el.addEventListener("pointerdown", take, o); el.addEventListener("click", press, o); el.addEventListener("webglcontextlost", lost, o);
    for (const end of ["pointerup", "pointercancel"] as const) addEventListener(end, drop, o);
    document.addEventListener("visibilitychange", run, o);
    return () => { gone = true; at.abort(); cancelAnimationFrame(frame); [ahead, here, told, room].forEach((x) => x.disconnect()); made?.stop(); };
  }, []);
  const w = words[lang];
  return (
    <div className="gnh">
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt={alt} decoding="async" fetchPriority={eager ? "high" : undefined} height={2120} loading={eager ? "eager" : "lazy"} sizes={sizes} src="/images/list/genomlyst-out-1000.avif" srcSet={set("out")} width={2000} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" className="gnh-in" decoding="async" height={2120} loading={eager ? "eager" : "lazy"} sizes={sizes} src="/images/list/genomlyst-in-1000.avif" srcSet={set("in")} width={2000} />
        <canvas aria-hidden="true" ref={canvas} />
        <b aria-hidden="true" className="gnh-stamp"><i>{grade(example).letter}</i></b>
        {[...FINDS, HOMES].map(({ key }) => (
          <div aria-hidden="true" className={`gnh-tab ${key}`} data-find={key} key={key}>
            {[key, ...(more[key] ?? [])].map((k, i) => <p data-level={k === "loss" ? 0 : level(k, example.figures[k])} data-up={i ? undefined : ""} key={k}><b>{k === "loss" ? w.years : show(k, lang)}</b><span>{w[k]}, {w.p}&nbsp;{k === "loss" ? example.lossPage : example.pages[k]}</span></p>)}
          </div>
        ))}
      </div>
      {pause ? <button className="gnh-pause" onClick={() => { hold.current = !stopped; setStopped(!stopped); }} type="button">{pause[stopped ? 1 : 0]}</button> : null}
    </div>
  );
}
