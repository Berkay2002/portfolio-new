import { Levels } from "./lazy";
import type { texts } from "../story";
import type { LevelWords } from "./alertz-levels";
import { Band } from "./parts";
import "./alertz.css";

// Alertz: a week of falling prices, and the visitor writes down the levels. What happens then is the app's own rule (alertz-week.ts).
const INDIGO = "#282876";
export const last = "#f4c430"; // the envelope is Retrofy's own yellow, so the next name stands on it without a passage
const GREEN = "#16a34a", PALE = "#e7f8e9";

const words = {
  en: {
    text: "Drag a level and see when its email goes out. The app looks at the price once an hour. The week below is made up.",
    level: "Level",
    sent: "Level {n} is reached on {day} at {hour}, and the email goes out.",
    never: "The price never gets down to level {n} this week, so nobody is disturbed.",
    failed: "Level {n} is reached on {day} at {hour}, but the email fails and the level is opened again.",
    sentAgain: "The next one goes out on {day} at {hour}.",
    neverAgain: "The price is not there at another check this week.",
    fail: "What if an email fails?",
    arrive: "Let every email arrive",
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    short: ["Mon", "Tue", "Wed", "Thu", "Fri"],
  },
  sv: {
    text: "Dra i en nivå och se när mejlet går iväg. Appen tittar på kursen en gång i timmen. Veckan här under är påhittad.",
    level: "Nivå",
    sent: "Nivå {n} nås på {day} klockan {hour}, och mejlet går iväg.",
    never: "Kursen når aldrig ner till nivå {n} den här veckan, så ingen blir störd.",
    failed: "Nivå {n} nås på {day} klockan {hour}, men mejlet går inte fram och nivån öppnas igen.",
    sentAgain: "Nästa går iväg på {day} klockan {hour}.",
    neverAgain: "Kursen är inte där vid någon mer kontroll den här veckan.",
    fail: "Vad händer om ett mejl inte går fram?",
    arrive: "Låt alla mejl gå fram",
    days: ["måndag", "tisdag", "onsdag", "torsdag", "fredag"],
    short: ["mån", "tis", "ons", "tor", "fre"],
  },
} satisfies Record<string, LevelWords & { text: string }>;

// The page goes on in the indigo that the price fell to on the first screen. The words stand where the price has left room, the week is the
// ground they stand on, and what came of it is written in the letter.
export function Alertz({ t, lang }: { t: ReturnType<typeof texts>; lang: "en" | "sv" }) {
  const { text, ...said } = words[lang];
  return (
    <div className="own alrt">
      <Band className="alrt-week" field={INDIGO} ink={PALE}>
        <div className="alrt-told">{t.why}<p>{text}</p></div>
        <Levels t={said} />
      </Band>
      <Band className="alrt-post last" field={GREEN} ink="#012c0e">
        <div className="alrt-letter"><section className="when">{t.now}</section>{t.part}{t.more}</div>
        <svg aria-hidden="true" className="tail alrt-envelope" preserveAspectRatio="none" viewBox="0 0 1000 400"><path d="M0 0L470 226Q500 240 530 226L1000 0V400H0Z" /></svg>
      </Band>
    </div>
  );
}
