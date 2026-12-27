import Link from "next/link";

import { thesis } from "@/lib/data/projects/thesis";
import type { Locale } from "@/types";
import { links } from "../content";
import { Band } from "./parts";

// The thesis's two ways of working, drawn as ribbons: one goes round until it stops, the other parts in three and meets again.
// The labels are those of the figure in the thesis. A dot follows each ribbon with the scroll, only where the ribbon has no words.
const said = {
  en: { query: "Query", answer: ["Final", "answer"], agent: "ReAct agent", turns: ["Thought", "Action", "Observation"], loop: "loop until stop", tools: [["SQL"], ["dense/", "sparse"], ["Cypher"]], planner: "Planner", split: ["decompose", "into sub-tasks"], worker: "Worker", all: "Synthesizer",
    react: "ReAct: single-agent loop", plan: "Plan-and-Execute",
    reactSays: "A query goes to the ReAct agent, which goes round thought, action and observation, with SQL, dense or sparse search and Cypher as its tools, until it stops and gives a final answer.",
    planSays: "A query goes to a planner, which decomposes it into sub-tasks for three workers: one uses SQL, one dense or sparse search, one Cypher. A synthesizer puts their results together into a final answer." },
  sv: { query: "Fråga", answer: ["Slutsvar"], agent: "ReAct-agent", turns: ["Tanke", "Handling", "Observation"], loop: "upprepa till stopp", tools: [["SQL"], ["tät/", "gles"], ["Cypher"]], planner: "Planerare", split: ["delar upp i", "deluppgifter"], worker: "Arbetare", all: "Sammanställare",
    react: "ReAct: en agent i en slinga", plan: "Plan-and-Execute",
    reactSays: "En fråga går till ReAct-agenten, som går runt mellan tanke, handling och observation, med SQL, tät eller gles sökning och Cypher som verktyg, tills den stannar och ger ett slutsvar.",
    planSays: "En fråga går till en planerare, som delar upp den i deluppgifter för tre arbetare: en använder SQL, en tät eller gles sökning, en Cypher. En sammanställare lägger ihop resultaten till ett slutsvar." },
};
type Said = (typeof said)["en"];

// Lines of text around a point.
function Lines({ x, y, size, of, ...rest }: { x: number; y: number; size: number; of: string[] } & Omit<React.SVGProps<SVGTextElement>, "x" | "y">) {
  return <text fontSize={size} textAnchor="middle" x={x} y={y - ((of.length - 1) * size * 1.1) / 2 + size * 0.35} {...rest}>{of.map((l, i) => <tspan dy={i ? size * 1.1 : undefined} key={l} x={x}>{l}</tspan>)}</text>;
}
const Tool = ({ x, y, r, size, of }: { x: number; y: number; r: number; size: number; of: string[] }) => <g className="tool"><circle cx={x} cy={y} r={r} /><Lines of={of} size={size} x={x} y={y} /></g>;
const Dot = ({ on, r }: { on: string; r: number }) => <circle className="dot" r={r} style={{ offsetPath: `path("${on}")` }} />;

const laps = (r: number, side: "up" | "right") => (side === "up" ? `a${r} ${r} 0 0 0 0 ${-2 * r}a${r} ${r} 0 0 0 0 ${2 * r}` : `a${r} ${r} 0 0 0 ${2 * r} 0a${r} ${r} 0 0 0 ${-2 * r} 0`).repeat(3);
const on = (deg: number, r: number, x: number, y: number) => ({ x: Math.round(x + r * Math.cos((deg * Math.PI) / 180)), y: Math.round(y - r * Math.sin((deg * Math.PI) / 180)) });

function Loop({ s, lang }: { s: Said; lang: Locale }) {
  const wide = [204, 90, -24], tall = [270, 0, 90];
  return (
    <>
      <svg aria-label={s.reactSays} className="way if-wide" role="img" viewBox="0 0 1600 771">
        <path className="line" d="M-1000 720H2600" strokeWidth="104" /><circle className="line" cx="800" cy="410" r="310" strokeWidth="104" />
        <Dot on={`M800 720${laps(310, "up")}`} r={34} />
        <text className="dark" fontSize="52" x="64" y="738">{s.query}</text>
        <text className="dark" fontSize="52" textAnchor="end" x="1536" y="738">{s.answer.join(" ")}</text>
        <text className="big" fontSize={lang === "sv" ? 68 : 76} textAnchor="middle" x="800" y="338">{s.agent}</text>
        {[...s.turns, s.loop].map((w, i) => <text fontSize="38" key={w} textAnchor="middle" x="800" y={402 + i * 50 + (i === 3 ? 12 : 0)}>{w}</text>)}
        {s.tools.map((of, i) => <Tool key={i} of={of} r={92} size={40} {...on(wide[i]!, 310, 800, 410)} />)}
      </svg>
      <svg aria-label={s.reactSays} className="way if-narrow" role="img" viewBox="0 0 390 590">
        <path className="line" d="M50 25V600" strokeLinecap="round" strokeWidth="50" /><circle className="line" cx="190" cy="290" r="140" strokeWidth="50" />
        <Dot on={`M50 25V290${laps(140, "right")}V640`} r={17} />
        <text fontSize="22" x="92" y="48">{s.query}</text>
        <text fontSize="22" x="92" y="552">{s.answer.join(" ")}</text>
        <text className="big" fontSize={lang === "sv" ? 29 : 32} textAnchor="middle" x="190" y="252">{s.agent}</text>
        {[...s.turns, s.loop].map((w, i) => <text fontSize="19" key={w} textAnchor="middle" x="190" y={280 + i * 24 + (i === 3 ? 6 : 0)}>{w}</text>)}
        {s.tools.map((of, i) => <Tool key={i} of={of} r={49} size={20} {...on(tall[i]!, 140, 190, 290)} />)}
      </svg>
    </>
  );
}

