import { type AskDoc, matches, mend, search, terms, words } from "@/lib/ask/search";

type Doc = AskDoc & { name?: AskDoc["title"] };
// The pages that hold no text of their own, under every name a visitor may write, for an index that lacks them. The list of papers is a paper to the
// search, or "papers" would leave it out.
const page = (id: string, kind: AskDoc["kind"], title: AskDoc["title"], summary: AskDoc["summary"], more: string): Doc =>
  ({ id, href: `/${id}`, kind, title, summary, head: `${title.en} ${title.sv} ${more}`.toLowerCase(), body: "", stack: [] });
const pages = [
  page("photography", "page", { en: "Photography", sv: "Foto" }, { en: "My photos from Japan and Portugal.", sv: "Mina foton från Japan och Portugal." }, "photos pictures camera foton fotografi fotografier bilder kamera japan portugal"),
  page("playground", "page", { en: "Playground", sv: "Prova själv" }, { en: "Things I have made that you can try in the browser.", sv: "Saker jag har gjort som du kan prova i webbläsaren." }, "games spel demo"),
  page("papers", "paper", { en: "Papers", sv: "Rapporter" }, { en: "My master’s thesis at Ericsson and the papers from my projects.", sv: "Mitt examensarbete på Ericsson och rapporterna från mina projekt." }, "paper rapport uppsats uppsatser"),
];
// Where a beginning is looked for: the names, then what a thing is built with, then the running texts.
const places = [
  ({ name, title }: Doc) => words(`${(name ?? title).en} ${(name ?? title).sv}`),
  (d: Doc) => d.head.split(" "),
  (d: Doc) => d.body.split(" "),
];

// The beginning of a question ("wh") asks for nothing yet.
export const opening = (asked: string) => /^(w|wh|wha|whe|whi|whic|wher)$/i.test(asked);

// The search takes whole words. While the last one is still being written it is a beginning: "geno" is Genomlyst, "solsys" Solsystem.
// A word that is whole in a name, or in the technologies when no name begins so, stays that word: "react" is React and nothing longer.
export function find(index: Doc[], asked: string) {
  const docs = [...pages.filter((p) => !index.some((d) => d.href === p.href)), ...index];
  asked = mend(docs, asked);
  const last = words(asked).at(-1);
  const begins = (w: string) => w.startsWith(last!) || w.normalize("NFD").replace(/\p{M}/gu, "").startsWith(last!); // "pokem" is Pokémon
  const told = search(docs, asked, docs.length);
  if (told[0]?.answer) return { hits: told, begun: "", asked };
  if (last && asked.toLowerCase().endsWith(last) && terms(last).length)
    for (const [i, of] of places.entries()) {
      if (docs.some((d) => of(d).some((w) => matches(w, last)))) break;
      const starts = (d: Doc) => of(d).some(begins);
      if (!docs.some(starts)) continue;
      const more = i ? starts : (d: Doc) => starts(d) || places[1]!(d).some(begins);
      const hits = search(docs.map((d) => (more(d) ? { ...d, head: `${d.head} ${last}` } : d)), asked, docs.length);
      return { hits: i ? hits : [...hits.filter((h) => starts(h.doc)), ...hits.filter((h) => !starts(h.doc))], begun: last, asked };
    }
  return { hits: told, begun: "", asked };
}
