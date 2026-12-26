import Link from "next/link";

import { projectGroups, projectMeta } from "@/lib/data/portfolio-data";
import { apart, tones } from "@/lib/site/colour";
import { HOME, look, type Look, nameOf, paint, sequence } from "@/lib/site/fields";
import { to } from "@/lib/site/i18n";
import { em } from "@/lib/site/type";
import type { Locale, Project } from "@/types";
import { Find } from "./find";
import { whole } from "./whole";
import "./years.css";

const words = {
  title: { en: "Every project", sv: "Alla projekt" },
  find: { en: "Find a project", sv: "Hitta ett projekt" },
  none: { en: "Nothing by that name. Try a language or a tool, like Rust or React.", sv: "Inget med det namnet. Prova ett språk eller ett verktyg, som Rust eller React." },
};

// A project whose colour is nearly the page's own green wears its two colours the other way round, or its row would hardly show.
const band = (l: Look) => (apart(l.field, HOME) < 0.16 ? { ...l, ...tones(l.word), word: l.field } : l);

// What people look for by a word that is not in the name or the sentence.
const kinds: Record<string, string | undefined> = { "voxel-project": "game spel", "formula-racing": "game spel", "fractured-crown": "game spel", "perfect-six": "game spel" };
// The words of the longer texts, each once, for a search that finds nothing else.
const also = (p: Project, lang: Locale) => [...new Set([p.why?.[lang], (lang === "sv" && p.descriptionSv) || p.description].join(" ").toLowerCase().match(/[\p{L}\d+#]{4,}/gu))].join(" ");

// Everything he has made, by the year it began. The row you are at wears its own project's colours (years.css). What the search looks through lies in the page, so it works on what is there.
export function Years({ lang }: { lang: Locale }) {
  const years = [...new Set(sequence.map((p) => projectMeta[p.id]?.year ?? 2026))].sort((a, b) => b - a);
  return (
    <div className="years">
      <Find label={words.find[lang]} none={words.none[lang]} title={<h2 className="title" id="all">{words.title[lang]}</h2>}>
        {years.map((year) => (
          <section data-year="" key={year}>
            <h3>{year}</h3>
            <ul>
              {sequence.filter((p) => (projectMeta[p.id]?.year ?? 2026) === year).map((p) => (
                <li data-also={also(p, lang)} data-find={[year, p.name, p.nameSv, p.title, p.summary[lang].replace("spelar roll", ""), kinds[p.id], ...(p.stack ?? p.technologies), ...(projectMeta[p.id]?.tags ?? []), projectGroups.find((g) => g.id === p.group)!.title[lang]].join(" ")} key={p.id} style={{ ...paint(band(look(p.id))), "--em": em(nameOf(p, lang), 72).toFixed(2) } as React.CSSProperties}>
                  <Link href={to(lang, `/projects/${p.id}`)} prefetch={false}>
                    <b>{nameOf(p, lang)}</b>
                    <span>{whole(p.summary[lang])}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </Find>
    </div>
  );
}
