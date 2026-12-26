import { Floor } from "./lazy";
import type { texts } from "../story";
import { Car } from "./oversee-cars";
import type { FloorWords } from "./oversee-floor";
import { Band } from "./parts";
import "./oversee.css";

// Oversee: the board of the first screen goes on as the workshop's own floor, five lanes from the first step to the last, and all that is said stands on it.
export const last = "#0c1f4d";
const INK = "#eef3fc";

const words: Record<"en" | "sv", FloorWords> = {
  en: {
    steps: ["Photos", "Estimate", "Insurance", "Booked", "Ready"],
    cars: ["The white van", "The yellow car", "The small blue car", "The white car", "The blue van"],
    drag: "Drag a car to any step.",
    next: "From {a} to {b}, the next step.",
    past: "From {a} to {b}, past {n}.",
    back: "From {a} back to {b}. Nothing stops you.",
    one: "one step",
    many: "{n} steps",
  },
  sv: {
    steps: ["Foton", "Kalkyl", "Försäkring", "Bokad", "Klar"],
    cars: ["Den vita skåpbilen", "Den gula bilen", "Den lilla blå bilen", "Den vita bilen", "Den blå skåpbilen"],
    drag: "Dra en bil till vilket steg som helst.",
    next: "Från {a} till {b}, nästa steg.",
    past: "Från {a} till {b}, förbi {n}.",
    back: "Från {a} tillbaka till {b}. Inget hindrar dig.",
    one: "ett steg",
    many: "{n} steg",
  },
};

export function Oversee({ t, lang }: { t: ReturnType<typeof texts>; lang: "en" | "sv" }) {
  return (
    <div className="own ovs">
      <Band className="ovs-shop last" field="#1d4ed8" ink={INK}>
        <div aria-hidden="true" className="ovs-lanes"><i /><i /><i /><i /><i /></div>
        <div className="ovs-why">{t.why}</div>
        <Floor t={words[lang]}><div className="ovs-rule">{t.title}{t.problem}{t.choice}</div></Floor>
        <div className="ovs-end"><section className="when">{t.now}</section>{t.part}{t.more}</div>
        <div aria-hidden="true" className="ovs-out"><div><Car kind="car" of="#edc05b" /></div></div>
      </Band>
    </div>
  );
}
