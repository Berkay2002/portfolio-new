import { statsforspotify } from "@/lib/data/projects/statsforspotify";
import { words as heads } from "../copy";
import type { texts } from "../story";
import { Fin } from "./ends";
import { First } from "./lazy";
import { Band, type Find, Near, Pic } from "./parts";
import type { FirstWords } from "./upstage-first";
import "./upstage.css";

// Upstage: one artist's line is the page. It comes from the chart in the first picture, goes back in time, out over the edge and into the app's own page,
// swells until one stands inside it, stops where days are missing, and at last runs out beside the five others there is room for.
const DARK = "#3a0a18", PINK = "#f599b4";
export const last = DARK;
const ADELE = "https://open.spotify.com/artist/4dpARuHxo51G3z768sgnrY"; // the artist in the pictures

const words: Record<"en" | "sv", FirstWords & { holes: string[]; link: string }> = {
  en: {
    holes: ["Some days", "have no list,", "so the history has holes."],
    link: "Adele on Spotify",
    you: "You",
    hint: "The dashed weeks were never saved. Press them, or put them all back, and see what was true.",
    full: "Now every week is saved. Take some away, and see when Upstage stops answering.",
    back: "Put the weeks back",
    away: "Take the three away again",
    saved: "{who}, list saved {day}",
    anyway: "Comparing anyway",
    none: "Upstage says nothing.",
    theirs: "Iris had Adele on the list {n}before you",
    yours: "You had Adele on the list {n}before Iris",
    both: "You both had Adele on the list by {day}",
    same: "Adele came onto both lists the same week",
    week: "1\u00a0week ",
    weeks: "{n}\u00a0weeks ",
    made: "Iris is made up. The rule is the app’s own.",
  },
  sv: {
    holes: ["Vissa dagar", "saknar lista,", "så historiken har luckor."],
    link: "Adele på Spotify",
    you: "Du",
    hint: "De streckade veckorna sparades aldrig. Tryck på dem, eller lägg tillbaka alla, så ser du hur det egentligen var.",
    full: "Nu finns alla veckor. Ta bort några, så ser du när Upstage slutar svara.",
    back: "Lägg tillbaka veckorna",
    away: "Ta bort de tre igen",
    saved: "{who}, lista sparad {day}",
    anyway: "Om man jämför ändå",
    none: "Upstage säger ingenting.",
    theirs: "Iris hade Adele på listan {n}före dig",
    yours: "Du hade Adele på listan {n}före Iris",
    both: "Ni hade båda Adele på listan senast {day}",
    same: "Adele kom in på båda listorna samma vecka",
    week: "1\u00a0vecka ",
    weeks: "{n}\u00a0veckor ",
    made: "Iris är påhittad. Regeln är appens egen.",
  },
};

// A line is a stroke, so that it is equally broad however it bends. Everything is drawn once for a wide screen and once for a phone.
const Line = ({ d, box, w, c = PINK, className = "" }: { d: string; box: string; w: number; c?: string; className?: string }) => (
  <svg aria-hidden="true" className={`ups-line ${className}`} viewBox={box}><path d={d} fill="none" stroke={c} strokeWidth={w} /></svg>
);
const Shape = ({ d, box, className = "" }: { d: string; box: string; className?: string }) => <svg aria-hidden="true" className={`ups-line ${className}`} viewBox={box}><path d={d} fill={PINK} /></svg>;
const Cross = ({ box, w, up, down, className }: { box: string; w: number; up: string; down: string; className: string }) => (
  <svg aria-hidden="true" className={`ups-line ups-cross ${className}`} viewBox={box}>
    <g fill="none" strokeWidth={w}><path d={down} stroke="#b48ad6" /><path d={up} stroke={PINK} strokeWidth={w * 1.12} /><path d={up} stroke="#eea137" /></g>
  </svg>
);
const sentences = (s: string) => s.split(/(?<=\.) /);
// The owner's line and the five others: [middle, breadth, colour] of 360. They come in from the right edge and turn down.
const six = [[65, 130, PINK], [157, 38, "#eea137"], [203, 38, "#b48ad6"], [249, 38, "#f1dbe7"], [295, 38, "#ff5a36"], [341, 38, "#8d3b56"]] as const;

