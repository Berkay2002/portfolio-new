import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import "katex/dist/katex.min.css";
import "../../quiet.css";
import "./paper.css";

import { Benchmark, Families } from "@/components/paper/benchmark";
import { Sections } from "@/components/paper/sections";
import { Colours } from "@/components/site/colours";
import { Foot } from "@/components/site/foot";
import { Pour } from "@/components/site/pour";
import { Word } from "@/components/site/word";
import { papers } from "@/lib/data/papers";
import { projects } from "@/lib/data/portfolio-data";
import { locales, to } from "@/lib/site/i18n";
import { pageMeta } from "@/lib/site/meta";
import { paperLook, paperPages } from "@/lib/site/quiet";
import { renderLatex } from "@/lib/utils/latex-helpers";
import type { Locale } from "@/types";

const copy = {
  thesis: { en: "Master’s thesis at Ericsson", sv: "Examensarbete på Ericsson" },
  project: { en: "Project paper", sv: "Projektrapport" },
  pdf: { en: "Download the PDF", sv: "Ladda ner PDF" },
  about: { en: "The project", sv: "Projektet" },
  abstract: { en: "Abstract", sv: "Sammanfattning" },
  sections: { en: "Contents", sv: "Innehåll" },
  english: { en: "", sv: "Rapporten är skriven på engelska." },
  and: { en: "and", sv: "och" },
};

export const dynamicParams = false;
export const generateStaticParams = () => locales.flatMap((lang) => papers.map((p) => ({ lang, id: p.id })));

const find = (id: string) => papers.find((p) => p.id === id);

export async function generateMetadata({ params }: PageProps<"/[lang]/papers/[id]">): Promise<Metadata> {
  const { lang, id } = await params;
  const entry = find(id);
  if (!entry) return {};
  return pageMeta({ lang: lang as Locale, path: `/papers/${id}`, title: entry.paper.title, description: `${paperPages[id]!.found[lang as Locale]} ${paperPages[id]!.more[lang as Locale]}` });
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z]+/g, "-");

export default async function Paper({ params }: PageProps<"/[lang]/papers/[id]">) {
  const { lang: l, id } = await params;
  const lang = l as Locale;
  const entry = find(id);
  if (!entry) notFound();
  const { paper } = entry;
  const look = paperLook(id);
  const pale = { ...look, field: look.pale, ink: look.deep, word: look.field };
  const [, rest] = paper.title.split(/:\s(.+)/);
  const texts = await Promise.all([paper.abstractContent, ...paper.sections.map((s) => s.content)].map(renderLatex));
  const sections = [copy.abstract[lang], ...paper.sections.map((s) => s.title)].map((title, i) => ({ id: slug(i ? title : "abstract"), title, html: texts[i]! }));
  const project = "project" in entry && projects.find((p) => p.id === entry.project);
  const thesis = "benchmark" in paper;
  return (
    <main id="main">
      <Colours look={look} />
      <header className="pa-head">
        <Word lines={paperPages[id]!.lines} tall={thesis ? 2.15 : 2.5} wide={thesis ? 6.4 : 4.9} />
        <div className="pa-facts">
          <div>
            <p className="pa-found">{paperPages[id]!.found[lang]}</p>
            <p className="pa-more">{paperPages[id]!.more[lang]}</p>
          </div>
          <div>
            <p className="pa-rest" lang="en">{rest}</p>
            <p>
              {thesis ? copy.thesis[lang] : copy.project[lang]}, {entry.year}
            </p>
            <p>{paper.authors.join(` ${copy.and[lang]} `)}</p>
            {copy.english[lang] ? <p>{copy.english[lang]}</p> : null}
            <p className="pa-links">
              <a className="go" download href={paper.pdfUrl}>{copy.pdf[lang]}</a>
              {project ? (
                <Link className="link" href={to(lang, `/projects/${project.id}`)} prefetch={false}>{copy.about[lang]}</Link>
              ) : null}
            </p>
          </div>
        </div>
      </header>
      {thesis ? <Benchmark data={paper.benchmark} lang={lang} /> : null}
      <Pour as="div" before={look.field} className="pa-pale" look={pale} seed={`${id}-text`}>
        {thesis ? <Families lang={lang} /> : null}
        <article lang="en">
          {sections.map((s, i) => (
            <section aria-labelledby={s.id} className={i ? "pa-part" : "pa-part pa-abstract"} key={s.id}>
              <h2 className="title" id={s.id} lang={i ? undefined : lang}>{s.title}</h2>
              <div className="pa-text" dangerouslySetInnerHTML={{ __html: s.html }} />
            </section>
          ))}
        </article>
        {sections.length > 5 ? <Sections items={sections.map((s) => ({ id: s.id, title: s.title }))} label={copy.sections[lang]} /> : null}
      </Pour>
      <Foot before={look.pale} lang={lang} />
    </main>
  );
}
