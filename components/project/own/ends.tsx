import type { texts } from "../story";
import { arrow, more, tools } from "../sketch";
import { css } from "./parts";

// How a page ends: what is true today and the day it was written, his part and the details, placed in one of five ways, and then the page's own shape, which
// the next project's colour rises over (.next in ends.css). A shape is always taller than --sink, the part that goes under.
type T = ReturnType<typeof texts>;
export type Kind = "split" | "turned" | "big" | "low" | "beside";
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

const flat = { "aria-hidden": true, preserveAspectRatio: "none" } as const;
const whole = { "aria-hidden": true, preserveAspectRatio: "xMidYMin slice" } as const;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

// KLIV IF: the seven bars of the week, standing.
export const Bars = () => <div aria-hidden="true" className="tail stand7">{range(7).map((i) => <i key={i} style={css({ "--n": i })} />)}</div>;

// Genomlyst: the grades, stamped in a row.
export const Grades = () => <div aria-hidden="true" className="tail grades">{["A", "B", "C", "D", "E"].map((g, i) => <b key={g} style={css({ "--turn": `${[-12, 8, -5, 14, -9][i]}deg`, "--n": i })}>{g}</b>)}</div>;

// Upstage: the ribbon goes on out of the page.
export const Ribbon = () => (
  <svg {...flat} className="tail trail" viewBox="0 0 1000 400">
    <path d="M-160 250C260 250 420 60 1160 60V170C420 170 260 360 -160 360Z" fill="#b48ad6" />
    <path d="M-160 20C300 20 480 300 1160 300V420C480 420 300 140 -160 140Z" fill="#f59ab5" />
    <path d="M-160 400C200 400 640 190 1160 190V250C640 250 200 470 -160 470Z" fill="#eea137" />
  </svg>
);

// Finly: the month as half a ring, 25,532, 5,700 and 2,968 of 34,200.
export const Ring = () => (
  <svg aria-hidden="true" className="tail gauge" viewBox="0 0 1000 520">
    <g fill="none" strokeWidth="200">{([[0, 100, "#fff"], [0, 91.32, "#0b4a33"], [0, 74.65, "#177a54"]] as const).map(([, to, c]) => <path className="part" d="M110 520A390 390 0 0 1 890 520" key={c} pathLength="100" stroke={c} strokeDasharray={`${to} 200`} />)}</g>
  </svg>
);

// Spotifast: the record comes up like a hill, and the text stands on it.
export const Hill = () => <svg {...whole} className="hill" viewBox="0 0 1000 170"><circle cx="500" cy="760" fill="#0f1014" r="750" /><g fill="none" stroke="#2f333b" strokeWidth="2">{[728, 706, 690, 662, 640].map((r) => <circle cx="500" cy="760" key={r} r={r} />)}</g></svg>;
export const Label = () => <svg {...whole} className="tail label" viewBox="0 0 1000 420"><g fill="none" stroke="#2f333b" strokeWidth="2">{[470, 440, 424].map((r) => <circle cx="500" cy="480" key={r} r={r} />)}</g><g className="spun"><circle cx="500" cy="480" fill="#f3f1ea" r="390" /><path d="M500 90a390 390 0 0 1 390 390H500Z" fill="#1ed760" /></g></svg>;

// Formula: one last kerb, taken wide.
export const Kerb = () => <div aria-hidden="true" className="tail kerb"><i /></div>;

// Fractured Crown: the points of the crown, whole and in gold.
export const Points = () => <svg {...flat} className="tail points-up" viewBox="0 0 1000 340"><path d="M0 340V90L125 230 250 20 375 215 500 0 625 215 750 20 875 230 1000 90V340Z" fill="#dcb04a" /></svg>;

// VoxelCraft: the bottom of the world.
const rows = (seed: number, low: number) => `M0 400V${range(24).map((i) => `${low + 28 * ((i * i + seed * i + (i % 3)) % 4)}H${(i + 1) * 42}`).join("V")}V400Z`;
export const Rock = () => <svg {...whole} className="tail rock" viewBox="0 0 1008 400"><path d={rows(2, 0)} fill="#24272b" /><path d={rows(5, 84)} fill="#3b3f45" /></svg>;

// Atom: the cloud's own colours, one flat ring each.
export const Cloud = () => <svg {...whole} className="tail cloud" viewBox="0 0 1000 560">{([[500, "#f97a10"], [385, "#c3170c"], [265, "#4a0505"], [140, "#000"]] as const).map(([r, c], i) => <circle className="shell" cx="500" cy="500" fill={c} key={c} r={r} style={css({ "--n": i })} />)}</svg>;

// Solar system: the planets close up.
export const Planets = () => (
  <svg {...whole} className="tail planets" viewBox="0 0 1000 420">
    <g style={css({ "--n": 1 })}><circle cx="205" cy="300" fill="#0b1236" r="215" /><path d="M-6 262A215 215 0 0 0 416 262L419 330A215 215 0 0 1 -9 330Z" fill="#2c3a86" /></g>
    <g style={css({ "--n": 3 })}><circle cx="815" cy="320" fill="#5fa8e8" r="250" /><path d="M600 192Q690 260 800 214T1065 290V350Q900 300 800 330T565 320Q570 250 600 192Z" fill="#fff" /></g>
    <g style={css({ "--n": 2 })}><circle cx="520" cy="215" fill="#c8543a" r="96" /><circle cx="490" cy="190" fill="#8f3322" r="22" /><circle cx="560" cy="236" fill="#8f3322" r="15" /></g>
  </svg>
);

