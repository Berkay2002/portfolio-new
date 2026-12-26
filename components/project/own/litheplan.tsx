import type { texts } from "../story";
import { Fin } from "./ends";
import { Band, css, type Find, Near } from "./parts";

// LiTHePlan: a plan is a timetable of black blocks. The whole of his own is shown once, large, and one row of it runs in under the next page.
const GREY = "#e4e5e2";
export const last = "#bf2f18";
// The first row of the example plan on its own start page, and one course that isn't chosen.
const row = [["TGTU99", 1], ["TDDE01", 1], ["TDDD04", 1], ["TAOP88", 0], ["TSBK07", 1]] as const;

export function Litheplan({ t, lang, find }: { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find }) {
  return (
    <div className="own lithe">
      <Band className="grid" field={GREY} ink="#1e1e1e">
        <div className="in">{t.why}</div>
        <Near find={find} lang={lang} name="planner" />
      </Band>
      <Band className="dark" field="#1e1e1e" ink="#ffffff">
        <div className="told">{t.title}{t.problem}{t.choice}</div>
        <Near find={find} lang={lang} name="count" />
      </Band>
      <Band className="last" field={last} ink="#ffffff">
        <Fin t={t}><div aria-hidden="true" className="tail blocks">{row.map(([code, taken], i) => <i className={taken ? "" : "free"} key={code} style={css({ "--n": i })}>{code}</i>)}</div></Fin>
      </Band>
    </div>
  );
}
