// "Ask the site" search: the index the server builds from the site's own data (lib/ask/docs.ts) and the
// scorer that runs over it, in the browser and again in the answer route. It never needs a model.

import type { Text } from "@/types";
import { intentOf, spelled } from "./intent";

export type AskDoc = {
  id: string;
  href: string;
  kind: "project" | "paper" | "page";
  title: { en: string; sv: string };
  summary: { en: string; sv: string };
  head: string; // title and stack words, space separated, unique
  body: string; // every other word, unique
  stack: string[]; // a project's technologies, each as its words, so "React Query" is a phrase and not two words
  notes?: Record<string, Text>; // for a technology in `stack`, the project's own sentence about what it does there
};

// `note` is set when the question names a technology: show it in place of the summary, so "Which projects use Rust?"
// says where Rust comes in.
// `answer`: the text of this one answers the question by itself.
export type AskHit = { doc: AskDoc; score: number; note?: Text; answer?: true };

// Words that say nothing about which document a question is after, in both languages. "work" and "jobbat" stay:
// they point at Experience.
const STOP = new Set(
  "jag vi du whats whos wheres hows hi hey hello hej hejsan tja is in on at to he it do of an my me be or as by if so up we us no am a i the and for with has have had does did his him what which who where when how any anything are was were that this from into about there their them than then can could would should built build made make use uses used using project projects berkay orhan är på en av om de du ja vi så nu ut ha och med har hade vad vilka vilken vem var när hur som det den att för från till han hans honom ett några något projekt byggt gjort gjorde gjordes fungerar byggde använt använder använda används använde användes but not yes why you your yours our ours they she her its these those here been being will may might must get got come came tell show give more most much many some all also just only very over under between through without after before while because eller men inte kom kommer ni er ert era fram man mig dig sig min mitt mina din ditt dina sin sitt sina dem detta dessa denna där här också bara mer mest mycket många alla allt andra kan kunde ska skulle vill ville måste blev blir bli vara varit får fick få göra gör ger berätta visa finns fanns lite varför över mellan genom utan upp ner sedan än handla handlar handlade vilket ser look looking like best able kind wonder wondering whether start starting large undrar behöver hjälp now know knows known knew good great well expert proficient familiar fluent skilled speak speaks speaking say says tell think want wants need needs try tried really ever still currently please thanks help find learn learned learnt känner känna till vet veta kunna kunnat kunnig kunniga bra duktig duktiga expert van erfaren talar tala pratar säger säga tycker någonsin fortfarande verkligen snälla tack hitta hittar lärt lära behärskar"
    .split(" ")
);

// What a stranger asks about him or the day, which no page answers. Alone in a question they find nothing: VoxelCraft's weather isn't
// the weather, but "weather" by itself still finds it.
const SMALL_TALK = /^(weather|väder|vädret|time|clock|klockan|tid|old|age|gammal|ålder|live|lives|bor|joke|skämt|news|nyheter|today|idag|dag|name|heter|cost|price|kostar|pris|swedish|svenska|english|engelska|turkish|turkiska)$/;
// These point at Experience when nothing else is asked about. "Has he worked with Docker?" is about Docker.
const PATH = /^(experiences?|erfarenhet(er)?|career|background)$/;

// A word typed without its accents finds the very word with them ("pokemon", "albyradet"), not the other way round, and only from six
// letters: many shorter ones are other words ("star" and "står", "later" and "låter").
const ACCENT = /[^\x00-\x7f]/;
const fold = (w: string) => w.normalize("NFD").replace(/\p{M}/gu, "");
for (const w of [...STOP]) if (w.length > 5) STOP.add(fold(w)); // "anvander" is filler too

export function words(text: string) {
  return text.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}+#.-]*[\p{L}\p{N}+#]|[\p{L}\p{N}]/gu) ?? [];
}

export function terms(question: string) {
  return [...new Set(words(question).filter((w) => w.length > 1 && !STOP.has(w)))]; // two letters keep "AI", "UI", "Go"
}

