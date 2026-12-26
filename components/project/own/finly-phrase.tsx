"use client";

import { useState } from "react";

export type PhraseWords = { how: string; words: string; shut: string; open: string; plan: string };

// Twelve words, and the plan they open. With one of them gone there is only what the server has.
export function Phrase({ words, plan, sealed, t }: { words: string[]; plan: string; sealed: string; t: PhraseWords }) {
  const [out, setOut] = useState([words.length - 1]);
  const open = !out.length;
  return (
    <div className="fnl-phrase">
      <div aria-label={t.words} className="fnl-words" role="group">
        {words.map((w, i) => <button aria-pressed={!out.includes(i)} key={w} onClick={() => setOut(out.includes(i) ? out.filter((o) => o !== i) : [...out, i])} type="button">{w}</button>)}
      </div>
      <p aria-live="polite" className="fnl-state"><span>{open ? t.open : t.shut}</span> {open ? null : <span>{out.length === 1 && out[0] === words.length - 1 ? t.how : null}</span>}</p>
      <div className={open ? "fnl-plan open" : "fnl-plan"}>
        <p aria-hidden={!open}>{plan}</p>
        <p aria-hidden="true" className="fnl-sealed"><span>{sealed}</span></p>
      </div>
    </div>
  );
}
