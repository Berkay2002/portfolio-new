import type { Metadata } from "next";
import Link from "next/link";
import "../quiet.css";
import "./papers.css";

import { changes, Slope, slopeCopy } from "@/components/paper/slope";
import { Colours } from "@/components/site/colours";
import { Foot } from "@/components/site/foot";
import { Pour } from "@/components/site/pour";
import { Word } from "@/components/site/word";
import { papers } from "@/lib/data/papers";
import { look } from "@/lib/site/fields";
import { to } from "@/lib/site/i18n";
import { pageMeta } from "@/lib/site/meta";
import { paperLook, paperPages } from "@/lib/site/quiet";
import type { Locale } from "@/types";

const copy = {
  title: { en: "Papers", sv: "Rapporter" },
  description: { en: "Berkay Orhan’s master’s thesis at Ericsson and the papers from his projects.", sv: "Berkay Orhans examensarbete på Ericsson och rapporterna från hans projekt." },
  thesis: { en: "Master’s thesis at Ericsson", sv: "Examensarbete på Ericsson" },
  project: { en: "Project paper", sv: "Projektrapport" },
  with: { en: "with", sv: "med" },
  read: { en: "Read the thesis", sv: "Läs uppsatsen" },
  paper: { en: "Read the paper", sv: "Läs rapporten" },
  pdf: { en: "PDF", sv: "PDF" },
  chart: { en: "Tasks solved, on average over three ways to instruct each model", sv: "Lösta uppgifter, i snitt över tre sätt att instruera varje modell" },
};

export async function generateMetadata({ params }: PageProps<"/[lang]/papers">): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  return pageMeta({ lang, path: "/papers", title: copy.title[lang], description: copy.description[lang] });
}

export default async function Papers({ params }: PageProps<"/[lang]/papers">) {
  const lang = (await params).lang as Locale;
  const looks = papers.map((p) => paperLook(p.id));
  const [thesis, ...rest] = papers;
  const chart = look("thesis"); // the colours of its project
  const rows = changes(thesis.paper.benchmark.mainResults);
  return (
    <main id="main">
      <Colours look={looks[0]!} />
      <h1 className="vh">{copy.title[lang]}</h1>
      <section className="pp">
        <Word as="h2" lines={paperPages[thesis.id]!.lines} tall={2.15} wide={6.4} />
        <div className="pp-text">
          <p className="pp-kind">
            {copy.thesis[lang]}, {thesis.year}
          </p>
          <div>
            <p className="pp-found">{paperPages[thesis.id]!.found[lang]}</p>
            <p className="pp-more">{paperPages[thesis.id]!.more[lang]}</p>
          </div>
          <p className="pp-links">
            <Link className="go" href={to(lang, `/papers/${thesis.id}`)} prefetch={false}>{copy.read[lang]}</Link>
            <a className="link" href={thesis.paper.pdfUrl}>{copy.pdf[lang]}</a>
          </p>
        </div>
      </section>
      <Pour before={looks[0]!.field} className="pp pp-chart" look={chart} seed="slope">
        <Slope label={`${copy.chart[lang]}. ${rows.map((r) => `${r.model}: ${Math.round(r.from)} %, ${Math.round(r.to)} %`).join(". ")}`} left={slopeCopy.left[lang]} note={copy.chart[lang]} right={slopeCopy.right[lang]} rows={rows} />
      </Pour>
      {rest.map((p, i) => (
        <Pour before={i ? looks[i]!.field : chart.field} className="pp" key={p.id} look={looks[i + 1]!} seed={p.id}>
          <Word as="h2" lines={paperPages[p.id]!.lines} tall={2.5} wide={4.9} />
          <div className="pp-text">
            <p className="pp-kind">
              {copy.project[lang]}, {p.year}
              {p.paper.authors.length > 1 ? `, ${copy.with[lang]} ${p.paper.authors.slice(1).join(", ")}` : ""}
            </p>
            <div>
              <p className="pp-found">{paperPages[p.id]!.found[lang]}</p>
              <p className="pp-more">{paperPages[p.id]!.more[lang]}</p>
            </div>
            <p className="pp-links">
              <Link className="link" href={to(lang, `/papers/${p.id}`)} prefetch={false}>{copy.paper[lang]}</Link>
              <a className="link" href={p.paper.pdfUrl}>{copy.pdf[lang]}</a>
            </p>
          </div>
        </Pour>
      ))}
      <Foot before={looks.at(-1)!.field} lang={lang} />
    </main>
  );
}
