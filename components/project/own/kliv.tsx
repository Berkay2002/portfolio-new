import type { texts } from "../story";
import { Bars, Fin } from "./ends";
import { Band, css, type Find, Near, Pic } from "./parts";

// KLIV IF: the week that hangs from the top of the club's own page, seven bars cut on the slant, runs through this one too.
const GREEN = "#a7af9b";
export const last = "#d8231c";

export function Kliv({ t, lang, find }: { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find }) {
  return (
    <div className="own kliv">
      <Band className="week" field={GREEN} ink="#000000">
        <div aria-hidden="true" className="bars">{Array.from({ length: 7 }, (_, i) => <i key={i} style={css({ "--i": i })} />)}</div>
        <div className="beside">
          {t.why}
          <div className="told">{t.title}{t.problem}{t.choice}</div>
        </div>
      </Band>
      <Band className="slant steps" field="#ffffff" ink="#000000"><Near find={find} lang={lang} name="first-time" /></Band>
      <Band className="hang" field="#000000" ink="#ffffff">
        <Pic className="if-wide" lang={lang} m={find("way")} sizes="62vw" />
        <Pic className="if-narrow" lang={lang} m={find("way-close")} sizes="100vw" />
        <Pic className="if-wide" lang={lang} m={find("monday-phone")} sizes="25vw" />
        <i aria-hidden="true" />
      </Band>
      <Band className="slant last" field={last} ink="#ffffff"><Fin t={t}><Bars /></Fin></Band>
    </div>
  );
}
