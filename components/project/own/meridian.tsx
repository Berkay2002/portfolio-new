import { Flight } from "./lazy";
import { Word } from "@/components/site/word";
import type { Locale, Text } from "@/types";
import type { texts } from "../story";
import { DIAL, EYE, type Line, lines, LONG, placeOf, screenAt } from "./meridian-map";
import { wake } from "./meridian-wake";
import "./meridian.css";

// The Meridian's own page: one flight without a cut. The first screen is where the flight begins and where it comes back to.
const PICTURES = "/images/projects/the-meridian/flight/";
const four = (k: number) => String(k).padStart(4, "0");
const words = {
  tower: { en: "A golden tower above the clouds at sunset, with the sun behind it", sv: "Ett gyllene torn ovanför molnen i solnedgången, med solen bakom sig" },
  fly: { en: "Fly with the music", sv: "Flyg med musiken" },
  pause: { en: "Pause", sv: "Pausa" },
  right: { en: "It had to sound right too.", sv: "Den skulle låta rätt också." },
  shut: {
    en: "High air, a canyon of traffic and the lower city should be told apart with your eyes closed. Which one is the lower city?",
    sv: "Hög höjd, en ravin full av trafik och den undre staden ska gå att skilja åt när man blundar. Vilken är den undre staden?",
  },
  listen: { en: "Listen", sv: "Lyssna" },
  hear: { en: "Listen to place", sv: "Lyssna på plats" },
  this: { en: "This one", sv: "Den här" },
  time: { en: "Everything follows from the time.", sv: "Allt utgår från tiden." },
  pick: {
    en: "Pick a moment, and the code works out where the camera, every ship and the sun are.",
    sv: "Välj ett ögonblick, så räknar koden ut var kameran, varje skepp och solen är.",
  },
  drag: { en: "Drag to choose one yourself.", sv: "Dra för att välja själv." },
  dial: { en: "Time in the film", sv: "Tid i filmen" },
  large: { en: "See it large", sv: "Se den stor" },
} satisfies Record<string, Text>;
const places: { id: string; name: Text }[] = [
  { id: "air", name: { en: "High air", sv: "Hög höjd" } },
  { id: "lower", name: { en: "The lower city", sv: "Den undre staden" } },
  { id: "canyon", name: { en: "A canyon of traffic", sv: "En ravin full av trafik" } },
];
// Places where one can stop and open the picture as large as the screen allows.
const moments: [number, Text][] = [
  [550, { en: "The night side of the planet, covered in a web of orange and white lights", sv: "Planetens nattsida, täckt av ett nät av orange och vita ljus" }],
  [805, { en: "The belly of a huge ship above the planet", sv: "Buken på ett väldigt skepp ovanför planeten" }],
  [1318, { en: "Clouds over towers, seen from straight above", sv: "Moln över torn, sett rakt uppifrån" }],
  [1602, { en: "The city by day, with towers all the way to the horizon", sv: "Staden på dagen, med torn ända till horisonten" }],
  [1760, { en: "A gallery high above the street, with a passenger on it", sv: "En gång högt ovanför gatan, med en passagerare på" }],
  [2010, { en: "Flying down a canyon of buildings, among the traffic", sv: "Flygning genom en ravin av byggnader, mitt i trafiken" }],
  [2682, { en: "A crowded market street with lanterns, stalls and a large fan", sv: "En trång marknadsgata med lyktor, stånd och en stor fläkt" }],
  [2965, { en: "Above the market stalls, by a pit in the middle of the street", sv: "Ovanför marknadsstånden, vid ett schakt mitt i gatan" }],
  [3130, { en: "The abandoned city: a vast cavern with hanging towers, bridges and fires", sv: "Den övergivna staden: en väldig grotta med hängande torn, broar och eldar" }],
  [3214, { en: "Someone warming their hands at a fire in a ruined street", sv: "Någon värmer händerna vid en eld på en förfallen gata" }],
  [3370, { en: "A flooded, ruined street in red light, with two officers and two people hiding by a broken wheel", sv: "En översvämmad, förfallen gata i rött ljus, med två vakter och två personer som gömmer sig vid ett trasigt hjul" }],
  [3925, { en: "The golden tower at sunset, with a passenger ship passing", sv: "Det gyllene tornet i solnedgången, med ett passagerarskepp som passerar" }],
];
const css = (v: Record<string, string | number>) => v as React.CSSProperties;

// The picture a line stands on when the page can't move.
const under: Record<string, number> = { fly: 392, fan: 550, there: 757, space: 954, hide: 1467, none: 1513, code: 2010, one: 2778, all: 2907, led: 3130, judged: 3214, back: 3310, wrote: 3416 };

const Picture = ({ k }: { k: number }) => (
  <picture>
    <source media="(max-aspect-ratio: 4/5)" srcSet={`${PICTURES}${four(k)}-t-sm.webp`} />
    <img alt="" height={720} loading="lazy" src={`${PICTURES}${four(k)}-w-sm.webp`} width={1280} />
  </picture>
);

function Scene({ line, lang }: { line: Line; lang: Locale }) {
  return (
    <div className="mfl-scene" style={css({ "--u": screenAt(placeOf(line.at, line.at < 143)).toFixed(3) })}>
      <Picture k={under[line.id]!} />
      <p className={line.ink}>{line.text[lang]}</p>
    </div>
  );
}

