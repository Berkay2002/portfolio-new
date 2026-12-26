"use client";

import { useEffect, useRef } from "react";

export type Player = { see: (on: boolean) => void; end: () => void };

// Brings a scene to life, in the list or on its project's own page. Nothing is fetched before the project is close in the list, and the scene is told when it is seen and when it isn't.
export function useNearby<P extends Player>(load: (el: HTMLElement, inList: boolean) => Promise<P>) {
  const root = useRef<HTMLDivElement>(null), player = useRef<P>(undefined), first = useRef(load);
  useEffect(() => {
    const el = root.current!, cover = el.closest<HTMLElement>("[data-cover]"), list = el.closest<HTMLElement>(".names");
    let gone = false, asked = false, seen = false;
    const start = async () => {
      if (asked) return;
      asked = true;
      const p = await first.current(el, !!cover);
      if (gone) return p.end();
      player.current = p;
      p.see(seen);
    };
    const look = (now: boolean) => { if (now !== seen) { seen = now; player.current?.see(seen); } };
    const inList = () => {
      const covers = [...cover!.parentElement!.children], me = covers.indexOf(cover!);
      if (covers.slice(Math.max(0, me - 2), me + 3).some((c) => c.hasAttribute("data-on")) && list!.hasAttribute("data-live") && scrollY > 0) start();
      look(cover!.hasAttribute("data-on") && !list!.hasAttribute("data-away"));
    };
    const watch = new MutationObserver(inList), io = new IntersectionObserver(([e]) => { look(e!.isIntersecting); if (seen) (window.requestIdleCallback ?? setTimeout)(start); });
    if (cover) { for (const c of cover.parentElement!.children) watch.observe(c, { attributeFilter: ["data-on"] }); watch.observe(list!, { attributeFilter: ["data-away", "data-live"] }); inList(); }
    else io.observe(el);
    return () => { gone = true; watch.disconnect(); io.disconnect(); player.current?.end(); };
  }, []);
  return { root, player };
}
