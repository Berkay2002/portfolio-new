import { sceneOf } from "@/components/list/scenes";
import { voice } from "@/components/list/scenes/shapes";
import { fasttalk } from "@/lib/data/projects/fasttalk";
import type { texts } from "../story";
import { Primitives } from "../sketch";
import { Badges, Cloud, Fin, Hill, Kerb, Label, Loop, Pistons, Planets, Points, Ribbon, Ring, Rock } from "./ends";
import { Band, css, type Find, Near, Pic } from "./parts";
import { TwoWays } from "./ways";

// Pages that go on in one drawing taken from the project: a ribbon, a floor, a budget, a stack. One function each, `last` is the colour it ends in.
type Props = { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find };
const Told = ({ t }: Pick<Props, "t">) => (t.title ? <div className="told">{t.title}{t.problem}{t.choice}</div> : null);
const Why = ({ t }: Pick<Props, "t">) => (t.why ? <div className="in">{t.why}</div> : null);
const svg = { "aria-hidden": true, preserveAspectRatio: "none" } as const;

// Upstage: one artist's ribbon climbs from nine to one. Where days are missing it stops, and says nothing.
const ribbon = (from: number, to: number, h: number) => `M-600 ${from}H0C420 ${from} 520 ${to} 1000 ${to}H1600V${to + h}H1000C520 ${to + h} 420 ${from + h} 0 ${from + h}H-600Z`;
// Ten days of one artist: seven were saved, three were not.
const Days = () => (
  <svg aria-hidden="true" className="days" preserveAspectRatio="xMidYMid slice" viewBox="0 0 1000 150">
    <path d="M-900 10H205a65 65 0 0 1 0 130H-900ZM1900 10H795a65 65 0 0 0 0 130H1900Z" fill="#eea137" />
    {[0, 1, 2].map((i) => <rect fill="none" height="122" key={i} rx="24" stroke="#3a0a18" strokeDasharray="15 12" strokeWidth="6" width="94" x={340 + i * 113} y="14" />)}
  </svg>
);
export function Upstage({ t, lang, find }: Props) {
  return (
    <div className="own upst">
      <Band className="climb" field="#3a0a18" ink="#ffc9d3">
        <Why t={t} />
        <svg {...svg} className="bands" viewBox="0 0 1000 400"><g><path d={ribbon(40, 250, 60)} fill="#b48ad6" /></g><g><path d={ribbon(120, 320, 60)} fill="#eea137" /></g><g><path d={ribbon(300, 0, 96)} fill="#f59ab5" /></g></svg>
        <Pic className="melt if-wide" lang={lang} m={find("artist")} />
        <Pic className="melt if-narrow" lang={lang} m={find("artist-phone")} />
      </Band>
      <Band className="holes" field="#ffcad3" ink="#3a0a18">
        <Told t={t} />
        <Days />
      </Band>
      <Band className="last" field="#3a0a18" ink="#ffc9d3">
        <Near find={find} kind="film" lang={lang} name="friend" />
        <Fin kind="big" t={t}><Ribbon /></Fin>
      </Band>
    </div>
  );
}

// Finly: the example month in its own picture, 34,200 in: 25,532 to costs, 5,700 to savings, and the rest is safe to spend.
export function Finly({ t, lang, find }: Props) {
  const sv = lang === "sv";
  const parts: [number, string][] = [[25532, sv ? "Kostnader" : "Costs"], [5700, sv ? "Sparande" : "Savings"], [2968, sv ? "Kvar att använda" : "Safe to spend"]];
  return (
    <div className="own finl">
      <Band field="#f5f7fb" ink="#0d2b1f">
        <Why t={t} />
        <dl className="month">{parts.map(([n, name]) => <div key={n} style={{ flexGrow: n }}><dt>{name}</dt><dd>{n.toLocaleString(sv ? "sv-SE" : "en-GB")}</dd></div>)}</dl>
        <Near find={find} lang={lang} name="afford" />
      </Band>
      <Band className="last" field="#f5c53b" ink="#2d2100"><Told t={t} /><Fin kind="beside" t={t}><Ring /></Fin></Band>
    </div>
  );
}