// Ignition Lab: eight pistons, each at its own point of the cycle.
export const Pistons = () => <div aria-hidden="true" className="tail pistons">{[0, 5, 3, 6, 2, 7, 1, 4].map((n) => <i key={n} style={css({ "--p": n })} />)}</div>;

// The thesis: the loop, one last time.
export const Loop = () => {
  const d = "M300 660C620 610 960 410 960 190A160 160 0 0 0 640 190C640 410 980 610 1300 660";
  return <svg {...whole} className="tail curl" viewBox="0 -26 1600 586"><path d={d} fill="none" stroke="#0d2634" strokeWidth="84" /><circle className="bead" fill="#fff" r="26" style={{ offsetPath: `path("${d}")` }} /></svg>;
};

// Medieteknik: badges from an overall, sewn on.
export const Badges = () => (
  <svg {...whole} className="tail badges" viewBox="0 0 1000 380">
    {([[110, 170, 150, "#ec6610", "#fff"], [360, 210, 170, "#fff", "#ec6610"], [650, 160, 150, "#f7b733", "#465a66"], [900, 215, 175, "#1f2c35", "#f7b733"]] as const).map(([x, y, r, c, s], i) => (
      <g key={x} transform={`translate(${x} ${y})`}><g className="badge" style={css({ "--turn": `${[-9, 7, -5, 11][i]}deg` })}>
        {i % 2 ? <rect fill={c} height={r * 1.8} rx="22" width={r * 1.6} x={r * -0.8} y={r * -0.9} /> : <circle fill={c} r={r} />}
        {i % 2 ? <rect fill="none" height={r * 1.8 - 26} rx="12" stroke={s} strokeDasharray="13 9" strokeWidth="5" width={r * 1.6 - 26} x={r * -0.8 + 13} y={r * -0.9 + 13} /> : <circle fill="none" r={r - 14} stroke={s} strokeDasharray="13 9" strokeWidth="5" />}
        {[<path d="M-56 -10h50v50h-50zM6 -10h50v50h-50z" fill="#fff" key="a" />, <path d="M-70 20C-40 -40 -10 -40 20 10S70 40 80 -20" fill="none" key="b" stroke="#ec6610" strokeWidth="26" />, <path d="M-50 -60L60 0L-50 60Z" fill="#465a66" key="c" />, <path d="M-60 40V-60h120V40M-60 -10h120" fill="none" key="d" stroke="#f7b733" strokeWidth="24" />][i]}
      </g></g>
    ))}
  </svg>
);

// SynGraph: the agents are back.
export const Heads = () => <svg {...whole} className="tail heads" viewBox="0 0 1000 420"><path className="head" d="M0 296H1000V620H0Z" fill="#eaf5f5" />{([[90, 330, 120], [285, 250, 100], [715, 250, 100], [910, 330, 120]] as const).map(([x, y, r], i) => <circle className="head" cx={x} cy={y} fill="#eaf5f5" key={x} r={r} style={css({ "--n": i })} />)}<circle cx="500" cy="250" fill="#ddb45c" r="215" /></svg>;

// Clairvoyant: the curtain falls.
export const Curtain = () => <div aria-hidden="true" className="tail curtains"><i /><i /></div>;

// Retrofy: the picture's own evening.
export const Evening = () => <svg {...whole} className="tail evening" viewBox="0 0 1000 420"><circle className="sun" cx="690" cy="190" fill="#e2571e" r="170" /><path d="M0 190C170 90 300 110 430 190S800 250 1000 110V420H0Z" fill="#4a76ee" /><path d="M0 260C200 200 330 290 520 240S820 180 1000 250V420H0Z" fill="#12338f" /></svg>;

// Agent tooling: the six tools, standing in their case.
export const Tools = () => <svg {...whole} className="tail tools" viewBox="0 0 1600 700">{[more[0]!, tools[2]!, more[1]!, tools[1]!, more[2]!, tools[0]!].map((d, i) => <g key={d} transform={`translate(${150 + i * 260} ${[1290, 1240, 1330, 1260, 1230, 1300][i]}) rotate(-90) scale(2)`}><path className="tool" d={d} fill={["#feefea", "#ffdccd", "#f3b79f"][i % 3]} style={css({ "--n": i })} /></g>)}</svg>;

// AniMatch: two arrows that point almost the same way. The angle between them is as wide as they are apart, all the way.
export const Same = () => <svg {...whole} className="tail same" viewBox="0 0 1600 700"><clipPath id="until"><path d="M800 1240L1113 -735H-1200V1240Z" /></clipPath><g clipPath="url(#until)"><g transform="translate(800 1240)"><path className="nearer" d={`M0 0L980 0A980 980 0 0 1 ${(980 * Math.cos(1)).toFixed(0)} ${(980 * Math.sin(1)).toFixed(0)}Z`} fill="#fdcc73" /></g></g><g transform="translate(800 1240)"><path className="nearer" d={arrow(1090)} fill="#f2f0fe" /></g><path d={arrow(1130)} fill="#261649" transform="translate(800 1240) rotate(-81)" /></svg>;

