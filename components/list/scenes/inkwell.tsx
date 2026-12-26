import type { Locale } from "@/types";
import "./inkwell.css";
import { Live } from "./inkwell-live";

// Inkwell: one page of paper, and what the app does to it. A letter is rewritten at the caret, a line is marked and gets a comment, a name goes under
// black, the page is signed, the boxes are ticked and a crooked scan becomes text. All of it is in the app (docs/acrobat-coverage.md in its repo).
const n = (i: number) => ({ "--n": i }) as React.CSSProperties;
const paper = { en: "Paper", sv: "Papper" };
// The pen goes along the same line in inkwell.css.
const SIGNED = "M96 498C102 420 128 370 146 368 166 366 136 490 147 510 160 528 200 374 224 366 246 360 208 502 229 510 253 518 259 444 282 444 301 446 277 506 296 508 318 510 320 444 341 446 358 448 336 508 358 508 389 506 402 370 426 360 446 354 408 502 429 510 458 518 472 446 494 448 510 450 483 506 510 502 533 498 547 470 571 462";

export const Paper = ({ lang }: { lang: Locale }) => (
  <svg className="whole iw" viewBox="0 0 760 983">
    <rect className="page" height="983" rx="6" width="760" />

    <text className="plan" x="56" y="164">Plan</text>
    {["A", "B"].map((c, i) => <text className={i ? "plan now" : "plan was"} key={c} x="56" y="164"><tspan fill="none">Plan </tspan>{c}</text>)}
    <rect className="caret" height="150" rx="5" width="10" x="524" y="32" />

    {[[208, 640], [254, 584]].map(([y, w], i) => <g data-line="" key={y}><path className="lit" d={`M44 ${y! + 11}H${w! + 72}`} data-first={i || undefined} pathLength="1" /><rect className="words" height="22" rx="11" width={w} x="58" y={y} /></g>)}
    <g transform="translate(552 40)"><g className="said"><path className="bubble" d="M22 0H146A22 22 0 0 1 168 22V98A22 22 0 0 1 146 120H92L58 162V120H22A22 22 0 0 1 0 98V22A22 22 0 0 1 22 0Z" /><path className="note" d="M34 42H132M34 78H98" /></g></g>

    <text className="name" x="56" y="352">Nora Lindqvist</text>
    <rect className="gone" height="74" width="448" x="46" y="292" />

    <path className="rule" d="M58 546H702" />
    <path className="signed" d={SIGNED} pathLength="1" />

    {[610, 690, 770].map((y, i) => <g data-line="" key={y}><rect className="box" height="54" rx="8" width="54" x="58" y={y} /><path className="tick" d={`M68 ${y + 26} 82 ${y + 42} 122 ${y - 8}`} data-first={i < 2 || undefined} pathLength="1" style={n(i)} /><rect className="words" height="22" rx="11" width={[150, 104, 130][i]} x="146" y={y + 16} /></g>)}

    <g transform="translate(484 700)"><g className="scan">
      <rect className="old" height="176" width="290" x="-145" y="-88" /><text className="old" textAnchor="middle" y="38">{paper[lang]}</text>
      <text className="new" textAnchor="middle" y="38">{paper[lang]}</text><rect className="beam" height="196" width="12" x="-151" y="-98" />
    </g></g>

    <path className="ink" />
    <g className="hand"><g className="pen"><g transform="rotate(25)"><path d="M-21-66H21L25-330A25 25 0 0 0-25-330Z" fill="#ff7a5c" /><path d="M-21-66H21L21.5-92H-21.5Z" fill="#14213f" /><path d="M0 0C-5-24-24-36-17-68H17C24-36 5-24 0 0Z" fill="#ffd83d" /><path d="M0-4V-42" fill="none" stroke="#14213f" strokeWidth="4" /></g></g></g>
    <Live />
  </svg>
);
