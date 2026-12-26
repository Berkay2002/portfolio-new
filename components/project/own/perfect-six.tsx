import { perfectSix } from "@/lib/data/projects/perfect-six";
import { words as heads } from "../copy";
import type { texts } from "../story";
import { Fin } from "./ends";
import { PfsBuild } from "./lazy";
import { Band, type Find, Near } from "./parts";
import { Block } from "./perfect-six-block";
import type { BuildWords } from "./perfect-six-build";
import { type One, six } from "./perfect-six-teams";
import "./perfect-six.css";

// Perfect Six: a team on paper is only lines. Then six blocks fall into their places, and the same choice always gives the same six.
const PAPER = "#c8dccb", DARK = "#151812";
export const last = PAPER;

const words: Record<"en" | "sv", BuildWords & { made: string; into: string }> = {
  en: {
    style: "How do you like to play?",
    styles: { balanced: "Balanced", aggressive: "Aggressive", bulky: "Bulky", rain: "In rain", sun: "In sun", sand: "In sand", snow: "In snow" },
    again: "Build it again",
    first: "Press, and see which six come.",
    same: "The same settings, the same six.",
    other: "Another style, another team.",
    back: "Back to a style you have tried, and the same six are back.",
    made: "The seven teams were made beforehand by the app’s own code. The app has more settings.",
    into: "{a} becomes {b}",
  },
  sv: {
    style: "Hur gillar du att spela?",
    styles: { balanced: "Balanserat", aggressive: "Aggressivt", bulky: "Tåligt", rain: "I regn", sun: "I sol", sand: "I sand", snow: "I snö" },
    again: "Bygg det igen",
    first: "Tryck, så ser du vilka sex som kommer.",
    same: "Samma inställningar, samma sex.",
    other: "En annan stil, ett annat lag.",
    back: "Tillbaka till en stil du har provat, och samma sex är tillbaka.",
    made: "De sju lagen är gjorda i förväg av appens egen kod. I appen finns fler inställningar.",
    into: "{a} blir {b}",
  },
};
// The three in the picture, and what the app makes of them in the first picture of the page.
const grown: [One, One][] = [
  [{ name: "Magikarp", types: ["Water"] }, { name: "Gyarados", types: ["Water", "Flying"] }],
  [{ name: "Charmander", types: ["Fire"] }, { name: "Charizard", types: ["Fire", "Flying"] }],
  [{ name: "Eevee", types: ["Normal"] }, { name: "Espeon", types: ["Psychic"] }],
];

export function PerfectSix({ t, lang, find }: { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find }) {
  const w = words[lang], told = perfectSix.result!.text[lang].split(/(?<=\.) /);
  return (
    <div className="own pfs">
      <Band className="pfs-paper" field={PAPER} ink="#18271b">
        <h2 className="vh">{heads.why[lang]}</h2>
        <p className="pfs-say">{perfectSix.why![lang]}</p>
      </Band>
      <Band className="pfs-team" field={DARK} ink="#dfeadf">
        {t.title}
        <PfsBuild t={w}>{t.problem}</PfsBuild>
        <div className="pfs-why">{t.choice}<p>{w.made}</p></div>
      </Band>
      <Band className="pfs-have" field={DARK} ink="#dfeadf">
        <p className="pfs-say">{told[1]}</p>
        <Near find={find} lang={lang} name="owned" />
        <ul className="pfs-grown">{grown.map(([a, b], i) => <li key={a.name}><span className="vh">{w.into.replace("{a}", a.name).replace("{b}", b.name)}</span><div aria-hidden="true"><Block n={i} of={a} /><Block className="pfs-big" n={i} of={b} /></div></li>)}</ul>
      </Band>
      <Band className="pfs-end last" field={PAPER} ink="#18271b">
        <Fin t={{ ...t, now: <><h2 className="vh">{heads.result[lang]}</h2><p className="now">{told[0]}</p></> }}>
          <div aria-hidden="true" className="tail pfs-again">{[0, 1].map((r) => six("balanced").map((one, i) => <Block key={`${r}${i}`} n={i} of={one} />))}</div>
        </Fin>
      </Band>
    </div>
  );
}
