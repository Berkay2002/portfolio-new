import type { texts } from "../story";
import { Fin } from "./ends";
import { Change } from "./lazy";
import { Band, css, type Find, Pic } from "./parts";
import type { ChangeWords } from "./vokko-change";
import "./vokko.css";

// Vokko: the app is black, and the colour is in the people. Every field of this page comes and goes like a tile in a call.
export const last = "#ffc8d2";

// The parts of the app, each with its picture. The last one is the server, and its command stands in docs/self-hosting.md.
const parts = ["servers", "thread", "roles", "people", "bot"];

const words: Record<"en" | "sv", ChangeWords & { said: string; parts: string[]; server: string }> = {
  en: {
    said: "On Discord some features cost extra, and the server is never yours. In Vokko nothing costs extra.",
    parts: ["Servers and channels", "Threads and polls", "Roles", "Voice and video", "Bots"],
    server: "Your own server, written in Rust",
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
    said: "På Discord kostar vissa funktioner extra, och servern är aldrig din. I Vokko kostar inget extra.",
    parts: ["Servrar och kanaler", "Trådar och omröstningar", "Roller", "Röst och video", "Botar"],
    server: "Din egen server, skriven i Rust",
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

// Four in a row, one of the games in a call, won by red. The discs fall in from the top, column by column.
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
        <div className="vkk-tiles">
          <p className="vkk-tile vkk-said">{w.said}</p>
          {parts.map((name, i) => (
            <div className={`vkk-tile vkk-${name}`} key={name}>
              <p>{w.parts[i]}</p>
              <Pic className={name === "people" ? "narrow" : ""} lang={lang} m={find(name)} sizes={`(min-width: 900px) ${name === "servers" ? 47 : 37}vw, 95vw`} />
              {name === "people" ? <Pic className="wide" lang={lang} m={find("people-wide")} sizes="60vw" /> : null}
            </div>
          ))}
          <div className="vkk-tile vkk-own"><p>{w.server}</p><pre><code>{"cd deploy\ncp .env.example .env\n# edit .env\n"}<span>docker compose up</span> <span>-d --build</span></code></pre></div>
        </div>
        <p className="vkk-demo">{find("servers")?.caption?.[lang]}</p>
      </Band>
      <Band className="vkk-many" field="#4a47c9" ink="#ffffff">
        <div className="vkk-in">
          {t.title}
          {t.problem}
          <Change lang={lang} t={w} />
          <div className="vkk-choice">{t.choice}<p className="vkk-pace">{w.pace}</p></div>
        </div>
      </Band>
      <Band className="vkk-play" field="#000000" ink="#ffffff">
        <Pic className="vkk-chess if-wide" lang={lang} m={find("chess")} sizes="88vw" />
        <Pic className="vkk-chess if-narrow" lang={lang} m={find("chess-phone")} sizes="100vw" />
      </Band>
      <Band className="vkk-end last" field={last} ink="#1d0a10"><div className="vkk-in"><Fin kind="turned" t={t}><Board /></Fin></div></Band>
    </div>
  );
}
