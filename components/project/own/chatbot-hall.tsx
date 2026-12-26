"use client";

import { useEffect, useRef, useState } from "react";

export type HallWords = {
  pages: readonly string[]; // sixteen windows, row by row
  asked: readonly { question: string; answer: string; word: readonly number[]; meaning: readonly number[]; linked: readonly number[]; at: number }[];
  ways: readonly [string, string, string];
  found: string; // {page}
  ask: string;
  made: string;
};
const spot = (i: number) => `${(i % 4) + 0.5} ${Math.floor(i / 4) + 0.36}`;

// A question, the three ways the service searches, and the page the answer stands on. Every window is a page of the website.
export function Hall({ t, children }: { t: HallWords; children: React.ReactNode }) {
  const [asked, setAsked] = useState(0);
  const [step, setStep] = useState(3); // how many of the searches are done. 3: there is an answer
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const ask = (n: number, still: boolean) => {
    clearTimeout(timer.current);
    setAsked(n);
    if (still) return setStep(3);
    setStep(0);
    const next = (k: number) => {
      timer.current = window.setTimeout(() => {
        setStep(k);
        if (k < 3) next(k + 1);
      }, 900);
    };
    next(1);
  };
  const q = t.asked[asked]!, done = step === 3;
  const lit = (i: number) => (q.word.includes(i) || (step > 0 && q.meaning.includes(i)) || (step > 1 && q.linked.includes(i)) ? (done && i === q.at ? "right" : done ? "near" : "hit") : undefined);
  return (
    <div className="kom-hall">
      <div className="kom-asks">
        {children}
        <div aria-label={t.ask} className="kom-questions" role="group">
          {t.asked.map((a, n) => <button aria-pressed={n === asked} key={a.question} onClick={(e) => ask(n, e.detail === 0)} type="button">{a.question}</button>)}
        </div>
      </div>
      <div className="kom-answers">
        <div className="kom-ways" aria-hidden="true">{done ? null : t.ways.slice(0, step + 1).map((w) => <span key={w}>{w} </span>)}</div>
        <div aria-live="polite" className="kom-answer">{done ? <><p key={asked}>{q.answer}</p><p className="kom-found">{t.found.replace("{page}", t.pages[q.at]!.replaceAll("\u00ad", ""))}</p></> : null}</div>
      </div>
      <div className="kom-front">
        <svg aria-hidden="true" className={step > 1 ? "kom-links on" : "kom-links"} preserveAspectRatio="none" viewBox="0 0 4 4"><path d={`M${q.linked.map(spot).join("L")}`} vectorEffect="non-scaling-stroke" /></svg>
        <ul>{t.pages.map((p, i) => <li className={lit(i)} key={p}><i /><span>{p}</span></li>)}</ul>
        <p className="kom-made">{t.made}</p>
      </div>
    </div>
  );
}
