import { distinctPhotos as photos, type Photo, photoUrl } from "@/lib/data/photos";
import type { Locale } from "@/types";

// Which photos stand beside each other on a wide screen. A row is as wide as the page and every photo in it keeps its own shape,
// so two in a row stand tall and three landscapes make a low strip. On a phone they flow in the same order. The same subject (the
// castles, the pagodas, the deer, the bridge) comes back later and never right after itself.
const order: Record<Photo["place"], string> = {
  japan: `1044 7880 | 1446 1641 1608 | 1480 1218 | 1611 7687 | 1588 1096 1747 | 1376 1530 | 1332 1605 | 1351 1645 | 1135 1496 | 1558 1298 | 7902 1900
    | 1766 1226 | 1578 7682 | 1146 1574 | 7690 1838 | 1976 1553 | 1614 1088 1853 | 1197 1549 7647 | 1209 1119`,
  portugal: "3825 8416 | 8335 8647 | 8342 8654 | 8241 8411 | 3760 3893 | 8220 3889 | 8653 8321 | 8651 8434 | 3758 8638",
};

// Upright ones of the same shape that follow each other: two and two they stand side by side on a phone too.
const twins =
  "japan-1641 japan-1608 japan-1218 japan-1611 japan-1588 japan-1096 japan-1645 japan-1135 japan-1614 japan-1088 portugal-8416 portugal-8335 portugal-8654 portugal-8241 portugal-8321 portugal-8651".split(" ");

export type Shot = { twin: boolean; id: string; src: string; small: string; set: string; w: number; h: number; alt: string };

export function rowsOf(place: Photo["place"], lang: Locale): Shot[][] {
  const rows = order[place].split("|").map((row) =>
    row
      .trim()
      .split(/\s+/)
      .map((n) => {
        const p = photos.find((x) => x.id === `${place}-${n}`)!;
        const set = `${photoUrl(p, "-sm")} ${Math.round(p.w * (720 / Math.max(p.w, p.h)))}w, ${photoUrl(p)} ${p.w}w${p.xl ? `, ${photoUrl(p, "-xl")} ${p.xl}w` : ""}`;
        return { twin: twins.includes(p.id), id: p.id, src: photoUrl(p), small: photoUrl(p, "-sm"), set, w: p.w, h: p.h, alt: lang === "sv" ? p.altSv : p.alt };
      })
  );
  // A photo that is added to the list but not to a row would otherwise be missing without a sound.
  const all = photos.filter((p) => p.place === place);
  const missing = all.filter((p) => !rows.flat().some((s) => s.id === p.id));
  if (missing.length || rows.flat().length !== all.length) throw new Error(`photography: no row for ${missing.map((p) => p.id).join(", ")}`);
  return rows;
}