// The picture closes like an eye, and three places can be told apart by their sound alone. The shapes are drawn from the sounds.
const Ear = ({ lang }: { lang: Locale }) => (
  <div className="mfl-stop mfl-ear" style={css({ "--u": EYE[0].toFixed(3), "--for": (EYE[1] - EYE[0]).toFixed(3) })}>
    <div className="mfl-in">
      <h2>{words.right[lang]}</h2>
      <p>{words.shut[lang]}</p>
      <button className="mfl-tap mfl-listen" type="button">{words.listen[lang]}</button>
      <ul>
        {places.map((p, i) => (
          <li data-place={p.id} key={p.id}>
            <button aria-label={`${words.hear[lang]} ${i + 1}`} className="mfl-shape" style={css({ "--heard": `url(${PICTURES}heard-${p.id}.webp)` })} type="button"><i /><i /></button>
            <span className="mfl-place" role="status">{p.name[lang]}</span>
            <button aria-label={`${words.this[lang]}: ${i + 1}`} className="mfl-tap mfl-this" type="button">{words.this[lang]}</button>
          </li>
        ))}
      </ul>
    </div>
  </div>
);

const Dial = ({ lang }: { lang: Locale }) => (
  <div className="mfl-stop mfl-time" style={css({ "--u": DIAL[0].toFixed(3), "--for": (DIAL[1] - DIAL[0]).toFixed(3) })}>
    <Picture k={3925} />
    <div className="mfl-in">
      <h2>{words.time[lang]}</h2>
      <p>{words.pick[lang]}<span className="mfl-drag"> {words.drag[lang]}</span></p>
      <div aria-label={words.dial[lang]} aria-valuemax={166} aria-valuemin={2} aria-valuenow={137} className="mfl-dial" role="slider" tabIndex={0}>
        <b className="mfl-clock">2:17</b>
        <span className="mfl-high" />
        <i className="mfl-ticks" />
      </div>
    </div>
  </div>
);

export function Meridian({ lang, children }: { lang: Locale; children: React.ReactNode }) {
  const [before, down] = [lines.filter((l) => l.at > 143 || l.at < 97), lines.filter((l) => l.at > 97 && l.at < 143)];
  return (
    <Flight className="mfl" lang={lang} style={css({ "--word": "#1b0d45", "--screens": LONG })}>
      <script dangerouslySetInnerHTML={{ __html: `(${wake})(document.currentScript.parentNode)` }} />
      <div className="mfl-view">
        <picture>
          <source media="(max-aspect-ratio: 4/5)" srcSet={`${PICTURES}0000-t.avif`} type="image/avif" />
          <source media="(max-aspect-ratio: 4/5)" srcSet={`${PICTURES}0000-t-sm.webp`} />
          <source srcSet={`${PICTURES}0000-w.avif`} type="image/avif" />
          <img alt={words.tower[lang]} className="mfl-first" decoding="sync" fetchPriority="high" height={720} src={`${PICTURES}0000-w-sm.webp`} width={1280} />
        </picture>
        <canvas aria-hidden="true" className="mfl-canvas" />
        <div className="mfl-name"><Word lines={["The Meridian"]} tall={2.2} wide={5.6} /></div>
        <picture>
          <source media="(max-aspect-ratio: 4/5)" srcSet={`${PICTURES}front-t.webp`} />
          <img alt="" className="mfl-front" decoding="sync" fetchPriority="high" height={720} sizes="max(100vw, 177.8vh)" src={`${PICTURES}front-w.webp`} srcSet={`${PICTURES}front-w.webp 1600w, ${PICTURES}front-w-2560.webp 2560w`} width={1280} />
        </picture>
        <canvas aria-hidden="true" className="mfl-before" />
        <div className="mfl-dusk" />
        <div aria-hidden="true" className="mfl-air" />
        <svg aria-hidden="true" className="mfl-lids" preserveAspectRatio="none" viewBox="0 0 100 100"><path /><path /></svg>
      </div>
      <div className="mfl-say">{children}</div>
      {before.map((l) => <Scene key={l.id} lang={lang} line={l} />)}
      <Ear lang={lang} />
      {down.map((l) => <Scene key={l.id} lang={lang} line={l} />)}
      <Dial lang={lang} />
      <div className="mfl-hand">
        <button className="mfl-tap mfl-go" type="button">{words.fly[lang]}</button>
        <button className="mfl-tap mfl-pause" type="button">{words.pause[lang]}</button>
        {moments.map(([k, alt]) => (
          <figure className="mfl-moment" data-place={k} key={k}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="" height={1440} loading="lazy" src={`${PICTURES}${four(k)}-w-sm.webp`} width={2560} />
            <a className="mfl-tap" data-alt={alt[lang]} data-view="image" href={`${PICTURES}${four(k)}-w.avif`}>{words.large[lang]}<span className="vh">: {alt[lang]}</span></a>
          </figure>
        ))}
      </div>
    </Flight>
  );
}

// The end of the page lies in the dusk under the tower. The last thing left of the light is red, and the next project rises out of it.
export const last = "#8f2636";
export function MeridianEnd({ t, lang }: { t: ReturnType<typeof texts>; lang: Locale }) {
  const a = (href: string, name: string) => <a href={href} rel="noopener noreferrer" target="_blank">{name}</a>;
  const vsco = a("https://creativecommons.org/publicdomain/zero/1.0/", "CC0"), sso = a("https://creativecommons.org/licenses/sampling+/1.0/", "CC Sampling Plus 1.0");
  return (
    <div className="own mfl-end" data-field="#35245f" data-ink="#f3f0fe">
      {t.part}
      {t.more}
      <p className="mfl-thanks">{lang === "sv" ? "Musiken spelas med" : "Music played with"} VSCO 2 Community Edition ({vsco}) {lang === "sv" ? "och" : "and"} Sonatina Symphonic Orchestra ({sso}).</p>
      <div aria-hidden="true" className="mfl-glow" />
    </div>
  );
}