export function Upstage({ t, lang, find }: { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find }) {
  const w = words[lang], p = statsforspotify;
  const why = sentences(p.why![lang]), told = sentences(p.result!.text[lang]), problem = sentences(p.decision!.problem[lang]);
  return (
    <div className="own ups">
      <Band className="ups-why" field={DARK} ink="#ffe4ea">
        <svg aria-hidden="true" className="ups-line if-narrow" viewBox="0 0 430 74"><path d="M0 -1H430V0C300 0 210 74 0 74Z" fill="#ffc8d3" /></svg>
        <h2 className="vh">{heads.why[lang]}</h2>
        <p className="ups-say ups-now">{why[0]}</p>
        <div className="ups-climb">
          <Line box="0 0 1000 440" className="if-wide" d="M1010 70H820C560 70 500 370 240 370H-10" w={104} />
          <Line box="0 0 430 330" className="if-narrow" d="M440 52H360C190 52 250 278 80 278H-10" w={92} />
          <span aria-hidden="true" className="ups-n ups-one">1</span><span aria-hidden="true" className="ups-n ups-nine" />
        </div>
        <p className="ups-say ups-then">{why.slice(1).join(" ")}</p>
        <Pic className="melt if-wide" lang={lang} m={find("artist")} sizes="100vw" />
        <Pic className="melt tall if-narrow" lang={lang} m={find("artist-phone")} sizes="100vw" />
        <p className="ups-link"><a href={ADELE} rel="noopener noreferrer" target="_blank">{w.link}</a></p>
        <Shape box="0 0 1000 360" className="if-wide ups-swell" d="M1000 0C620 0 560 330 0 330V361H1000Z" />
        <Shape box="0 0 430 260" className="if-narrow ups-swell" d="M430 0C250 0 260 236 0 236V261H430Z" />
      </Band>
      <Band className="ups-inside" field={PINK} ink={DARK}>
        <h2 className="vh">{heads.result[lang]}</h2>
        <p className="ups-say">{told[0]}</p>
        <Cross box="0 0 1000 400" className="if-wide" down="M-400 60H180C420 60 520 330 780 330H1400" up="M-400 340H120C420 340 560 70 860 70H1400" w={86} />
        <Cross box="0 0 430 330" className="if-narrow" down="M-300 50H60C190 50 200 270 330 270H730" up="M-300 276H40C200 276 220 56 380 56H730" w={74} />
      </Band>
      <Band className="ups-hole" field={DARK} ink="#ffe4ea">
        <Shape box="0 0 1000 250" d="M0 -1H1000V0C1000 150 680 110 680 250H320C320 110 0 150 0 0Z" className="if-wide" />
        <Shape box="0 0 430 170" d="M0 -1H430V0C430 100 370 80 370 170H60C60 80 0 100 0 0Z" className="if-narrow" />
        {t.title}
        <p className="ups-days">{w.holes.map((s) => <span key={s}>{s} </span>)}</p>
        <Line box="0 0 1000 560" className="if-wide" d="M500 0A380 380 0 0 0 880 380H1010" w={360} />
        <Line box="0 0 430 330" className="if-narrow" d="M215 0A172 172 0 0 0 387 172H440" w={310} />
        <p className="ups-say ups-across">{problem.slice(1).join(" ")}</p>
        <First lang={lang} t={w}>{t.choice}</First>
      </Band>
      <Band className="ups-beside" field={DARK} ink="#ffe4ea">
        <p className="ups-say">{told[1]}</p>
        {find("friend", "film") ? <Near find={find} kind="film" lang={lang} name="friend" /> : <><Pic className="melt if-wide" lang={lang} m={find("friend")} sizes="100vw" /><Pic className="melt tall if-narrow" lang={lang} m={find("friend-phone")} sizes="100vw" /></>}
      </Band>
      <Band className="ups-end last" field={DARK} ink="#ffe4ea">
        <Fin kind="big" t={{ ...t, now: undefined }} />
        <div aria-hidden="true" className="tail ups-six">
          <svg viewBox="0 0 360 360">{six.map(([x, w, c]) => <path d={`M361 ${x}H360A${360 - x} ${360 - x} 0 0 0 ${x} 360V361`} fill="none" key={c} stroke={c} strokeWidth={w} />)}</svg>
          <svg preserveAspectRatio="none" viewBox="0 0 360 10">{six.map(([x, w, c]) => <path d={`M${x} 0V10`} key={c} stroke={c} strokeWidth={w} />)}</svg>
        </div>
      </Band>
    </div>
  );
}
