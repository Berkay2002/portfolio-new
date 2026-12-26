import { snapgredient } from "@/lib/data/projects/snapgredient";
import { words as heads } from "../copy";
import { Food, Larder } from "../sketch";
import type { texts } from "../story";
import { Fin } from "./ends";
import { Snap } from "./lazy";
import { Band, type Find, Pic } from "./parts";
import type { SnapWords } from "./snapgredient-snap";
import "./snapgredient.css";

// Snapgredient: what lies on the table is photographed, gets its names and goes into the pan, and the rest of the page is down in the pan.
const PAN = "#5c2508";
export const last = PAN;

// The six and the recipe are the example in the app's pictures. That it skips what isn't food is in the app's own instructions (prompt_templates.dart).
const words: Record<"en" | "sv", SnapWords & { drawn: string }> = {
  en: {
    names: ["Tomatoes", "Pasta", "Yellow onion", "Feta cheese", "Red pepper", "Spinach"],
    press: ["Take the photo", "Put it all in the pan", "Clear the pan"],
    say: ["Six things to eat, and a fork.", "Six ingredients found. The fork is left out: the app is told to skip what isn’t food.", "Tomato and feta pasta. 30 minutes, and easy."],
    drawn: "The food above is drawn. The six ingredients and the recipe are the same example as in the pictures.",
  },
  sv: {
    names: ["Tomater", "Pasta", "Gul lök", "Fetaost", "Röd paprika", "Spenat"],
    press: ["Ta bilden", "Lägg allt i pannan", "Töm pannan"],
    say: ["Sex saker att äta, och en gaffel.", "Sex råvaror hittade. Gaffeln är inte med: appen har fått veta att den ska hoppa över det som inte är mat.", "Pasta med tomat och fetaost. 30 minuter, och lätt."],
    drawn: "Maten här ovanför är ritad. De sex råvarorna och receptet är samma exempel som på bilderna.",
  },
};
const Fork = () => <svg viewBox="0 0 100 420"><path d="M14 0Q20 -8 26 0V92H40V0Q46 -8 52 0V92H66V0Q72 -8 78 0V112Q78 158 56 170L62 396Q46 420 30 396L36 170Q14 158 14 112Z" fill="#cfd6d8" /></svg>;

export function Snapgredient({ t, lang, find }: { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find }) {
  const w = words[lang], told = snapgredient.result!.text[lang].split(/(?<=\.) /), sizes = "(min-width: 760px) 34vw, 82vw";
  return (
    <div className="own snp">
      <Band className="snp-table" field="#f97316" ink="#2b0f00">
        <h2 className="vh">{heads.why[lang]}</h2>
        <p className="snp-say">{snapgredient.why![lang]}</p>
        <Snap food={[0, 1, 2, 3, 4, 5].map((i) => <svg key={i} viewBox="-150 -150 300 300"><Food of={i} x={0} y={0} /></svg>)} fork={<Fork />} t={w} />
      </Band>
      <Band className="last snp-deep" field={PAN} ink="#ffe9cf">
        <h2 className="vh">{heads.result[lang]}</h2>
        <div className="snp-pics">
          <div><p className="snp-say">{told[0]}</p><p className="snp-drawn">{w.drawn}</p></div>
          <Pic lang={lang} m={find("ingredients")} sizes={sizes} />
          <Pic lang={lang} m={find("recipe")} sizes={sizes} />
          <p className="snp-say">{told[1]}</p>
        </div>
        <Fin kind="turned" t={{ ...t, now: undefined }}><Larder /></Fin>
      </Band>
    </div>
  );
}