function Plan({ s, lang }: { s: Said; lang: Locale }) {
  const wide = [130, 400, 670].map((y) => `M-1000 400H360C520 400 500 ${y} 660 ${y}H930C1080 ${y} 1060 400 1220 400H2600`);
  const tall = [66, 195, 324].map((x) => `M195 54V170C195 290 ${x} 260 ${x} 370V520C${x} 640 195 600 195 710V846`);
  return (
    <>
      <svg aria-label={s.planSays} className="way if-wide" role="img" viewBox="0 0 1600 800">
        {wide.map((d) => <path className="line" d={d} key={d} strokeWidth="104" />)}
        {[130, 400, 670].map((y) => <Dot key={y} on={`M360 400C520 400 500 ${y} 660 ${y}H930C1080 ${y} 1060 400 1220 400`} r={34} />)}
        <circle className="hub" cx="370" cy="400" r="160" /><circle className="hub" cx="1210" cy="400" r="160" />
        <text fontSize="52" x="64" y="418">{s.query}</text>
        <Lines of={s.answer} size={40} textAnchor="end" x={1586} y={400} />
        <text className="big" fontSize={lang === "sv" ? 56 : 64} textAnchor="middle" x="370" y="385">{s.planner}</text><Lines of={s.split} size={33} x={370} y={450} />
        <text className="big" fontSize={lang === "sv" ? 40 : 43} textAnchor="middle" x="1210" y="416">{s.all}</text>
        {s.tools.map((of, i) => <g key={i}><text className="dark" fontSize="40" textAnchor="end" x="818" y={60 + i * 270}>{s.worker} {i + 1}</text><Tool of={of} r={92} size={40} x={905} y={130 + i * 270} /></g>)}
      </svg>
      <svg aria-label={s.planSays} className="way if-narrow" role="img" viewBox="0 0 390 900">
        {tall.map((d) => <path className="line" d={d} key={d} strokeLinecap="round" strokeWidth="104" />)}
        {[66, 195, 324].map((x) => <Dot key={x} on={`M${x} 475V520C${x} 640 195 600 195 710`} r={20} />)}
        <circle className="hub" cx="195" cy="180" r="94" /><circle className="hub" cx="195" cy="700" r="94" />
        <text fontSize="22" textAnchor="middle" x="195" y="50">{s.query}</text>
        <Lines of={s.answer} size={22} x={195} y={845} />
        <text className="big" fontSize="36" textAnchor="middle" x="195" y="172">{s.planner}</text><Lines of={s.split} size={19} x={195} y={206} />
        <text className="big" fontSize={lang === "sv" ? 22.5 : 27} textAnchor="middle" x="195" y="708">{s.all}</text>
        {s.tools.map((of, i) => <g key={i}><text fontSize="19" textAnchor="middle" x={66 + i * 129} y="400">{s.worker} {i + 1}</text><Tool of={of} r={47} size={20} x={66 + i * 129} y={475} /></g>)}
      </svg>
    </>
  );
}

export function TwoWays({ lang, why, children }: { lang: Locale; why: React.ReactNode; children: React.ReactNode }) {
  const s = said[lang], paper = links(thesis, lang)[0];
  return (
    <>
      <Band className="round" field="#2b0a1c" ink="#ffeedd">
        {why}
        <div className="parts"><h2 className="title">{s.react}</h2><Loop lang={lang} s={s} /></div>
      </Band>
      <Band className="tasks last" field="#f58a1f" ink="#261300">
        <div className="parts"><h2 className="title">{s.plan}</h2><Plan lang={lang} s={s} />{paper ? <p><Link className="link" href={paper.href} prefetch={false}>{paper.label}</Link></p> : null}</div>
        {children}
      </Band>
    </>
  );
}
