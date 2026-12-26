import Link from "next/link";

import { nameOf } from "@/lib/site/fields";
import type { Locale, Project } from "@/types";
import { links, type Out } from "./content";
import { words } from "./copy";
import { Try } from "./try";

// Sites that allow being shown inside another page and work there on a phone. Checked by hand on 26 December 2026.
const playable = new Set(["ignition-lab", "stackkit"]);

function Way({ out, className }: { out: Out; className: string }) {
  if (out.inside) return <Link className={className} href={out.href} prefetch={false}>{out.label}</Link>;
  return <a className={className} href={out.href} rel="noopener noreferrer" target="_blank">{out.label}</a>;
}

// One main button, the rest quiet.
export function Ways({ project, lang }: { project: Project; lang: Locale }) {
  const [first, ...rest] = links(project, lang);
  if (!first) return null;
  return (
    <nav aria-label={words.links[lang]} className="ways">
      {playable.has(project.id) ? <Try close={words.close[lang]} href={first.href} label={first.label} name={nameOf(project, lang)} outside={words.outside[lang]} /> : <Way className="go" out={first} />}
      {rest.map((l) => <Way className="link" key={l.href} out={l} />)}
    </nav>
  );
}
