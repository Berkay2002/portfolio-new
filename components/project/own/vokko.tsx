import type { texts } from "../story";
import { Fin } from "./ends";
import { Band, type Find, Pic } from "./parts";

// Vokko: the app is black, and the colour is in the people. The field is a list of 5,000 members with the 27 that are drawn lit, so large that only a part of it is seen.
export const last = "#ffc8d2";

const Members = ({ across, down, wide, className }: { across: number; down: number; wide: number; className: string }) => (
  <svg aria-hidden="true" className={className} viewBox={`0 0 ${across * 10} ${down * 5}`}>
    <defs><pattern height="5" id={`m${across}`} patternUnits="userSpaceOnUse" width="10"><rect height="2.4" rx="1" width="7.4" x="1.3" y="1.3" /></pattern></defs>
    <rect fill={`url(#m${across})`} height="100%" width="100%" />
    <g className="seen">{Array.from({ length: 27 }, (_, i) => <rect height="3.8" key={i} rx="1.4" width={wide * 10} x={Math.round(across * 0.62) * 10 + 5 - wide * 5} y={i * 5 + 0.6} />)}</g>
  </svg>
);
const Face = ({ className }: { className: string }) => (
  <i className={className}><svg viewBox="0 0 100 100"><path d="M50 14c25 0 36 14 36 34 0 24-13 38-36 38S14 72 14 48c0-20 11-34 36-34Z" /><circle cx="38" cy="46" r="6" /><circle cx="62" cy="46" r="6" /></svg></i>
);

export function Vokko({ t, lang, find }: { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find }) {
  return (
    <div className="own vok">
      <Band className="talk" field="#f5a45a" ink="#1d0a10">
        <div className="in">{t.why}</div>
        <Pic className="melt if-wide" lang={lang} m={find("chat")} sizes="100vw" />
        <Pic className="near if-narrow" lang={lang} m={find("chat-close")} sizes="100vw" />
      </Band>
      <Band className="many" field="#4a47c9" ink="#ffffff">
        <div className="crowd">
          <div className="told">{t.title}{t.problem}{t.choice}</div>
          <Members across={50} className="if-wide" down={38} wide={27} />
          <Members across={20} className="if-narrow" down={38} wide={12} />
        </div>
      </Band>
      <Band className="calls" field="#000000" ink="#ffc8d2">
        <Pic className="six if-wide" lang={lang} m={find("chess")} sizes="88vw" />
        <Pic className="six if-narrow" lang={lang} m={find("chess-phone")} sizes="100vw" />
        <div className="call">
          <Pic className="games" lang={lang} m={find("four")} sizes="(min-width: 760px) 47vw, 82vw" />
          <Pic className="if-wide" lang={lang} m={find("phone")} sizes="(min-width: 760px) 40vw, 60vw" />
        </div>
      </Band>
      <Band className="last" field={last} ink="#1d0a10"><Fin kind="turned" t={t}><div aria-hidden="true" className="tail faces"><Face className="red" /><Face className="sun" /><Face className="blue" /></div></Fin></Band>
    </div>
  );
}
