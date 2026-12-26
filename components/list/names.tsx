import Link from "next/link";

import { pictures } from "@/components/project/content";
import { set } from "@/components/project/picture";
import { projectGroups } from "@/lib/data/portfolio-data";
import { faded, tones, wordOn } from "@/lib/site/colour";
import { fieldOf, nameOf, ownWord, paint } from "@/lib/site/fields";
import { to } from "@/lib/site/i18n";
import { shore } from "@/components/site/pour";
import { allowed } from "@/lib/site/permission";
import { em } from "@/lib/site/type";
import type { Locale, Media, Project } from "@/types";
import "./names.css";
import { Pouring } from "./pouring";
import { sceneOf } from "./scenes";
import { whole } from "./whole";

function cover(p: Project): Media | undefined {
  const all = pictures(p);
  return [all.wide, ...all.rest, all.tall].find((m) => m && allowed(m));
}

// Upright a picture can be higher than wide: a cut of its own, so that it is sharp there.
const upright: Record<string, string | undefined> = { "voxel-project": "/images/list/hills-tall.webp" };

// The projects as huge names beside one picture. The name you have come to pours its colour over the whole page from the
// picture. `after` is the colour of the part above, which hangs down over the first one; there (the start page) a phone gives each project room of its own. Without a script it is a list of links, with the first one's colour and picture.
export function Names({ lang, projects, before, after, more }: { lang: Locale; projects: Project[]; before: string; after?: string; more?: string }) {
  const looks = projects.map((p, i) => {
    const field = fieldOf(p);
    return { ...tones(field), word: wordOn(field, [before, ...projects.slice(0, i).map(fieldOf)], ownWord[p.id]) };
  });
  const first = looks[0]!;
  return (
    <Pouring className={after ? "names roomy" : "names"} data-field={first.field} data-ink={first.ink} style={{ ...paint(first), "--rest": faded(first.ink, first.field) } as React.CSSProperties}>
      {after ? <svg aria-hidden="true" className="hang" preserveAspectRatio="none" viewBox="0 0 1000 100"><path d={shore("names")} fill={after} transform="matrix(1 0 0 -1 0 100)" /></svg> : null}
      <div aria-hidden="true" className="grounds">
        {projects.map((p, i) => <div data-ground="" key={p.id} style={{ background: looks[i]!.field }} />)}
      </div>
      <div aria-hidden="true" className="covers">
        {projects.map((p, i) => {
          const Scene = sceneOf(p);
          const m = Scene ? undefined : cover(p);
          const src = m?.kind === "film" ? m.poster : m?.src;
          const top = !i && !after; // the first picture of /projects is on the first screen
          return (
            <figure data-cover="" key={p.id} style={{ ...paint(looks[i]!), "--rest": faded(looks[i]!.ink, looks[i]!.field) } as React.CSSProperties}>
              <div className="sheet">
                {Scene ? <div className={`scene ${p.id}`}><Scene lang={lang} /></div> : null}
                {src ? (
                  <picture className={top ? "low" : undefined}>
                    {upright[p.id] ? <source media="(max-width: 759px)" srcSet={upright[p.id]} /> : null}
                    <img alt="" decoding="async" fetchPriority={top ? "high" : undefined} height={m!.height} loading={top ? "eager" : "lazy"} sizes="(orientation: portrait) 170vw, 100vw" src={src} srcSet={set(m!)} width={m!.width} />
                  </picture>
                ) : null}
                <svg className="lap" preserveAspectRatio="none" viewBox="0 0 1000 100"><path d={shore(p.id)} /></svg>
              </div>
            </figure>
          );
        })}
      </div>
      <div className="groups">
        {projectGroups.map((g) => {
          const here = projects.filter((p) => p.group === g.id);
          if (!here.length) return null;
          return (
            <section key={g.id}>
              <h2>{g.title[lang]}</h2>
              <ul>
                {here.map((p) => {
                  return (
                    <li key={p.id}>
                      <Link data-name="" data-now={p === projects[0] ? "" : undefined} href={to(lang, `/projects/${p.id}`)} prefetch={false} style={{ "--fit": Math.min(1, 4.95 / em(nameOf(p, lang), 72)).toFixed(3), "--fit-wide": Math.min(1, 7.1 / em(nameOf(p, lang), 72)).toFixed(3) } as React.CSSProperties}>
                        {nameOf(p, lang)}
                      </Link>
                      <p>{whole(p.summary[lang])}</p>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
        {more ? <Link className="link" href={to(lang, "/projects#all")} prefetch={false}>{more}</Link> : null}
      </div>
    </Pouring>
  );
}
