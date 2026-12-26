"use client";

import { useEffect, useRef, useState } from "react";
import { css } from "./parts";

type Said = { send: string; again: string; more: string; idle: string; going: string; broke: string; came: string; same: string };
type Words = { one: string; many: string; mail: string; mails: string };
const BOARDS = 9, MIDDLE = 4;

// The enquiry goes over the bridge. The first time two boards give way under it, and the form has to try again. However many times it is
// sent it has the same key, so the company gets one email: the rule of the form itself.
export function Bridge({ t, words, photo }: { t: Said; words: Words; photo: React.ReactNode }) {
  const [at, setAt] = useState(0);
  const [tries, setTries] = useState(0);
  const [state, setState] = useState<"idle" | "going" | "broke" | "came" | "same">("idle");
  const waits = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => waits.current.forEach(clearTimeout), []);
  const later = (ms: number, then: () => void) => waits.current.push(setTimeout(then, ms));
  const mails = state === "came" || tries > 2 ? 1 : 0; // it has arrived, and stays there while the same one is sent again

  const send = () => {
    if (state === "going") return;
    const n = tries + 1;
    waits.current = [];
    setTries(n);
    setState("going");
    // From the far side it starts over at once: it is the same enquiry, still in the form.
    setAt(0);
    later(at ? 420 : 30, () => setAt(n === 1 ? MIDDLE : BOARDS));
    later(n === 1 ? 1150 : at ? 2150 : 1750, () => setState(n === 1 ? "broke" : n === 2 ? "came" : "same"));
    if (n === 1) later(2300, () => setAt(0));
  };
  const say = { idle: t.idle, going: t.going, broke: t.broke, came: t.came, same: t.same }[state];
  return (
    <div className="eabb-play" data-mails={mails} data-state={state}>
      <div aria-hidden="true" className="eabb-lane" style={css({ "--at": at })}>
        <i className="eabb-beam" /><i className="eabb-beam" />
        <div className="eabb-boards">{Array.from({ length: BOARDS }, (_, i) => <i key={i} />)}</div>
        <div className="eabb-mail"><svg viewBox="-2 -2 124 88"><path d="M0 0H120V84H0ZM0 0L60 48L120 0" /></svg><svg viewBox="-2 -2 124 88"><path d="M0 0H120V84H0Z" fill="#ffe3b0" /><path d="M0 0L60 48L120 0Z" fill="#f6b54a" /></svg></div>
        <div className="eabb-goes">{photo}</div>
      </div>
      <div className="eabb-say">
        <button className="go" onClick={send} type="button">{tries === 0 ? t.send : tries === 1 ? t.again : t.more}</button>
        <p aria-live="polite">{tries && state !== "going" ? <strong>{`${tries} ${tries === 1 ? words.one : words.many}, ${mails} ${mails === 1 ? words.mail : words.mails}. `}</strong> : null}{say}</p>
      </div>
    </div>
  );
}
