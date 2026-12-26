"use client";

import { useEffect, useRef, useState } from "react";
import type { Player } from "./fasttalk-talk";

// Brings the line to life. Nothing is fetched before the project is close in the list, and nothing runs while it can't be seen.
export function Talking({ listen, className, children }: { listen?: string[]; className: string; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null), player = useRef<Player>(undefined);
  const [loud, setLoud] = useState(false);
  useEffect(() => {
    const el = root.current!, cover = el.closest<HTMLElement>("[data-cover]"), list = el.closest<HTMLElement>(".names");
    let gone = false, asked = false, seen = false;
    const load = async () => {
      if (asked) return;
      asked = true;
      const { play } = await import("./fasttalk-talk");
      if (gone) return;
      player.current = play(el, !!cover, setLoud);
      player.current.see(seen);
    };
    const look = (now: boolean) => { if (now !== seen) { seen = now; player.current?.see(seen); } };
    const watch = new MutationObserver(() => inList());
    const inList = () => {
      const covers = [...cover!.parentElement!.children], me = covers.indexOf(cover!);
      if (covers.slice(Math.max(0, me - 2), me + 3).some((c) => c.hasAttribute("data-on")) && list!.hasAttribute("data-live") && scrollY > 0) load();
      look(cover!.hasAttribute("data-on") && !list!.hasAttribute("data-away"));
    };
    const io = new IntersectionObserver(([e]) => { look(e!.isIntersecting); if (seen) (window.requestIdleCallback ?? setTimeout)(load); });
    if (cover) { for (const c of cover.parentElement!.children) watch.observe(c, { attributeFilter: ["data-on"] }); watch.observe(list!, { attributeFilter: ["data-away", "data-live"] }); inList(); }
    else io.observe(el);
    return () => { gone = true; watch.disconnect(); io.disconnect(); player.current?.end(); };
  }, []);
  return (
    <div className={className} ref={root}>
      {children}
      {listen ? <button className="ftk-listen" onClick={() => player.current?.listen()} type="button"><svg aria-hidden="true" viewBox="0 0 24 24">{loud ? <path d="M5 5h14v14H5z" /> : <path d="M6 3.5v17L20.5 12z" />}</svg>{listen[loud ? 1 : 0]}</button> : null}
    </div>
  );
}
