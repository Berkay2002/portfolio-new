import Link from "next/link";

import { projects } from "@/lib/data/portfolio-data";
import { homeLook, look, nameOf, paint } from "@/lib/site/fields";
import { to } from "@/lib/site/i18n";
import type { Locale } from "@/types";
import { able } from "./able";
import name from "./name.json";
import "./stage.css";
import { Stage } from "./stage";

const copy = {
  play: { en: "Play sound", sv: "Spela ljud" },
  mute: { en: "Mute", sv: "Tysta" },
  music: { en: "Play the music", sv: "Spela musiken" },
  engine: { en: "Start the engine", sv: "Starta motorn" },
  // One sentence that begins at his face and is finished by the pictures: "In my spare time I’ve made" ... "a film".
  who: {
    en: ["I’m a software developer at Ericsson.", "In my spare time I’ve made…"],
    sv: ["Jag är mjukvaruutvecklare på Ericsson.", "På fritiden har jag gjort…"],
  },
  more: { en: (n: string) => `More about ${n}`, sv: (n: string) => `Mer om ${n}` },
};
const made: Record<string, Record<Locale, [string, string]>> = {
  "the-meridian": {
    en: ["a short film", "in one flight without a cut, over a city that covers a whole planet. Both the picture and the music are written as code."],
    sv: ["en kortfilm", "i en enda flygning utan klipp, över en stad som täcker en hel planet. Både bilden och musiken är skrivna som kod."],
  },
  "ignition-lab": {
    en: ["a V8 engine", "built from equations. Turn it, cut it open and hear it, in the browser."],
    sv: ["en V8-motor", "byggd av ekvationer. Vrid på den, skär upp den och lyssna på den, i webbläsaren."],
  },
  statsforspotify: {
    en: ["and an app", "that saves your Spotify top lists every day and shows who climbed, who fell and who came back."],
    sv: ["och en app", "som sparar dina topplistor från Spotify varje dag och visar vem som klättrade, vem som föll och vem som kom tillbaka."],
  },
};
export const stops = Object.keys(made);

const wake = `(${able})(document.currentScript.parentNode)`;

function Name({ word, className }: { word: "Berkay" | "Orhan"; className: string }) {
  return (["t", "w"] as const).map((cut) => (
    <svg aria-hidden="true" className={`${className} ${cut}`} key={cut} viewBox={`0 -1.2 ${name[word][cut].width} 1.6`}>
      <path d={name[word][cut].d} transform={`translate(${name[word][cut].width / 2} 0)`} />
    </svg>
  ));
}

export function Opening({ lang }: { lang: Locale }) {
  return (
    <Stage className="stage" words={{ play: copy.play[lang], mute: copy.mute[lang], music: copy.music[lang], engine: copy.engine[lang] }}>
      <script dangerouslySetInnerHTML={{ __html: wake }} />
      <div className="frame">
        <section className="hello" data-field={homeLook.field} data-ink={homeLook.ink} style={paint(homeLook)}>
          <h1 className="vh">Berkay Orhan</h1>
          <Name className="first" word="Berkay" />
          <picture>
            <source height={1400} media="(max-aspect-ratio: 4/5)" srcSet="/scene/face-sm.webp" width={843} />
            <img alt={lang === "sv" ? "Berkay Orhan med glasögon. I glasen syns tornet ur hans film." : "Berkay Orhan in glasses. The tower from the film shows in the lenses."} className="face" fetchPriority="high" height={1700} src="/scene/face.webp" width={1024} />
          </picture>
          <Name className="last" word="Orhan" />
        </section>
        <canvas aria-hidden="true" />
        <div className="visible" data-visible="">
          <p className="say who" data-stop="" style={paint(homeLook)}>{copy.who[lang].map((t) => <span key={t}>{t} </span>)}</p>
          {stops.map((id) => {
            const p = projects.find((q) => q.id === id)!;
            const l = look(id);
            const go = p.links?.[0];
            return (
              <section className={`say stop ${id}`} data-field={l.field} data-ink={l.ink} data-stop="" key={id} style={paint(l)}>
                <h2 className="vh">{nameOf(p, lang)}</h2>
                <p><b>{made[id]![lang][0]}</b> {made[id]![lang][1]}</p>
                <div>
                  {go ? <a className="link main" href={go.href} rel="noopener noreferrer" target="_blank">{go.label[lang]}</a> : null}
                  <Link className="link" href={to(lang, `/projects/${id}`)} prefetch={false}>{copy.more[lang](nameOf(p, lang))}</Link>
                  <span data-hear={id} />
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </Stage>
  );
}
