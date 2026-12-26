"use client";

import { useEffect, useRef, useState } from "react";

// The wait that the page has drawn out, from its first line to its last, each as it passes the middle of the screen: counts the milliseconds beside the lines, and
// afterwards says how long the visitor needed. Without script, or with reduced motion, the number stands at the end.
export function Took({ words, ms }: { words: string[]; ms: number }) {
  const here = useRef<HTMLParagraphElement>(null), [seconds, set] = useState<number>();
  useEffect(() => {
    const wait = here.current?.closest(".ftlk")?.querySelector<HTMLElement>(".ftlk-wait"), number = wait?.querySelector(".ftlk-now span");
    if (!wait || !number) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let began: number | undefined, told = false, asked = 0;
    const look = () => {
      asked = 0;
      const { top, height } = wait.getBoundingClientRect(), part = (innerHeight / 2 - top) / height;
      wait.toggleAttribute("data-counts", !calm.matches);
      number.textContent = `${Math.round(ms * (calm.matches ? 1 : Math.min(1, Math.max(0, part))))}`.padStart(3, "0");
      if (told) return;
      if (part < 0) began = undefined; // above it again: the next time counts
      else if (part < 1) began ??= performance.now();
      else if (began !== undefined) { told = true; set(Math.max(1, Math.round((performance.now() - began) / 1000))); }
    };
    const soon = () => { asked ||= requestAnimationFrame(look); };
    look();
    addEventListener("scroll", soon, { passive: true });
    return () => { removeEventListener("scroll", soon); cancelAnimationFrame(asked); };
  }, [ms]);
  return <p className="ftlk-took" ref={here} style={seconds ? undefined : { visibility: "hidden" }}>{seconds === 1 ? words[0] : words[1]!.replace("{n}", `${seconds ?? 9}`)}</p>;
}
