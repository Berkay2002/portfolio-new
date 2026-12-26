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
  who: { en: "Software developer at Ericsson, Linköping", sv: "Mjukvaru\u00adutvecklare på Ericsson, Linköping" },
  more: { en: (n: string) => `More about ${n}`, sv: (n: string) => `Mer om ${n}` },
};
export const stops = ["the-meridian", "ignition-lab", "statsforspotify"];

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
          <p className="say who" data-stop="" style={paint(homeLook)}>{copy.who[lang]}</p>
          {stops.map((id) => {
            const p = projects.find((q) => q.id === id)!;
            const l = look(id);
            const go = p.links?.[0];
            return (
              <section className={`say stop ${id}`} data-field={l.field} data-ink={l.ink} data-stop="" key={id} style={paint(l)}>
                <h2 className="vh">{nameOf(p, lang)}</h2>
                <p>{p.summary[lang]}</p>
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
