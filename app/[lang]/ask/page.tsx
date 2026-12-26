import type { Metadata } from "next";
import Link from "next/link";
import "../quiet.css";
import "./ask.css";

import { Ask, type AskCopy } from "@/components/ask/ask";
import { Line } from "@/components/ask/line";
import { Colours } from "@/components/site/colours";
import { Foot } from "@/components/site/foot";
import { email, socialLinks } from "@/lib/data/portfolio-data";
import { copy as site } from "@/lib/site/copy";
import { to } from "@/lib/site/i18n";
import { pageMeta } from "@/lib/site/meta";
import { askLook } from "@/lib/site/quiet";
import type { Locale } from "@/types";

const copy: Record<Locale, AskCopy & { title: string; description: string }> = {
  en: {
    title: "Ask the site",
    description: "Search Berkay Orhan’s projects, papers and work.",
    word: "Ask me",
    label: "Search the site",
    submit: "Search",
    clear: "Start over",
    waiting: "Reading what matches",
    one: "One place on the site",
    many: "# places on the site",
    more: "Read more",
    none: "The site doesn’t say. Try the name of a project, a tool or a year, or ask Berkay himself.",
    rate: "That was a lot of questions. The answers come back in an hour, and the search works all the time.",
  },
  sv: {
    title: "Fråga sajten",
    description: "Sök bland Berkay Orhans projekt, rapporter och jobb.",
    word: "Fråga",
    label: "Sök på sajten",
    submit: "Sök",
    clear: "Börja om",
    waiting: "Läser det som passar",
    one: "Ett ställe på sajten",
    many: "# ställen på sajten",
    more: "Läs mer",
    none: "Det står inget om det på sajten. Prova namnet på ett projekt, ett verktyg eller ett årtal, eller fråga Berkay själv.",
    rate: "Det var många frågor. Svaren kommer tillbaka om en timme, och sökningen fungerar hela tiden.",
  },
};

export async function generateMetadata({ params }: PageProps<"/[lang]/ask">): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  return pageMeta({ lang, path: "/ask", title: copy[lang].title, description: copy[lang].description });
}

export default async function AskPage({ params, searchParams }: PageProps<"/[lang]/ask">) {
  const lang = (await params).lang as Locale;
  const q = (await searchParams).q; // whoever comes with a question gets it in the page, and never sees the others first
  const { title, ...t } = copy[lang];
  return (
    <main id="main">
      <Colours look={askLook} />
      <h1 className="vh">{title}</h1>
      <div className="as">
        <Ask given={(typeof q === "string" ? q : "").slice(0, 200)} lang={lang} reach={{ email, ...socialLinks }} t={t} />
        <noscript>
          <style>{".as-form,.as-questions:not(.as-plain){display:none}"}</style>
          <ul className="as-questions as-plain">
            {site.rooms.slice(0, 4).map((r) => (
              <li key={r.path}><Link href={to(lang, r.path)}><Line text={r.name[lang]} /></Link></li>
            ))}
          </ul>
        </noscript>
      </div>
      <Foot before={askLook.field} lang={lang} />
    </main>
  );
}
