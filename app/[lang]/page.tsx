import type { Metadata } from "next";

import { Names } from "@/components/list/names";
import { Colours } from "@/components/site/colours";
import { Hello } from "@/components/start/hello";
import { Opening, stops } from "@/components/start/opening";
import { personalInfo } from "@/lib/data/portfolio-data";
import { fieldOf, homeLook, sequence } from "@/lib/site/fields";
import { pageMeta } from "@/lib/site/meta";
import type { Locale } from "@/types";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  return pageMeta({
    lang,
    path: "/",
    title: lang === "sv" ? "Berkay Orhan, mjukvaruutvecklare" : "Berkay Orhan, software developer",
    description: lang === "sv" ? "Berkay Orhan är mjukvaruutvecklare på Ericsson i Linköping. Här finns en film, en V8-motor i webbläsaren, appar och forskning som han har gjort." : personalInfo.bio,
  });
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const lang = (await params).lang as Locale;
  const shown = stops.map((id) => sequence.find((p) => p.id === id)!);
  const rest = sequence.filter((p) => p.entry === "page" && !shown.includes(p));
  return (
    <main id="main">
      <Colours look={homeLook} />
      <Opening lang={lang} />
      <Names after={fieldOf(shown.at(-1)!)} before={fieldOf(shown.at(-1)!)} lang={lang} more={lang === "sv" ? "Alla projekt" : "Every project"} projects={rest} />
      <Hello before={fieldOf(rest.at(-1)!)} lang={lang} />
    </main>
  );
}
