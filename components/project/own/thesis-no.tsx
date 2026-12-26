"use client";

import { useRef, useState } from "react";

export type NoWords = { lead: string; ways: string[]; drawing: string; again: string; first: string; stop: string; over: string; nothing: string; enough: string; more: string; early: string; soon: string; soonOne: string; right: string };
const ends = [[195, 58], [332, 195], [195, 332], [58, 195]] as const;

// A question that nothing answers. It is sent out in one way at a time and comes back with nothing, until you say so.
export function SayNo({ t }: { t: NoWords }) {
  const [tried, setTried] = useState(0), [said, setSaid] = useState<string>();
  const ball = useRef<SVGCircleElement>(null);
  function search() {
    const [x, y] = ends[tried % 4]!, there = `translate(${x - 195}px, ${y - 195}px)`;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) ball.current!.animate([{ transform: "none", opacity: 1 }, { transform: there, opacity: 1, offset: 0.5 }, { transform: "none", opacity: 1 }], { duration: 900, easing: "cubic-bezier(0.77, 0, 0.175, 1)" });
    setTried(tried + 1);
  }
  const stop = () => setSaid(tried === 0 ? t.early : tried < 3 ? t.soon.replace("{n}", String(4 - tried)) : tried === 3 ? t.soonOne : t.right);
  const again = () => { setTried(0); setSaid(undefined); };
  const state = said ?? (tried > 4 ? t.more : tried === 4 ? t.enough : tried ? t.nothing.replace("{w}", t.ways[tried - 1]!) : t.lead);
  return (
    <div className="ths-try">
      <p aria-live="polite">{state}</p>
      <svg aria-label={t.drawing} className="ths-star" role="img" viewBox="0 0 390 390">
        <path d="M195 58V332M58 195H332" />
        <circle className="ths-hub" cx="195" cy="195" r="66" />
        {ends.map(([x, y], i) => <g className={i < tried ? "ths-way ths-gone" : "ths-way"} key={i}><circle cx={x} cy={y} r="50" /><text textAnchor="middle" x={x} y={y + 6}>{t.ways[i]}</text></g>)}
        <circle className={said ? "ths-ring ths-out" : "ths-ring"} cx="195" cy="195" r="32" />
        <circle className="ths-send" cx="195" cy="195" r="18" ref={ball} />
      </svg>
      <div className="ths-keys">
        {said || tried > 4 ? <button className="ths-key" onClick={again} type="button">{t.over}</button> : <><button className="ths-key" onClick={search} type="button">{tried ? t.again : t.first}</button><button className="ths-key ths-stop" onClick={stop} type="button">{t.stop}</button></>}
      </div>
    </div>
  );
}
