"use client";

import { useEffect, useRef, useState } from "react";
import { Block, Drawn } from "./perfect-six-block";
import { six, type Style, teams } from "./perfect-six-teams";

export type BuildWords = Record<"style" | "again" | "first" | "same" | "other" | "back", string> & { styles: Record<Style, string> };
const all = Object.keys(teams) as Style[];

// Choose a style and the six fall into their places. The same choice gives the same six, every time.
export function Build({ t, children }: { t: BuildWords; children: React.ReactNode }) {
  const [now, setNow] = useState<{ style: Style; was?: Style; run: number }>({ style: "balanced", run: 0 });
  const [said, setSaid] = useState(t.first);
  const had = useRef(new Set<Style>(["balanced"])), box = useRef<HTMLUListElement>(null);
  const go = (style: Style) => {
    setSaid(style === now.style ? t.same : had.current.has(style) ? t.back : t.other);
    had.current.add(style);
    setNow({ style, was: now.style, run: now.run + 1 });
  };
  // The first six stand there from the start. They fall in when one gets there, if the page has a script and one wants movement.
  useEffect(() => {
    const el = box.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || el.getBoundingClientRect().top < innerHeight * 0.7) return;
    el.dataset.wait = "";
    const seen = new IntersectionObserver(([e]) => {
      if (!e!.isIntersecting) return;
      delete el.dataset.wait;
      seen.disconnect();
    }, { rootMargin: "0px 0px -38% 0px" });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  const team = six(now.style), old = now.was && six(now.was);
  return (
    <>
      <ul className="pfs-six" ref={box}>
        {team.map((one, i) => (
          <li key={i}>
            <Drawn of={one} />
            {old ? <div aria-hidden="true" className="pfs-old" key={`old ${now.run}`}><Block n={i} of={old[i]!} /></div> : null}
            <Block className={now.run ? "pfs-new" : "pfs-start"} key={now.run} n={i} of={one} />
          </li>
        ))}
      </ul>
      <div className="pfs-choose">
        <div className="pfs-ask">
          {children}
          <fieldset>
            <legend>{t.style}</legend>
            {all.map((s) => <label key={s}><input checked={s === now.style} name="pfs-style" onChange={() => go(s)} type="radio" />{t.styles[s]}</label>)}
          </fieldset>
        </div>
        <div className="pfs-do">
          <button onClick={() => go(now.style)} type="button">{t.again}</button>
          <p aria-live="polite">{said}</p>
        </div>
      </div>
    </>
  );
}