// Two words match when one is the other plus an English or Swedish ending, either way round ("voice" finds
// "voices", "working" finds "work", "modell" finds "modeller", "study" finds "studied"), never a longer word:
// "Java" not "JavaScript", "Bun" not "bundle". A two-letter word matches only itself, so "Go" doesn't find "Google".
const ENDINGS = new Set("s es ed d er ers ing ings ar arna en ens et na or n r e".split(" "));
// "work" is on nearly every page and in "Web Workers", so these find only a page that has the very word in its head: Experience.
const WORK = /^(work(s|ed|ing)?|jobb(a|ar|at)?|arbet(e|a|ar|at))$/;
const y = (w: string) => w.replace(/i(es|ed|er|ers)$/, "y$1"); // "studied" is "study" plus "ed"
const grows = (long: string, short: string) => short.length > 2 && long.startsWith(short) && ENDINGS.has(long.slice(short.length));
const VOTE = /^röst(a|ar|at|er|erna)$/; // in Fractured Crown people vote, so "röst" doesn't find it
export const matches = (word: string, term: string) => {
  if (word === term) return true;
  if (VOTE.test(word) !== VOTE.test(term)) return false;
  if (term.length > 5 && word.length === term.length && !ACCENT.test(term) && ACCENT.test(word) && fold(word) === term) return true;
  const [w, t] = [y(word), y(term)];
  return grows(w, t) || grows(t, w);
};

// One letter wrong, missing or too many, or two that changed places, counts as one.
function apart(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => i || j));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i]![j] = Math.min(d[i]![j]!, d[i - 2]![j - 2]! + 1);
    }
  return d[a.length]![b.length]!;
}

// A word that no page has and none begins with is put right when one word, and only one kind of word, is close to it: "langraph" is LangGraph,
// "utbildnig" utbildning. In a short word only a letter that is missing or two that changed places count ("skils", "ruts"), because "Java" is not a bad "lava".
export function mend(docs: AskDoc[], question: string) {
  const strange = terms(question).filter((w) => w.length > 3 && !/\d/.test(w) && !docs.some((d) => `${d.head} ${d.body}`.split(" ").some((x) => x.startsWith(w) || matches(x, w))) && !spelled.some((x) => x.startsWith(w) || matches(x, w)));
  if (!strange.length) return question;
  const known = [...new Set([...spelled, ...docs.flatMap((d) => d.head.split(" "))])];
  let mended = question.toLowerCase();
  for (const w of strange) {
    const near = known
      .filter((k) => k[0] === w[0] && k.length > 3 && Math.abs(k.length - w.length) < 3)
      .map((k) => ({ k, n: apart(fold(k), fold(w)) }))
      .filter(({ k, n }) => (w.length < 6 ? n === 1 && (k.length > w.length || [...k].sort().join() === [...w].sort().join()) : n <= (w.length > 7 ? 2 : 1)))
      .sort((a, b) => a.n - b.n)[0];
    if (near) mended = mended.replace(w, near.k);
  }
  return mended;
}

