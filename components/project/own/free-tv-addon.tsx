import { Wall } from "./lazy";
import type { texts } from "../story";
import check from "@/lib/data/free-tv-check.json";
import { day } from "../copy";
import { Band, css } from "./parts";
import type { WallWords } from "./free-tv-wall";
import "./free-tv-addon.css";

// Free TV: the test card loses its source and gets the next one, then the check of one day with its real result (design/tools/free_tv_check.py),
// where every channel is a square and the scroll is the check, and last one evening of the guide it fetched, a bar for each programme.
export const last = "#7453ee";
const DEEP = "#22184b", INK = "#f1f1fe";

const words = {
  en: {
    evening: (channel: string, d: string) => `${channel} on the evening of ${d}`,
    text: (d: string, n: string, dead: string) => `On ${d} the check tried ${n} streams, and ${dead} of them did not work. Each square is a channel. It stays as long as one of its streams works, and it is brighter the more it has in reserve.`,
    label: "The channels in the check",
    all: "{left} channels",
    none: "Not checked yet.",
    left: "{left} channels left",
    gone: "{checked} checked, {gone} gone.",
    done: "{gone} are gone. Press a square to see which channel it is.",
    dead: "No stream worked, so it is left out until one does.",
    sources: ["One working source.", "Two working sources, so one is in reserve.", "Three working sources, so two are in reserve."],
    guide: "Has a real programme guide.",
  },
  sv: {
    evening: (channel: string, d: string) => `${channel} på kvällen den ${d}`,
    text: (d: string, n: string, dead: string) => `Den ${d} provade kontrollen ${n} strömmar, och ${dead} av dem fungerade inte. Varje ruta är en kanal. Den är kvar så länge en av dess strömmar fungerar, och den lyser starkare ju fler den har i reserv.`,
    label: "Kanalerna i kontrollen",
    all: "{left} kanaler",
    none: "Inte kontrollerade än.",
    left: "{left} kanaler kvar",
    gone: "{checked} kontrollerade, {gone} borta.",
    done: "{gone} är borta. Tryck på en ruta för att se vilken kanal det är.",
    dead: "Ingen ström fungerade, så den är borta tills någon gör det.",
    sources: ["En källa som fungerar.", "Två källor som fungerar, så en finns i reserv.", "Tre källor som fungerar, så två finns i reserv."],
    guide: "Har en riktig programtablå.",
  },
} satisfies Record<string, WallWords & { evening: (channel: string, d: string) => string; text: (d: string, n: string, dead: string) => string }>;

const BARS = ["#f7f7fe", "#ffdf91", "#63d3e6", "#5fd08a", "#e06bd0", "#f0605a", "#3b4fe0"];
// The test card shows one source. It goes out bar by bar, the next one takes over, and the row of three says which it is.
const Disc = () => (
  <svg aria-hidden="true" className="ftv-disc" viewBox="0 0 720 720">
    <clipPath id="ftv-disc"><circle cx="360" cy="360" r="360" /></clipPath>
    <g clipPath="url(#ftv-disc)">
      <rect fill={INK} height="720" width="720" />
      {BARS.map((c, i) => <rect fill={c} height="260" key={c} width="104" x={i * 103} y="120" />)}
      <rect className="ftv-out" fill={DEEP} height="260" width="720" y="120" />
      <g className="ftv-next">{BARS.map((_, i) => <rect fill={BARS[(i + 3) % 7]} height="260" key={i} width="104" x={i * 103} y="120" />)}</g>
      <rect fill={DEEP} height="110" width="720" y="380" />
      {[0, 1, 2].map((i) => <g key={i} transform={`translate(${220 + i * 100} 400)`}><rect fill="#4a34a0" height="70" rx="12" width="80" /><rect className={i ? undefined : "ftv-one"} fill={INK} height="70" rx="12" width="80" /></g>)}
      {["#f1f1fe", "#c6b9fb", "#9c80f6", "#7453ee", "#4a34a0", "#22184b"].map((f, i) => <rect fill={f} height="90" key={f} width="121" x={i * 120} y="490" />)}
      <rect fill="#ffdf91" height="140" width="720" y="580" />
    </g>
  </svg>
);

export function FreeTv({ t, lang }: { t: ReturnType<typeof texts>; lang: "en" | "sv" }) {
  const { evening, text, ...said } = words[lang], n = (v: number) => v.toLocaleString(lang === "sv" ? "sv-SE" : "en-GB"), { channel, shows } = check.evenings[lang];
  return (
    <div className="own ftv">
      <Band className="ftv-card" field={DEEP} ink={INK}>{t.title}{t.problem}<Disc />{t.choice}</Band>
      <Band className="ftv-check" field={DEEP} ink={INK}>
        <Wall lang={lang} names={`/data/free-tv-${check.date}.json`} t={said} wall={check.wall}>
          <div className="ftv-told">{t.why}<p>{text(day(check.date, lang), n(check.streams), n(check.streams - check.alive))}</p></div>
        </Wall>
      </Band>
      <Band className="ftv-guide last" field={last} ink="#fff">
        <div className="ftv-what"><section className="when">{t.now}</section>{t.part}{t.more}</div>
        <div className="ftv-evening">
          <h3>{evening(channel, day(check.date, lang))}</h3>
          <ol>
            {shows.map(([at, minutes, name], i) => (
              <li key={at} style={css({ "--n": i, "--min": minutes, background: BARS[i % 7]! })}><time>{at}</time> <span>{name}</span></li>
            ))}
          </ol>
        </div>
      </Band>
    </div>
  );
}
