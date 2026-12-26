import { cloneElement } from "react";
import { look } from "@/lib/site/fields";
import { sketch } from "../sketch";
import type { texts } from "../story";
import { Marks } from "./clairvoyant-marks";
import { Curtain } from "./ends";
import { Band } from "./parts";
import "./clairvoyant.css";

// Clairvoyant: a small theatre. The curtain closes with what he wanted written on it, and opens on the step that decides what the report may be built on.
const copy = {
  en: {
    wanted: ["I wanted to see how far one could get", "by just asking a language model and a search service."],
    title: "Would you trust it?",
    text: "Someone asks if coffee is good for you. The model gives every page it finds two marks from 1 to 10. With less than five on either, the page never reaches the report. Here you give the marks.",
    note: "The rule is the app’s own. The question and the sources are made up for this page.",
    alone: "A solo show.",
    play: { fits: "Answers the question", trust: "Can be trusted", report: "The report is built on", empty: "Nothing yet. No page has five on both.", goes: "In the report.", stays: "Left out.", move: "Drag a page, or choose it and use the arrow keys." },
    sources: ["Medical journal", "Coffee advert", "Newspaper", "Forum post", "Travel guide"],
  },
  sv: {
    wanted: ["Jag ville se hur långt man kommer", "med att bara fråga en språkmodell och\u00a0en söktjänst."],
    title: "Skulle du lita på den?",
    text: "Någon frågar om kaffe är nyttigt. Modellen ger varje sida den hittar två betyg från 1 till 10. Med mindre än fem på något av dem kommer sidan aldrig med i rapporten. Här sätter du betygen.",
    note: "Regeln är appens egen. Frågan och källorna är påhittade för den här sidan.",
    alone: "En soloföreställning.",
    play: { fits: "Svarar på frågan", trust: "Går att lita på", report: "Rapporten bygger på", empty: "Inget än. Ingen sida har fem på båda.", goes: "Med i rapporten.", stays: "Lämnas utanför.", move: "Dra i en sida, eller välj den och använd piltangenterna." },
    sources: ["Läkar\u00adtidskrift", "Kaffe\u00adreklam", "Dags\u00adtidning", "Forum\u00adinlägg", "Reseguide"],
  },
};
const start: [number, number][] = [[8, 9], [9, 2], [6, 6], [4, 3], [1, 8]];
const colours = look("clairvoyant");
export const last = colours.field;

export function Clairvoyant({ t, lang }: { t: ReturnType<typeof texts>; lang: "en" | "sv" }) {
  const s = copy[lang];
  return (
    <div className="own clai">
      <Band className="short clai-first" field={colours.field} ink={colours.ink}>{sketch("clairvoyant", colours, lang)!.picture}</Band>
      <Band className="clai-act" field={colours.deep} ink={colours.ink}>
        <div className="clai-hall"><p className="title clai-curtain">{s.wanted.map((w) => <span key={w}><span>{w} </span></span>)}</p></div>
        <div className="clai-scene">
          <h2 className="title">{s.title}</h2>
          <p className="clai-how">{s.text}</p>
          <Marks sources={s.sources.map((name, i) => ({ name, at: start[i]! }))} t={s.play} />
          <p className="clai-note">{s.note}</p>
        </div>
      </Band>
      <Band className="clai-end" field={colours.field} ink={colours.ink}>
        <section className="when">{t.now}</section>
        <div className="clai-bill"><h2 className="title">{s.alone}</h2>{cloneElement(t.part, { role: undefined })}{t.more}</div>
        <Curtain />
      </Band>
    </div>
  );
}
