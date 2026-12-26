import { Board } from "./lazy";
import type { texts } from "../story";
import type { BoardWords } from "./litheplan-board";
import { oneSided, pairs } from "./litheplan-plan";
import { Band, css, type Find, Near } from "./parts";
import "./litheplan.css";

// LiTHePlan: things that want the same place. The page is one timetable on one grey ground: strewn courses find their places, two of them push each other
// aside, and a pair that nobody would notice turns red because one of its two pages says so. The red comes and goes in columns, never in a line.
const GREY = "#e4e5e2";
export const last = "#bf2f18";

const copy = {
  en: {
    spread: "The courses for the last terms were spread over several of the university’s systems.",
    one: "I wanted one place to search them and see the whole plan.",
    board: {
      plan: "The plan, by term, period and block", term: "Term", period: "Period", of: "of 90 hp", loose: "Loose courses",
      start: "Courses from the example plan on LiTHePlan, and three loose ones. Press them.",
      fits: "{name} takes its time: term {term}, period {period}, block {block}.",
      clash: "{name} and {other} want the same place: term {term}, period {period}, block {block}.",
      move: "Move TDDD04 to term 9", moved: "{name} is given in term 9 too, and there the place is free.",
      pair: "They never clash. But only one of {a} and {b} counts in a degree, so the sum stands still.",
      out: "{gone} is out of the plan again.", not: "doesn’t count",
    } satisfies BoardWords,
    same: "Some courses can’t count in the same degree.",
    says: "“Can not be included in degree together with TNM096.”", saysNote: "This is on the page of TDDC17.", quiet: "The page of TNM096 says nothing about it.",
    first: "Artificial Intelligence", second: "Artificial Intelligence, Principles and Techniques",
    often: "The university often says so on only one of the two courses’ pages, and sometimes in only one language.",
    both: "A program reads the pages in both languages and checks every pair from both sides.",
    count: `${pairs.length} pairs among the 545 courses. ${oneSided} of them stand on only one of the two pages.`,
    list: "The pairs that can’t count in the same degree", by: { first: "{a} says so, {b} doesn’t", second: "{b} says so, {a} doesn’t", both: "both say so" },
    ways: ["cannot be included in the same degree as", "is not allowed in the diploma together with", "can no be included in degree together with"], waysOther: ["får ej ingå i samma examen som", "få ej ingå i examen tillsammans med", "kan inte ingå i examen samtidigt som"],
    waysNote: "Six of the ways the university writes the same rule, misprints and all",
    stop: "When it finds a sentence it doesn’t know, it stops until a person has read the page.",
    now: "You search among 545 courses and see your plan as a timetable, where two courses at the same time turn red.",
    own: "No account is needed. I made it as a student, and it isn’t the university’s own.",
  },
  sv: {
    spread: "Kurserna för de sista terminerna låg utspridda i flera av universitetets system.",
    one: "Jag ville ha ett ställe där man kan söka bland dem och se hela planen.",
    board: {
      plan: "Planen, efter termin, period och block", term: "Termin", period: "Period", of: "av 90 hp", loose: "Lösa kurser",
      start: "Kurser ur exempelplanen på LiTHePlan, och tre lösa. Tryck på dem.",
      fits: "{name} tar sin tid: termin {term}, period {period}, block {block}.",
      clash: "{name} och {other} vill ha samma plats: termin {term}, period {period}, block {block}.",
      move: "Flytta TDDD04 till termin 9", moved: "{name} ges i termin 9 också, och där är platsen ledig.",
      pair: "De krockar aldrig. Men bara en av {a} och {b} räknas i examen, så summan står still.",
      out: "{gone} är ute ur planen igen.", not: "räknas inte",
    } satisfies BoardWords,
    same: "Vissa kurser får inte räknas i samma examen.",
    says: "”Får ej ingå i examen samtidigt som TNM096”", saysNote: "Det står på sidan för TDDC17.", quiet: "På sidan för TNM096 står det inget om det.",
    first: "Artificiell intelligens", second: "Artificiell intelligens, principer och tekniker",
    often: "Universitetet skriver det ofta bara på den ena kursens sida, och ibland bara på ett språk.",
    both: "Ett program läser sidorna på båda språken och kontrollerar varje par från båda håll.",
    count: `${pairs.length} par bland de 545 kurserna. ${oneSided} av dem står bara på den ena av de två sidorna.`,
    list: "Paren som inte får räknas i samma examen", by: { first: "det står hos {a}, inte hos {b}", second: "det står hos {b}, inte hos {a}", both: "det står hos båda" },
    ways: ["får ej ingå i samma examen som", "få ej ingå i examen tillsammans med", "kan inte ingå i examen samtidigt som"], waysOther: ["cannot be included in the same degree as", "is not allowed in the diploma together with", "can no be included in degree together with"],
    waysNote: "Sex av sätten som universitetet skriver samma regel på, med skrivfel och allt",
    stop: "Hittar det en mening det inte känner igen stannar det tills en människa har läst sidan.",
    now: "Du söker bland 545 kurser och ser din plan som ett schema, där två kurser på samma tid blir röda.",
    own: "Inget konto behövs. Jag gjorde den som student, och den är inte universitetets egen.",
  },
};

