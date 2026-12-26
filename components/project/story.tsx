import { Pour, shore } from "@/components/site/pour";
import type { Live } from "@/lib/live";
import type { Look } from "@/lib/site/fields";
import type { Locale, Project } from "@/types";
import { opening, type Stage } from "./content";
import { day, list, old, oldList, plain, words } from "./copy";
import { Evening, Fin, type Kind } from "./own/ends";
import { Band, Pic } from "./own/parts";
import { Gallery } from "./gallery";
import { Larder, sketch } from "./sketch";
import { Viewer } from "./viewer";

type Props = { project: Project; lang: Locale; colours: Look; stage: Stage; live?: Live; year?: string };

// The texts of a page, each ready to be placed. A missing one is undefined.
export function texts({ project, lang, live, year }: Omit<Props, "colours" | "stage">) {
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

// Everything after the first screen, on the project's pale colour: large words, pictures and calm reading by turns. The last picture
// stands at the end, edge to edge, and the next project rises over it.
export function Story(props: Props) {
  const { project, lang, colours, stage } = props;
  const t = texts(props);
  const rest = [...stage.rest];
  const end = rest.pop();
  const pale = { ...colours, field: colours.pale, ink: colours.deep };
  return (
    <Pour before={colours.field} className="story" look={pale} seed={`${project.id} pale`}>
      {t.why ? <section>{t.why}</section> : null}
      {t.title ? <section className="decision">{t.title}{t.problem}{t.choice}</section> : null}
      {rest.length || stage.swap ? <Gallery cover={stage.swap ? stage.wide : undefined} lang={lang} media={rest} phone={stage.swap ? stage.tall : undefined} /> : null}
      <Fin kind="turned" t={t} />
      {end ? <div className="shored"><Pic className="lastly" lang={lang} m={end} sizes="(min-width: 760px) 100vw, 180vw" /><svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 1000 100"><path d={shore(`${project.id} last`).replace("M0 101", "M0 -1").replace("V101Z", "V-1Z")} /></svg></div> : null}
      {rest.length || stage.swap ? viewer(lang) : null}
    </Pour>
  );
}

// How the short pages end: with their drawing, or with a shape of their own when the drawing came first.
const ends: Record<string, { kind: Kind; shape?: React.ReactNode } | undefined> = {
  retrofy: { kind: "split", shape: <Evening /> },
  snapgredient: { kind: "turned", shape: <Larder /> },
};

// A small project: one short page in its own strong colour, from the word to the next project, with a drawing instead of a first picture.
export function Short(props: Props) {
  const { lang, project } = props, t = texts(props), drawn = sketch(project.id, props.colours, lang), end = ends[project.id];
  const wide = props.stage.rest.filter((m) => m.screen !== "phone"), phones = props.stage.rest.filter((m) => m.screen === "phone");
  return (
    <div className="own"><Band className="short last" field={props.colours.field} ink={props.colours.ink}>
      {drawn?.first ? drawn.picture : null}
      {t.why ? <div className="in">{t.why}</div> : null}
      {drawn && !drawn.first && end?.shape ? drawn.picture : null}
      {wide.map((m) => <Pic className="if-wide" key={m.src} lang={lang} m={m} say />)}
      {phones.length ? <div className={`hands ${wide.length ? "if-narrow" : ""}`}>{phones.toReversed().map((m) => <Pic key={m.src} lang={lang} m={m} say sizes="(min-width: 760px) 34vw, 78vw" />)}</div> : null}
      {t.title ? <div className="told">{t.title}{t.problem}{t.choice}</div> : null}
      <Fin kind={end?.kind} t={t}>{end?.shape ?? (drawn ? <div className="floor" style={{ background: drawn.floor }}>{drawn.picture}</div> : null)}</Fin>
      {props.stage.rest.length ? viewer(lang) : null}
    </Band></div>
  );
}
export const lastOf = (id: string, c: Look) => (ends[id]?.shape ? undefined : sketch(id, c, "en")?.floor) ?? c.field;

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
