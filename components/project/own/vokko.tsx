import type { texts } from "../story";
import { Fin } from "./ends";
import { VokkoChange } from "./lazy";
import { Band, css, type Find, Pic } from "./parts";
import type { ChangeWords } from "./vokko-change";
import "./vokko.css";

// Vokko: the app is black, and the colour is in the people. Every field of this page comes and goes like a tile in a call.
export const last = "#ffc8d2";

const words: Record<"en" | "sv", ChangeWords & { said: string[] }> = {
  en: {
    said: ["On Discord some features cost extra,", "and the server is never yours.", "I wanted a chat app where everything is included", "and anyone can run their own."],
    pick: "Change channel",
    all: "All 5,000 drawn",
    seen: "The 27 you see",
    s: " s",
    member: "Member",
    drag: "Scroll through the 5,000",
    told: "The channel is {c}. With 27 rows it took 0.12 seconds, and with all 5,000 it takes 1.8.",
    pace: "Both columns keep the times that were measured.",
  },
  sv: {
    said: ["På Discord kostar vissa funktioner extra,", "och servern är aldrig din.", "Jag ville ha en chattapp där allt ingår", "och där vem som helst kan köra sin egen."],
    pick: "Byt kanal",
    all: "Alla 5\u00a0000 ritade",
    seen: "De 27 man ser",
    s: " s",
    member: "Medlem",
    drag: "Bläddra bland de 5\u00a0000",
    told: "Kanalen är {c}. Med 27 rader tog det 0,12 sekunder, och med alla 5\u00a0000 tar det 1,8.",
    pace: "Båda spalterna håller de tider som mättes.",
  },
};

// Four in a row, won by red, as in the picture above it. The discs fall in from the top, column by column.
const board = ["RY", "YRYY", "RYR", "YRYR", "YYR", "RR", ""];
const won = new Set(["0.0", "1.1", "2.2", "3.3"]);
const Board = () => (
  <svg aria-hidden="true" className="tail vkk-board" preserveAspectRatio="xMidYMin slice" viewBox="0 60 1400 840">
    <mask id="vkk-holes"><path d="M0 60H1400V1000H0Z" fill="#fff" />{board.flatMap((_, x) => [0, 1, 2, 3, 4].map((y) => <circle cx={100 + x * 200} cy={160 + y * 190} key={`${x}.${y}`} r="80" />))}</mask>
    {board.flatMap((column, x) => [...column].map((c, y) => <circle className="vkk-disc" cx={100 + x * 200} cy={920 - y * 190} fill={c === "R" ? "#ff5f57" : "#ffc53d"} key={`${x}.${y}`} r="88" stroke={won.has(`${x}.${y}`) ? "#fff" : undefined} strokeWidth="22" style={css({ "--n": x + y * 1.4 })} />))}
    <rect fill="#3f57d6" height="940" mask="url(#vkk-holes)" width="1400" y="60" />
  </svg>
);

export function Vokko({ t, lang, find }: { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find }) {
  const w = words[lang];
  return (
    <div className="own vkk">
      <Band className="vkk-call" field="#000000" ink="#ffffff">
        <div aria-hidden="true" className="vkk-from" />
        <p className="vkk-tiles">{w.said.map((s, i) => <span key={s} style={css({ "--n": i })}>{s} </span>)}</p>
        <Pic className="melt if-wide" lang={lang} m={find("chat")} sizes="100vw" />
        <Pic className="near if-narrow" lang={lang} m={find("chat-close")} sizes="100vw" />
      </Band>
      <Band className="vkk-many" field="#4a47c9" ink="#ffffff">
        <div className="vkk-in">
          {t.title}
          {t.problem}
          <VokkoChange lang={lang} t={w} />
          <div className="vkk-choice">{t.choice}<p className="vkk-pace">{w.pace}</p></div>
        </div>
      </Band>
      <Band className="vkk-play" field="#000000" ink="#ffffff">
        <Pic className="vkk-chess if-wide" lang={lang} m={find("chess")} sizes="88vw" />
        <Pic className="vkk-chess if-narrow" lang={lang} m={find("chess-phone")} sizes="100vw" />
        <div className="vkk-pair">
          <Pic className="vkk-four" lang={lang} m={find("four")} sizes="(min-width: 760px) 47vw, 82vw" />
          <Pic className="if-wide" lang={lang} m={find("phone")} sizes="(min-width: 760px) 40vw, 60vw" />
        </div>
      </Band>
      <Band className="vkk-end last" field={last} ink="#1d0a10"><div className="vkk-in"><Fin kind="turned" t={t}><Board /></Fin></div></Band>
    </div>
  );
}
