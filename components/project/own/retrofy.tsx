import { retrofy } from "@/lib/data/projects/ai-image-editor";
import { fieldOf, look } from "@/lib/site/fields";
import { words as heads } from "../copy";
import type { texts } from "../story";
import { Fin } from "./ends";
import { Paint } from "./lazy";
import { Band, type Find, Pic } from "./parts";
import type { PaintWords } from "./retrofy-paint";
import "./retrofy.css";

// Retrofy: the page is the picture. One writes what should be different, a text cursor passes over the land, and each change stays as a small picture to go back to.
const PLUM = "#3a0f3a";
export const last = PLUM;

const words: Record<"en" | "sv", PaintWords & { small: string; real: string }> = {
  en: {
    write: "Write what should be different", send: "Change", ideas: "Wishes to try", demo: "Make it evening, with a low sun over the hills",
    wishes: ["Make it night", "Let it snow", "Add a tree", "A red house", "A balloon", "Make it autumn"],
    back: "Go back to", original: "The first picture", line: "Every change so far",
    note: "This land is drawn for the page and knows only some words.", unknown: "The land doesn’t know those words. Try rain, spring, a rainbow or a blue house.", same: "It is like that already. Wish for something else.",
    view: "Drawn hills", time: { day: "by day", evening: "in the evening", night: "at night" }, season: { summer: "summer", autumn: "autumn", winter: "winter", spring: "spring" }, rain: "rain", bow: "a rainbow",
    things: { trees: ["tree", "trees"], houses: ["house", "houses"], balloons: ["balloon", "balloons"] },
    small: "Every change is kept as a small picture. Press one to go back to it. The ones after it disappear, as they do in Retrofy.",
    real: "In Retrofy the same wish goes to Google’s Gemini, which makes the new picture.",
  },
  sv: {
    write: "Skriv vad som ska bli annorlunda", send: "Ändra", ideas: "Önskningar att prova", demo: "Gör det till kväll, med en låg sol över kullarna",
    wishes: ["Gör det till natt", "Låt det snöa", "Ett träd", "Ett rött hus", "En ballong", "Gör det till höst"],
    back: "Gå tillbaka till", original: "Den första bilden", line: "Alla ändringar hittills",
    note: "Landskapet är ritat för sidan och kan bara vissa ord.", unknown: "De orden kan landskapet inte. Prova regn, vår, en regnbåge eller ett blått hus.", same: "Så är det redan. Önska något annat.",
    view: "Ritade kullar", time: { day: "på dagen", evening: "på kvällen", night: "på natten" }, season: { summer: "sommar", autumn: "höst", winter: "vinter", spring: "vår" }, rain: "regn", bow: "en regnbåge",
    things: { trees: ["träd", "träd"], houses: ["hus", "hus"], balloons: ["ballong", "ballonger"] },
    small: "Varje ändring sparas som en liten bild. Tryck på en för att gå tillbaka till den. De som kom efter försvinner, precis som i Retrofy.",
    real: "I Retrofy går samma önskan till Googles Gemini, som gör den nya bilden.",
  },
};

export function Retrofy({ t, lang, find }: { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find }) {
  const { small, real, ...w } = words[lang];
  return (
    <div className="own rfy">
      <Band field="#f4c430" ink="#111111">
        <h2 className="vh">{heads.why[lang]}</h2>
        <p className="rfy-say">{retrofy.why![lang]}</p>
      </Band>
      <Band className="last" field={PLUM} ink="#ffffff">
        <Paint t={w}><p className="rfy-small">{small}</p></Paint>
        <div className="rfy-real">
          <div><p className="rfy-say">{real}</p><h2 className="vh">{heads.result[lang]}</h2><p className="rfy-do">{retrofy.result!.text[lang]}</p></div>
          <Pic className="if-wide" lang={lang} m={find("edit")} say sizes="62vw" />
          <Pic className="if-narrow" lang={lang} m={find("edit-phone")} say sizes="92vw" />
        </div>
        <Fin kind="low" t={{ ...t, now: undefined }}>
          <svg aria-hidden="true" className="tail rfy-dusk" preserveAspectRatio="xMidYMin slice" viewBox="0 0 1000 420"><circle className="sun" cx="640" cy="230" fill="#ffd23f" r="200" /><path d="M0 190C170 90 300 110 430 190S800 250 1000 110V420H0Z" fill="#c2378a" /><path d="M0 270C200 200 330 290 520 250S820 190 1000 260V420H0Z" fill={fieldOf(look("retrofy").next)} /></svg>
        </Fin>
      </Band>
    </div>
  );
}
