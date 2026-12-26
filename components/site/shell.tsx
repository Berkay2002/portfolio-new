"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// An iPhone paints the strip behind the clock and the one behind the address in the page's colour. It takes the lower one from <html>,
// and the upper one from what is pinned to the top edge, which it only reads again when that is a new element.
let strip: HTMLElement | undefined;
function tint(colour: string) {
  if (!CSS.supports("-webkit-touch-callout", "none") || strip?.dataset.colour === colour) return;
  document.documentElement.style.background = colour;
  strip?.remove();
  strip = Object.assign(document.createElement("i"), { className: "tint", ariaHidden: "true" });
  strip.dataset.colour = strip.style.background = colour;
  if (colour) document.body.append(strip);
}

// The two things that need a script on every page: the bar that comes back when you scroll up, and the colour of the next page,
// which floods the screen from the place you pressed. Without the script the bar stays at the top and links are links.
// `fields`: the colour every page opens with, by its English address.
export function Shell({ fields }: { fields: Record<string, string> }) {
  const path = usePathname();
  const router = useRouter();
  const flood = useRef<HTMLDivElement>(null);
  const run = useRef<Animation>(null); // the colour on its way over the screen

  useEffect(() => {
    const bar = document.querySelector<HTMLElement>(".bar")!;
    let last = scrollY;
    let queued = false;
    const update = () => {
      queued = false;
      const y = Math.max(0, scrollY);
      const stage = document.querySelector<HTMLElement>("[data-stage].live");
      const on = stage && stage.getBoundingClientRect().bottom >= innerHeight - 2; // over the moving pictures it stays, without a ground
      if (Math.abs(y - last) > 6) {
        bar.classList.toggle("away", !on && y > last && y > 90);
        last = y;
      }
      let ground: DOMStringMap | undefined;
      for (const part of document.querySelectorAll<HTMLElement>("[data-field]:not(.live [data-field])")) if (part.getBoundingClientRect().top <= 34) ground = part.dataset;
      bar.style.color = ground?.ink ?? "";
      bar.style.setProperty("--under", ground?.field ?? "");
      tint(ground?.field ?? "");
      const known = ground || !stage; // the start page says which colour it stands in as soon as its scene runs
      if (known || on) bar.classList.add("live"); // after a reload in the list it waits for its ground, or its words lie on the text
      bar.classList.toggle("solid", !on && !!known && (y > (bar.classList.contains("solid") ? 2 : 14) || !!ground && "bar" in ground));
    };
    const onScroll = () => {
      if (!queued) requestAnimationFrame(update);
      queued = true;
    };
    bar.classList.remove("away");
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    addEventListener("ground", update); // at once: a frame late is a flash of the wrong colour
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      removeEventListener("ground", update);
      tint("");
    };
  }, [path]);

  // Loaded again half-way down: <Was> has laid the colour one stood in over the page. It goes when the page is back in its place.
  useEffect(() => {
    const html = document.documentElement;
    const aim = Number(html.dataset.was);
    const until = performance.now() + 1500;
    let calmFrames = 0;
    const wait = () => {
      const back = Math.abs(scrollY - aim) < 4 && !document.querySelector(".names:not([data-live])");
      calmFrames = back ? calmFrames + 1 : 0;
      if (calmFrames < 3 && performance.now() < until) requestAnimationFrame(wait);
      else delete html.dataset.was;
    };
    if (html.dataset.was) wait();
    const keep = () => {
      let colour = ""; // of what fills most of the screen. The moving pictures bring their own (components/start/stage.css).
      for (const part of document.querySelectorAll<HTMLElement>("[data-field]:not(.live [data-field])")) if (part.getBoundingClientRect().top <= innerHeight / 2) colour = part.matches("[data-stage]") ? "" : part.dataset.field!;
      try {
        sessionStorage.setItem("was", colour && scrollY > 8 ? JSON.stringify([location.pathname, colour, scrollY]) : "");
      } catch {} // storage is switched off
    };
    addEventListener("pagehide", keep);
    return () => removeEventListener("pagehide", keep);
  }, []);

  useEffect(() => {
    const div = flood.current!;
    const clear = () => {
      div.getAnimations().forEach((a) => a.cancel());
      div.classList.remove("full");
      div.style.visibility = div.style.pointerEvents = "";
      div.hidePopover?.();
      run.current = null;
    };
    // The new page is here, in the same colour: take the flood away.
    run.current?.finished.then(() => {
      div.style.pointerEvents = "none"; // the new page can be pressed at once
      div.animate({ opacity: [1, 0] }, { duration: 180, easing: "ease" }).onfinish = clear;
    }, () => {});
    let going = "";
    const link = (e: MouseEvent) => {
      const a = (e.target as Element).closest<HTMLAnchorElement>("a[href]");
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.origin !== location.origin || a.pathname === location.pathname) return;
      const field = fields[a.pathname.replace(/^\/sv(?=\/|$)/, "") || "/"];
      return field && { a, field, url: a.pathname + a.search + a.hash }; // no colour: a file
    };
    // The page is fetched from when the finger or the button goes down, which is about a tenth of a second before the press counts.
    const down = (e: PointerEvent) => {
      const to = link(e);
      if (to && !to.a.hreflang) router.prefetch(to.url);
    };
    const press = (e: MouseEvent) => {
      const to = link(e);
      if (!to) return;
      const { a, field, url } = to;
      e.preventDefault();
      e.stopPropagation(); // the menu stays open under the colour until it is covered
      if (going === a.href) return;
      going = a.href;
      const leave = () => (a.hreflang ? location.assign(url) : router.push(url)); // another language is another document
      const [x, y] = [e.clientX, e.clientY];
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 40;
      const still = calm() || !e.detail; // from the keyboard: no movement and no wait
      clear(); // pressed again, somewhere else
      div.style.background = field;
      div.style.visibility = "visible";
      div.showPopover?.(); // above the menu, which is a dialog
      run.current = still
        ? div.animate({ opacity: [0, 1] }, { duration: 160, easing: "ease", fill: "forwards" })
        : div.animate({ clipPath: [`circle(12px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 280, easing: "cubic-bezier(0.3, 0.4, 0.5, 1)", fill: "forwards" }); // it moves until the page changes: no still colour to wait at
      run.current.onfinish = () => {
        div.classList.add("full");
        const menu = document.querySelector<HTMLDialogElement>(".menu[open]");
        menu?.classList.add("still");
        menu?.close();
        if (!still) leave();
      };
      if (still) leave();
      else if (!a.hreflang) router.prefetch(url); // for a press without a pointer
    };
    document.addEventListener("pointerdown", down, { capture: true, passive: true });
    document.addEventListener("click", press, true);
    addEventListener("pagehide", clear); // or it is still there when the browser goes back to this page
    return () => {
      document.removeEventListener("pointerdown", down, true);
      document.removeEventListener("click", press, true);
      removeEventListener("pagehide", clear);
    };
  }, [path, router, fields]);

  return <div aria-hidden="true" className="flood" popover="manual" ref={flood} />;
}
