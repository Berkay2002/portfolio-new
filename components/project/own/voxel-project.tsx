import { Walk } from "./lazy";
import type { texts } from "../story";
import { Band, css, type Find, Pic } from "./parts";
import "./voxel-project.css";

// VoxelCraft: one walks, and the land is built ahead of one's feet in the game's own pieces; then the page goes down through a real cut of that world, digs its way out, and night falls.
// The land's shape is the game's own formula (voxel-land.ts). The cut is 96 blocks of the world, taken out of its own generator: seed 12345, x -49 to 46, z 150.
const copy = {
  en: { one: "One thread does everything", more: "Other threads build", from: "The land is calculated with the game's own formula.", slow: "It is slowed down here, so that you can see each piece arrive.", ores: ["Copper", "Coal", "Iron", "Gold", "Diamond"] },
  sv: { one: "En tråd gör allt", more: "Andra trådar bygger", from: "Marken räknas fram med spelets egen formel.", slow: "Här går det långsammare, så att du ser varje bit komma.", ores: ["Koppar", "Kol", "Järn", "Guld", "Diamant"] },
};
const SKY = "#86d2f7", NIGHT = "#0b0c0e";
export const last = NIGHT;
const ores = [[46, 51, "left"], [55, 52, ""], [37, 70, "left"], [43, 71, ""], [62, 77, "left"]] as const; // blocks from the left and from the top of the cut

// The cut comes up in pieces 16 blocks wide: the hill whole, down to where the caves are all there is behind it, and below that 16 blocks at a time.
const pieces = [[0, 42], [42, 16], [58, 16], [74, 8]].flatMap(([y, h], row) => [0, 3, 1, 5, 2, 4].map((late, x) => [x, y!, h!, (late + row * 2) % 6] as const));

// Edges in whole blocks: `deep` blocks at most, in runs of two to five, the same each time.
function runs(n: number, deep: number, seed: number) {
  let s = seed, at = 0;
  const next = (m: number) => (s = (s * 48271) % 2147483647) % m, out: [number, number, number][] = [];
  while (at < n) { const to = Math.min(n, at + 2 + next(4)); out.push([at, to, next(deep + 1)]); at = to; }
  return out;
}
const Steps = ({ fill, seed, up }: { fill: string; seed: number; up?: boolean }) => (
  <svg aria-hidden="true" className={up ? "vxlc-steps up" : "vxlc-steps"} preserveAspectRatio="none" viewBox="0 0 96 4"><path d={`M0 0${runs(96, 3, seed).map(([a, b, d]) => `H${a}V${d + 1}H${b}`).join("")}V0Z`} fill={fill} /></svg>
);
// A window dug out of the dark, `w` by `h` blocks, and under it the 44 px that belong to Pause.
const dug = (w: number, h: number, seed: number) => {
  const p = (x: number, y: number) => `${((x / w) * 100).toFixed(2)}% calc((100% - 44px) * ${(y / h).toFixed(4)})`, side = (n: number, i: number) => runs(n, 2, seed + i);
  return `polygon(${[
    ...side(w - 4, 1).flatMap(([a, b, d]) => [p(a + 2, d), p(b + 2, d)]), ...side(h - 4, 2).flatMap(([a, b, d]) => [p(w - d, a + 2), p(w - d, b + 2)]),
    p(w - 2, h), p(w, h), "100% 100%", "0 100%", p(0, h), p(w - 2, h),
    ...side(w - 4, 3).reverse().flatMap(([a, b, d]) => [p(b + 2, h - d), p(a + 2, h - d)]), ...side(h - 4, 4).reverse().flatMap(([a, b, d]) => [p(d, b + 2), p(d, a + 2)]),
  ].join(",")})`;
};

export function Voxel({ t, lang, find }: { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find }) {
  const c = copy[lang];
  return (
    <div className="own vxlc">
      <Band className="vxlc-sky" field={SKY} ink="#07004f">
        <div className="vxlc-why">{t.why}</div>
        <Walk choice={t.choice} more={c.more} one={c.one} problem={t.problem} from={c.from} slow={c.slow} title={t.title} />
      </Band>
      <Band className="vxlc-ground" field={NIGHT} ink="#ffffff">
        <div className="vxlc-cut">
          {/* On an ultrawide screen the ground goes on to both sides as in a mirror, so no edge shows. */}
          {["", "vxlc-again", "vxlc-again to-right"].map((side) => <div aria-hidden="true" className={side} key={side}>{pieces.map(([x, y, h, late]) => <i key={`${x} ${y}`} style={css({ "--x": x, "--y": y, "--h": h, "--late": late })} />)}</div>)}
          <ul>{ores.map(([x, y, side], i) => <li className={side} key={x} style={css({ "--x": x, "--y": y })}>{c.ores[i]}</li>)}</ul>
        </div>
        <Steps fill="#55585c" seed={5} />
        <div className="vxlc-out" style={css({ "--dug": dug(60, 34, 21), "--dug-tall": dug(32, 32, 9) })}><Pic lang={lang} m={find("caves", "film")} say sizes="(max-width: 759px) 160vw, 64vw" /></div>
        <div className="vxlc-dusk"><Pic lang={lang} m={find("night", "film")} sizes="(max-width: 759px) 150vw, 100vw" /><Steps fill={NIGHT} seed={17} /><Steps fill={NIGHT} seed={13} up /></div>
        <div className="vxlc-end">{t.now}{t.part}{t.more}</div>
      </Band>
    </div>
  );
}
