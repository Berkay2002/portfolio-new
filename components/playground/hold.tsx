"use client";

import { useEffect, useRef, useState } from "react";

type Way = { ms: number; name: string };
type State = "idle" | "held" | "wait" | "answer"; // held: a long press on a phone ends :active, so the button remembers it

// Push to talk: hold, let go, and the answer comes after exactly as long as it took in the test.
export function Hold({ ways, t }: { ways: Way[]; t: { hold: string; let: string; pick: string } }) {
  const [way, setWay] = useState(0);
  const [state, setState] = useState<State>("idle");
  const timer = useRef(0);
  const { ms } = ways[way]!;
  useEffect(() => () => clearTimeout(timer.current), []);

  function ask() {
    clearTimeout(timer.current);
    setState("wait");
    timer.current = window.setTimeout(() => setState("answer"), ms);
  }
  return (
    <div className="hold">
      <button
        className={`hold-key ${state}`}
        onClick={(e) => e.detail === 0 && ask()} // from the keyboard
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          if (e.button) return;
          clearTimeout(timer.current);
          e.currentTarget.setPointerCapture(e.pointerId); // let go outside the button counts too
          setState("held");
        }}
        onPointerCancel={() => setState("idle")} // the finger scrolled the page
        onPointerUp={(e) => !e.button && ask()}
        type="button"
      >
        <span className="hold-say">{t.hold}</span>
        <span aria-hidden="true" className="hold-let">{t.let}</span>
      </button>
      <p aria-live="polite" className="hold-answer">{state === "answer" ? `${ms} ms` : ""}</p>
      <fieldset>
        <legend className="vh">{t.pick}</legend>
        {ways.map((w, i) => (
          <label key={w.ms}>
            <input
              checked={way === i}
              name="way"
              onChange={() => {
                clearTimeout(timer.current);
                setState("idle");
                setWay(i);
              }}
              type="radio"
            />
            <span>{w.name}</span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}
