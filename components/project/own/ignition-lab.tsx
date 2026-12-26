import { look } from "@/lib/site/fields";
import type { texts } from "../story";
import { Bench } from "./ignition-bench";
import { alone, edge } from "./ignition-sound";
import { Band, type Find, Pic } from "./parts";
import "./ignition-lab.css";

// Ignition Lab: the sound is calculated from the pulses, so the page lets one hear them: one cylinder at a time, and then all eight in their order as one engine.
// Every edge between two fields is that engine's own wave (ignition-sound.ts).
const copy = {
  en: { cylinder: "Cylinder", one: "Press a number to hear that cylinder alone.", lame: "Press a number to turn that cylinder off.", start: "Start the engine", stop: "Stop the engine", speed: "Speed", unit: "revolutions a minute", locale: "en-GB" },
  sv: { cylinder: "Cylinder", one: "Tryck på en siffra och hör den cylindern ensam.", lame: "Tryck på en siffra och stäng av den cylindern.", start: "Starta motorn", stop: "Stanna motorn", speed: "Varvtal", unit: "varv i minuten", locale: "sv-SE" },
};
const colours = look("ignition-lab");
export const last = colours.field;
const PALE = "#f7f8fa", DARK = "#22323a"; // the lab's own
const Edge = ({ fill, rpm }: { fill: string; rpm: number }) => <svg aria-hidden="true" className="iglb-edge" preserveAspectRatio="none" viewBox="0 0 800 100"><path d={edge(rpm)} fill={fill} /></svg>;

export function Ignition({ t, lang, find }: { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find }) {
  return (
    <div className="own iglb">
      <Band className="iglb-crank" field={PALE} ink={DARK}>
        <Edge fill={colours.field} rpm={2400} />
        <Pic className="iglb-bare" lang={lang} m={find("crank", "film")} sizes="(min-width: 760px) 70vw, 130vw" />
        <div>{t.why}</div>
      </Band>
      <Band className="iglb-dark" field={DARK} ink="#ffffff">
        <Edge fill={PALE} rpm={1500} />
        <Bench pulses={[alone(0), alone(1)]} t={copy[lang]}>{t.title}<div>{t.problem}{t.choice}</div></Bench>
      </Band>
      <Band className="iglb-lab" field={PALE} ink={DARK}>
        <Edge fill={DARK} rpm={900} />
        <Pic className="if-wide" lang={lang} m={find("lab", "film")} />
        <Pic className="if-narrow" lang={lang} m={find("lab-phone", "film")} />
      </Band>
      <Band className="iglb-end last" field={last} ink="#381a00">
        <Edge fill={PALE} rpm={3600} />
        <div className="iglb-piston"><i aria-hidden="true" /><section className="when">{t.now}</section>{t.part}{t.more}</div>
      </Band>
    </div>
  );
}
