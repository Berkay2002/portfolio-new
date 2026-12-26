import { medieteknik } from "@/lib/data/projects/medieteknik";
import { words as heads } from "../copy";
import type { texts } from "../story";
import { Fin } from "./ends";
import { MtkSew } from "./lazy";
import type { SewWords } from "./medieteknik-sew";
import { Band, type Find } from "./parts";
import "./medieteknik.css";

// medieteknik.nu: the page is one of the section's orange overalls, from the waist down to the shoes, and what is said is sewn on as patches.
export const last = "#465a66";
const words: Record<"en" | "sv", SewWords & { from: string }> = {
  en: { hint: "Press an empty place, and a patch is sewn on.", on: "{name} is sewn on.", off: "{name} is off again.", full: "All ten are on. The next student needs new trousers.", from: "The names are from the section’s own site. The patches are drawn for this page." },
  sv: { hint: "Tryck på en tom plats, så sys ett märke på.", on: "{name} sitter.", off: "{name} är borta igen.", full: "Alla tio sitter. Nästa student behöver nya byxor.", from: "Namnen är från sektionens egen sajt. Märkena är ritade till den här sidan." },
};
const Sewn = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => <div className={`mtk-word ${className}`}>{children}<span aria-hidden="true" className="mtk-seam" /><span aria-hidden="true" className="mtk-needle"><i /></span></div>;

// Four students stand in a row: the cloth parts into legs, turned up at the bottom, and there are their shoes.
const Legs = () => (
  <svg aria-hidden="true" className="tail mtk-legs" preserveAspectRatio="xMidYMin slice" viewBox="0 0 1600 860">
    <path d="M0 0H1600V860H0Z" fill="#ec6610" />
    {[200, 600, 1000, 1400].map((x) => <path d={`M${x - 3} 60L${x - 62} 430V860H${x + 62}V430L${x + 3} 60Q${x} 40 ${x - 3} 60Z`} fill="#465a66" key={x} />)}
    {[0, 400, 800, 1200, 1600].map((x) => <path d={`M${x - 3} 0L${x - 26} 430V860H${x + 26}V430L${x + 3} 0Z`} fill="#465a66" key={x} />)}
    {[400, 800, 1200, 1600].map((x) => <g key={x}><path d={`M${x - 32} 0H${x}L${x - 26} 420H${x - 48}Z`} fill="#f7b733" /><path d={`M${x - 21} 0H${x - 11}L${x - 34} 420H${x - 41}Z`} fill="#1d1006" /></g>)}
    {[400, 800, 1200, 1600].map((x) => <path d={`M${x - 3} 0L${x - 26} 430H${x + 1}V0Z`} fill="#465a66" key={x} />)}
    <path d="M0 470H1600V860H0Z" fill="#465a66" />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const x = i * 200 + (i % 2 ? 62 : 26), w = 112; return (
      <g key={i} transform={`translate(${x} 0)`}>
        <path d={`M8 480H${w - 8}V540Q${w + 14} 556 ${w + 14} 580V598H-14V580Q-14 556 8 540Z`} fill="#151c21" /><path d="M-14 588H126V606H-14Z" fill="#f3efe6" />
        <path d="M30 520H82M28 538H84" stroke="#f3efe6" strokeWidth="6" />
        <path d={`M-8 404H${w + 8}V488H-8Z`} fill="#f58a3c" /><path d={`M-8 418H${w + 8}M-8 474H${w + 8}`} fill="none" stroke="#7d3300" strokeDasharray="12 8" strokeWidth="4" />
      </g>); })}
  </svg>
);

export function Medieteknik({ t, lang }: { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find }) {
  const w = words[lang], told = medieteknik.result!.text[lang].split(/(?<=\.) /);
  return (
    <div className="own mtk">
      <Band className="last mtk-cloth" field="#ec6610" ink="#1d1006">
        <span aria-hidden="true" className="mtk-stripe" />
        <Sewn className="mtk-why"><h2 className="vh">{heads.why[lang]}</h2><p>{medieteknik.why![lang]}</p></Sewn>
        <div className="mtk-sew">
          <h2 className="vh">{heads.result[lang]}</h2>
          <p className="mtk-found">{told[0]}</p>
          <MtkSew lang={lang} t={w} />
          <p className="mtk-from">{w.from}</p>
        </div>
        <Fin kind="turned" t={{ ...t, now: <Sewn className="mtk-run"><p>{told[1]}</p></Sewn> }}><Legs /></Fin>
      </Band>
    </div>
  );
}