// A head word counts three times. A word on more than half the pages ("API", "challenges") ranks but doesn't let a
// page in on its own when the question has a rarer word too: "AudioWorklet API" finds FastTalk, not every API. The
// pages with every rarer word come first and alone ("Web Audio API" is the page with both "web" and "audio"); only
// when no page has them all does any one of them let a page in.
//
// A run of two or more question words that names a technology ("React Query", "Edge Functions", "Google Gemini")
// lets in only the projects built with it, longest run first, so "React Query" isn't every React project.
//
// A long question shares some ordinary word with almost every page. With more than three terms, a page has to match
// in its title or stack, or match half the terms, and score at least 70 percent of the best one.
export function search(docs: AskDoc[], question: string, limit = 5): AskHit[] {
  question = mend(docs, question);
  const ws = words(question);
  const all = terms(question);
  const about = !/\b(speaks?|talar?|pratar?)\b/.test(question.toLowerCase()) && intentOf(question, all.filter((w) => !/^(project|projects|projekt|projektet)$/.test(w)));
  if (about) {
    const say = [about.first, ...about.more].flatMap((id) => docs.find((d) => d.id === id) ?? []);
    if (say[0]?.id === about.first) return say.slice(0, limit).map((doc, i) => ({ doc, score: say.length - i, ...(i ? {} : { answer: true as const }) }));
  }
  const subject = all.filter((w) => !WORK.test(w) && !PATH.test(w));
  // A question of four or five terms keeps the way to Experience, unless it is about something no page has ("Kubernetes in production").
  const known = (q: string) => docs.some((d) => `${d.head} ${d.body}`.split(" ").some((w) => matches(w, q)));
  const qs = subject.length > 0 && (subject.length <= 3 || (subject.length <= 5 && !subject.every(known))) ? subject : all;
  // "Which projects are from 2025?" asks for projects and "Which papers…?" for papers, so the other kinds stay out;
  // "What projects has he made?" names nothing else, so it lists them all.
  const asked = ws.some((w) => /^projekt(en)?$|^projects?$/.test(w)) ? "project" : ws.some((w) => /^papers?$|^rapport(er|en|erna)?$|^uppsats(en)?$|^thesis$/.test(w)) ? "paper" : null;
  const kind = asked ? docs.filter((d) => d.kind === asked || (asked === "paper" && d.id === "papers")) : docs;
  if (subject.length === 0 && qs.length > 0 && !asked) return docs.filter((d) => d.id === "experience").map((doc) => ({ doc, score: 1 }));
  if (subject.length === 0) {
    // "Who uses what you have built?" is ordinary words only, and there is a page for it.
    const who = ws.some((w) => /^(who|vem|vilka)$/.test(w)) && ws.some((w) => /^(use[sd]?|använde?r?|används)$/.test(w));
    return (asked ? kind : who ? docs.filter((d) => d.id === "users") : []).slice(0, limit).map((doc) => ({ doc, score: 0 }));
  }
  if (!asked && ws.length > 1 && qs.every((q) => SMALL_TALK.test(q))) return [];
  if (ws.some((w) => /^(speaks?|talar?|pratar?)$/.test(w)) && qs.every((q) => SMALL_TALK.test(q) || /^(languages?|språk)$/.test(q))) return []; // which he speaks stands nowhere
  const uses = (d: AskDoc, run: string) => d.stack.some((s) => ` ${s} `.includes(` ${run} `));
  const runs: string[] = [];
  for (let i = 0; i < ws.length - 1; i++)
    for (let j = ws.length; j > i + 1; j--) {
      const run = ws.slice(i, j).join(" ");
      if (docs.some((d) => uses(d, run))) {
        runs.push(run);
        i = j - 1;
        break;
      }
    }
  const built = runs.length ? kind.filter((d) => runs.every((r) => uses(d, r))) : [];
  const split = (built.length ? built : kind).map((d) => ({ doc: d, head: d.head.split(" "), body: d.body.split(" ") }));
  const has = (ws: string[], q: string) => ws.some((w) => (WORK.test(q) ? w === q : matches(w, q)));
  const inBody = (d: (typeof split)[number], q: string) => !WORK.test(q) && has(d.body, q);
  const found = (d: (typeof split)[number], q: string) => has(d.head, q) || inBody(d, q);
  const df = qs.map((q) => split.filter((d) => found(d, q)).length);
  const idf = df.map((n) => (n ? Math.log(1 + docs.length / n) : 0));
  const rare = df.map((n) => n > 0 && n <= docs.length / 2);
  const rq = qs.filter((_, i) => rare[i]);
  const every = split.filter((d) => rq.every((q) => found(d, q)));
  // A word that no page has may be what the question is about ("Kubernetes"), so then the rest has to be more than a passing word.
  const strict = qs.length <= 5 && df.includes(0);
  const strong = (d: (typeof split)[number]) => strict ? qs.some((q) => has(d.head, q)) : qs.length <= 3 || qs.some((q) => has(d.head, q)) || qs.filter((q) => inBody(d, q)).length >= qs.length / 2;
  const hits = (rq.length === 0 ? split : every.length ? every : split.filter((d) => rq.some((q) => found(d, q))))
    .filter(strong)
    .map((d) => {
      const tech = Object.keys(d.doc.notes ?? {}).find((t) => runs.includes(t) || qs.includes(t));
      return {
        doc: d.doc,
        score: qs.reduce((sum, q, i) => sum + idf[i]! * (has(d.head, q) ? 3 : inBody(d, q) ? 1 : 0), 0),
        note: tech ? d.doc.notes![tech] : undefined,
      };
    })
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score);
  return (qs.length > 3 ? hits.filter((h) => h.score >= hits[0]!.score * 0.7) : hits).slice(0, limit);
}
