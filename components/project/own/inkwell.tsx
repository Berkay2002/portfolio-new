import type { texts } from "../story";
import { Fin } from "./ends";
import { Band, css, type Find, Near, Pic } from "./parts";

// Inkwell: ink runs down the page, and a page is drawn the way the app draws one: in tiles, soft until the sharp ones arrive.
const PAPER = "#f3f1ed";
export const last = "#2f5bea";
const drops = [[0, 9, 46], [9, 5, 20], [14, 12, 78], [26, 6, 34], [32, 10, 58], [42, 5, 16], [47, 14, 100], [61, 6, 28], [67, 9, 66], [76, 5, 22], [81, 11, 84], [92, 8, 40]];
// The ink's lower edge: each drop is a round end of its own length, and between two of them the ink climbs a little.
const edge = drops.reduce((d, [x, w, h]) => {
  const [l, r, k] = [x! * 10, (x! + w!) * 10, w! * 5];
  return `${d}V${Math.max(k, h! * 3 - k)}A${k} ${k} 0 0 0 ${r} ${Math.max(k, h! * 3 - k)}V22${l < 900 ? "" : "H1000"}`;
}, "M0 0V22") + "V0Z";

export function Inkwell({ t, lang, find }: { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find }) {
  return (
    <div className="own inkw">
      <Band className="runs" field={PAPER} ink="#14213f">
        <svg aria-hidden="true" className="drops" preserveAspectRatio="none" viewBox="0 0 1000 300"><path d={edge} /></svg>
        <div className="in">{t.why}</div>
        <Near find={find} kind="film" lang={lang} name="fill" />
      </Band>
      <Band className="tiles" field="#0e0f13" ink="#ffffff">
        <div className="told">{t.title}{t.problem}{t.choice}</div>
        <div className="page">
          <Pic className="melt" lang={lang} m={find("viewer")} sizes="(max-width: 759px) 175vw, 100vw" />
          <div aria-hidden="true" className="soft">{Array.from({ length: 40 }, (_, i) => <i key={i} style={css({ "--x": i % 8, "--y": Math.floor(i / 8), "--n": (i * 23) % 40 })} />)}</div>
        </div>
      </Band>
      <Band className="pours last" field={last} ink="#ffffff">
        <div aria-hidden="true" className="long">{[30, 62, 38, 91, 55, 100, 74].map((h, i) => <i key={h} style={css({ "--h": `${h}%`, "--n": i })} />)}</div>
        <Fin kind="beside" t={t} />
      </Band>
    </div>
  );
}
