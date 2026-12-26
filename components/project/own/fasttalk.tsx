import Link from "next/link";
import { Took } from "./lazy";
import { Fragment } from "react";
import { look } from "@/lib/site/fields";
import { to } from "@/lib/site/i18n";
import type { texts } from "../story";
import { Band, css, type Find, Near } from "./parts";
import "./fasttalk.css";

// FastTalk: one long voice from top to bottom. His own sentence is spoken, it goes quiet, and the wait lies there at one length per millisecond.
// The wait is the first version's, with the fastest of three models (components/playground/data.ts: 1.45 ms, 194.5 ms and 280.37 ms, middle values, 5 December 2025).
const HEARD = 1.45, TOKEN = 194.5, SOUND = 280.37;
// The new version: from the last word to the first sound, twenty turns on an RTX 3090 (evidence/selected-conversation-20-turn.json in fasttalk-v2).
export const turns = [489.664, 446.315, 478.202, 437.944, 457.857, 413.504, 456.479, 443.041, 955.307, 458.14, 403.051, 425.346, 422.023, 414.403, 426.114, 459.028, 428.831, 453.742, 446.697, 433.006];
const SLOWEST = Math.max(...turns);

const copy = {
  en: {
    said: ["I wanted", "to talk", "to a language", "model", "without", "sending", "my voice", "to someone", "else’s", "server"],
    quiet: "Then you stop talking.",
    where: "Where does the wait come from? I wanted to see that too. Here every line is a thousandth of a second.",
    steps: [["Listens", "Your last word is written down after one or two of them."], ["Thinks", "The language model reads what you said and starts on an answer. Most of the wait is here."], ["Speaks", "The first words of the answer become sound."]],
    answer: "Then it answers.",
    real: "0.28 seconds. That was the usual wait in the first version, with the fastest of the three language models I measured in December 2025.",
    took: ["You needed one second for the same stretch.", "You needed {n} seconds for the same stretch."],
    timed: "See the answers I timed, and which of the three models is best to talk to",
    twenty: "Twenty answers in my test of the new version, one bar each. Nineteen began within half a second. The last one took almost a whole second.",
    apart: "The two versions were measured in different ways, so their times can’t be compared.",
  },
  sv: {
    said: ["Jag ville", "kunna prata", "med en", "språkmodell", "utan att", "skicka", "min röst", "till någon", "annans", "server"],
    quiet: "Sedan slutar du prata.",
    where: "Var uppstår väntetiden? Det ville jag också se. Här är varje streck en tusendels sekund.",
    steps: [["Lyssnar", "Ditt sista ord är nedskrivet efter ett eller två av dem."], ["Tänker", "Språkmodellen läser det du sa och börjar på ett svar. Här går det mesta av tiden."], ["Talar", "De första orden i svaret blir ljud."]],
    answer: "Sedan svarar den.",
    real: "0,28 sekunder. Så lång var väntan för det mesta i den första versionen, med den snabbaste av de tre språkmodeller jag mätte i december 2025.",
    took: ["Du behövde en sekund för samma sträcka.", "Du behövde {n} sekunder för samma sträcka."],
    timed: "Se svaren jag tog tid på, och vilken av de tre modellerna som är bäst att prata med",
    twenty: "Tjugo svar i mitt test av den nya versionen, en stapel för varje. Nitton började inom en halv sekund. Det sista tog nästan en hel sekund.",
    apart: "De två versionerna mättes på olika sätt, så deras tider går inte att jämföra.",
  },
};
const colours = look("fasttalk");
export const last = "#bfe9cb";
const wide = [74, 58, 88, 70, 60, 66, 76, 90, 64, 80]; // how loud each part of the sentence is, in hundredths of the line
const breaths = [16, 9, 24, 12, 7, 20, 10, 26, 13];

export function Fasttalk({ t, lang, find }: { t: ReturnType<typeof texts>; find: Find; lang: "en" | "sv" }) {
  const s = copy[lang];
  return (
    <div className="own ftlk">
      <Band className="ftlk-first" field={colours.field} ink="#ffffff">
        <p className="ftlk-said">{s.said.map((part, i) => <Fragment key={part}><span style={css({ "--w": wide[i]!, "--b": breaths[i] ?? 0 })}><b>{part}</b></span>{i % 3 === 1 ? <br /> : " "}</Fragment>)}</p>
        <div className="ftlk-quiet"><h2 className="title">{s.quiet}</h2><p>{s.where}</p></div>
        <div className="ftlk-wait" style={css({ "--heard": HEARD, "--token": TOKEN, "--sound": SOUND })}>
          <div aria-hidden="true" className="ftlk-veil"><b /></div>
          <div aria-hidden="true" className="ftlk-now"><b className="title"><span>{Math.round(SOUND)}</span> ms</b></div>
          <ol>{s.steps.map(([name, what]) => <li key={name}><div><h3 className="title">{name}</h3><p>{what}</p></div></li>)}</ol>
        </div>
        <div className="ftlk-real"><h2 className="title">{s.answer}</h2><div><p>{s.real}</p><Took ms={SOUND} words={s.took} /><p><Link className="link" href={to(lang, "/playground/tdde19")} prefetch={false}>{s.timed}</Link></p></div></div>
        <div className="ftlk-way">
          <div className="ftlk-told">{t.title}{t.problem}</div>
          <div aria-hidden="true" className="ftlk-over">
            <i>Linux</i><em>Windows</em>
            <svg preserveAspectRatio="none" viewBox="0 0 100 300"><path d="M22 0V30C22 46 66 42 66 58S22 90 22 106 66 116 66 132 22 164 22 180 66 190 66 206 22 238 22 254V301" /></svg>
            {s.steps.map(([name]) => <span className="title" key={name}>{name}</span>)}
          </div>
        </div>
      </Band>
      <Band className="ftlk-one last" field={last} ink="#0c2415">
        <div className="ftlk-app"><div aria-hidden="true">{s.steps.map(([name]) => <span className="title" key={name}>{name}</span>)}</div>{t.choice}</div>
        <Near find={find} kind="film" lang={lang} name="conversation" say />
        <section className="when">{t.now}</section>
        <figure>
          <div aria-hidden="true" className="ftlk-turns">{turns.map((ms, i) => <i key={i} style={{ width: `${((ms / SLOWEST) * 100).toFixed(1)}%` }} />)}</div>
          <figcaption><p>{s.twenty}</p><p>{s.apart}</p></figcaption>
        </figure>
        <div className="fin">{t.part}{t.more}</div>
      </Band>
    </div>
  );
}
