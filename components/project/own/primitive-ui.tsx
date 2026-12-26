import { primitiveUi } from "@/lib/data/projects/primitive-ui";
import { words as heads } from "../copy";
import type { texts } from "../story";
import { Fin } from "./ends";
import { Draw } from "./lazy";
import { Band, type Find, Pic } from "./parts";
import type { DrawWords } from "./primitive-ui-draw";
import "./primitive-ui.css";

// Primitive UI: one blue sheet. A card, a switch and a ring are drawn on it step by step, in the order the project's own painters do it, by pulling the project's own slider.
const BLUE = "#0468d7";
export const last = BLUE;

// The calls of _CardPainter, _ToggleSwitchPainter and _CircularProgressPainter, shortened only where there is an ellipsis.
const code = ["drawShadow(shadowPath, …)", "drawRRect(cardRect, cardPaint)", "drawRRect(trackRect, trackPaint)", "drawCircle(thumbCenter, …)", "drawCircle(…, shadowPaint)", "translate(center, center)", "rotate(-math.pi / 2)", "drawArc(…, paint)"];
const words: Record<"en" | "sv", Omit<DrawWords, "code">> = {
  en: {
    steps: ["First the card’s shadow", "Then the card: a rectangle with round corners", "The switch begins the same way, only rounder", "Its handle is a circle", "A shadow goes over the handle", "For the ring, go to its middle", "Turn a quarter, to begin at the top", "And draw an arc"],
    done: "All of it is drawn. Press the switch.",
    flips: "On its way over, the handle was drawn in twelve places. It takes a fifth of a second.",
    hand: "How far it is drawn", toggle: "The switch",
    note: "Pull it back and forth. The steps, their order and the code are the project’s own. Here the browser draws them.",
  },
  sv: {
    steps: ["Först kortets skugga", "Sedan kortet: en rektangel med runda hörn", "Strömbrytaren börjar likadant, bara rundare", "Dess handtag är en cirkel", "En skugga läggs över handtaget", "För ringen, gå till dess mitt", "Vrid ett kvarts varv, för att börja högst upp", "Och rita en båge"],
    done: "Allt är ritat. Tryck på strömbrytaren.",
    flips: "På vägen över ritades handtaget på tolv ställen. Det tar en femtedels sekund.",
    hand: "Hur mycket som är ritat", toggle: "Strömbrytaren",
    note: "Dra fram och tillbaka. Stegen, deras ordning och koden är projektets egna. Här är det webbläsaren som ritar.",
  },
};

export function Primitive({ t, lang, find }: { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find }) {
  return (
    <div className="own pmu">
      <Band className="last" field={BLUE} ink="#ffffff">
        <h2 className="vh">{heads.why[lang]}</h2>
        <p className="pmu-say">{primitiveUi.why![lang]}</p>
        <Draw t={{ ...words[lang], code }} />
        <div className="pmu-docs">
          <div><h2 className="vh">{heads.result[lang]}</h2><p className="pmu-say">{primitiveUi.result!.text[lang]}</p></div>
          <Pic className="if-wide" lang={lang} m={find("button")} sizes="54vw" />
          <Pic className="if-narrow" lang={lang} m={find("button-close")} sizes="92vw" />
        </div>
        <Fin kind="beside" t={{ ...t, now: undefined }}>
          <svg aria-hidden="true" className="tail dial pmu-dial" viewBox="0 0 1000 1000"><g fill="none" strokeWidth="190"><circle cx="500" cy="500" r="400" stroke="#0a58b0" /><g className="pmu-turns"><circle cx="500" cy="500" pathLength="100" r="400" stroke="#ffd97a" strokeDasharray="75 100" strokeLinecap="round" /></g></g></svg>
        </Fin>
      </Band>
    </div>
  );
}
