import { spotifast } from "@/lib/data/projects/spotifast";
import { words as heads } from "../copy";
import type { texts } from "../story";
import { Fin, Label } from "./ends";
import { SpfMix } from "./lazy";
import { Band, type Find, Near } from "./parts";
import type { MixWords } from "./spotifast-mix";
import "./spotifast.css";

// Spotifast: every field ends in the edge of a record. The DJ is asked on one, and mixes on two that one can use.
const GREEN = "#1ed760", BLACK = "#0f1014";
export const last = BLACK;

const words: Record<"en" | "sv", MixWords & { how: string; made: string }> = {
  en: {
    play: "Hear the change",
    stop: "Stop",
    where: "Where in the change",
    bar: "Bar {n} of 8",
    bass: "The bass comes from",
    one: "song 1",
    two: "song 2",
    parts: ["Treble", "Middle", "Bass"],
    how: "This is how the app changes song when both have almost the same tempo. It takes eight bars, and the bass moves over in the middle, all at once.",
    made: "The two songs are simple tones made for this page. The change is calculated the way the app does it.",
  },
  sv: {
    play: "Hör bytet",
    stop: "Stopp",
    where: "Var i bytet",
    bar: "Takt {n} av 8",
    bass: "Basen kommer från",
    one: "låt 1",
    two: "låt 2",
    parts: ["Diskant", "Mellan", "Bas"],
    how: "Så byter appen låt när båda har nästan samma tempo. Det tar åtta takter, och basen flyttar över på en gång i mitten.",
    made: "De två låtarna är enkla toner som är gjorda för den här sidan. Bytet räknas ut på samma sätt som i appen.",
  },
};

// The edge of a record in the colour of the field it belongs to, with its grooves: hanging from the field above, or rising from the one below.
const Rim = ({ fill, groove, up }: { fill: string; groove: string; up?: boolean }) => (
  <svg aria-hidden="true" className={`spf-rim ${up ? "spf-up" : ""}`} preserveAspectRatio="xMidYMax slice" viewBox="0 0 1000 170"><g transform="translate(500 -690)"><circle fill={fill} r="860" /><g fill="none" stroke={groove} strokeWidth="2">{[838, 816, 800, 772, 750].map((r) => <circle key={r} r={r} />)}</g></g></svg>
);
const sentences = (s: string) => s.split(/(?<=\.) /);

export function Spotifast({ t, lang, find }: { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find }) {
  const w = words[lang], why = sentences(spotifast.why![lang]), told = sentences(spotifast.result!.text[lang]);
  return (
    <div className="own spf">
      <Band className="spf-fast" field={GREEN} ink="#0a1f11">
        <Rim fill="#1a1a1a" groove="#34373d" />
        <svg aria-hidden="true" className="spf-record" viewBox="0 0 400 400">
          <circle cx="200" cy="200" fill={BLACK} r="200" />
          <g fill="none" stroke="#2a2d33" strokeWidth="1.6">{[188, 180, 173, 158, 151, 144, 137, 122, 115, 108, 101].map((r) => <circle cx="200" cy="200" key={r} r={r} />)}</g>
          <circle cx="200" cy="200" fill="#f3f1ea" r="72" /><path d="M200 128a72 72 0 0 1 72 72h-72Z" fill="#177a54" /><circle cx="200" cy="200" fill={GREEN} r="9" />
        </svg>
        <h2 className="vh">{heads.why[lang]}</h2>
        <p className="spf-say">{why[0]}</p>
      </Band>
      <Band className="spf-ask" field={BLACK} ink="#f2f2f2">
        <Rim fill={BLACK} groove="#2f333b" up />
        <p className="spf-say">{why.slice(1).join(" ")}</p>
        <Near find={find} lang={lang} name="dj-approval" />
      </Band>
      <Band className="spf-two" field={GREEN} ink="#0a1f11">
        <Rim fill={BLACK} groove="#2f333b" />
        <h2 className="vh">{heads.result[lang]}</h2>
        <p className="spf-say">{told[0]}</p>
        <SpfMix t={w} />
        <div className="spf-how"><p>{w.how}</p><p>{w.made}</p></div>
      </Band>
      <Band className="spf-end last" field={BLACK} ink="#f2f2f2">
        <Rim fill={BLACK} groove="#2f333b" up />
        <Fin t={{ ...t, now: <p className="now">{told.slice(1).join(" ")}</p> }}><Label /></Fin>
      </Band>
    </div>
  );
}
