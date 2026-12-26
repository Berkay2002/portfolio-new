// Run with `bun lib/utils/latex-check.ts`: the papers' formulas, tables and lists come out whole.
import assert from "node:assert/strict";

import { papers } from "@/lib/data/papers";
import { renderLatex } from "./latex-helpers";

const html = (await Promise.all(papers.flatMap((p) => p.paper.sections.map((s) => renderLatex(s.content))))).join("\n");
assert.ok(html.includes('class="katex-display"')); // the equation is a formula of its own
assert.ok(!/katex-error|\\frac(?![^<]*<\/annotation>)|\\hline|@@\d/.test(html)); // nothing is left as code
assert.equal(html.match(/<tr>/g)!.length, 6); // AniMatch's weights: a heading and five rows
assert.ok(!/<li>\s*<\/li>/.test(html));
console.log("latex: ok");
