"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { clashing, courses, LOOSE, type Plan, START, sum, type Term } from "./litheplan-plan";
import { css } from "./parts";

export type BoardWords = { plan: string; term: string; period: string; of: string; loose: string; start: string; fits: string; clash: string; move: string; moved: string; pair: string; out: string; not: string };

const FIRST: Record<string, Term> = { TDDD04: 7, TDDC17: 7, TNM096: 8 }, OTHER: Term = 9; // Software Testing is given in term 9 too
const cells = Object.fromEntries(Object.values(courses).map((c, n) => [c.id, n]));
// Where a course lies before it has a place: strewn over the board, by hand so that no two lie the same way.
const strewn = [[34, 150, -14], [-6, 260, 9], [58, 40, 21], [-30, 120, -24], [12, -170, 12], [40, -40, -8], [-52, 190, 17], [24, 90, -19], [-18, -120, 26], [46, -210, -11], [-40, -60, 14], [8, -300, -22], [-24, -190, 7]] as const;

// The example plan. The three loose courses can be put in, and each one takes the time it has. The rules are the site's own (litheplan-plan.ts).
export function Board({ t, lang }: { t: BoardWords; lang: "en" | "sv" }) {
  const [plan, set] = useState<Plan>(START), [last, touch] = useState<string>();
  const board = useRef<HTMLDivElement>(null), from = useRef<{ id: string; box: DOMRect }>(null);
  const { hp, out } = sum(plan), now = plan.find((c) => c.id === last), rivals = now ? clashing(plan, now) : [];
  const name = (id: string) => courses[id]![lang];
  const say = (text: string, a = "", b = "") => {
    const [term, [[period, block] = [0, 0]] = [[]]] = now ? [now.term, courses[now.id]!.at[now.term]!] : [0, [[0, 0] as const]];
    return Object.entries({ a, b, name: now ? name(now.id) : "", other: b && name(b), term, period, block, hp }).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, String(v)), text);
  };
  const pair = out.length ? LOOSE.filter((id) => id !== "TDDD04" && plan.some((c) => c.id === id)) : [];
  const line = !last ? t.start : !now ? say(t.out, last).replace("{gone}", name(last)) : rivals.length ? say(t.clash, now.id, rivals[0]) : pair.includes(last) ? say(t.pair, pair[0], pair[1]) : now.term === OTHER ? say(t.moved) : say(t.fits);

  const change = (id: string, term: Term | undefined, at: Element | null | undefined) => {
    if (term && at) from.current = { id, box: at.getBoundingClientRect() };
    set((p) => (term ? [...p.filter((c) => c.id !== id), { id, term }] : p.filter((c) => c.id !== id)));
    touch(id);
  };
  // It flies from where it lay to its place.
  useLayoutEffect(() => {
    const start = from.current, el = start && board.current?.querySelector(`[data-course="${start.id}"]`);
    from.current = null;
    if (!start || !el) return;
    const to = el.getBoundingClientRect(), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.animate(still ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: `translate(${start.box.left - to.left}px, ${start.box.top - to.top}px) rotate(-5deg)` }, { transform: "none" }], { duration: still ? 180 : 420, easing: "cubic-bezier(0.32, 0.72, 0, 1)" });
  }, [plan]);

  return (
    <div className="ltp-board">
      <div className="ltp-plan" ref={board} role="group" aria-label={t.plan}>
        {([7, 8, 9] as const).map((term, k) => <p className="ltp-term" key={term} style={css({ "--t": k })}><b>{t.term} {term}</b><span aria-hidden="true"><i>{t.period} 1</i><i>{t.period} 2</i></span></p>)}
        {Array.from({ length: 24 }, (_, n) => <i aria-hidden="true" className="ltp-place" key={n} style={css({ "--t": Math.floor(n / 8), "--p": Math.floor(n / 4) % 2, "--b": (n % 4) + 1 })} />)}
        {plan.flatMap(({ id, term }) => courses[id]!.at[term]!.map(([p, b], k) => {
          const mates = clashing(plan, { id, term }), n = cells[id]!, [x, y, r] = strewn[(n + k * 5) % strewn.length]!, loose = LOOSE.includes(id);
          return (
            <div className={loose ? "ltp-block ltp-loose" : "ltp-block"} data-clash={mates.length ? (loose ? "second" : "first") : undefined} data-course={k ? undefined : id} data-out={out.includes(id) || undefined} data-pair={pair.includes(id) || undefined} key={`${id} ${k}`} style={css({ "--t": term - 7, "--p": p - 1, "--b": b, "--x": x, "--y": y, "--r": `${r}deg` })}>
              <b>{id}</b><span>{name(id)}</span>{out.includes(id) ? <span className="vh"> ({t.not})</span> : null}
            </div>
          );
        }))}
      </div>
      <div className="ltp-put">
        <p className="ltp-hp"><b>{hp}</b> {t.of}</p>
        <div aria-label={t.loose} className="ltp-tray" role="group">
          {LOOSE.map((id) => { const inPlan = plan.some((c) => c.id === id); return <button aria-pressed={inPlan} key={id} onClick={(e) => change(id, inPlan ? undefined : FIRST[id], e.currentTarget)} type="button"><b>{id}</b><span className="vh"> {name(id)}</span></button>; })}
        </div>
        <div className="ltp-say">
          <p aria-live="polite">{line}</p>
          {plan.some((c) => c.id === "TDDD04" && c.term === 7) ? <button onClick={() => change("TDDD04", OTHER, board.current?.querySelector('[data-course="TDDD04"]'))} type="button">{t.move}</button> : null}
        </div>
      </div>
    </div>
  );
}
