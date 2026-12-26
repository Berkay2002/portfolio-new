"use client";

import { useEffect, useRef } from "react";

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
// Where in the picture the cards that are found stand before they are taken out (across, down between the horizon and the lower edge), and from where each search sets out.
const from = [[[0.3, 0.2], [0.72, 0.13], [0.55, 0.36]], [[0.62, 0.17], [0.36, 0.3], [0.84, 0.24]], []], out = [[0.05, 0.5], [0.95, 0.08], [0.5, 0.9]];

// Moves the scene: three searches run through the cards one after the other, and what each finds flies out to its place in the list. Then comes the next change.
// Nothing is fetched before the project is close in the list, and nothing runs while it can't be seen.
export function Searching({ field, paints, next, className, children }: { field: string; paints: string[]; next?: string; className: string; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null), again = useRef<() => void>(undefined);
  useEffect(() => {
    const el = root.current!, canvas = el.querySelector("canvas")!, all = el.querySelector<HTMLElement>(".tst-all")!, sets = [...all.children] as HTMLElement[];
    const cover = el.closest<HTMLElement>("[data-cover]"), list = el.closest<HTMLElement>(".names"), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let index: import("./thesis-cards").Index, asked = false, gone = false, seen = !cover, frame = 0, start = 0, set = 0, landed = false, hand = 0, to = 0, last = 0, clock = 0, spots: ReturnType<NonNullable<typeof index>["seen"]>[] = [];
    const found = () => [...sets[set]!.querySelectorAll<HTMLElement>("[data-found]")];
    const size = () => {
      if (!index) return;
      const [sky, near, side] = ["--sky", "--near", "--side"].map((v) => Number(getComputedStyle(el).getPropertyValue(v))) as [number, number, number];
      index.size(sky, near);
      const at = from[set]!.map(([x, y]) => index!.find(side + x! * (1 - side), sky + y! * (1 - sky)));
      index.state.hits = [0, 1, 2].map((i) => at[i] ?? -1); spots = at.map(index.seen);
      index.draw(clock);
    };
    const begin = (n: number, now: number, whole = false) => { // `whole`: the list is there already
      set = n; start = now; landed = whole;
      sets.forEach((s, i) => s.toggleAttribute("data-on", i === n));
      if (index) { index.state.lit = [0, 0, 0]; index.state.waves.fill(0); size(); wake(); }
      if (whole || still) return;
      sets[n]!.firstElementChild!.animate({ opacity: [0, 1], transform: ["translateY(0.25em)", "none"] }, { duration: 320, easing: EASE });
      found().forEach((c, i) => {
        const s = spots[i], w = c.offsetWidth, delay = s ? 520 + i * 330 : 1150;
        const x = s ? s.x - all.offsetLeft - c.offsetLeft - w / 2 : 0, y = s ? s.y - c.offsetTop - c.offsetHeight / 2 : 24, k = s ? s.wide / w : 0.96;
        c.animate({ opacity: [0, 1], offset: [0, 1] }, { duration: s ? 90 : 300, delay, fill: "backwards" });
        c.animate({ transform: [`translate(${x}px, ${y}px) scale(${k})`, "none"] }, { duration: s ? 760 : 420, delay, easing: EASE, fill: "backwards" });
      });
    };
    const leave = (now: number) => {
      landed = false;
      const old = sets[set]!, n = (set + 1) % sets.length;
      old.animate({ opacity: [1, 0], transform: ["none", "translateY(3%)"] }, { duration: 200, easing: "ease-out" }).onfinish = () => { if (!gone) begin(n, performance.now()); };
      start = now + 1e9;
    };
    const step = (now: number) => {
      frame = 0;
      if (!seen || !index || document.hidden) return;
      const t = now - start, w = index.state.waves;
      for (let i = 0; i < 3; i++) {
        const age = (t - 60 - i * 330) / 1500, [x, z] = index.floor(out[i]![0]!, 0.3 + out[i]![1]! * 0.7), r = Math.max(0, age) ** 1.25 * 58;
        w.set([x, z, r, age > 0 && age < 1 && !landed ? 1.05 * Math.min(1, age * 14) * (1 - age) ** 0.4 : 0], i * 4);
        index.state.lit[i] = spots[i] && !landed ? Math.max(0, Math.min(1, (t - 330 - i * 330) / 160) * (1 - Math.max(0, Math.min(1, (t - 520 - i * 330) / 60)))) : 0;
      }
      index.state.calm = landed ? 1 : Math.max(0, Math.min(1, (t - 700) / 1100)); // the few are found, and the others step back
      hand += (to - hand) * Math.min(1, (now - last) / 140); index.state.hand[2] = hand; clock += Math.min(50, now - last); last = now;
      index.draw(clock);
      if (cover && t > (set === 2 ? 5600 : 7600)) leave(now);
      if (!cover && t > 2600 && !to && hand < 0.01) return; // on its own page it comes to rest, and the button brings the next change
      frame = requestAnimationFrame(step);
    };
    const wake = () => { if (!frame && seen && index && !still) { last = performance.now(); frame = requestAnimationFrame(step); } };
    const load = async () => {
      if (asked) return;
      asked = true;
      const make = (await import("./thesis-cards")).index;
      if (gone) return;
      index = make(canvas, field, paints);
      if (!index) return;
      begin(set, performance.now(), seen); // it has come to be seen before the script did: what shows stays
      canvas.dataset.on = "";
      size(); wake();
    };
    const look = () => {
      const was = seen;
      if (cover) {
        const covers = [...cover.parentElement!.children], me = covers.indexOf(cover);
        seen = cover.hasAttribute("data-on") && !list!.hasAttribute("data-away");
        if (covers.slice(Math.max(0, me - 2), me + 3).some((c) => c.hasAttribute("data-on")) && list!.hasAttribute("data-live") && scrollY > 0) load();
      }
      if (seen && !was && index) { begin(set, performance.now(), still); wake(); }
    };
    const watch = new MutationObserver(look), sizes = new ResizeObserver(size);
    let io: IntersectionObserver | undefined;
    if (cover) { for (const c of cover.parentElement!.children) watch.observe(c, { attributeFilter: ["data-on"] }); watch.observe(list!, { attributeFilter: ["data-away", "data-live"] }); look(); }
    else { io = new IntersectionObserver(([e]) => { seen = e!.isIntersecting; if (seen) { if (index) wake(); else (window.requestIdleCallback ?? setTimeout)(load); } }); io.observe(el); }
    sizes.observe(canvas);
    const move = (e: PointerEvent) => {
      if (!index || !seen || still) return;
      const b = canvas.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height, sky = Number(getComputedStyle(el).getPropertyValue("--sky"));
      to = x > 0 && x < 1 && y > sky && y < 1 ? 1 : 0;
      if (to) { index.state.hand.splice(0, 2, ...index.floor(x, y)); wake(); }
    };
    const off = () => { to = 0; };
    addEventListener("pointermove", move, { passive: true }); addEventListener("pointerup", off); addEventListener("pointercancel", off); document.addEventListener("visibilitychange", wake);
    again.current = () => { if (still || !index) begin((set + 1) % sets.length, performance.now(), true); else if (start < performance.now()) leave(performance.now()); };
    return () => { gone = true; cancelAnimationFrame(frame); watch.disconnect(); sizes.disconnect(); io?.disconnect(); index?.end(); removeEventListener("pointermove", move); removeEventListener("pointerup", off); removeEventListener("pointercancel", off); document.removeEventListener("visibilitychange", wake); };
  }, [field, paints]);
  return (
    <div className={className} ref={root}>
      <canvas aria-hidden="true" />
      {children}
      {next ? <button className="tst-next" onClick={() => again.current?.()} type="button">{next}</button> : null}
    </div>
  );
}
