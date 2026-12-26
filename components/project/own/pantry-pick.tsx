"use client";

import { useState } from "react";

export type PickWords = {
  starts: readonly { name: string; as: string }[]; // as: how it is said in the sentence
  parts: readonly { name: string; as: string }[];
  how: string;
  start: string;
  part: string;
  plain: string; // {start}
  with: string; // {start} {parts}
  and: string;
  left: string; // {n}
  no: string; // {part} {starts}
  or: string;
  along: string;
  gone: string;
};
// Which part fits which starting point, as in the store itself: 0 the command line, 1 the server, 2 Tauri, 3 egui.
const fits = [[0, 1, 2, 3], [0, 2, 3], [0, 1, 2, 3], [0, 1, 2, 3], [0, 1, 2, 3], [0, 2, 3], [2], [1], [0, 3]];
const READY = 0, ASSISTANT = 1; // the assistant only has the app's own commands, so it needs the part that makes them
const COLOURS = ["#a0facd", "#ffb59b", "#5fd9a0", "#fff1ec", "#f28a6c", "#d8fbe9", "#ffd2c0", "#7a1a0f", "#83e8bd"];
const pale = new Set([7]);
const list = (w: string[], and: string) => (w.length < 2 ? w.join("") : `${w.slice(0, -1).join(", ")} ${and} ${w.at(-1)}`);

// The pantry: a starting point, nine jars, and the one jar that is filled from them.
export function Pick({ t }: { t: PickWords }) {
  const [start, setStart] = useState(3);
  const [taken, setTaken] = useState([3, 8]); // in the order they were poured in
  const [note, setNote] = useState("");

  const begin = (n: number) => {
    setStart(n);
    const stay = taken.filter((p) => fits[p]!.includes(n)), out = taken.filter((p) => !stay.includes(p));
    setTaken(stay);
    setNote(out.length ? t.gone.replace("{parts}", list(out.map((p) => t.parts[p]!.name.replace("\u00ad", "")), t.and)) : "");
  };
  const take = (p: number) => {
    const name = t.parts[p]!.name.replace("\u00ad", "");
    if (taken.includes(p)) {
      setTaken(taken.filter((q) => q !== p && !(p === READY && q === ASSISTANT)));
      return setNote("");
    }
    if (!fits[p]!.includes(start)) return setNote(t.no.replace("{part}", name).replace("{starts}", list(fits[p]!.map((s) => t.starts[s]!.name), t.or)));
    const along = p === ASSISTANT && !taken.includes(READY);
    setTaken([...taken, ...(along ? [READY] : []), p]);
    setNote(along ? t.along : "");
  };
  const says = (taken.length ? t.with : t.plain).replace("{start}", t.starts[start]!.as).replace("{parts}", list(taken.map((p) => t.parts[p]!.as), t.and));
  const left = t.parts.length - taken.length;

  return (
    <div className="pan-pick">
      <p className="pan-how">{t.how}</p>
      <fieldset className="pan-starts">
        <legend className="vh">{t.start}</legend>
        {t.starts.map((s, n) => <label key={s.name}><input checked={n === start} name="pan-start" onChange={() => begin(n)} type="radio" /><span>{s.name}</span></label>)}
      </fieldset>
      <div aria-hidden="true" className="pan-app">
        <i className="pan-lid" />
        <div className="pan-glass">
          {t.parts.map((p, i) => {
            const at = taken.indexOf(i);
            return <b className={at < 0 ? "pan-layer" : "pan-layer in"} key={p.name} style={{ background: COLOURS[i], color: pale.has(i) ? "#feeeeb" : "#450a03", transform: `translateY(${at < 0 ? -1100 : -100 * (at + 1.6)}%)` }}><span>{p.name}</span></b>;
          })}
          <b className="pan-base"><span key={start}>{t.starts[start]!.name}</span></b>
        </div>
      </div>
      <div aria-label={t.part} className="pan-shelves" role="group">
        {t.parts.map((p, i) => {
          const on = taken.includes(i), no = !fits[i]!.includes(start);
          return (
            <button aria-disabled={no} aria-pressed={on} className={no ? "pan-jar no" : "pan-jar"} key={p.name} onClick={() => take(i)} type="button">
              <svg aria-hidden="true" viewBox="0 0 100 100"><g className="pan-lifts"><rect fill="#feeeeb" height="78" rx="13" width="76" x="12" y="22" /><path d="M20 52H80V84a9 9 0 0 1 -9 9H29a9 9 0 0 1 -9 -9Z" fill={COLOURS[i] === "#fff1ec" ? "#f8c9a0" : COLOURS[i]} /><rect fill="#450a03" height="17" rx="5" width="64" x="18" y="6" /></g></svg>
              <span>{p.name}</span>
            </button>
          );
        })}
      </div>
      <div aria-live="polite" className="pan-says"><p>{says}</p><p>{note || t.left.replace("{n}", String(left))}</p></div>
    </div>
  );
}
