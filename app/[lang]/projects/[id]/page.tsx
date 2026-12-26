import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { finder, links, pictures, stage } from "@/components/project/content";
import { Lead } from "@/components/project/lead";
import { Ways } from "@/components/project/links";
import { Next } from "@/components/project/next";
import { owns } from "@/components/project/own";
import { lastOf, Short, Story } from "@/components/project/story";
import { Colours } from "@/components/site/colours";
import { projectMeta, projects } from "@/lib/data/portfolio-data";
import { liveFacts } from "@/lib/live";
import { look, nameOf } from "@/lib/site/fields";
import { to } from "@/lib/site/i18n";
import { pageMeta } from "@/lib/site/meta";
import type { Locale, Project } from "@/types";
import "@/components/project/project.css";
import "@/components/project/own.css";
import "@/components/project/ends.css";

export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ id: p.id }));

const find = (id: string) => projects.find((p) => p.id === id);

export async function generateMetadata({ params }: PageProps<"/[lang]/projects/[id]">): Promise<Metadata> {
  const { lang, id } = await params;
  const p = find(id);
  if (!p) return {};
  return pageMeta({ lang: lang as Locale, path: `/projects/${id}`, title: nameOf(p, lang as Locale), description: p.summary[lang as Locale] });
}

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

export default async function ProjectPage({ params }: PageProps<"/[lang]/projects/[id]">) {
  const { lang: l, id } = await params;
  const lang = l as Locale;
  const project = find(id);
  if (!project) notFound();
  const live = (await liveFacts())[id];
  const colours = look(id);
  const shown = stage(project);
  const own = owns[id];
  const bare = !own && shown.lead === "bare";
  const said = { project, lang, live, year: projectMeta[id]?.year?.toString() };
  return (
    <main id="main">
      <Colours look={colours} />
      <script dangerouslySetInnerHTML={{ __html: JSON.stringify(structured(project, lang)).replace(/</g, "\\u003c") }} type="application/ld+json" />
      <Lead lang={lang} project={project} stage={shown}>
        <p className="sum">{project.summary[lang]}</p>
        <Ways lang={lang} project={project} />
      </Lead>
      {own ? own.page(said, finder(project, shown)) : bare ? <Short colours={colours} stage={shown} {...said} /> : <Story colours={colours} stage={shown} {...said} />}
      <Next before={own ? own.last : bare ? lastOf(id, colours) : colours.pale} lang={lang} project={colours.next} />
    </main>
  );
}
