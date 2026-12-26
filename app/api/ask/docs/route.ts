import { askDocs } from "@/lib/ask/docs";
import { projects } from "@/lib/data/portfolio-data";
import { fieldOf, nameOf } from "@/lib/site/fields";
import { paperPages } from "@/lib/site/quiet";

// The index the search on /ask runs over, in a file of its own so the page stays light. Made at build time.
// Each document also gets what its result shows: the short name, one line and, for a project, its colour and technologies.
// A project's Swedish name is searched too.
export const dynamic = "force-static";

const shown = new Map<string, object>([
  ...projects.map((p) => [p.id, { name: { en: nameOf(p, "en"), sv: nameOf(p, "sv") }, line: p.summary, field: fieldOf(p), tech: p.technologies }] as const),
  ...Object.entries(paperPages).map(([id, p]) => [`paper-${id}`, { name: { en: p.lines.join(" "), sv: p.lines.join(" ") }, line: p.found }] as const),
]);
const swedish = new Map(projects.map((p) => [p.id, p.nameSv?.toLowerCase()]));

export const GET = () => Response.json(askDocs.map((d) => ({ ...d, head: [d.head, swedish.get(d.id)].filter(Boolean).join(" "), ...shown.get(d.id) })));
