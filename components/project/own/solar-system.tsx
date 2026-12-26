import { solarSystem } from "@/lib/data/projects/solar-system";
import { words as heads } from "../copy";
import type { texts } from "../story";
import { Fin } from "./ends";
import { Orbits, Steps } from "./lazy";
import { Band, css, type Find } from "./parts";
import type { OrbitWords, StepWords } from "./solar-system-orbits";
import "./solar-system.css";

// Solar System: the add-on's own calculation runs in the page. One builds a system and it finds its paths, and then sees how long a step may be.
const NIGHT = "#1b2a5c";
export const last = NIGHT;

const words: Record<"en" | "sv", { orbits: OrbitWords; steps: StepWords; say: string }> = {
  en: {
    orbits: {
      names: ["Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"], own: "One of my own", mine: "Your planet", play: "Play", pause: "Pause", clear: "Empty it", view: "A sun with planets that move around it", set: "Planets",
      lap: "{name}: one lap takes {time} here.", seconds: "{n} seconds", minutes: "{n} minutes", first: "Press the space around the sun to put a planet there.",
    },
    steps: { view: "One planet’s path, drawn step by step", play: "Play", pause: "Pause", set: "Length of a step", names: ["30 days", "10 days", "1 day", "300 seconds"], says: ["12 steps a lap. The path never meets itself.", "37 steps a lap. Almost round.", "374 steps a lap. A circle, to the eye.", "About 108,000 steps a lap. This is what the add-on uses."] },
    say: "In every small step, gravity changes the speed, and the speed changes the position.",
  },
  sv: {
    orbits: {
      names: ["Merkurius", "Venus", "Jorden", "Mars", "Jupiter", "Saturnus", "Uranus", "Neptunus"], own: "En egen", mine: "Din planet", play: "Spela", pause: "Pausa", clear: "Töm", view: "En sol med planeter som rör sig runt den", set: "Planeter",
      lap: "{name}: ett varv tar {time} här.", seconds: "{n} sekunder", minutes: "{n} minuter", first: "Tryck i rymden runt solen för att sätta en planet där.",
    },
    steps: { view: "En planets bana, ritad steg för steg", play: "Spela", pause: "Pausa", set: "Ett stegs längd", names: ["30 dagar", "10 dagar", "1 dag", "300 sekunder"], says: ["12 steg per varv. Banan möter aldrig sig själv.", "37 steg per varv. Nästan rund.", "374 steg per varv. En cirkel, för ögat.", "Ungefär 108 000 steg per varv. Så räknar tillägget."] },
    say: "I varje litet steg ändrar gravitationen farten, och farten ändrar läget.",
  },
};

export function Solar({ t, lang }: { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find }) {
  const w = words[lang];
  return (
    <div className="own sly">
      <Band className="last" field={NIGHT} ink="#ffffff">
        <h2 className="vh">{heads.why[lang]}</h2>
        <p className="sly-say">{solarSystem.why![lang]}</p>
        <Orbits t={w.orbits}><h2 className="vh">{heads.result[lang]}</h2><p className="sly-do">{solarSystem.result!.text[lang]}</p></Orbits>
        <Steps t={w.steps}><p className="sly-say">{w.say}</p></Steps>
        <Fin kind="turned" t={{ ...t, now: undefined }}>
          <svg aria-hidden="true" className="tail planets sly-sun" preserveAspectRatio="xMidYMin slice" viewBox="0 0 1000 420">
            <circle cx="500" cy="430" fill="#ffc94a" opacity="0.16" r="420" /><circle cx="500" cy="430" fill="#ffc94a" opacity="0.28" r="375" /><circle cx="500" cy="430" fill="#ffc94a" r="330" />
            <g style={css({ "--n": 3 })}><circle cx="300" cy="190" fill="#c8543a" r="62" /><path d="M260 143A62 62 0 1 0 356 217A62 62 0 0 1 260 143Z" fill="#7d2c1d" /></g>
          </svg>
        </Fin>
      </Band>
    </div>
  );
}
