import type { Metadata } from "next";
import Link from "next/link";
import "../../quiet.css";
import "./tdde19.css";

import { lengths, models, runs, table } from "@/components/playground/data";
import { Race } from "@/components/playground/race";
import { Colours } from "@/components/site/colours";
import { Foot } from "@/components/site/foot";
import { Pour } from "@/components/site/pour";
import { Word } from "@/components/site/word";
import { look } from "@/lib/site/fields";
import { to } from "@/lib/site/i18n";
import { pageMeta } from "@/lib/site/meta";
import type { Locale, Text } from "@/types";

const copy = {
  title: { en: "Three language models answer out loud", sv: "Tre språkmodeller svarar högt" },
  description: {
    en: "How long three language models make you wait for a spoken answer, measured in FastTalk by Berkay Orhan.",
    sv: "Hur länge tre lokala språkmodeller låter dig vänta på ett talat svar, uppmätt i FastTalk av Berkay Orhan.",
  },
  lead: {
    en: "You stop talking, and about a quarter of a second later the computer answers out loud.",
    sv: "Du slutar prata, och ungefär en kvarts sekund senare svarar datorn högt.",
  },
  how: {
    en: "That was the usual wait with the fastest of the three language models I tested. All of it runs on one computer: Whisper turns your speech into text, the model answers and Kokoro reads the answer aloud.",
    sv: "Så länge fick man oftast vänta med den snabbaste av de tre språkmodeller jag testade. Allt körs på en och samma dator: Whisper gör ditt tal till text, modellen svarar och Kokoro läser upp svaret.",
  },
  read: {
    en: "A dot is one answer, twenty for each model. The ring is the slowest of all thirty.",
    sv: "En prick är ett svar, tjugo för varje modell. Ringen är det långsammaste av alla trettio.",
  },
  stop: { en: "You stop talking", sv: "Du slutar prata" },
  half: { en: "Half a second", sv: "En halv sekund" },
  second: { en: "One second", sv: "En sekund" },
  usual: { en: "Play a usual answer", sv: "Spela ett vanligt svar" },
  slow: { en: "Play the slowest", sv: "Spela det långsammaste" },
  slowest: { en: "slowest", sv: "långsammast" },
  longer: { en: "Longer questions, longer wait", sv: "Längre frågor, längre väntan" },
  speech: { en: (s: string) => `${s} seconds of speech`, sv: (s: string) => `${s} sekunders tal` },
  before: { en: "began to answer before the question was over", sv: "började svara innan frågan var slut" },
  other: {
    en: "The long questions were measured without letting the steps overlap, so they can’t be compared with the two above.",
    sv: "De långa frågorna mättes utan att stegen fick överlappa, så de kan inte jämföras med de två ovanför.",
  },
  which: { en: "Which one to use", sv: "Vilken man ska välja" },
  worked: { en: (n: number) => `${n} of 30 runs worked`, sv: (n: number) => `${n} av 30 körningar fungerade` },
  all: { en: "All the numbers", sv: "Alla siffror" },
  when: { en: "Measured on 5 December 2025 with the first version of FastTalk, in the course TDDE19, with 30 runs per model and three lengths of question. All models were compressed to 4 bits (Q4).", sv: "Mätt den 5 december 2025 med den första versionen av FastTalk, i kursen TDDE19, med 30 körningar per modell och tre längder på frågan. Alla modeller var komprimerade till 4 bitar (Q4)." },
  project: { en: "About FastTalk", sv: "Om FastTalk" },
};
// What each is best at, in the order I would choose them.
const advice: { model: number; head: Text; text: Text }[] = [
  {
    model: 1,
    head: { en: "Best to talk to", sv: "Bäst att prata med" },
    text: { en: "The wait is almost the same every time, and you get used to it. But four of the long questions failed.", sv: "Väntan är nästan lika lång varje gång, och man vänjer sig. Men fyra av de långa frågorna misslyckades." },
  },
  {
    model: 0,
    head: { en: "Fastest", sv: "Snabbast" },
    text: { en: "It usually answers first, and it is best on short questions. Once it took almost a second.", sv: "Den svarar oftast först och är bäst på korta frågor. En gång tog det nästan en sekund." },
  },
  {
    model: 2,
    head: { en: "Never fails", sv: "Misslyckas aldrig" },
    text: { en: "Every run worked, long questions too, and its answers say the most. You wait a little longer for them.", sv: "Alla körningar fungerade, även de långa frågorna, och svaren är de mest utförliga. Man får vänta lite längre på dem." },
  },
];

export async function generateMetadata({ params }: PageProps<"/[lang]/playground/tdde19">): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  return pageMeta({ lang, path: "/playground/tdde19", title: copy.title[lang], description: copy.description[lang] });
}

// The answers piled up where they came: one step is 20 ms, and the drawing is as wide as a second.
const STEP = 20;
function pile(waits: number[], slowest: number) {
  const height: Record<number, number> = {};
  const dots = waits.toSorted((a, b) => a - b).map((ms) => {
    const at = Math.floor(ms / STEP);
    height[at] = (height[at] ?? 0) + 1;
    return { x: at * STEP + STEP / 2, y: height[at]! * STEP - STEP / 2, slow: ms === slowest };
  });
  if (!dots.some((d) => d.slow)) dots.push({ x: Math.floor(slowest / STEP) * STEP + STEP / 2, y: STEP / 2, slow: true });
  return dots;
}

