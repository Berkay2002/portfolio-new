import { cloneElement } from "react";
import { look } from "@/lib/site/fields";
import { sketch } from "../sketch";
import type { texts } from "../story";
import { Heads } from "./ends";
import { Band, css } from "./parts";
import "./syngraph.css";

// SynGraph: the lead agent is a disc one walks into. It takes one of the two example questions in its own instructions (deep-research/prompts.ts), sends out as many
// agents as they say there, and what they find runs together in one report. The choice is two radio buttons and CSS, no script.
const copy = {
  en: {
    said: ["A course project about", "agents that share the work."],
    ask: "Give it a question",
    three: { q: "Compare OpenAI, Anthropic and DeepMind on AI safety", title: "Three agents, one company each.", who: ["OpenAI", "Anthropic", "DeepMind"] },
    one: { q: "List the top 10 coffee shops in San Francisco", title: "Here one agent is enough.", who: ["Coffee shops"] },
    alone: "They work at the same time and never see what the others find.",
    report: "One report.",
    how: "Each agent stops when it has five good sources, or when two searches in a row say the same thing. In the report every source has its number.",
    note: "The two questions, and how many agents each one gets, are the examples in its own instructions.",
    made: "Made for the course TNM114 at Linköping University.",
  },
  sv: {
    said: ["Ett kursprojekt om", "agenter som delar på arbetet."],
    ask: "Ge den en fråga",
    three: { q: "Jämför hur OpenAI, Anthropic och DeepMind arbetar med AI\u2011säkerhet", title: "Tre agenter, ett företag var.", who: ["OpenAI", "Anthropic", "DeepMind"] },
    one: { q: "Lista de tio bästa kaféerna i San Francisco", title: "Här räcker det med en agent.", who: ["Kaféer"] },
    alone: "De arbetar samtidigt och ser aldrig vad de andra hittar.",
    report: "En rapport.",
    how: "Varje agent slutar när den har fem bra källor, eller när två sökningar i rad säger samma sak. I rapporten har varje källa sitt nummer.",
    note: "De två frågorna, och hur många agenter var och en får, är exemplen i dess egna instruktioner.",
    made: "Gjort för kursen TNM114 vid Linköpings universitet.",
  },
};
const colours = look("researcher");
export const last = colours.field;

const Agents = ({ kind, title, who, alone }: { kind: "three" | "one"; title: string; who: string[]; alone?: string }) => (
  <div className={`syng-sent of-${kind}`}>
    <h2 className="title">{title}</h2>
    {alone ? <p>{alone}</p> : null}
    <ul>
      {who.map((name, i) => (
        <li key={name} style={css({ "--i": i })}>
          <b>{name}</b>
          {[0, 1, 2, 3, 4].map((n) => <i aria-hidden="true" key={n} style={css({ "--at": `${[-64, -28, 8, 44, 80][n]! + [180, 0, 48][i]! - (who.length === 1 ? 180 : 0)}deg`, "--n": n })}><span>{i * 5 + n + 1}</span></i>)}
        </li>
      ))}
    </ul>
  </div>
);

export function Syngraph({ t, lang }: { t: ReturnType<typeof texts>; lang: "en" | "sv" }) {
  const s = copy[lang];
  return (
    <div className="own syng">
      <Band className="short syng-work" field={colours.field} ink={colours.ink}>
        {sketch("researcher", colours, lang)!.picture}
        <div className="syng-lead">
          <p><span>{s.said[0]} </span><span className="title">{s.said[1]}</span></p>
          <fieldset>
            <legend>{s.ask}</legend>
            <label><input defaultChecked id="syng-three" name="syng" type="radio" /><span>{s.three.q}</span></label>
            <label><input id="syng-one" name="syng" type="radio" /><span>{s.one.q}</span></label>
          </fieldset>
          <i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" />
        </div>
        <Agents alone={s.alone} kind="three" title={s.three.title} who={s.three.who} />
        <Agents kind="one" title={s.one.title} who={s.one.who} />
        <div className="syng-lead syng-report"><h2 className="title">{s.report}</h2><p>{s.how}</p><p className="syng-note">{s.note}</p></div>
        <div className="syng-now"><section className="when">{t.now}</section><div><h2>{s.made}</h2>{cloneElement(t.part, { role: undefined })}</div>{t.more}</div>
        <Heads />
      </Band>
    </div>
  );
}
