import type { Locale, Text, ThesisBenchmarkData } from "@/types";

// The thesis benchmark. One row is one model with one way to instruct it; the ring is an agent on its own, the dot is the work
// split between several. The buttons are radio buttons, so changing measure works without a script: the marks only move.
const copy = {
  title: { en: "One agent or several", sv: "En agent eller flera" },
  read: {
    en: "The ring is one agent working alone, the dot is the work split between several. A long line means that the split mattered.",
    sv: "Ringen är en agent som arbetar ensam, pricken är arbetet uppdelat på flera. En lång linje betyder att uppdelningen hade betydelse.",
  },
  measure: { en: "Show", sv: "Visa" },
  one: { en: "one agent", sv: "en agent" },
  several: { en: "several agents", sv: "flera agenter" },
  hard: { en: "Finding by description was hardest", sv: "Svårast var att hitta efter beskrivning" },
  hardNote: { en: "Share of tasks solved, over all 18 setups.", sv: "Andel lösta uppgifter, över alla 18 upplägg." },
  tasks: { en: "tasks", sv: "uppgifter" },
};
const setups: ["Prompt" | "Skill" | "Skill+Meta", Text][] = [
  ["Prompt", { en: "Full prompt", sv: "Allt i prompten" }],
  ["Skill", { en: "Skills", sv: "Skills" }],
  ["Skill+Meta", { en: "Guided skills", sv: "Skills med vägledning" }],
];
const measures = [
  { key: "passRate", from: 62, to: 92, show: (v: number) => `${Math.round(v)} %`, name: { en: "Solved", sv: "Lösta" }, note: { en: "Share of the 52 tasks where the answer had the right tests and facts in it.", sv: "Andel av de 52 uppgifterna där svaret innehöll rätt tester och fakta." } },
  { key: "ndcg10", from: 0.42, to: 0.75, show: (v: number) => v.toFixed(2), name: { en: "Ranking", sv: "Rangordning" }, note: { en: "How high up in the list the right tests came, from 0 to 1 (NDCG@10).", sv: "Hur högt upp i listan rätt tester hamnade, från 0 till 1 (NDCG@10)." } },
  { key: "meanScore", from: 3.2, to: 4.55, show: (v: number) => v.toFixed(2), name: { en: "Quality", sv: "Kvalitet" }, note: { en: "How good the answer was, from 1 to 5, judged by a language model.", sv: "Hur bra svaret var, från 1 till 5, bedömt av en språkmodell." } },
  { key: "time", from: 25, to: 525, show: (v: number) => `${Math.round(v)} s`, name: { en: "Time", sv: "Tid" }, note: { en: "Seconds per task. Here a dot far to the right is a slow answer.", sv: "Sekunder per uppgift. Här är en prick långt till höger ett långsamt svar." } },
] as const;

// The 52 tasks by kind: how many, and the mean pass rate over all setups, from the thesis's own results (lib/site/quiet-check.tsx).
export const families: { name: Text; n: number; pass: number; what: Text }[] = [
  { name: { en: "Lookup", sv: "Uppslag" }, n: 10, pass: 95.0, what: { en: "find something by its name", sv: "hitta något efter dess namn" } },
  { name: { en: "Traceability", sv: "Spårbarhet" }, n: 16, pass: 94.1, what: { en: "follow the links between requirements and tests", sv: "följa länkarna mellan krav och tester" } },
  { name: { en: "Impact", sv: "Påverkan" }, n: 8, pass: 66.7, what: { en: "say which tests a change affects", sv: "säga vilka tester en ändring påverkar" } },
  { name: { en: "Comparison", sv: "Jämförelse" }, n: 4, pass: 66.7, what: { en: "explain how two sets differ", sv: "förklara hur två mängder skiljer sig" } },
  { name: { en: "Search", sv: "Sökning" }, n: 14, pass: 54.0, what: { en: "find tests described in other words", sv: "hitta tester som beskrivs med andra ord" } },
];

const dec = (s: string, lang: Locale) => (lang === "sv" ? s.replace(".", ",") : s);

export function Benchmark({ data, lang }: { data: ThesisBenchmarkData; lang: Locale }) {
  const models = [...new Set(data.mainResults.map((r) => r.model))].reverse(); // the largest change first
  const of = (model: string, setup: string, strategy: string) => data.mainResults.find((r) => r.model === model && r.augmentation === setup && r.strategy === strategy)!;
  return (
    <section aria-labelledby="benchmark" className="bm">
      <div className="bm-head">
        <h2 className="title" id="benchmark">{copy.title[lang]}</h2>
        <p>{copy.read[lang]}</p>
      </div>
      <fieldset className="bm-pick">
        <legend className="vh">{copy.measure[lang]}</legend>
        {measures.map((m, i) => (
          <label key={m.key}>
            <input defaultChecked={i === 0} name="measure" type="radio" value={i} />
            <span>{m.name[lang]}</span>
          </label>
        ))}
      </fieldset>
      <p className="bm-notes">
        {measures.map((m, i) => (
          <span className={`bm-${i}`} key={m.key}>{m.note[lang]}</span>
        ))}
      </p>
      {models.map((model) => (
        <div className="bm-model" key={model}>
          <h3>{model}</h3>
          <ul>
            {setups.map(([id, name]) => {
              const pair = [of(model, id, "ReAct"), of(model, id, "P&E")];
              const vars: Record<string, string> = {};
              measures.forEach((m, i) => {
                const [a, b] = pair.map((r) => ((parseFloat(m.show(r[m.key])) - m.from) / (m.to - m.from)) * 100) as [number, number];
                vars[`--a${i}`] = a.toFixed(1); // where the number says: equal numbers stand under each other
                vars[`--b${i}`] = b.toFixed(1);
                vars[`--s${i}`] = b >= a ? "1" : "-1"; // which side of its mark a number stands on
              });
              return (
                <li key={id} style={vars as React.CSSProperties}>
                  <span className="bm-setup">{name[lang]}</span>
                  <span className="bm-plot">
                    <i className="bm-line" />
                    {pair.map((r, k) => (
                      <span className={k ? "bm-dot" : "bm-dot bm-ring"} key={k}>
                        <i />
                        <b>
                          <span className="vh">{k ? copy.several[lang] : copy.one[lang]}: </span>
                          {measures.map((m, i) => (
                            <span className={`bm-${i}`} key={m.key}>{dec(m.show(r[m.key]), lang)}</span>
                          ))}
                        </b>
                      </span>
                    ))}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}

export function Families({ lang }: { lang: Locale }) {
  return (
    <section aria-labelledby="hard" className="fa">
      <h2 className="title" id="hard">{copy.hard[lang]}</h2>
      <ul>
        {families.map((f) => (
          <li key={f.name.en} style={{ "--v": f.pass } as React.CSSProperties}>
            <span className="fa-bar"><b>{f.name[lang]}</b></span>
            <b className="fa-value">{Math.round(f.pass)} %</b>
            <span className="fa-what">{f.n} {copy.tasks[lang]}: {f.what[lang]}</span>
          </li>
        ))}
      </ul>
      <p>{copy.hardNote[lang]}</p>
    </section>
  );
}