export default async function FastTalk({ params }: PageProps<"/[lang]/playground/tdde19">) {
  const lang = (await params).lang as Locale;
  const l = look("fasttalk");
  const day = { ...l, field: l.pale, ink: l.deep, word: l.field };
  const piles = models.map((m, i) => pile(runs[i]!, m.slowest));
  const num = (n: number, digits = 1) => n.toLocaleString(lang === "sv" ? "sv-SE" : "en-GB", { maximumFractionDigits: digits });
  return (
    <main id="main">
      <Colours look={l} />
      <section className="ft">
        <Word lines={["280 ms"]} tall={2.5} wide={4.6} />
        <p className="ft-lead">{copy.lead[lang]}</p>
        <p className="ft-how">{copy.how[lang]}</p>
        <Race slow={copy.slow[lang]} usual={copy.usual[lang]}>
          <p className="ft-read">{copy.read[lang]}</p>
          <div className="ft-lanes">
            {models.map((m, i) => {
              const top = Math.max(...piles[i]!.map((d) => d.y)) + STEP / 2;
              return (
                <section className="ft-lane" key={m.name}>
                  <h2>
                    {m.name} <b>{num(m.median, 0)} ms</b>
                  </h2>
                  <svg aria-hidden="true" viewBox={`0 0 1000 ${top}`}>
                    {piles[i]!.map((d) => (
                      <circle className={d.slow ? "ft-ring" : undefined} cx={d.x} cy={top - d.y} key={`${d.x}-${d.y}`} r={d.slow ? 8 : 8.6} />
                    ))}
                  </svg>
                  <p className={m.slowest > 900 ? "ft-slowest ft-late" : "ft-slowest"} style={{ "--x": `${(m.slowest / 10).toFixed(1)}%` } as React.CSSProperties}>
                    <span className="vh">{copy.slowest[lang]}: </span>
                    {num(m.slowest, 0)} ms
                  </p>
                  <div aria-hidden="true" className="ft-line">
                    <i className="ft-usual" data-ms={m.median} style={{ width: `${m.median / 10}%` }} />
                    <i className="ft-slow" data-ms={m.slowest} style={{ width: `${m.slowest / 10}%` }} />
                  </div>
                </section>
              );
            })}
            <p aria-hidden="true" className="ft-axis">
              <span>{copy.stop[lang]}</span>
              <span>{copy.half[lang]}</span>
              <span>{copy.second[lang]}</span>
            </p>
          </div>
        </Race>
      </section>
      <Pour before={l.field} className="ft ft-day" look={day} seed="lengths">
        <h2 className="title">{copy.longer[lang]}</h2>
        {lengths.map((q, k) => (
          <section className="ft-ask" key={q.ask}>
            <div>
              <h3 lang="en">{q.ask}</h3>
              <p>{copy.speech[lang](num(q.seconds))}</p>
              {k === 2 ? <p>{copy.other[lang]}</p> : null}
            </div>
            <ul>
              {models.map((m, i) => {
                const w = q.waits[i];
                return (
                  <li key={m.name} style={{ "--v": (w ?? 0) / 7 } as React.CSSProperties}>
                    <span>{m.name}</span>
                    {w ? (
                      <span className="ft-bar">
                        <i />
                        <b>{k === 2 ? (lang === "sv" ? "cirka " : "about ") : ""}{w} ms</b>
                      </span>
                    ) : (
                      <span>{copy.before[lang]}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        <h2 className="title ft-which">{copy.which[lang]}</h2>
        {advice.map((a) => {
          const m = models[a.model]!;
          return (
            <section className="ft-pick" key={m.name}>
              <h3 className="title">{m.name}</h3>
              <p>
                <b>{a.head[lang]}.</b> {a.text[lang]}
              </p>
              <div>
                <p aria-hidden="true" className="ft-thirty">
                  {Array.from({ length: 30 }, (_, i) => (
                    <i className={i < m.ok ? undefined : "no"} key={i} />
                  ))}
                </p>
                <p>{copy.worked[lang](m.ok)}</p>
              </div>
            </section>
          );
        })}
        <p className="ft-when">{copy.when[lang]}</p>
        <details className="ft-all">
          <summary>{copy.all[lang]}</summary>
          <div aria-label={copy.all[lang]} className="ft-scroll" role="region" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <td />
                  {models.map((m) => <th key={m.name} scope="col">{m.name}</th>)}
                </tr>
              </thead>
              {table.map((g) => (
                <tbody key={g.name.en}>
                  <tr><th colSpan={4} scope="rowgroup">{g.name[lang]}</th></tr>
                  {g.rows.map((r) => (
                    <tr key={r.name.en}>
                      <th scope="row">{r.name[lang]}</th>
                      {r.values.map((v, i) => <td key={models[i]!.name}>{num(v, 2)}{r.unit ? ` ${r.unit}` : ""}</td>)}
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        </details>
        <Link className="link" href={to(lang, "/projects/fasttalk")} prefetch={false}>{copy.project[lang]}</Link>
      </Pour>
      <Foot before={l.pale} lang={lang} />
    </main>
  );
}
