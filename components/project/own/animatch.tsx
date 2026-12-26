import { cloneElement } from "react";
import { look } from "@/lib/site/fields";
import type { texts } from "../story";
import { like, names } from "./animatch-data";
import { Fan } from "./animatch-fan";
import { Same } from "./ends";
import { Band } from "./parts";
import "./animatch.css";

// AniMatch: every title is an arrow, and the smaller the angle the more alike. What he wanted is said by two arrows that end up pointing almost the same way, the
// lower one is the ground of the fan, and the fan compares the project's own titles in the report's own way. Two more arrows say who made it.
const copy = {
  en: {
    began: [["It began as", "a course project"], ["about finding titles", "that resemble each other."]], made: ["Two of us began.", "I kept building."],
    title: ["Choose a title.", "Pull the weights."], text: "Every title is an arrow. The smaller the angle, the more alike they are.",
    note: "The numbers are real: 40 of the project’s 1,000 titles, compared the way the report describes. Theme was a fifth weight, but it isn’t saved with the code. Arrows that would cover each other are moved apart. The number on each is its true angle.",
    fan: { weights: ["Story", "Genre", "Audience", "Age rating"], choose: "Title to compare with", near: "Closest to", reset: "Weights from the report", none: "With no weight on anything there is nothing to compare." },
  },
  sv: {
    began: [["Det började som", "ett kursprojekt"], ["om att hitta titlar", "som liknar varandra."]], made: ["Vi var två.", "Jag byggde vidare."],
    title: ["Välj en titel.", "Dra i vikterna."], text: "Varje titel är en pil. Ju mindre vinkel, desto mer lika är de.",
    note: "Siffrorna är riktiga: 40 av projektets 1 000 titlar, jämförda på samma sätt som i rapporten. Tema var en femte vikt, men det sparades inte med koden. Pilar som skulle täcka varandra har flyttats isär. Siffran på varje pil är dess verkliga vinkel.",
    fan: { weights: ["Handling", "Genre", "Målgrupp", "Åldersgräns"], choose: "Titel att jämföra med", near: "Närmast", reset: "Vikterna från rapporten", none: "Utan vikt på något finns det inget att jämföra." },
  },
};
const colours = look("animatch");
export const last = colours.field;

export function Animatch({ t, lang }: { t: ReturnType<typeof texts>; lang: "en" | "sv" }) {
  const s = copy[lang];
  return (
    <div className="own anim">
      <Band className="anif-say" field={colours.field} ink={colours.ink}>
        <p>{s.began.map((lines, i) => <span key={i}><span>{lines.map((l) => <span key={l}>{l} </span>)}</span></span>)}</p>
      </Band>
      <Band className="anif" field={colours.pale} ink={colours.deep}>
        <h2 className="title">{s.title.map((l) => <span key={l}>{l} </span>)}</h2>
        <p className="anif-how">{s.text}</p>
        <Fan first={names.indexOf("Spirited Away")} like={like} names={names} t={s.fan} />
        <p className="anif-note">{s.note}</p>
        <h2 className="title anif-made">{s.made.map((l) => <span key={l}><span>{l}</span> </span>)}</h2>
      </Band>
      <Band className="anif-end" field={colours.field} ink={colours.ink}>
        <div className="fin big"><section className="when">{t.now}</section>{cloneElement(t.part, { role: undefined })}{t.more}</div>
        <Same />
      </Band>
    </div>
  );
}
