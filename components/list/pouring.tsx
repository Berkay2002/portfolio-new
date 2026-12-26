"use client";

import { useEffect, useRef } from "react";

const GAP = 26; // from the picture's edge to its name

// Finds the name nearest the reading line, or the one under the pointer or the keyboard, and lets its colour and its picture
// flow out over the ones before. A new pour starts on top of one that is still flowing, and one that turns goes back from where it is, so nothing ever jumps or waits.
export function Pouring({ children, ...rest }: React.ComponentProps<"div">) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!;
    const all = <T extends HTMLElement>(q: string) => [...el.querySelectorAll<T>(q)];
    const names = all("[data-name]");
    const grounds = all("[data-ground]");
    const covers = all("[data-cover]");
    const sheets = all(".sheet");
    const free = sheets.map((s) => s.querySelector<HTMLElement>(".scene:has(> .whole, > .reader, > .engine)")); // stands clear of every edge
    // Where each project begins: at its name, or at the heading over the first of a group.
    const rows = names.map((n) => (n.closest("li")!.previousElementSibling ? n.closest("li")! : n.closest("section")!));
    const side = matchMedia("(orientation: landscape)"); // the picture stands beside the names (names.css)
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let now = names.findIndex((n) => n.hasAttribute("data-now")); // the page comes with the first one chosen
    let fresh = true;
    const born = performance.now();
    let changed = 0;
    let later = 0;
    let queued = false;
    let pointed = -1;
    let held = 0; // until when the page's own scrolling to a focused link is not the visitor's

    covers[now]!.setAttribute("data-on", "");
    grounds[now]!.setAttribute("data-on", "");
    const pour = (i: number, still = false) => {
      clearTimeout(later); // also when it is back at the one that shows: a pour that waits would bring the wrong one
      if (i === now) return;
      const wait = 130 - (performance.now() - changed); // a fast scroll passes names without stopping at each
      if (now >= 0 && wait > 0 && !still) {
        later = window.setTimeout(() => pour(i), wait);
        return;
      }
      changed = performance.now();
      const was = now;
      const down = i > was;
      names[was]?.removeAttribute("data-now");
      names[was]?.toggleAttribute("data-late", !down && !still); // its own colour leaves it last
      now = i;
      names[i]!.removeAttribute("data-late");
      names[i]!.setAttribute("data-now", "");
      const paint = covers[i]!.style;
      for (const v of ["--field", "--ink", "--deep", "--pale", "--word", "--rest"]) el.style.setProperty(v, paint.getPropertyValue(v));
      el.toggleAttribute("data-bar", i > 0); // the bar gets a ground at the top of the page too: only the first picture is sure to be dark there
      el.dataset.field = paint.getPropertyValue("--field");
      el.dataset.ink = paint.getPropertyValue("--ink");
      dispatchEvent(new Event("ground"));
      if (!side.matches) lift(i);
      for (const layers of [grounds, covers]) {
        layers[i]!.setAttribute("data-on", "");
        if (still) {
          layers.forEach((l) => l.getAnimations().forEach((a) => a.cancel()));
          rest(layers);
        } else if (down) flow(i, layers, true);
        else {
          layers[i]!.getAnimations().forEach((a) => a.cancel());
          layers.forEach((l, k) => k > i && l.hasAttribute("data-on") && flow(k, layers, false));
        }
      }
    };
    const rest = (layers: HTMLElement[]) => layers.forEach((l, k) => k !== now && l.removeAttribute("data-on")); // what is covered needs no drawing
    // A later project lies on top of the ones before. Its colour flows out of its name, and on the way back up it runs in there again, from
    // wherever it had got to. Beside the names (a wide screen) it comes out of the picture.
    const flow = (i: number, layers: HTMLElement[], out: boolean) => {
      const layer = layers[i]!;
      const name = names[i]!.getBoundingClientRect();
      const [x, y] = side.matches ? [innerWidth * 0.74, innerHeight * 0.5] : [name.left + name.width / 2, name.top + name.height / 2 - layer.parentElement!.getBoundingClientRect().top];
      const at = (r: number) => `circle(${r.toFixed(0)}px at ${x.toFixed(0)}px ${y.toFixed(0)}px)`;
      const full = at(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight * 1.15 - y)));
      const old = layer.getAnimations();
      const { clipPath, opacity } = getComputedStyle(layer);
      const from = old.length ? clipPath : out ? at(0) : full;
      const run = calm.matches
        ? layer.animate({ opacity: [old.length ? opacity : out ? "0" : "1", out ? "1" : "0"] }, { duration: 160, easing: "ease", fill: "forwards" })
        : layer.animate({ clipPath: [from, out ? full : at(0)] }, { duration: out ? 620 : 400, easing: out ? "cubic-bezier(0.32, 0.72, 0, 1)" : "cubic-bezier(0.25, 0.4, 0.6, 1)", fill: "forwards" });
      old.forEach((a) => a.cancel());
      run.onfinish = () => {
        if (!out) layer.removeAttribute("data-on");
        run.cancel();
        if (!layers.some((l) => l.getAnimations().length)) rest(layers);
      };
    };
    // The sheet with the picture ends a little above its own name, wherever the finger holds it.
    const lift = (i: number) => {
      const frame = covers[i]!.getBoundingClientRect();
      const end = rows[i]!.getBoundingClientRect().top - GAP;
      sheets[i]!.style.transform = `translateY(${Math.round((end - frame.bottom) * devicePixelRatio) / devicePixelRatio}px)`;
      const room = (end - frame.top) / (frame.height * 0.49);
      if (free[i] && !calm.matches) free[i].style.transform = `scale(${Math.min(1.3, Math.max(1, 0.4 + 0.6 * room)).toFixed(3)})`;
    };
    const look = () => {
      queued = false;
      const r = el.getBoundingClientRect();
      const hold = el.hasAttribute("data-away") ? 0 : 20; // a slow finger at the edge does not flip it
      const away = r.bottom < -hold || r.top > innerHeight + hold;
      el.toggleAttribute("data-away", away);
      if (away) return;
      if (pointed >= 0) return pour(pointed);
      // The line moves down the screen as the list goes by, so the first and the last name reach it too.
      const high = covers[0]!.offsetHeight; // 100svh (names.css): innerHeight changes when the phone's bars come and go, or when one zooms
      let best = 0;
      if (side.matches) {
        for (const part of [...sheets, ...free]) part?.style.removeProperty("transform"); // the phone has been turned
        const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - 2 * high))); // the last screen is under the next colour
        const line = high * (0.3 + 0.42 * p);
        let near = Infinity;
        names.forEach((n, i) => {
          // The row's place, not the name's: the chosen name grows, and measured itself it would move over the limit and back, for ever.
          const d = Math.abs(n.parentElement!.getBoundingClientRect().top + n.offsetHeight / 2 - line) - (i === now ? 24 : 0); // the chosen one stays a little past every limit, so a slow finger does not flip it
          if (d < near) [best, near] = [i, d];
        });
      } else {
        // The first one that has not yet gone past the limit. The one that shows may go a little further, and one that comes back must come a little further.
        // With room between the names each stays until the next one's picture is all there (names.css, .roomy).
        const limit = high * (el.classList.contains("roomy") ? 0.3 : 0.49) + GAP;
        best = rows.findIndex((row, i) => row.getBoundingClientRect().top >= limit + (i < now ? 14 : -14));
        if (best < 0) best = names.length - 1;
        covers.forEach((c, i) => c.hasAttribute("data-on") && lift(i));
      }
      pour(best, fresh);
      fresh = performance.now() < born + 600; // while a reload finds its place again nothing pours or fades
    };
    const onScroll = () => {
      if (performance.now() > held) pointed = -1;
      if (!queued) requestAnimationFrame(look);
      queued = true;
    };
    const point = (e: Event) => {
      if (e instanceof PointerEvent && (e.pointerType !== "mouse" || !side.matches)) return; // upright the picture would come down over the names before it
      const i = names.indexOf((e.target as Element).closest<HTMLElement>("[data-name]")!);
      if (i < 0 || (e.type === "focusin" && !names[i]!.matches(":focus-visible"))) return;
      pointed = i;
      if (e.type === "focusin") held = performance.now() + 900;
      pour(i, e.type === "focusin"); // the keyboard gets the change at once
    };
    // A press on the picture is a press on its name, at the same place, so the next page floods from there.
    const open = (e: MouseEvent) => names[now]?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY, detail: 1, ctrlKey: e.ctrlKey, metaKey: e.metaKey, shiftKey: e.shiftKey }));
    // With the next frame, not inside React's own work: the page is laid out once then, for both.
    const first = requestAnimationFrame(() => {
      el.dataset.live = "";
      el.dataset.fresh = "";
      look();
    });
    const settled = setTimeout(() => delete el.dataset.fresh, 600);
    const size = new ResizeObserver(onScroll);
    size.observe(el);
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    el.addEventListener("pointermove", point);
    el.addEventListener("focusin", point);
    const pics = covers[0]?.parentElement;
    pics?.addEventListener("click", open);
    return () => {
      clearTimeout(later);
      clearTimeout(settled);
      cancelAnimationFrame(first);
      size.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      el.removeEventListener("pointermove", point);
      el.removeEventListener("focusin", point);
      pics?.removeEventListener("click", open);
    };
  }, []);
  return <div {...rest} ref={box} suppressHydrationWarning>{children}</div>;
}
