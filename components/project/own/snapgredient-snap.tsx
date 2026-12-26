"use client";

import { useState } from "react";
import { css } from "./parts";

export type SnapWords = { names: string[]; press: [string, string, string]; say: [string, string, string] };

// Six things on the table and a fork. The first press takes the photo and they get their names, the second puts them in the pan, the third clears it.
export function Snap({ t, food, fork }: { t: SnapWords; food: React.ReactNode[]; fork: React.ReactNode }) {
  const [at, setAt] = useState<0 | 1 | 2>(0), [touched, setTouched] = useState(false);
  return (
    <div className="snp-scene" data-at={at} data-touched={touched || undefined}>
      <span aria-hidden="true" className="snp-pan" /><span aria-hidden="true" className="snp-handle" />
      <span aria-hidden="true" className="snp-frame"><i /><i /><i /><i /></span>
      <span aria-hidden="true" className="snp-fork">{fork}</span>
      <ul>{t.names.map((name, i) => <li key={name} style={css({ "--n": i })}><span aria-hidden="true">{food[i]}</span><b>{name}</b></li>)}</ul>
      <span aria-hidden="true" className="snp-flash" />
      <div className="snp-do">
        <button onClick={() => { setAt(((at + 1) % 3) as 0 | 1 | 2); setTouched(true); }} type="button">{t.press[at]}</button>
        <p role="status">{t.say[at]}</p>
      </div>
    </div>
  );
}
