"use client";

import { useState } from "react";
import { who, plainly } from "./upstage-rule";

export type FirstWords = Record<"you" | "hint" | "full" | "back" | "away" | "saved" | "anyway" | "none" | "theirs" | "yours" | "both" | "same" | "week" | "weeks" | "made", string>;
const CAME = [2, 4]; // Iris got the artist in the third week, you in the fifth
const LOST = [2, 3, 4], WEEKS = 8;
const whole = [Array<boolean>(WEEKS).fill(true), Array<boolean>(WEEKS).fill(true)];
const holed = [whole[0]!.map((_, i) => !LOST.includes(i)), whole[1]!];

// Two people's lists, one a week. The visitor takes away or puts back what was saved, and the app's rule answers, or doesn't.
export function First({ t, lang, children }: { t: FirstWords; lang: "en" | "sv"; children: React.ReactNode }) {
  const [saved, setSaved] = useState(holed);
  const day = (week: number) => new Date(Date.UTC(2026, 8, 7 + week * 7)).toLocaleDateString(lang === "sv" ? "sv-SE" : "en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
  const lists = saved.map((row, p) => row.flatMap((is, week) => (is ? [{ week, on: week >= CAME[p]! }] : [])));
  const say = (what: ReturnType<typeof who>) => {
    if (!what) return "";
    if (what.first === "before") return t.both.replace("{day}", day(what.week));
    if (what.first === "together") return t.same;
    return t[what.first].replace("{n}", what.weeks > 1 ? t.weeks.replace("{n}", String(what.weeks)) : what.weeks ? t.week : "");
  };
  const sure = say(who(lists[0]!, lists[1]!)), anyway = say(plainly(lists[0]!, lists[1]!));
  const from = saved.map((row, p) => row.findIndex((is, i) => is && i >= CAME[p]!)); // where each pink stretch begins, -1 when none is left
  const full = saved.every((row) => row.every(Boolean));
  return (
    <div className="ups-first">
      <div className="ups-lists">
        {["Iris", t.you].map((name, p) => (
          <fieldset key={name}>
            <legend>{name}</legend>
            {saved[p]!.map((is, i) => (
              <label className={i >= CAME[p]! ? "on" : ""} key={i} style={{ gridColumn: i + 1 }}>
                <input
                  aria-label={t.saved.replace("{who}", name).replace("{day}", day(i))}
                  checked={is}
                  onChange={() => setSaved((s) => s.map((row, q) => (q === p ? row.map((v, j) => (j === i ? !v : v)) : row)))}
                  type="checkbox"
                />
                <i aria-hidden="true" />
              </label>
            ))}
            {from[p]! >= 0 && from[p]! < WEEKS - 2 ? <span aria-hidden="true" className="ups-name" style={{ gridColumn: `${from[p]! + 1} / -1` }}>Ferro Norte</span> : null}
          </fieldset>
        ))}
        <p aria-hidden="true" className="ups-when"><span>{day(0)}</span><span>{day(WEEKS - 1)}</span></p>
      </div>
      <p className="ups-hint">{full ? t.full : t.hint} <button onClick={() => setSaved(full ? holed : whole)} type="button"><span>{full ? t.away : t.back}</span></button></p>
      <dl aria-live="polite" className="ups-said">
        <div><dt>{t.anyway}</dt><dd>{anyway}</dd></div>
        <div className={sure ? "" : "none"}><dt>Upstage</dt><dd>{sure || <span className="vh">{t.none}</span>}</dd></div>
      </dl>
      <div className="ups-choice">{children}<p>{t.made}</p></div>
    </div>
  );
}