// Stackkit: the parts of its own example, stacked.
export function Stackkit({ t, lang, find }: Props) {
  return (
    <div className="own stak">
      <Band className="pile" field="#eaf0ec" ink="#0d2b22">
        <div aria-hidden="true" className="slabs"><i>Next.js</i><i>FastAPI</i><i>Postgres</i><i>Auth0</i></div>
        <Why t={t} />
      </Band>
      <Band className="picked" field="#8fd3b6" ink="#0d2b22">
        <Pic lang={lang} m={find("choices")} sizes="(min-width: 760px) 56vw, 100vw" />
        <Pic className="needed" lang={lang} m={find("needed")} sizes="(min-width: 760px) 40vw, 100vw" />
      </Band>
      <Band className="last" field="#f5c53b" ink="#2d2100">
        <Told t={t} />
        <div className="slabs texts"><section className="when">{t.now}</section>{t.part}<div>{t.more}</div></div>
      </Band>
    </div>
  );
}

// Spotifast: a record that turns with the page.
export function Spotifast({ t, lang, find }: Props) {
  return (
    <div className="own spot">
      <Band className="spin" field="#1ed760" ink="#0a1f11">
        <svg aria-hidden="true" className="record" viewBox="0 0 400 400">
          <circle cx="200" cy="200" fill="#0f1014" r="200" />
          <g fill="none" stroke="#2a2d33" strokeWidth="1.6">{[188, 180, 173, 158, 151, 144, 137, 122, 115, 108, 101].map((r) => <circle cx="200" cy="200" key={r} r={r} />)}</g>
          <circle cx="200" cy="200" fill="#f3f1ea" r="72" /><path d="M200 128a72 72 0 0 1 72 72h-72Z" fill="#177a54" /><circle cx="200" cy="200" fill="#1ed760" r="9" />
        </svg>
        <Why t={t} />
      </Band>
      <Band className="shows" field="#0f1014" ink="#f2f2f2">
        <Near className="asks" find={find} lang={lang} name="dj-approval" say />
        <Told t={t} />
        <Near className="sleeves" find={find} lang={lang} name="home" />
      </Band>
      <Band className="last onto" field="#0f1014" ink="#f2f2f2"><Hill /><Fin t={t}><Label /></Fin></Band>
    </div>
  );
}

// Perfect Six: the same settings give the same six, so the row is drawn twice and is the same.
const six = [["#e8b93f", "0110 1111 1111 0110"], ["#7fb35a", "1001 1111 0110 1111"], ["#cf8a4a", "0110 1111 1001 1111"], ["#9fc4e6", "1111 0110 0110 1111"], ["#8f7bc4", "0110 0110 1111 1001"], ["#b0533c", "1111 1001 1111 0110"]] as const;
const dots = (bits: string) => bits.split(" ").flatMap((row, y) => [...row].flatMap((b, x) => (b === "1" ? [`M${x} ${y}h1v1h-1z`] : []))).join("");
export function Perfectsix({ t, lang, find }: Props) {
  const row = <div aria-hidden="true" className="six">{six.map(([c, b], i) => <svg key={i} viewBox="-0.6 -0.6 5.2 5.2"><path d={dots(b)} fill={c} /></svg>)}</div>;
  return (
    <div className="own psix">
      <Band className="same" field="#151812" ink="#dfeadf">
        {row}<Why t={t} />
        <Near find={find} lang={lang} name="owned" />
      </Band>
      <Band className="last" field="#c8dccb" ink="#18271b"><Told t={t} /><Fin t={t}><div className="again">{row}{row}</div></Fin></Band>
    </div>
  );
}

