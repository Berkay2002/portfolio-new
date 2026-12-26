"use client";

import { useState } from "react";
import { css } from "./parts";
import { patches, shapes } from "./medieteknik-patches";

export type SewWords = { hint: string; on: string; off: string; full: string };
const turns = [-7, 5, -4, 8, -3, 6, -6, 3, -9, 5];

// Ten places on the overall. A press sews a patch on, one more takes it off again.
export function Sew({ t, lang }: { t: SewWords; lang: "en" | "sv" }) {
  const [on, setOn] = useState(() => patches.map((p) => !!p.on)), [last, setLast] = useState<number>();
  const press = (i: number) => { setOn(on.map((v, k) => (k === i ? !v : v))); setLast(i); };
  const said = last === undefined ? t.hint : on.every(Boolean) ? t.full : (on[last] ? t.on : t.off).replace("{name}", patches[last]!.name.replace("\u00ad", ""));
  return (
    <>
      <p className="mtk-said" role="status">{said}</p>
      <ul className="mtk-patches">
        {patches.map((p, i) => (
          <li key={p.name}>
            <button aria-pressed={on[i]} data-new={last === i || undefined} onClick={() => press(i)} style={css({ "--turn": `${turns[i]}deg` })} type="button">
              <span aria-hidden="true" className={`mtk-place ${p.shape === "round" ? "mtk-round" : ""}`}>
                <svg className="mtk-holes" viewBox="0 0 100 100">{shapes[p.shape]}</svg>
                <svg className="mtk-bit" viewBox="0 0 100 100"><g fill={p.cloth}>{shapes[p.shape]}</g>{p.art}</svg>
                <svg className="mtk-thread" stroke={p.thread} viewBox="0 0 100 100">{shapes[p.shape]}</svg>
                <span className="mtk-needle"><i /></span>
              </span>
              <b lang="sv">{p.name}</b><span>{p.what[lang]}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
