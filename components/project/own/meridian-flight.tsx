"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

import type { Locale } from "@/types";
import { wake } from "./meridian-wake";

// Starts the flight when the page is done with everything else.
export function Flight({ lang, className, style, children }: { lang: Locale; className: string; style?: React.CSSProperties; children: React.ReactNode }) {
  const el = useRef<HTMLElement>(null);
  useLayoutEffect(() => wake(el.current!), []);
  useEffect(() => {
    if (!el.current!.classList.contains("live")) return;
    let stop: (() => void) | undefined, gone = false;
    const begin = async () => {
      try {
        const { start } = await import("./meridian-stage");
        if (gone) return;
        stop = await start(el.current!, lang);
        if (gone) stop();
      } catch (e) {
        console.error(e);
        el.current?.classList.remove("live", "on");
      }
    };
    const idle = () => ("requestIdleCallback" in globalThis ? requestIdleCallback(begin, { timeout: 1200 }) : setTimeout(begin, 200));
    if (document.readyState === "complete") idle();
    else addEventListener("load", idle, { once: true });
    return () => {
      gone = true;
      removeEventListener("load", idle);
      stop?.();
    };
  }, [lang]);
  return <section className={className} data-field="#7b6583" data-ink="#f3f0fe" data-stage="" ref={el} style={style} suppressHydrationWarning>{children}</section>;
}
