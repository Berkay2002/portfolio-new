"use client";

import { useEffect, useRef } from "react";

// What is left of the month. It fills the screen when the month begins, and its lower edge stands where the bills above it say: a bill that has gone in under it is paid.
export function Level({ income, costs, lang, level, left, after, children }: { income: number; costs: number; lang: "en" | "sv"; level: React.ReactNode; left: React.ReactNode; after: React.ReactNode; children: React.ReactNode }) {
  const all = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = all.current!, [panel, bills] = root.children as unknown as [HTMLElement, HTMLElement], number = panel.querySelector<HTMLElement>(".fnl-sum")!;
    const format = new Intl.NumberFormat(lang === "sv" ? "sv-SE" : "en-GB", { maximumFractionDigits: 0 });
    let frame = 0, said = income;
    const show = () => {
      frame = 0;
      const s = -root.getBoundingClientRect().top, high = panel.offsetHeight, paid = bills.offsetHeight, bar = 68, tall = number.offsetHeight;
      if (s > paid + 3 * high || s < -high) return;
      // The edge at y stands on the krona s + y - high of the month, and y is that krona's share of the screen: solved for y.
      const k = ((high - bar) * costs) / income / paid, done = paid * (1 + k), low = high - paid * k, rest = 0.45 * high;
      const y = s <= 0 ? high : s < done ? high - (s * k) / (1 + k) : low + Math.min(1, (s - done) / rest) * Math.max(0, bar + tall - low);
      panel.style.transform = `translateY(${y - high - Math.max(0, s - done - rest)}px)`;
      number.style.transform = `scale(${Math.min(1, (y - bar) / tall)})`;
      const now = Math.round(income - costs * Math.min(1, Math.max(0, s / done)));
      if (now !== said) number.textContent = format.format((said = now));
    };
    const ask = () => void (frame ||= requestAnimationFrame(show));
    root.classList.add("live");
    show();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
    };
  }, [income, costs, lang]);
  return (
    <div className="fnl-month" ref={all}>
      <div className="fnl-level">{level}<p aria-hidden="true" className="fnl-sum">{income.toLocaleString(lang === "sv" ? "sv-SE" : "en-GB")}</p></div>
      <div className="fnl-bills">{children}</div>
      <div className="fnl-left">{left}</div>
      {after}
    </div>
  );
}