// FastTalk: the mouth from the list, and a voice made of the sixty measured waits of its benchmark, one bar each. What differs between them is what shows.
const heard = (ms: number) => Math.max(8, (ms - 220) * 3.4);
const Mouth = sceneOf(fasttalk)!;
export function Fasttalk({ t }: Props) {
  return (
    <div className="own fast">
      <Band className="says" field="#0f1511" ink="#e9f3ec">
        <Why t={t} />
        <div aria-hidden="true" className="talks">
          <svg {...svg} className="voice" viewBox="0 0 1200 640">{voice.map((ms, i) => <rect height={heard(ms)} key={i} width="13" x={i * 20 + 3.5} y={320 - heard(ms) / 2} />)}</svg>
          <div className="mouth" data-on=""><div className="scene"><Mouth /></div></div>
        </div>
        <Told t={t} />
      </Band>
      <Band className="hears last" field="#bfe9cb" ink="#0c2415">
        <svg {...svg} className="voice" viewBox="0 0 1200 640">{voice.map((ms, i) => <rect height={heard(ms)} key={i} width="13" x={i * 20 + 3.5} />)}</svg>
        <Fin kind="big" t={t}><svg {...svg} className="tail voice" viewBox="0 0 1200 640">{voice.map((ms, i) => <rect height={heard(voice[59 - i]!)} key={i} width="13" x={i * 20 + 3.5} y={640 - heard(voice[59 - i]!)} />)}</svg></Fin>
      </Band>
    </div>
  );
}

// Formula: the kerbs of the circuit, and the 240 calculations of one second.
export function Formula({ t, lang, find }: Props) {
  const ticks = Array.from({ length: 240 }, (_, i) => `M${(i % 40) * 10 + 3} ${Math.floor(i / 40) * 14}h4l-3 9h-4z`).join("");
  return (
    <div className="own form">
      <Band className="road" field="#25282b" ink="#ffffff">
        <Why t={t} />
        <Pic className="photo" lang={lang} m={find("silverstone-aerial")} />
      </Band>
      <Band className="road" field="#e10600" ink="#ffffff">
        <svg aria-hidden="true" className="ticks" fill="#fff" viewBox="0 0 400 80"><path d={ticks} /></svg>
        <Told t={t} />
        <Pic className="photo" lang={lang} m={find("silverstone-straight")} />
      </Band>
      <Band className="road last" field="#25282b" ink="#ffffff"><Fin kind="turned" t={t}><Kerb /></Fin></Band>
    </div>
  );
}

// Fractured Crown: the points of a crown, cracked, and ten hands where only one is yours.
export function Crown({ t }: Props) {
  return (
    <div className="own frac">
      <Band className="top" field="#dcb04a" ink="#1c1204">
        <Why t={t} />
        <Told t={t} />
        <svg {...svg} className="points" viewBox="0 0 1000 340"><path d="M0 340V60L130 230 250 0 375 220 478 20 452 120 505 170 470 250 498 340Z" /><path d="M520 340 494 250 532 168 480 116 506 28 625 220 750 0 870 230 1000 60V340Z" /></svg>
      </Band>
      <Band className="holds last" field="#0e0d09" ink="#f4e6c4">
        <div aria-hidden="true" className="ten">{Array.from({ length: 10 }, (_, i) => <i key={i} style={css({ "--i": i })} />)}</div>
        <Fin kind="low" t={t}><Points /></Fin>
      </Band>
    </div>
  );
}

// Primitive UI: the three sliders of the example, at their own values, large enough to see that they are a line and a circle.
export function Primitive({ t, lang, find }: Props) {
  return (
    <div className="own prim">
      <Band className="rails" field="#ffffff" ink="#0a1c38">
        <Primitives />
        <Why t={t} />
      </Band>
      <Band className="last" field="#111111" ink="#f1f1f1">
        <Near find={find} lang={lang} name="button" />
        <Fin kind="beside" t={t}><svg aria-hidden="true" className="tail dial" viewBox="0 0 1000 1000"><g fill="none" strokeWidth="190"><circle cx="500" cy="500" r="400" stroke="#3a3040" /><circle className="part" cx="500" cy="500" pathLength="100" r="400" stroke="#b04ac8" strokeDasharray="72 100" strokeLinecap="round" transform="rotate(-150 500 500)" /></g></svg></Fin>
      </Band>
    </div>
  );
}

