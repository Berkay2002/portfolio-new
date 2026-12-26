"use client";

import { useEffect, useRef, useState } from "react";

export type AskWords = {
  title: string; made: string; page: string; busy: string; apply: string; reject: string; kept: string; undo: string; undone: string; gone: string;
  asks: { ask: string; say: string; card: string; done: string }[];
};
// Page 2 of the thesis, word for word. The number is the ask that finds the piece: 0 the words it explains, 1 "requirement".
const page: (string | [string, 0 | 1])[][] = [
  ["Engineers must first identify existing tests that may be related to a ", ["requirement", 1], ", defect report, or change request. They must also justify those recommendations to stakeholders. This thesis addresses that earlier, knowledge-intensive step."],
  ["Several terms recur throughout the thesis. An ", ["artifact", 0], " is a software-engineering work object, such as a test case, ", ["requirement", 1], ", or design document. A ", ["corpus", 0], " is the full collection of such artifacts used by the retrieval system. A ", ["trace link", 0], " is an explicit recorded relationship between artifacts, for example a ", ["requirement", 1], " linked to one or more test cases."],
];
type Step = "idle" | "reading" | "card" | "done" | "kept" | "undone";

// Ask, see what it found, and decide: the way the app's assistant changes a document. Every change waits for a yes, and is one step to undo.
export function Ask({ t }: { t: AskWords }) {
  const [step, setStep] = useState<Step>("idle");
  const [n, setN] = useState(0);
  const [applied, setApplied] = useState<number[]>([]);
  const talk = useRef<HTMLDivElement>(null), sheet = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(1);
  const now = t.asks[n]!;
  const left = t.asks.map((_, i) => i).filter((i) => !applied.includes(i));
  // The button that was pressed goes away, so the focus goes to the conversation it was in.
  const go = (to: Step) => { setStep(to); talk.current?.focus({ preventScroll: true }); };

  useEffect(() => {
    if (step !== "reading") return;
    const wait = setTimeout(() => setStep("card"), 1000);
    return () => clearTimeout(wait);
  }, [step, n]);

  const ask = (i: number) => { setN(i); go("reading"); };
  const yes = () => {
    const s = sheet.current;
    if (n === 2 && s) setFit(Math.min(1, s.offsetWidth / s.offsetHeight, (1.1 * s.offsetHeight) / s.offsetWidth)); // turned, it still has room
    setApplied([...applied, n]);
    go("done");
  };
  const undo = () => { setN(applied[applied.length - 1]!); setApplied(applied.slice(0, -1)); go("undone"); };
  const looking = step === "reading" || step === "card";

  return (
    <div className="inkp-ask" data-step={step}>
      <div className="inkp-top"><h2 className="title">{t.title}</h2><p>{t.made}</p></div>
      <div className="inkp-sheet" data-asks={looking && n === 2 ? "" : undefined} data-turned={applied.includes(2) ? "" : undefined} lang="en" ref={sheet} style={{ "--fit": fit } as React.CSSProperties}>
        {page.map((p, i) => (
          <p key={i}>
            {p.map((x, j) => {
              if (typeof x === "string") return x;
              const [word, kind] = x, order = page.flat().filter((y) => typeof y !== "string" && y[1] === kind).indexOf(x);
              if (kind === 1 && applied.includes(1)) return <span aria-label={t.gone} className="inkp-gone" key={j} role="img" style={{ "--n": order } as React.CSSProperties}><i /></span>;
              const Tag = kind === 0 && applied.includes(0) ? "mark" : "span";
              return <Tag className={`inkp-word ${kind ? "" : "inkp-term"}`} data-lit={looking && n === kind ? "" : undefined} key={j} style={{ "--n": order } as React.CSSProperties}>{word}</Tag>;
            })}
          </p>
        ))}
        <p className="inkp-no">2</p>
      </div>
      <div aria-label={t.title} className="inkp-talk" ref={talk} role="group" tabIndex={-1}>
        <div aria-live="polite">
          {step === "idle" ? null : <p className="inkp-you" key={`${n}${step === "undone"}`}>{step === "undone" ? t.undo : now.ask}</p>}
          {step === "reading" ? <p className="inkp-busy">{t.busy}</p> : null}
          {step === "card" ? <p className="inkp-said">{now.say}</p> : null}
          {step === "done" || step === "kept" || step === "undone" ? <p className="inkp-said">{step === "done" ? now.done : t[step]}</p> : null}
        </div>
        {step === "card" ? (
          <div className="inkp-card">
            <p>{now.card}</p>
            <button className="inkp-yes" onClick={yes} type="button">{t.apply}</button>
            <button className="inkp-nope" onClick={() => go("kept")} type="button">{t.reject}</button>
          </div>
        ) : null}
        {looking ? null : (
          <ul className="inkp-asks">
            {left.map((i) => <li key={i}><button onClick={() => ask(i)} type="button">{t.asks[i]!.ask}</button></li>)}
            {applied.length && step !== "idle" ? <li><button className="inkp-undo" onClick={undo} type="button">{t.undo}</button></li> : null}
          </ul>
        )}
      </div>
    </div>
  );
}
