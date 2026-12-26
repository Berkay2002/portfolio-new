"use client";

import { useState } from "react";
import { useNearby } from "./nearby";

// Brings the line to life (fasttalk-talk.ts).
export function Talking({ listen, className, children }: { listen?: string[]; className: string; children: React.ReactNode }) {
  const [loud, setLoud] = useState(false);
  const { root, player } = useNearby(async (el, inList) => (await import("./fasttalk-talk")).play(el, inList, setLoud));
  return (
    <div className={className} ref={root}>
      {children}
      {listen ? <button className="ftk-listen" onClick={() => player.current?.listen()} type="button"><svg aria-hidden="true" viewBox="0 0 24 24">{loud ? <path d="M5 5h14v14H5z" /> : <path d="M6 3.5v17L20.5 12z" />}</svg>{listen[loud ? 1 : 0]}</button> : null}
    </div>
  );
}
