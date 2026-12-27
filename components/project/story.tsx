import type { Live } from "@/lib/live";
import type { Look } from "@/lib/site/fields";
import type { Locale, Project } from "@/types";
import { opening, type Stage } from "./content";
import { day, list, old, oldList, plain, words } from "./copy";
import { Fin } from "./own/ends";
import { Band, Pic } from "./own/parts";
import { Viewer } from "./viewer";

type Said = { project: Project; lang: Locale; live?: Live; year?: string };

// The texts of a page, each ready to be placed. A missing one is undefined.
export function texts({ project, lang, live, year }: Said) {
  const { decision, result, role } = project;
  const first = opening(project, lang);
  return {
    why: first ? (
      <>
        <h2 className="vh">{project.why ? words.why[lang] : words.about[lang]}</h2>
        <p className={`large ${first.length > 260 ? "long" : ""}`}>{first}</p>
      </>
    ) : undefined,
    title: decision ? <h2 className="title">{words.decision[lang]}</h2> : undefined,
    problem: decision ? <p className="problem">{decision.problem[lang]}</p> : undefined,
    choice: decision ? <p>{decision.choice[lang]}</p> : undefined,
    // What is true today is the large text. The day it was written down stays in the data.
    now: result ? (
      <>
        <h2 className="vh">{words.result[lang]}</h2>
        <p className={`now ${result.text[lang].length > 100 ? "wordy" : ""}`}>{result.text[lang]}</p>
      </>
    ) : undefined,
    part: <Facts lang={lang} live={live} project={project} role={role?.[lang]} year={year} />,
    more: <More lang={lang} project={project} />,
  };
}
export const viewer = (lang: Locale) => <Viewer after={words.after[lang]} before={words.before[lang]} close={words.close[lang]} />;

// A project without a page of its own (app/[lang]/projects/(one)) still has a whole one: its words and its pictures, one after the other, in its own colour.
export function Plain({ colours, stage, ...said }: Said & { colours: Look; stage: Stage }) {
  const t = texts(said);
  return (
    <div className="own">
      <Band className="plain last" field={colours.field} ink={colours.ink}>
        {t.why ? <div className="in">{t.why}</div> : null}
        {t.title ? <div className="told">{t.title}{t.problem}{t.choice}</div> : null}
        {stage.rest.map((m) => <Pic key={m.src} lang={said.lang} m={m} say sizes="100vw" />)}
        <Fin t={t} />
      </Band>
      {viewer(said.lang)}
    </div>
  );
}

// Year, tools and what GitHub knows, as sentences.
function Facts({ project, lang, role, year, live }: { project: Project; lang: Locale; role?: string; year?: string; live?: Live }) {
  const tools = project.stack ?? project.technologies.slice(0, 5);
  const sv = lang === "sv";
  const release = live?.release;
  return (
    <section className="facts">
      <h2 className={role ? "title" : "vh"}>{role ? words.role[lang] : words.facts[lang]}</h2>
      <div>
        {role ? <p>{role}</p> : null}
        <p>
          {year ? (sv ? `Började ${year}. ` : `Started in ${year}. `) : ""}
          {tools.length ? `${sv ? "Byggt med" : "Built with"} ${list(tools.map((t) => plain(t, lang)), lang)}.` : ""}
          {live ? (
            <>
              {" "}
              {live.archived ? (sv ? "Koden är arkiverad, senast ändrad " : "The code is archived, last changed on ") : sv ? "Koden ändrades senast " : "The code was last changed on "}
              <time dateTime={live.updated}>{day(live.updated, lang)}</time>.
              {release ? (
                <>
                  {sv ? " Senaste versionen är " : " The latest release is "}
                  <a href={release.url} rel="noopener noreferrer" target="_blank">{release.name}</a>
                  {sv ? ", från " : ", from "}
                  <time dateTime={release.date}>{day(release.date, lang)}</time>.
                </>
              ) : null}
            </>
          ) : null}
        </p>
      </div>
    </section>
  );
}

function More({ project, lang }: { project: Project; lang: Locale }) {
  const parts: { title?: string; text?: string; items?: string[] }[] = [
    { text: old(project, "detailedDescription", lang) },
    { title: words.features[lang], items: oldList(project, "features", lang) },
    { title: words.services[lang], items: project.microservices?.map((m) => plain(`${m.name}: ${(lang === "sv" && m.descriptionSv) || m.description}`, lang)) },
    { title: words.challenges[lang], items: oldList(project, "challenges", lang) },
    { title: words.solution[lang], text: old(project, "solution", lang) },
    { title: words.outcome[lang], text: project.result ? undefined : old(project, "outcome", lang) },
  ].filter((p) => p.text || p.items?.length);
  if (!parts.length) return null;
  return (
    <details className="more">
      <summary>{words.more[lang]}</summary>
      <div>
        {parts.map((p, i) => (
          <section key={i}>
            {p.title ? <h3>{p.title}</h3> : null}
            {p.text ? <p>{p.text}</p> : null}
            {p.items?.length ? <ul>{p.items.map((t) => <li key={t}>{t}</li>)}</ul> : null}
          </section>
        ))}
      </div>
    </details>
  );
}
