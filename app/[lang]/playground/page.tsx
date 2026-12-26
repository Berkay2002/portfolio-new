import type { Metadata } from "next";
import Link from "next/link";
import "../quiet.css";
import "./playground.css";

import { set } from "@/components/project/picture";
import { models } from "@/components/playground/data";
import { Hold } from "@/components/playground/hold";
import { Colours } from "@/components/site/colours";
import { Film } from "@/components/site/film";
import { Foot } from "@/components/site/foot";
import { Pour } from "@/components/site/pour";
import { Word } from "@/components/site/word";
import { projects } from "@/lib/data/portfolio-data";
import { copy as site } from "@/lib/site/copy";
import { look, nameOf } from "@/lib/site/fields";
import { to } from "@/lib/site/i18n";
import { pageMeta } from "@/lib/site/meta";
import { playLook } from "@/lib/site/quiet";
import type { Locale } from "@/types";

const copy = {
  title: { en: "Playground", sv: "Prova själv" },
  description: { en: "Things by Berkay Orhan that you can try in the browser.", sv: "Saker av Berkay Orhan som du kan prova i webbläsaren." },
  wait: { en: "How fast is a fast answer?", sv: "Hur snabbt är ett snabbt svar?" },
  how: {
    en: "Hold the button as if you were talking to a computer, then let go. The number appears after exactly as long as FastTalk, my voice assistant, needed to start answering in a test.",
    sv: "Håll in knappen som om du pratade med en dator, och släpp sedan. Siffran kommer efter precis så lång tid som FastTalk, min röstassistent, behövde för att börja svara i ett test.",
  },
  hold: { en: "Hold", sv: "Håll in" },
  let: { en: "Let go", sv: "Släpp" },
  pick: { en: "Which answer", sv: "Vilket svar" },
  usual: { en: "A usual answer", sv: "Ett vanligt svar" },
  slowest: { en: "The slowest of thirty", sv: "Det långsammaste av trettio" },
  test: { en: "See the whole test", sv: "Se hela testet" },
  more: { en: "More to try", sv: "Mer att prova" },
  free: { en: "None of them needs an account.", sv: "Ingen av dem kräver ett konto." },
  about: { en: "About the project", sv: "Om projektet" },
};

export async function generateMetadata({ params }: PageProps<"/[lang]/playground">): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  return pageMeta({ lang, path: "/playground", title: copy.title[lang], description: copy.description[lang] });
}

export default async function Playground({ params }: PageProps<"/[lang]/playground">) {
  const lang = (await params).lang as Locale;
  const lab = (id: string) => {
    const project = projects.find((p) => p.id === id)!;
    return { project, open: project.links!.find((l) => l.kind === "live")!, film: project.media!.find((m) => m.kind === "film")! };
  };
  const { median, slowest } = models[0]!;
  return (
    <main id="main">
      <Colours look={playLook} />
      <section className="pl">
        <Word lines={[copy.title[lang]]} tall={3.6} wide={6.2} />
        <div className="pl-wait">
          <div>
            <h2 className="title">{copy.wait[lang]}</h2>
            <p>{copy.how[lang]}</p>
            <Link className="link" href={to(lang, "/playground/tdde19")} prefetch={false}>{copy.test[lang]}</Link>
          </div>
          <Hold t={{ hold: copy.hold[lang], let: copy.let[lang], pick: copy.pick[lang] }} ways={[{ ms: Math.round(median), name: copy.usual[lang] }, { ms: Math.round(slowest), name: copy.slowest[lang] }]} />
        </div>
      </section>
      {["ignition-lab", "atom"].map((id, i) => {
        const { project, open, film } = lab(id);
        return (
          <Pour before={i ? look("ignition-lab").field : playLook.field} className="pl" key={id} look={i ? look(id) : { ...look(id), word: playLook.deep }} seed={id}>
            <Word as="h2" lines={[nameOf(project, lang)]} tall={3.6} wide={6.4} />
            <div className={film.width === film.height ? "pl-lab pl-square" : "pl-lab"}>
              <Film eager={!i} height={film.height} label={film.alt[lang]} pause={site.pause[lang]} play={site.play[lang]} poster={film.poster} posterSet={set(film)} sizes={film.width === film.height ? "(min-width: 760px) 40vw, 100vw" : "(min-width: 760px) 60vw, 100vw"} sources={film.sizes} width={film.width} />
              <div>
                <p>{project.summary[lang]}</p>
                <p className="pl-links">
                  <a className={i ? "link" : "go"} href={open.href} rel="noopener noreferrer" target="_blank">{open.label[lang]}</a>
                  <Link className="link" href={to(lang, `/projects/${id}`)} prefetch={false}>{copy.about[lang]}</Link>
                </p>
              </div>
            </div>
            {i ? (
              <div className="pl-more">
                <h2 className="title">{copy.more[lang]}</h2>
                <p>{copy.free[lang]}</p>
                <ul>
                  {["litheplan", "perfect-six", "stackkit"].map((id) => {
                    const { project, open } = lab(id);
                    return (
                      <li key={id}>
                        <a className="title" href={open.href} rel="noopener noreferrer" target="_blank">{nameOf(project, lang)}</a>
                        <p>{project.summary[lang]}</p>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}
          </Pour>
        );
      })}
      <Foot before={look("atom").field} lang={lang} />
    </main>
  );
}
