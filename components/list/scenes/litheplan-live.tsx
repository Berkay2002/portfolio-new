"use client";

import { useNearby } from "./nearby";

// Brings the plan to life (litheplan-move.ts). On the project's own page a press on a term puts the course there.
export function Planning({ says, label, className, children }: { says: string[]; label?: string; className: string; children: React.ReactNode }) {
  const { root, player } = useNearby(async (el, inList) => (await import("./litheplan-move")).move(el, inList, says));
  const press = (e: React.MouseEvent) => { const term = (e.target as Element).closest<HTMLElement>("button[data-term]"); if (term) player.current?.put(Number(term.dataset.term)); };
  return <div aria-label={label} className={className} data-at="0" onClick={label ? press : undefined} ref={root} role={label ? "group" : undefined}>{children}</div>;
}