// Medieteknik: the section's orange overall from the photograph on its start page, hung out to dry.
const Overall = ({ lang }: { lang: "en" | "sv" }) => (
  <svg aria-label={lang === "sv" ? "En orange studentoverall på ett klädstreck" : "An orange student overall on a washing line"} className="overall" role="img" viewBox="0 0 1000 1040">
    <path d="M-1200 70Q500 130 2200 70" fill="none" stroke="#1d2a33" strokeWidth="9" />
    <g className="hangs">
      <path d="M330 104L196 176 70 560 40 742 158 768 214 604 300 372Z" fill="#d95a08" /><path d="M670 104L804 176 930 560 960 742 842 768 786 604 700 372Z" fill="#d95a08" />
      <path d="M46 700L166 724 158 768 40 742ZM954 700L834 724 842 768 960 742Z" fill="#465a66" />
      <path d="M330 104H670L716 380 700 610 756 1300H530L500 800 470 1300H244L300 610 284 380Z" fill="#ec6610" />
      <path d="M400 104H600L560 190 500 226 440 190Z" fill="#7d3300" /><path d="M400 104L500 226 420 268 352 104ZM600 104L500 226 580 268 648 104Z" fill="#f58a3c" />
      <path d="M494 226h12V640h-12z" fill="#7d3300" /><path d="M296 588H704V632H296Z" fill="#465a66" />
      <path d="M334 330h54v54h-54z" fill="#fff" /><path d="M394 330h54v54h-54z" fill="#465a66" />
      <circle cx="616" cy="372" fill="#f7b733" r="58" /><circle cx="616" cy="372" fill="none" r="46" stroke="#7d3300" strokeDasharray="9 7" strokeWidth="4" />
      <rect fill="#1f2c35" height="96" rx="12" width="112" x="318" y="452" /><path d="M340 520l26-40 24 28 18-16" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="10" />
      <rect fill="#fff" height="120" rx="14" transform="rotate(-7 590 790)" width="150" x="556" y="730" /><path d="M590 822q40-70 84-20" fill="none" stroke="#ec6610" strokeLinecap="round" strokeWidth="16" />
      <circle cx="380" cy="900" fill="#465a66" r="62" /><path d="M358 868l56 32-56 32z" fill="#f7b733" />
    </g>
    <path d="M372 62h20v70h-20zM608 62h20v70h-20z" fill="#e9b872" />
  </svg>
);
export function Medieteknik({ t, lang }: Props) {
  return (
    <div className="own mete">
      <Band className="hung" field="#fff" ink="#1d2a33"><Why t={t} /><Overall lang={lang} /></Band>
      <Band className="last" field="#465a66" ink="#ffffff"><Fin t={t}><Badges /></Fin></Band>
    </div>
  );
}

// VoxelCraft: the text stands beside the films.
// The page digs down, from grass through soil and stone to the cave.
const blocks = (seed: number) => `M0 0V${Array.from({ length: 24 }, (_, i) => `${20 + 20 * ((i * i + seed * i + (i % 3)) % 4)}H${(i + 1) * 20}`).join("V")}V0Z`;
const Ground = ({ fill, seed }: { fill: string; seed: number }) => <svg aria-hidden="true" className="ground" viewBox="0 0 480 82"><path d={blocks(seed)} fill={fill} /></svg>;
export function Voxel({ t, lang, find }: Props) {
  return (
    <div className="own voxl">
      <Band className="dug" field="#6d4a2c" ink="#ffffff"><Ground fill="#5a8f3c" seed={2} /><div className="side"><Why t={t} /><Pic className="view" lang={lang} m={find("night", "film")} sizes="(max-width: 759px) 100vw, 60vw" /></div></Band>
      <Band className="dug" field="#55585c" ink="#ffffff"><Ground fill="#6d4a2c" seed={5} /><Told t={t} /></Band>
      <Band className="dug last" field="#0b0c0e" ink="#ffffff"><Ground fill="#55585c" seed={3} /><div className="side right"><Pic className="view right" lang={lang} m={find("caves", "film")} sizes="(max-width: 759px) 100vw, 60vw" /><Fin t={t} /></div><Rock /></Band>
    </div>
  );
}

// Atom: the page is as black as the space around the cloud, and ends in the app's own colours.
export function Atom({ t, lang, find }: Props) {
  return (
    <div className="own atom">
      <Band field="#000000" ink="#ffffff"><Why t={t} /><Pic className="melt if-wide" lang={lang} m={find("controls", "film")} sizes="100vw" /><Pic className="if-narrow" lang={lang} m={find("4f", "film")} sizes="100vw" /><Told t={t} /></Band>
      <Band className="last" field="#f5c53b" ink="#2d2100"><Fin kind="turned" t={t}><Cloud /></Fin></Band>
    </div>
  );
}

