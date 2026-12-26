import { cloneElement } from "react";
import type { texts } from "../story";
import { Band, css, type Find, Pic } from "./parts";
import "./albyradet.css";

// Albyrådet: a white wall that is painted while one goes down it. Yellow runs down from the first screen and marks the words that matter,
// black goes over what the site does not keep, and in the end the whole wall is yellow. The strokes are made by design/tools/paint_strokes.py.
const WHITE = "#f7f7f6";
export const last = "#fcc107";

const copy = {
  en: {
    run: ["Albyrådet is run", "by young people", "for young people."],
    shows: "The site shows what they do",
    apply: "and lets new members apply.",
    asked: ["Your name", "Your personal number", "Your address", "Your phone number"],
    gone: "Nothing is kept.",
    mine: ["I am responsible for the design and the code.", "I do it unpaid."],
  },
  sv: {
    run: ["Albyrådet drivs", "av unga", "för unga."],
    shows: "Sajten visar vad de gör",
    apply: "och låter nya medlemmar ansöka.",
    asked: ["Ditt namn", "Ditt personnummer", "Din adress", "Ditt telefonnummer"],
    gone: "Ingenting sparas.",
    mine: ["Jag ansvarar för designen och koden.", "Jag gör det ideellt."],
  },
};

// The same files are masks, which are asked for this way: without crossOrigin each would be fetched twice.
const Paint = ({ name, w, h, style }: { name: string; w: number; h: number; style?: React.CSSProperties }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img alt="" crossOrigin="anonymous" decoding="async" height={h} loading="lazy" src={`/images/own/paint/${name}.webp`} style={style} width={w} />
);
// A stroke that is drawn where it lies: the ragged front moves over it, and the stroke itself stands still.
const Stroke = ({ name, w = 1100, h = 230 }: { name: string; w?: number; h?: number }) => <span aria-hidden="true" className="albp-go"><span><Paint h={h} name={name} style={css({ "--shape": w / h })} w={w} /></span></span>;

// How long each pull of the brush is, in hundredths of the longest, and when in the scroll it comes to rest.
const down = [[80, 66], [93, 80], [100, 70], [86, 84], [72, 62], [82, 76], [96, 86], [88, 68], [76, 78]];
const pull = ([long, rest]: number[], i: number) => ({ "--i": i, "--long": long! / 100, "--rest": `${rest}%` });

export function Albyradet({ t, lang, find }: { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find }) {
  const s = copy[lang], start = find("start", "film"), phone = find("start-phone"), member = find("member"), join = member ? undefined : find("join");
  return (
    <div className="own albp">
      <Band className="albp-wall" field={WHITE} ink="#111111">
        <div aria-hidden="true" className="albp-down">
          {/* The same pulls twice: the bare colour, and over it the marks of the brush, which grow out of the flat field above. */}
          <div>{down.map((d, i) => <i key={i} style={css({ ...pull(d, i), "--shape": `url(/images/own/paint/down-${i}.webp)` })} />)}</div>
          <div>{down.map((d, i) => <Paint h={1150} key={i} name={`down-${i}`} style={css(pull(d, i))} w={380} />)}</div>
        </div>
        <p className="title albp-run">{s.run.map((line, i) => <span key={line}>{i ? <span className="albp-mark"><Stroke name={`mark-${i - 1}`} />{line}</span> : line} </span>)}</p>
        <Pic className={`albp-sheet ${phone ? "if-wide" : ""}`} lang={lang} m={start} sizes="100vw" />
        <Pic className="albp-sheet albp-near if-narrow" lang={lang} m={phone} sizes="100vw" />
        <p className="title albp-say">{s.shows}</p>
        <Pic className="albp-sheet if-wide" lang={lang} m={find("words", "film")} sizes="100vw" />
        <Pic className="albp-sheet if-narrow" lang={lang} m={find("words-phone", "film")} sizes="100vw" />
        <p className="title albp-say albp-apply">{s.apply}</p>
        <Pic className="albp-sheet albp-group" lang={lang} m={member} sizes="(max-width: 759px) 130vw, 100vw" />
        <Pic className="albp-sheet if-wide" lang={lang} m={join} sizes="100vw" />
        <Pic className="albp-sheet albp-join if-narrow" lang={lang} m={join && find("join-phone")} sizes="100vw" />
        <div className="albp-why">{t.problem}</div>
        <div className="albp-kept">
          <ul>{s.asked.map((what, i) => <li key={what}><span>{what}</span><Stroke h={330} name={`black-${i}`} w={1700} /></li>)}</ul>
          <div><h2 className="title">{s.gone}</h2>{t.choice}</div>
        </div>
      </Band>
      <Band className="albp-coat last" field={last} ink="#111111">
        <div aria-hidden="true" className="albp-over">{[0, 1, 2, 3, 4].map((i) => <Paint h={330} key={i} name={`over-${i}`} w={1700} />)}</div>
        <section className="when">{t.now}</section>
        <Pic className="albp-phone if-wide" lang={lang} m={find("goals-phone")} sizes="28vw" />
        <div className="albp-mine">
          <h2 className="title">{s.mine[0]} <span className="albp-mark"><Stroke h={330} name="black-3" w={1700} />{s.mine[1]}</span></h2>
          {cloneElement(t.part, { role: undefined })}
          {t.more}
        </div>
      </Band>
    </div>
  );
}
