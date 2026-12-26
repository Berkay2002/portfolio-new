"use client";
import { type MouseEvent, useState } from "react";
import { example, grade } from "./genomlyst-rules";
import { css } from "./parts";

// Every press grades the same report again, by the same code, and the stamp goes down where there is room.
const at = (n: number) => css({ "--x": ((n * 0.618034 + 0.08) % 1).toFixed(3), "--y": ((n * 0.7548777 + 0.12) % 1).toFixed(3), "--turn": `${((n * 47) % 38) - 19}deg` });
const ROOM = 9; // more would only be a red blot, so the oldest ones give way

export function Again({ t }: { t: { again: string; once: string; times: string } }) {
  const [marks, stamp] = useState<string[]>([grade(example).letter]);
  const letter = marks.at(-1)!;
  return (
    <div className="gnl-again">
      <div aria-hidden="true" className="gnl-pad">{marks.map((l, n) => (n < marks.length - ROOM ? null : <b className="gnl-stamp" data-first={n === 0 || undefined} key={n} style={at(n)}>{l}</b>))}</div>
      <button onClick={() => stamp((m) => [...m, grade(example).letter])} type="button">{t.again}</button>
      <p aria-live="polite">{(marks.length > 1 ? t.times.replace("{n}", String(marks.length)) : t.once).replace("{l}", letter)}</p>
    </div>
  );
}

// A figure in the field goes back to its page. Without this the browser jumps there by itself.
export function Back({ children }: { children: React.ReactNode }) {
  const go = (e: MouseEvent) => {
    const to = (e.target as Element).closest("a")?.hash.slice(1), page = to?.startsWith("sid-") && document.getElementById(to);
    if (!page || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    page.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    page.focus({ preventScroll: true });
  };
  return <div className="gnl-report" onClick={go}>{children}</div>;
}
