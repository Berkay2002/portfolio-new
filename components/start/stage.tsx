"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { able } from "./able";
import { type Place, Sound, type SoundWords } from "./sound";

// Starts the moving first screens when the page is done with everything else. Until then, and wherever WebGL is missing, the
// pictures that came with the page stay.
export function Stage({ className, words, children }: { className: string; words: SoundWords; children: React.ReactNode }) {
  const [place, setPlace] = useState<Place | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  // Scripts in a page only run when it is loaded, not when one comes here by a link.
  useLayoutEffect(() => {
    const html = document.documentElement;
    if (!stage.current!.classList.contains("live")) {
      able(stage.current!);
      // Back by a link's own way: the page has its place again before the next painting.
      requestAnimationFrame(() => {
        try {
          const [path, at, , k] = JSON.parse(sessionStorage.getItem("scene") || "[]");
          if (path === location.pathname && Math.abs(at - scrollY) < 4) html.dataset.scene = k;
        } catch {}
      });
    }
    return () => void delete html.dataset.scene;
  }, []);
  useEffect(() => {
    const el = stage.current!;
    if (!el.classList.contains("live")) return;
    let scene: { stop(): void; place: Place } | null = null;
    let gone = false;
    const begin = async () => {
      try {
        const { start } = await import("./scene/scene");
        if (gone) return;
        const s = await start(el);
        if (gone) return s?.stop();
        scene = s;
        if (s) {
          // Opened half-way down, that place's own picture stays until its film or engine is here.
          for (let i = 0; i < 25 && scrollY > innerHeight && !s.loaded(); i++) await new Promise((r) => setTimeout(r, 100));
          if (gone) return s.stop();
          el.classList.add("on");
          setTimeout(() => {
            el.classList.add("done"); // its picture has faded in over the still one
            delete document.documentElement.dataset.scene;
          }, 400);
          setPlace(() => s.place);
          Object.assign(globalThis, { colour: s });
        } else el.classList.remove("live");
      } catch (e) {
        console.error(e);
        el.classList.remove("live", "on");
        delete document.documentElement.dataset.scene;
      }
    };
    const idle = () => ("requestIdleCallback" in globalThis ? requestIdleCallback(begin, { timeout: 1500 }) : setTimeout(begin, 300));
    if (document.readyState === "complete") idle();
    else addEventListener("load", idle, { once: true });
    return () => {
      gone = true;
      removeEventListener("load", idle);
      scene?.stop();
    };
  }, []);
  return (
    <div className={className} data-stage="" ref={stage} suppressHydrationWarning>
      {children}
      {place ? <Sound place={place} words={words} /> : null}
    </div>
  );
}
