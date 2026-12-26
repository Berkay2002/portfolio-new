import type { texts } from "../story";
import { arrow } from "../sketch";
import { css } from "./parts";

// How a page ends: what is true today and the day it was written, his part and the details, placed in one of three ways, and then the page's own shape, which
// the next project's colour rises over (.next in ends.css). A shape is always taller than --sink, the part that goes under.
type T = ReturnType<typeof texts>;
type Kind = "split" | "turned" | "big";
export const Fin = ({ t, kind = "split", children }: { t: T; kind?: Kind; children?: React.ReactNode }) => (
  <>
    <div className={`fin ${kind}`}>
      <section className="when">{t.now}</section>
      {t.part}
      {t.more}
    </div>
    {children}
  </>
);

const whole = { "aria-hidden": true, preserveAspectRatio: "xMidYMin slice" } as const;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

// KLIV IF: the seven bars of the week, standing.
export const Bars = () => <div aria-hidden="true" className="tail stand7">{range(7).map((i) => <i key={i} style={css({ "--n": i })} />)}</div>;

// Genomlyst: the grades, stamped in a row.
export const Grades = () => <div aria-hidden="true" className="tail grades">{["A", "B", "C", "D", "E"].map((g, i) => <b key={g} style={css({ "--turn": `${[-12, 8, -5, 14, -9][i]}deg`, "--n": i })}>{g}</b>)}</div>;

// Finly: the month as half a ring, 25,532, 5,700 and 2,968 of 34,200.
export const Ring = () => (
  <svg aria-hidden="true" className="tail gauge" viewBox="0 0 1000 520">
    <g fill="none" strokeWidth="200">{([[0, 100, "#fff"], [0, 91.32, "#0b4a33"], [0, 74.65, "#177a54"]] as const).map(([, to, c]) => <path className="part" d="M110 520A390 390 0 0 1 890 520" key={c} pathLength="100" stroke={c} strokeDasharray={`${to} 200`} />)}</g>
  </svg>
);

// The thesis: the loop, one last time.
export const Loop = () => {
  const d = "M300 660C620 610 960 410 960 190A160 160 0 0 0 640 190C640 410 980 610 1300 660";
  return <svg {...whole} className="tail curl" viewBox="0 -26 1600 586"><path d={d} fill="none" stroke="#2b0a1c" strokeWidth="84" /><circle className="bead" fill="#fff" r="26" style={{ offsetPath: `path("${d}")` }} /></svg>;
};

// SynGraph: the agents are back.
export const Heads = () => <svg {...whole} className="tail heads" viewBox="0 0 1000 420"><path className="head" d="M0 296H1000V620H0Z" fill="#eaf5f5" />{([[90, 330, 120], [285, 250, 100], [715, 250, 100], [910, 330, 120]] as const).map(([x, y, r], i) => <circle className="head" cx={x} cy={y} fill="#eaf5f5" key={x} r={r} style={css({ "--n": i })} />)}<circle cx="500" cy="250" fill="#ddb45c" r="215" /></svg>;

// AniMatch: two arrows that point almost the same way. The angle between them is as wide as they are apart, all the way.
export const Same = () => <svg {...whole} className="tail same" viewBox="0 0 1600 700"><clipPath id="until"><path d="M800 1240L1113 -735H-1200V1240Z" /></clipPath><g clipPath="url(#until)"><g transform="translate(800 1240)"><path className="nearer" d={`M0 0L980 0A980 980 0 0 1 ${(980 * Math.cos(1)).toFixed(0)} ${(980 * Math.sin(1)).toFixed(0)}Z`} fill="#fdcc73" /></g></g><g transform="translate(800 1240)"><path className="nearer" d={arrow(1090)} fill="#f2f0fe" /></g><path d={arrow(1130)} fill="#261649" transform="translate(800 1240) rotate(-81)" /></svg>;

