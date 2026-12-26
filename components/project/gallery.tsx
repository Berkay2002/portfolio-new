import type { Locale, Media } from "@/types";
import { Picture } from "./picture";

// Lays the pictures out in rows: a phone screen stands beside a wide one, at the same height; two phones stand together;
// a wide picture on its own takes the width, now towards one edge of the page, now towards the other.
type Row = { kind: "pair" | "phones" | "one" | "two"; items: Media[] };

function rows(media: Media[]): Row[] {
  const phones = media.filter((m) => m.screen === "phone");
  const wides = media.filter((m) => m.screen !== "phone");
  const out: Row[] = [];
  const pairs = phones.length <= wides.length ? phones.length : phones.length % 2; // more phones than wide pictures stand together instead
  wides.slice(0, pairs).forEach((w, i) => out.push({ kind: "pair", items: [w, phones[i]!] }));
  // The rest of the wide ones: one large, then two smaller, and so on.
  const left = wides.slice(pairs);
  for (let i = 0, two = false; i < left.length; two = !two) {
    const items = left.slice(i, i + (two ? 2 : 1));
    out.push({ kind: items.length > 1 ? "two" : "one", items });
    i += items.length;
  }
  for (let i = pairs; i < phones.length; i += 2) out.push({ kind: "phones", items: phones.slice(i, i + 2) });
  // Not two of the same kind in a row when it can be avoided.
  const alone = out.filter((r) => r.kind === "one" || r.kind === "two");
  const paired = out.filter((r) => r.kind === "pair" || r.kind === "phones");
  return out.flatMap(() => [paired.shift(), alone.shift()]).filter((r) => r !== undefined);
}

// `cover` and `phone` are what the first screen shows computers and phones: each is shown here to the one that missed it.
export function Gallery({ cover, phone, media, lang }: { cover?: Media; phone?: Media; media: Media[]; lang: Locale }) {
  const said = new Set<string>();
  const caption = (m: Media) => {
    const c = m.caption?.[lang];
    if (!c || said.has(c)) return undefined; // the same caption is said once
    said.add(c);
    return c;
  };
  return (
    <div className="gallery">
      {cover && phone ? <div className="row one if-narrow"><Picture caption={caption(cover)} lang={lang} m={cover} sizes="100vw" /></div> : null}
      {rows(cover && phone ? [...media, phone] : media).map((row) => (
        <div className={`row ${row.kind}`} key={row.items[0]!.src}>
          {row.items.map((m) => (
            <Picture caption={caption(m)} className={cover && m === phone ? "if-wide" : ""} key={m.src} lang={lang} m={m} sizes={m.screen === "phone" ? "(min-width: 760px) 24vw, 44vw" : row.kind === "pair" ? "(min-width: 760px) 74vw, 100vw" : row.kind === "two" ? "(min-width: 760px) 58vw, 100vw" : "(min-width: 760px) 84vw, 100vw"} />
          ))}
        </div>
      ))}
    </div>
  );
}
