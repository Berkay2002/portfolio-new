import type { texts } from "../story";
import { Loop } from "./ends";
import { css } from "./parts";
import { SayNo } from "./lazy";
import { TwoWays } from "./ways";
import "./thesis.css";

// The master's thesis: one question on its way. It goes in among all 11,366 tests, through the two ways of working, and then there is one that nothing answers.
// Every number is in the published text: the task with 83 tests on page 27, the made-up requirement on page 55, who said no in table 4.8.
export const last = "#f58a1f";
const TESTS = 11366, FOUND = 83, TASKS = 52, none = [3, 7, 10, 14, 19, 22, 27, 30, 34, 37, 41, 44, 48, 51];
const copy = {
  en: {
    ask: "If component X is updated, which test cases would be affected?",
    task: "One of the tasks, with the name taken out. There is a dot for every test.",
    found: "of 11,366 tests are the right answer.", dots: "Which dots light up is made up here.",
    journeys: "The 52 tasks. Fourteen of them come back empty, and should.",
    best: "The best of the 18 setups I tried said no in eight of the fourteen. The worst did in four.",
    no: { lead: "This question is about a requirement that does not exist. You are the agent.", ways: ["words", "meaning", "links", "tables"], drawing: "The four ways to search", again: "Search again", first: "Search", stop: "Say that nothing matches", over: "Start again",
      nothing: "By {w}: nothing.", enough: "Nothing in any of the four ways. That is enough to answer.", more: "One of the agents went on. It made 60 searches and wrote 1,500 words before it said that the requirement does not exist.",
      early: "You said no without looking. That is wrong too: 38 of the 52 tasks have an answer.", soon: "It is right, but you could not know yet. {n} ways are left.", soonOne: "It is right, but you could not know yet. One way is left.", right: "Right. Nothing matches, and that is the answer." },
  },
  sv: {
    ask: "Om komponent X uppdateras, vilka testfall skulle påverkas?",
    task: "En av uppgifterna, med namnet borttaget. Det finns en prick för varje test.",
    found: "av 11\u00a0366 tester är rätt svar.", dots: "Vilka prickar som tänds är påhittat här.",
    journeys: "De 52 uppgifterna. Fjorton av dem kommer tomma tillbaka, och ska göra det.",
    best: "Den bästa av de 18 uppsättningar jag provade sa nej i åtta av de fjorton. Den sämsta gjorde det i fyra.",
    no: { lead: "Den här frågan gäller ett krav som inte finns. Du är agenten.", ways: ["ord", "betydelse", "länkar", "tabeller"], drawing: "De fyra sätten att söka", again: "Sök igen", first: "Sök", stop: "Säg att inget passar", over: "Börja om",
      nothing: "Efter {w}: inget.", enough: "Inget på något av de fyra sätten. Det räcker för att svara.", more: "En av agenterna fortsatte. Den gjorde 60 sökningar och skrev 1\u00a0500 ord innan den sa att kravet inte finns.",
      early: "Du sa nej utan att leta. Det är också fel: 38 av de 52 uppgifterna har ett svar.", soon: "Det stämmer, men du kunde inte veta det än. {n} sätt är kvar.", soonOne: "Det stämmer, men du kunde inte veta det än. Ett sätt är kvar.", right: "Rätt. Inget passar, och det är svaret." },
  },
};

// The same dots each time the page is built.
const spots = (cols: number, rows: number) => {
  const seen = new Set<number>();
  for (let n = 7; seen.size < FOUND; ) seen.add((n = (n * 48271) % 2147483647) % (cols * rows));
  return [...seen].map((i) => [i % cols, Math.floor(i / cols)] as const);
};
function Field({ cols, id, way, along, className }: { cols: number; id: string; way: string; along: "x" | "y"; className: string }) {
  const rows = Math.floor(TESTS / cols), rest = TESTS - rows * cols, w = cols * 10, h = rows * 10;
  return (
    <svg aria-hidden="true" className={`ths-field ${className}`} viewBox={`0 0 ${w} ${h + 10}`}>
      <defs><pattern height="10" id={id} patternUnits="userSpaceOnUse" width="10"><circle cx="5" cy="5" r="2.4" /></pattern></defs>
      <path d={`M0 0H${w}V${h}H${rest * 10}V${h + 10}H0Z`} fill={`url(#${id})`} />
      {spots(cols, rows).map(([x, y]) => <circle className="ths-hit" cx={x * 10 + 5} cy={y * 10 + 5} key={`${x} ${y}`} r="6.5" style={css({ "--t": (along === "x" ? x / cols : y / rows).toFixed(3) })} />)}
      <circle className="ths-ball" r="23" style={{ offsetPath: `path("${way}")` }} />
    </svg>
  );
}

export function Thesis({ t, lang }: { t: ReturnType<typeof texts>; lang: "en" | "sv" }) {
  const s = copy[lang];
  const first = (
    <>
      <div className="ths-in">{t.why}</div>
      <div className="ths-among">
        <p className="ths-ask">{s.ask}</p>
        <p className="ths-in">{s.task}</p>
        <Field along="y" className="if-narrow" cols={58} id="ths-tall" way="M290 -20C290 200 90 260 90 520S480 800 480 1080S60 1400 60 1700V2000" />
        <Field along="x" className="if-wide" cols={158} id="ths-wide" way="M-30 360C200 360 230 130 480 130S780 590 1060 590S1380 360 1610 360" />
        <p className="ths-found"><b>{FOUND}</b> {s.found} <small>{s.dots}</small></p>
      </div>
    </>
  );
  return (
    <div className="own thes ths">
      <TwoWays lang={lang} why={first}>
        <div className="ths-no">
          <div className="ths-told">{t.title}{t.problem}</div>
          <SayNo t={s.no} />
        </div>
        <div className="ths-tasks">
          <div className="ths-choice">{t.choice}</div>
          <div aria-label={s.journeys} className="ths-roads" role="img">
            {Array.from({ length: TASKS }, (_, i) => <b className={none.includes(i) ? "ths-none" : undefined} key={i} style={css({ "--n": (i * 7) % 13 })}><i /></b>)}
          </div>
          <p className="ths-best">{s.best}</p>
        </div>
        <div className="ths-end">{t.now}{t.part}{t.more}</div>
        <Loop />
      </TwoWays>
    </div>
  );
}