// Solar system: whole orbits, seen from the side.
const path = (rx: number, ry: number) => `M${500 - rx} 210A${rx} ${ry} 0 0 1 ${500 + rx} 210A${rx} ${ry} 0 0 1 ${500 - rx} 210Z`;
const planets: [number, number, number, string, number][] = [[128, 40, 11, "#f97316", 60], [205, 74, 17, "#e9d9b0", 12], [290, 112, 25, "#5fa8e8", 82], [378, 148, 17, "#c8543a", 34], [455, 182, 26, "#d9a86a", 70]];
export function Solar({ t }: Props) {
  return (
    <div className="own sols">
      <Band className="orbits" field="#0b1236" ink="#ffffff">
        <svg aria-hidden="true" viewBox="0 0 1000 420">
          <g fill="none" stroke="#4d5fa8" strokeWidth="1.6">{planets.map(([rx, ry]) => <path d={path(rx, ry)} key={rx} />)}</g>
          <circle cx="500" cy="210" fill="#ffc94a" r="58" />
          {planets.map(([rx, ry, r, c, at]) => <circle className="goes" fill={c} key={rx} r={r} style={{ offsetPath: `path("${path(rx, ry)}")`, "--at": `${at}%` } as React.CSSProperties} />)}
        </svg>
        <Why t={t} />
      </Band>
      <Band className="last" field="#ffc94a" ink="#2a1c00"><Fin kind="big" t={t}><Planets /></Fin></Band>
    </div>
  );
}

// Ignition Lab: the sound is pulses in the exhaust, eight for every cycle, and they push each part of the page into the next.
const pulses = `M0 200${Array.from({ length: 8 }, (_, i) => { const x = i * 125, top = [10, 34, 4, 26, 16, 40, 8, 30][i]!; return `L${x} 176C${x + 10} 176 ${x + 12} ${top} ${x + 24} ${top}C${x + 44} ${top} ${x + 56} 176 ${x + 125} 176`; }).join("")}V200Z`;
const Pulses = ({ fill }: { fill: string }) => <svg {...svg} className="pulses" viewBox="0 0 1000 200"><path d={pulses} fill={fill} /></svg>;
export function Ignition({ t, lang, find }: Props) {
  return (
    <div className="own igni">
      <Band className="beat" field="#f6f8fa" ink="#22323a">
        <div className="open"><Why t={t} /><Pic className="crank" lang={lang} m={find("crank", "film")} sizes="(min-width: 760px) 58vw, 100vw" /></div>
        <Pic className="if-wide" lang={lang} m={find("lab", "film")} />
        <Pic className="if-narrow" lang={lang} m={find("lab-phone", "film")} />
        <Pulses fill="#22323a" />
      </Band>
      <Band field="#22323a" ink="#ffffff"><Told t={t} /></Band>
      <Band className="beat" field="#f6f8fa" ink="#22323a">
        <Pic className="if-wide" lang={lang} m={find("drive", "film")} />
        <Pic className="if-narrow" lang={lang} m={find("drive-phone", "film")} />
        <Pulses fill="#f58a1f" />
      </Band>
      <Band className="last" field="#f58a1f" ink="#381a00"><Fin t={t}><Pistons /></Fin></Band>
    </div>
  );
}

// The thesis: 52 tasks, and fourteen where the right answer is that there is no test.
const none = [3, 7, 10, 14, 19, 22, 27, 30, 34, 37, 41, 44, 48, 51];
export function Thesis({ t, lang }: Props) {
  return (
    <div className="own thes">
      <TwoWays lang={lang} why={<Why t={t} />}>
        <svg aria-hidden="true" viewBox="0 0 520 160">{Array.from({ length: 52 }, (_, i) => <circle className={none.includes(i) ? "none" : undefined} cx={(i % 13) * 40 + 20} cy={Math.floor(i / 13) * 40 + 20} key={i} r="15" />)}</svg>
        <Told t={t} />
        <Fin kind="low" t={t}><Loop /></Fin>
      </TwoWays>
    </div>
  );
}
