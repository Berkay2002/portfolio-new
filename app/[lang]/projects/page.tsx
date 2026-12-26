import type { Metadata } from "next";

import { Names } from "@/components/list/names";
import { Years } from "@/components/list/years";
import { Colours } from "@/components/site/colours";
import { FootLinks } from "@/components/site/foot";
import { Pour } from "@/components/site/pour";
import { fieldOf, homeLook, look, sequence } from "@/lib/site/fields";
import { pageMeta } from "@/lib/site/meta";
import type { Locale } from "@/types";

export async function generateMetadata({ params }: PageProps<"/[lang]/projects">): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  return pageMeta({
    lang,
    path: "/projects",
    title: lang === "sv" ? "Projekt" : "Projects",
    description: lang === "sv" ? "Allt Berkay Orhan har byggt: en film, sajter åt kunder, egna appar, spel och forskning." : "Everything Berkay Orhan has built: a film, sites for clients, his own apps, games and research.",
  });
}

export default async function Projects({ params }: PageProps<"/[lang]/projects">) {
  const lang = (await params).lang as Locale;
  const main = sequence.filter((p) => p.entry === "page");
  return (
    <main id="main">
      <Colours look={look(main[0]!.id)} />
      <h1 className="vh">{lang === "sv" ? "Projekt" : "Projects"}</h1>
      <Names before={homeLook.word} lang={lang} projects={main} />
      <Pour before={fieldOf(main.at(-1)!)} look={homeLook} seed="years">
        <Years lang={lang} />
        <FootLinks lang={lang} />
      </Pour>
    </main>
  );
}
