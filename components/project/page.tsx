import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Colours } from "@/components/site/colours";
import { projectMeta, projects } from "@/lib/data/portfolio-data";
import { liveFacts } from "@/lib/live";
import { look, nameOf } from "@/lib/site/fields";
import { to } from "@/lib/site/i18n";
import { pageMeta } from "@/lib/site/meta";
import type { Locale, Project } from "@/types";
import { finder, links, pictures, stage } from "./content";
import { Lead } from "./lead";
import { Ways } from "./links";
import { Next } from "./next";
import type { Find } from "./own/parts";
import { Plain, texts, viewer } from "./story";

// What the project pages in app/[lang]/projects/(one) are made of. Each has a file of its own there, so that it loads its own css and not that of all the others.
type Props = { params: Promise<{ lang: string }> };
type Body = (p: { find: Find; lang: Locale; t: ReturnType<typeof texts> }) => React.ReactNode;
type Art = (p: { lang: Locale }) => React.ReactNode;
type First = (p: { lang: Locale; children: React.ReactNode }) => React.ReactNode;

const find = (id: string) => projects.find((p) => p.id === id);

export const about = (id: string) => async ({ params }: Props): Promise<Metadata> => {
  const { lang } = await params;
  const p = find(id);
  if (!p) return {};
  return pageMeta({ lang: lang as Locale, path: `/projects/${id}`, title: nameOf(p, lang as Locale), description: p.summary[lang as Locale] });
};

function structured(p: Project, lang: Locale) {
  const out = links(p, lang).map((l) => l.href).filter((h) => h.startsWith("http"));
  const runs = p.group === "product" || p.group === "challenge";
  const { wide, tall } = pictures(p);
  const cover = wide ?? tall;
  const picture = cover?.kind === "film" ? cover.poster : cover?.src;
  return {
    "@context": "https://schema.org",
    "@type": runs ? "SoftwareApplication" : "CreativeWork",
    name: nameOf(p, lang),
    description: p.summary[lang],
    url: `https://berkay.se${to(lang, `/projects/${p.id}`)}`,
    inLanguage: lang,
    dateCreated: projectMeta[p.id]?.year?.toString(),
    creator: { "@id": "https://berkay.se/#person" },
    ...(picture && { image: `https://berkay.se${picture}` }),
    ...(out.length && { sameAs: out }),
  };
}

export const project = (id: string, own?: { Body: Body; last: string; First?: First; Art?: Art }) => async function ProjectPage({ params }: Props) {
  const lang = (await params).lang as Locale;
  const project = find(id);
  if (!project) notFound();
  const live = (await liveFacts())[id];
  const colours = look(id);
  const shown = stage(project, !!own?.Art);
  const said = { project, lang, live, year: projectMeta[id]?.year?.toString() };
  const top = <><p className="sum">{project.summary[lang]}</p><Ways lang={lang} project={project} /></>;
  return (
    <main id="main">
      <Colours look={colours} />
      <script dangerouslySetInnerHTML={{ __html: JSON.stringify(structured(project, lang)).replace(/</g, "\\u003c") }} type="application/ld+json" />
      {own?.First ? <own.First lang={lang}>{top}</own.First> : <Lead art={own?.Art ? <own.Art lang={lang} /> : undefined} lang={lang} project={project} stage={shown}>{top}</Lead>}
      {own ? <own.Body find={finder(project, shown)} lang={lang} t={texts(own.First ? { ...said, project: { ...project, role: undefined } } : said)} /> : <Plain colours={colours} stage={shown} {...said} />}
      {own ? viewer(lang) : null}
      <Next before={own ? own.last : colours.field} lang={lang} project={colours.next} />
    </main>
  );
};

// `Body` is composed by hand after the first screen, from a shape of the project itself, and `last` is the colour it ends in. `First` stands in for the first
// screen (The Meridian, which tells his role during the flight), and `Art` is the scene from the list when it stands in it.
export const own = (id: string, Body: Body, last: string, more?: { First?: First; Art?: Art }) => project(id, { Body, last, ...more });
