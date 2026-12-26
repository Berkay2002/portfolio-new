// bun lib/site/check.ts: every project's colours can be read, on its page and in the list, no wave is cut off at the top, and every
// page has its sharing picture in both languages. No two animations share a name: the styles of a page stay when one goes on to the next.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import sitemap from "../../app/sitemap";
import { shore } from "../../components/site/pour";
import { projects } from "../data/portfolio-data";
import { contrast } from "./colour";
import { homeLook, look } from "./fields";
import { shareOf } from "./meta";
import { opens } from "./quiet";

let bad = 0;
for (const [id, l] of [["home", homeLook], ...projects.map((p) => [p.id, look(p.id)] as const)] as const) {
  const [text, word] = [contrast(l.ink, l.field), contrast(l.word, l.field)];
  const ok = text >= 4.5 && word >= 3;
  if (!ok) bad++;
  console.log(ok ? "ok " : "BAD", id.padEnd(22), l.field, "text", l.ink, text.toFixed(1), "word", l.word, word.toFixed(1));
}

// The wave: no crest reaches the top of its drawing, for any seed; and while the swells go down as the liquid comes up, the highest one
// stays inside its part of the page, which cuts what is above it.
const crest = (seed: string) => Math.min(...[...shore(seed).matchAll(/C[\d.-]+ ([\d.-]+) [\d.-]+ ([\d.-]+) [\d.-]+ ([\d.-]+)/g)].flatMap((m) => m.slice(1).map(Number)));
const seeds = ["names", "years", "foot", "sky", ...projects.map((p) => p.id), ...Array.from({ length: 5000 }, (_, i) => `seed ${i}`)];
const top = Math.min(...seeds.map(crest));
const css = readFileSync(new URL("../../app/site.css", import.meta.url), "utf8");
const read = (r: RegExp) => Number(r.exec(css)![1]);
const [inset, from, to] = [read(/\.liquid \{[^}]*var\(--shore\) \* ([\d.]+)/), read(/settle \{ from \{ transform: scaleY\(([\d.]+)/), read(/settle \{.*to \{ transform: scaleY\(([\d.]+)/)];
const RISE = 0.6; // the shortest way a liquid rises, in heights of its wave: the foot of the quiet pages on a phone
const room = Math.min(...Array.from({ length: 101 }, (_, i) => i / 100).map((p) => inset + (1 - p) * RISE - ((100 - top) / 100) * (from + (to - from) * p)));
const together = /\.liquid svg \{[^}]*animation-range: inherit/.test(css);
const whole = top >= 5 && room > 0.02 && together;
if (!whole) bad++;
console.log(whole ? "ok " : "BAD", "wave".padEnd(22), "highest crest at", top.toFixed(1), "of 100, room above it", room.toFixed(2), together ? "" : "and it does not settle with the liquid");
const unshared = sitemap().map(({ url }) => new URL(url).pathname).map((p) => (/^\/sv(\/|$)/.test(p) ? shareOf("sv", p.slice(3) || "/") : shareOf("en", p))).filter((f) => !existsSync(new URL(`../../public${f}`, import.meta.url)));
bad += unshared.length;
console.log(unshared.length ? "BAD" : "ok ", "sharing pictures".padEnd(22), unshared.length ? `missing: ${unshared.join(" ")}` : "all there");
const dead = sitemap().map(({ url }) => new URL(url).pathname.replace(/^\/sv(?=\/|$)/, "") || "/").filter((p) => !opens[p]);
bad += dead.length;
console.log(dead.length ? "BAD" : "ok ", "colour at the press".padEnd(22), dead.length ? `missing: ${dead.join(" ")}` : "every page has one");
const root = new URL("../..", import.meta.url).pathname;
const sheets = ["app", "components"].flatMap((d) => readdirSync(root + d, { recursive: true, encoding: "utf8" }).map((f) => `${root}${d}/${f}`)).filter((f) => f.endsWith(".css"));
const moves = sheets.flatMap((f) => [...readFileSync(f, "utf8").matchAll(/@keyframes ([\w-]+)/g)].map((m) => m[1]!));
const twice = moves.filter((m, i) => moves.indexOf(m) !== i);
bad += twice.length;
console.log(twice.length ? "BAD" : "ok ", "names of animations".padEnd(22), twice.length ? `twice: ${twice.join(" ")}` : `${moves.length}, all different`);
// A property with @property keeps its type when the visitor goes on by a click, so its name belongs to one sheet, or another sheet's value turns invalid.
const typed = sheets.flatMap((f) => [...readFileSync(f, "utf8").matchAll(/@property (--[\w-]+)/g)].map((m) => [m[1]!, f] as const));
const mixed = typed.flatMap(([name, f]) => sheets.filter((g) => g !== f && new RegExp(`${name}\\s*:`).test(readFileSync(g, "utf8"))).map((g) => `${name} of ${f.slice(root.length)} is set in ${g.slice(root.length)}`));
bad += mixed.length;
console.log(mixed.length ? "BAD" : "ok ", "typed properties".padEnd(22), mixed.length ? mixed.join("; ") : `${typed.length}, each in its own sheet`);
if (bad) process.exit(1);
