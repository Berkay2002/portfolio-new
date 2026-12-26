// bun lib/site/quiet-check.tsx: the thesis figures on the page are the ones in the data, every huge word on the quiet pages can
// be read, and the search answers every question /ask is made of.
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";

import { GET } from "@/app/api/ask/docs/route";
import { find } from "@/components/ask/find";
import { questions } from "@/components/ask/questions";
import { families } from "@/components/paper/benchmark";
import { changes, Slope } from "@/components/paper/slope";
import type { AskDoc } from "@/lib/ask/search";
import { whenAgenticWorkflowsPaper } from "@/lib/data/when-agentic-workflows-paper";
import { contrast } from "./colour";
import { homeLook, look } from "./fields";
import { askLook, lostLook, paperLook, paperPages, photoLook, playLook } from "./quiet";

// The chart: added up here in another way than in changes(), and compared with the text it draws.
const { mainResults } = whenAgenticWorkflowsPaper.benchmark;
const sums: Record<string, Record<string, [number, number]>> = {};
for (const r of mainResults) {
  const s = ((sums[r.model] ??= {})[r.strategy] ??= [0, 0]);
  s[0] += r.passRate;
  s[1]++;
}
const chart = renderToStaticMarkup(<Slope label="" left="" note="" right="" rows={changes(mainResults)} />);
const drawn = [...chart.matchAll(/<p[^>]*><b>(\d+) %<\/b> ([^<]+)<\/p>/g)].map((m) => [m[2], +m[1]!] as const);
const starts = [...chart.matchAll(/class="slope-from"[^>]*>(\d+) %</g)].map((m) => +m[1]!);
assert.equal(drawn.length, 3);
const average = (model: string, strategy: string) => { const [sum, n] = sums[model]![strategy]!; assert.equal(n, 3); return Math.round(sum / n); };
for (const [model, shown] of drawn) assert.equal(shown, average(model!, "P&E"), `${model}, several agents`);
assert.deepEqual(starts.toSorted(), drawn.map(([model]) => average(model!, "ReAct")).toSorted(), "one agent");

// The kinds of task come from the thesis's own table, which is not in the data: together they must give the same total.
const total = mainResults.reduce((a, r) => a + r.passRate, 0) / mainResults.length;
assert.equal(families.reduce((a, f) => a + f.n, 0), 52);
assert.ok(Math.abs(families.reduce((a, f) => a + f.n * f.pass, 0) / 52 - total) < 0.1);

// The words. `before` is the colour above the wave, for words that stand on both while it rises. Where the wave starts above the word
// (quiet.css) there is only its own.
const papers = Object.keys(paperPages).map(paperLook);
const words: [string, string, string, string?][] = [
  ["Ask", askLook.word, askLook.field],
  ["Photography", photoLook.word, photoLook.field],
  ["Playground", playLook.word, playLook.field],
  ["Ignition Lab", playLook.deep, look("ignition-lab").field],
  ["280 ms", look("fasttalk").word, look("fasttalk").field],
  ["404 on blush", lostLook.word, lostLook.field],
  ["404 on green", homeLook.word, homeLook.field], // the foot's word too
  ...Object.values(paperPages).map((p, i) => [p.lines.join(" "), papers[i]!.word, papers[i]!.field] as [string, string, string]),
];
for (const [name, word, own, before] of words) {
  const on = [own, before].filter((c) => c !== undefined).map((c) => contrast(word, c));
  console.log(name.padEnd(28), word, on.map((n) => n.toFixed(1)).join(" and "));
  assert.ok(on.every((n) => n >= 3), name);
}
const docs: AskDoc[] = await GET().json();
for (const { ask, first } of questions)
  for (const text of Object.values(ask)) {
    const hits = find(docs, text.replace("|", " ")).hits.map((h) => h.doc.id);
    assert.ok(hits.length < 8 && first.split(" ").includes(hits[0]!), `${text} finds ${hits}`);
  }

console.log("quiet: ok", drawn, starts);
// Half a word finds what begins with it, and a word that is already whole in a name or a technology is left alone.
const ids = (q: string) => find(docs, q).hits.map((h) => h.doc.id);
for (const [half, id] of [["ru", "vokko"], ["rus", "vokko"], ["fa", "fasttalk"], ["fast", "fasttalk"], ["vo", "vokko"], ["kl", "kliv"], ["geno", "genomlyst"], ["kommunc", "municipality-chatbot"], ["solsys", "solar-system"], ["made with rus", "vokko"]] as const) {
  console.log(half.padEnd(14), ids(half).join(" "));
  assert.ok(ids(half).includes(id), `${half} finds ${ids(half)}`);
}
assert.equal(find(docs, "python").begun, "");
// The pages come first by their own names, in both languages and from the beginning of them.
for (const [first, ...names] of [
  ["photography", "photography", "photogr", "fotografier", "fotogr", "foto", "fot", "photos", "bilder"],
  ["playground", "playground", "playgr", "lekplats", "lekpl"],
  ["papers", "papers", "pap", "uppsatser", "upps", "rapporter", "rapp"],
  ["contact", "contact", "cont", "kontakt", "kont"],
  ["cv", "cv", "CV", "resume"],
])
  for (const q of names) assert.equal(ids(q)[0], first, q);