// The red ends in the columns of a timetable, each at its own block.
const Columns = ({ className, tall }: { className: string; tall: number[] }) => <div aria-hidden="true" className={`ltp-columns ${className}`}>{tall.map((h, n) => <i key={n} style={css({ "--h": h, "--n": n })} />)}</div>;

export function Litheplan({ t, lang, find }: { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find }) {
  const s = copy[lang], other = lang === "en" ? "sv" : "en";
  return (
    <div className="own ltp">
      <Band className="ltp-ground" field={GREY} ink="#1e1e1e">
        <Columns className="ltp-hang" tall={[3, 1.4, 2.3, 0.8, 1.8, 1.1, 2.6]} />
        <h2 className="title ltp-spread">{s.spread}</h2>
        <Board lang={lang} t={s.board} />
        <p className="title ltp-one">{s.one}</p>

        <h2 className="title ltp-same">{s.same}</h2>
        <div className="ltp-two">
          <div className="ltp-page"><b>TDDC17</b><span>{s.first}</span><q>{s.says}</q></div>
          <div className="ltp-page ltp-quiet"><b>TNM096</b><span>{s.second}</span></div>
          <p>{s.saysNote}</p><p>{s.quiet}</p>
        </div>
        <p className="large ltp-often">{s.often}</p>

        <div className="ltp-all">
          <div><p className="title">{s.both}</p><p className="large">{s.count}</p></div>
          <ul aria-label={s.list}>{pairs.map(([a, b, by]) => <li className="ltp-pair" data-by={by} key={a + b}><b>{a}</b><b>{b}</b><span className="vh">: {s.by[by].replace("{a}", a).replace("{b}", b)}</span></li>)}</ul>
        </div>

        <div className="ltp-ways">
          <ul aria-label={s.waysNote}>{s.ways.flatMap((w, n) => [<li key={w}>{w}</li>, <li key={n} lang={other}>{s.waysOther[n]}</li>])}</ul>
          <div aria-hidden="true" className="ltp-unknown" />
          <p className="ltp-note">{s.waysNote}</p>
          <p className="title">{s.stop}</p>
        </div>

        <div className="ltp-now"><p className="title">{s.now}</p><Near className={find("count") ? "" : "planner"} find={find} lang={lang} name="planner" /></div>
        <Columns className="ltp-rise" tall={[0.9, 2.2, 1.2, 3, 1.7, 2.5, 1.4]} />
      </Band>
      <Band className="last ltp-end" field={last} ink="#ffffff">
        <p className="title">{s.own}</p>
        {t.part}{t.more}
        <div aria-hidden="true" className="tail blocks">{(["TGTU99", "TDDE01", "TDDD04", "TAOP88", "TSBK07"] as const).map((code, i) => <i className={code === "TAOP88" ? "free" : ""} key={code} style={css({ "--n": i })}>{code}</i>)}</div>
      </Band>
    </div>
  );
}
