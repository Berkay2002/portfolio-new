import Link from "next/link";

import { FootLinks } from "@/components/site/foot";
import { Pour } from "@/components/site/pour";
import { Word } from "@/components/site/word";
import { look, wordOf } from "@/lib/site/fields";
import { to } from "@/lib/site/i18n";
import type { Locale, Project } from "@/types";
import { words } from "./copy";

// The next project's colour rises around its word.
export function Next({ project, before, lang }: { project: Project; before: string; lang: Locale }) {
  const colours = look(project.id);
  return (
    <Pour as="footer" before={before} className="foot next" id="foot" look={colours} seed={project.id}>
      <Link className="round-word" data-flood={colours.field} href={to(lang, `/projects/${project.id}`)} prefetch={false}>
        <Word as="p" lines={wordOf(project, lang)} tall={2.2} wide={5.4} />
        <span className="link">{words.next[lang]}</span>
      </Link>
      <Link className="link" href={to(lang, "/projects")} prefetch={false}>{words.all[lang]}</Link>
      <FootLinks lang={lang} />
    </Pour>
  );
}
