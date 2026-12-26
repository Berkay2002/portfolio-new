import type { texts } from "../story";
import { Fin, Grades } from "./ends";
import { Band, css, type Find, Near, Pic } from "./parts";

// Genomlyst: every figure is read against a ruler, so the paper is measured along its upper edge. The grade is a stamp.
const PAPER = "#f2ede3";
export const last = "#b4532a";

const Stamp = ({ letter, turn }: { letter: string; turn: number }) => <b style={css({ "--turn": `${turn}deg` })}>{letter}</b>;

export function Genomlyst({ t, lang, find }: { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find }) {
  return (
    <div className="own geno">
      <Band className="ruled" field={PAPER} ink="#1c1a17">
        <div className="in">{t.why}</div>
        <Pic className="melt if-wide" lang={lang} m={find("report", "film")} say />
        <Pic className="near if-narrow" lang={lang} m={find("report-phone", "film")} say sizes="100vw" />
      </Band>
      <Band className="graded" field="#fbc45a" ink="#1c1a17">
        {/* The same report on three days, and the grade the rules give. */}
        <div aria-hidden="true" className="stamps"><Stamp letter="B" turn={-14} /><Stamp letter="E" turn={9} /><Stamp letter="C" turn={-5} /><Stamp letter="D" turn={-8} /></div>
        <div className="told">{t.title}{t.problem}{t.choice}</div>
      </Band>
      <Band className="last" field={last} ink="#ffffff">
        <div className="month"><Near find={find} kind="film" lang={lang} name="monthly-cost" /></div>
        <Fin kind="low" t={t}><Grades /></Fin>
      </Band>
    </div>
  );
}
