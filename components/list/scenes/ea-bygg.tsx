"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/types";
import "./ea-bygg.css";

// EA Bygg & Detalj: pictures of the real site at work (design/shots/ea-bygg-detalj.py). One comes to a job, presses for a quote, the form is filled in, and
// the email the site makes of it arrives. The enquiries are made up. With a mouse one chooses the job in the form, and the job and the email follow.
const jobs = ["altan", "golv", "renovering"] as const;
const spots = { golv: [66, 20], renovering: [6, 38], altan: [36, 38] }; // where each stands in the form, in per cent
const words = { en: "New email, made-up example", sv: "Nytt mejl, påhittat exempel" };
const file = (name: string, w?: number) => `/images/projects/ea-bygg-detalj/${name}${w ? `-${w}` : ""}.avif`;

function Shot({ name, className }: { name: string; className?: string }) {
  const site = name.startsWith("job");
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt="" className={className} decoding="async" fetchPriority="low" height={site ? 3150 : 1160} loading="lazy" sizes={site ? "(orientation: portrait) 100vw, 50vw" : "(orientation: portrait) 88vw, 25vw"}
      src={file(name)} srcSet={site ? `${file(name, 860)} 860w, ${file(name, 1290)} 1290w, ${file(name)} 1935w` : `${file(name, 640)} 640w, ${file(name)} 1290w`} width={site ? 1935 : 1290} />
  );
}

export function Site({ lang }: { lang: Locale }) {
  const root = useRef<HTMLDivElement>(null);
  const [job, setJob] = useState<(typeof jobs)[number]>("altan");
  const [near, setNear] = useState(false); // the other two jobs are fetched when a mouse first comes over the picture
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine) and (orientation: landscape)").matches) return;
    const el = root.current!, cover = el.closest("[data-cover]");
    // The names lie over the picture, so what is under the pointer is found by measuring.
    const over = (b: DOMRect, e: PointerEvent) => e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom;
    const move = (e: PointerEvent) => {
      if (!cover?.hasAttribute("data-on") || !over(el.getBoundingClientRect(), e)) return;
      setNear(true);
      const spot = [...el.querySelectorAll<HTMLElement>("[data-job]")].find((s) => over(s.getBoundingClientRect(), e));
      if (spot) setJob(spot.dataset.job as (typeof jobs)[number]);
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);
  const each = (kind: string) => jobs.map((j) => (j === "altan" || near ? <Shot className={j === job ? "eb-now" : undefined} key={j} name={`${kind}-${j}`} /> : null));
  return (
    <div className="eb" data-chosen={near && job !== "altan" ? "" : undefined} ref={root}>
      <div className="eb-site">{each("job")}<i className="eb-press" /></div>
      <div className="eb-ask">
        <Shot className="eb-now" name="ask-empty" /><i className="eb-blank" />{each("ask")}
        {jobs.map((j) => <i data-job={j} key={j} style={{ left: `${spots[j][0]}%`, top: `${spots[j][1]}%` }} />)}
      </div>
      <div className="eb-mail">
        <p><svg viewBox="0 0 30 22"><path d="M2 2H28V20H2ZL15 12 28 2" /></svg>{words[lang]}</p>
        <div>{each("mail")}</div>
      </div>
    </div>
  );
}
