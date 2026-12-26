import { Again, Back } from "./lazy";
import { words as say } from "../copy";
import type { texts } from "../story";
import { Grades } from "./ends";
import { example, grade, type Key, level, order, show } from "./genomlyst-rules";
import { Band, css, type Find, Near, Pic } from "./parts";
import "./genomlyst.css";

// Genomlyst: the page is a report one reads through. Its sheets pass, and each figure is caught in the field, in its zone, when its page goes by.
// Scroll back, or press a figure, and it lies on its page again. Rows and figures are the site's own example report. The sheets are drawn, and on each
// sheet with a figure a round window shows what the light from the first screen found there (design/tools/genomlyst_house.py, finds).
export const last = "#b4532a";
const PAGES = 17, FIRST = example.lossPage;

const copy = {
  en: {
    why: "Whoever wants to buy a flat gets a few days to judge a report of 20 to 60 pages.",
    made: "This is Genomlyst’s own example report, 17 pages, with the name changed. The sheets are drawn.",
    tools: "The tools I found mostly trusted the printed figures, or gave a grade without explaining it.",
    reads: "The AI only reads out the figures.",
    counts: "Ordinary code recalculates every one,",
    pages: "and each figure says which page it came from. Press one to go back there.",
    page: "Page", p: "p.", zones: ["Weak", "Okay", "Good"], points: "points", of: "of",
    loss: "Saving below 0", lossSum: "Saving per m² for the last three years, all below 0", lossVal: "3 years", cap: "at most a D",
    names: { saving: "Saving/m²", cash: "Cash", debt: "Debt/m²", sensitive: "Rate sensitivity", flow: "Cash flow", fees: "Share from fees", energy: "Energy/m²", interest: "Interest cost", shock: "Rate shock" } satisfies Record<Key, string>,
    sums: {
      saving: "Adjusted result ÷ total area", cash: "Cash and bank ÷ fees and rents", debt: "Interest-bearing debt ÷ area owned by members", sensitive: "Interest-bearing debt ÷ annual fees", flow: "Cash flow from operations ÷ total area",
      fees: "Annual fees ÷ total operating income", energy: "Heating, electricity and water ÷ total area", interest: "Interest costs ÷ total operating income", shock: "What new interest rates on the loans would add ÷ annual fees",
    } satisfies Record<Key, string>,
    go: "Go to page",
    sum: "{p} of {m} points is a {by}.", but: "But the saving has been below zero three years in a row, and then the rules stop at {l}.",
    rules: "Read the rules", rulesNew: "opens Genomlyst",
    ai: "If an AI also sets the grade, the same report can get different grades on different days.",
    code: "Here the rules set it. Try to get another letter.",
    again: "Grade the same report again", once: "Graded once: {l}.", times: "Graded {n} times: {l} every time.",
    now: "Upload the report, and you see a grade, what it rests on and the page each figure came from.", free: "Three reports a month are free.",
  },
  sv: {
    why: "Den som vill köpa en bostadsrätt får några dagar på sig att bedöma en rapport på 20 till 60\u00a0sidor.",
    made: "Det här är Genomlysts egen exempelrapport, 17 sidor, med ändrat namn. Arken är ritade.",
    tools: "Verktygen jag hittade litade mest på de tryckta siffrorna, eller satte ett betyg utan att förklara det.",
    reads: "AI:n läser bara ut siffrorna.",
    counts: "Vanlig kod räknar om varje nyckeltal,",
    pages: "och varje siffra anger vilken sida den kommer från. Tryck på en för att gå dit.",
    page: "Sida", p: "sid", zones: ["Svag", "Okej", "Bra"], points: "poäng", of: "av",
    loss: "Minussparande", lossSum: "Sparande per kvm de tre senaste åren, alla under 0", lossVal: "3 år", cap: "aldrig bättre än D",
    names: { saving: "Sparande/kvm", cash: "Kassa", debt: "Skuld/kvm", sensitive: "Räntekänslighet", flow: "Kassaflöde", fees: "Årsavgifter", energy: "Energi/kvm", interest: "Räntekostnad", shock: "Räntechock" } satisfies Record<Key, string>,
    sums: {
      saving: "Justerat resultat ÷ total yta", cash: "Kassa och bank ÷ avgifter och hyror", debt: "Räntebärande skulder ÷ yta med bostadsrätt", sensitive: "Räntebärande skulder ÷ årsavgifter", flow: "Kassaflöde från driften ÷ total yta",
      fees: "Årsavgifter ÷ summa rörelseintäkter", energy: "Värme, el och vatten ÷ total yta", interest: "Räntekostnader ÷ summa rörelseintäkter", shock: "Vad nya räntor på lånen skulle lägga till ÷ årsavgifter",
    } satisfies Record<Key, string>,
    go: "Gå till sida",
    sum: "{p} av {m} poäng är ett {by}.", but: "Men sparandet har legat under noll tre år i rad, och då stannar reglerna på {l}.",
    rules: "Läs reglerna", rulesNew: "öppnar Genomlyst",
    ai: "Om en AI också sätter betyget kan samma rapport få olika betyg olika dagar.",
    code: "Här sätter reglerna det. Försök få en annan bokstav.",
    again: "Betygsätt samma rapport igen", once: "Betygsatt en gång: {l}.", times: "Betygsatt {n} gånger: {l} varje gång.",
    now: "Ladda upp årsredovisningen, så ser du ett betyg, vad det bygger på och vilken sida varje siffra kommer från.", free: "Tre rapporter i månaden är gratis.",
  },
};

// What is printed on a sheet, as grey strokes: words of uneven length, and now and then a column of sums at the right.
function strokes(seed: number, rows: number, table?: boolean) {
  let s = seed * 7919 + 13;
  const some = () => ((s = (s * 16807) % 2147483647) % 1000) / 1000;
  return Array.from({ length: rows }, (_, r) => {
    const y = 6 + r * 15, end = table ? 520 + some() * 160 : r % 5 === 4 ? 300 + some() * 300 : 940 + some() * 60;
    let x = 0, line = "";
    while (x < end - 30) { const w = Math.min(26 + some() * 104, end - x); line += `M${x.toFixed(0)} ${y}h${w.toFixed(0)}`; x += w + 13; }
    return line + (table ? `M${(900 - some() * 50).toFixed(0)} ${y}H1000` : "");
  }).join("");
}
const Print = ({ seed, rows, table }: { seed: number; rows: number; table?: boolean }) => (
  <svg aria-hidden="true" className="gnl-print" style={css({ "--rows": rows })} preserveAspectRatio="none" viewBox={`0 0 1000 ${rows * 15}`}><path d={strokes(seed, rows, table)} /></svg>
);

// What the light found on a page, large, with its figure.
const own = (name: string, w: number) => `/images/own/genomlyst-${name}-${w}.avif`;
const Seen = ({ name, children }: { name: string; children: React.ReactNode }) => (
  <div aria-hidden="true" className="gnl-seen">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img alt="" decoding="async" height={900} loading="lazy" sizes="(min-width: 900px) 31vw, 70vw" src={own(name, 900)} srcSet={`${own(name, 480)} 480w, ${own(name, 900)} 900w`} width={900} />
    <div>{children}</div>
  </div>
);

export function Genomlyst({ t, lang, find }: { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find }) {
  const s = copy[lang], g = grade(example), n = order.length + 2; // the scale, the years of loss and the nine figures
  const on = (page: number) => order.filter((k) => example.pages[k] === page);
  const fill = (text: string) => text.replace("{p}", String(g.points)).replace("{m}", String(g.most)).replace("{by}", g.by).replace("{l}", g.letter);
  const words: Record<number, React.ReactNode> = {
    2: <p className="large">{s.tools}</p>,
    4: <p className="title">{s.reads}</p>,
    11: <p className="title">{s.counts}</p>,
    14: <p className="large">{s.pages}</p>,
  };
  // A row lies on its page at --home, and is caught i rows down.
  const rail = (i: number, page: number, nth: number) => css({ "--i": i, "--left": n - 1 - i, "--nth": nth, gridRow: `${page} / ${PAGES + 1}` });
  const zones = <><i /><i /><i /></>;

  const caught = (i: number, sum: number) => <span aria-hidden="true" className="gnl-tally" style={css({ "--i": i })}>{sum} {s.points}</span>;
  const figure = (key: Key, nth: number) => {
    const i = order.indexOf(key) + 2, at = level(key, example.figures[key]), page = example.pages[key];
    const sum = order.slice(0, i - 1).reduce((a, k) => a + level(k, example.figures[k]), 0);
    return (
      <div className="gnl-rail" key={key} style={rail(i, page, nth)}>
        <a className="gnl-row" href={`#sid-${page}`}>
          {zones}{caught(i, sum)}
          <span className="gnl-name">{s.names[key]} <small>{s.p}&nbsp;{page}</small></span>
          <b className="gnl-value" data-level={at}>{show(key, lang)}</b>
          <span className="vh">{s.zones[at]}, {at} {s.points}. {s.go} {page}</span>
        </a>
      </div>
    );
  };

  const sheets = Array.from({ length: PAGES }, (_, k) => {
    const page = k + 1, keys = on(page), loss = page === FIRST, slots = loss ? 2 : keys.length;
    const kind = page === 1 ? "first" : page === PAGES ? "field" : slots ? "found" : words[page] ? "said" : "thin";
    return (
      <div className="gnl-pass" key={page}>
        <section aria-label={`${s.page} ${page}`} className={`gnl-sheet ${kind}`} id={`sid-${page}`} style={css({ "--p": page, "--slots": slots, "--stop": keys.length ? order.indexOf(keys[0]!) + 2 : 1, gridRow: page })} tabIndex={-1}>
          <span aria-hidden="true" className="gnl-tab" data-level={loss ? 0 : keys.length ? level(keys[0]!, example.figures[keys[0]!]) : undefined}>{s.p} {page}</span>
          {page === 1 ? <><h2 className="title">{s.why}</h2><p className="gnl-made">{s.made}</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={say.reader[lang]} className="gnl-reader" decoding="async" height={1046} loading="lazy" sizes="(min-width: 900px) 36vw, 92vw" src="/images/own/reader.webp" srcSet={[640, 740, 860, 1147].map((w) => `/images/own/reader-${w}.avif ${w}w`).join(", ")} width={1147} />
          </> : null}
          {words[page]}
          {slots ? <>
            <div aria-hidden="true" className="gnl-slots">{loss ? <b className="gnl-years">{s.lossVal}</b> : null}{keys.map((key) => <b data-level={level(key, example.figures[key])} key={key}>{show(key, lang)}</b>)}</div>
            <div className="gnl-sums">{loss ? <p>{s.lossSum}</p> : keys.map((key) => <p key={key}>{s.sums[key]}</p>)}</div>
            <Seen name={loss ? "loss" : keys[0]!}>{loss ? <b data-level="0">{s.lossVal}</b> : keys.map((key) => <b data-level={level(key, example.figures[key])} key={key}>{show(key, lang)}</b>)}</Seen>
            <Print rows={7} seed={page + 40} table={page > 6 && page % 3 !== 0} />
          </> : null}
          {page === PAGES ? <Print rows={4} seed={page + 40} /> : null}
        </section>
        {loss ? (
          <>
            <div className="gnl-rail" style={rail(0, page, 0)}>
              <div className="gnl-row gnl-scale">
                <span className="gnl-name"><span className="gnl-all">{g.points} {s.of} {g.most}</span><span aria-hidden="true" className="gnl-none">0 {s.points}</span></span>
                {s.zones.map((z) => <b key={z}>{z}</b>)}
              </div>
            </div>
            <div className="gnl-rail" style={rail(1, page, 1)}>
              <a className="gnl-row gnl-loss" href={`#sid-${page}`}>
                <span className="gnl-name">{s.loss} <small>{s.p}&nbsp;{page}</small></span>
                <b className="gnl-value">{s.lossVal}: {s.cap}</b>
                <span className="vh">. {s.go} {page}</span>
              </a>
            </div>
          </>
        ) : null}
        {keys.map((key, nth) => figure(key, nth))}
      </div>
    );
  });

  return (
    <div className="own gnl">
      <Band className="last gnl-desk" field={last} ink="#ffffff">
        <Back>{sheets}</Back>
        <div className="gnl-long">
          <div className="gnl-verdict">
            <p className="title">{fill(s.sum)}</p>
            <p className="large">{fill(s.but)}</p>
            <b aria-hidden="true" className="gnl-stamp gnl-falls">{g.letter}</b>
            <p><a href="https://genomlyst.berkay.se/regler/" rel="noopener noreferrer" target="_blank">{s.rules}<span className="vh"> ({s.rulesNew})</span></a></p>
          </div>
          <div className="gnl-days">
            <p className="large">{s.ai}</p>
            <div aria-hidden="true" className="gnl-moods">{["B", "E", "C", "D"].map((l, i) => <b className="gnl-stamp" key={l} style={css({ "--turn": `${[-14, 9, -5, 12][i]}deg` })}>{l}</b>)}</div>
          </div>
          <div className="gnl-same"><h2 className="title">{s.code}</h2><Again t={s} /></div>
          <div className="gnl-now">
            <p className="title">{s.now}</p>
            <Pic className="melt if-wide" lang={lang} m={find("report", "film") ?? find("report")} say />
            <Pic className="melt if-narrow" lang={lang} m={find("report-phone", "film") ?? find("report-phone")} say />
          </div>
        </div>
        <div className="gnl-end">
          {find("monthly-cost", "film") ? <Near className="gnl-cost" find={find} kind="film" lang={lang} name="monthly-cost" /> : <Near className="cost" find={find} lang={lang} name="monthly-cost" />}
          <p className="title">{s.free}</p>
          {t.part}{t.more}
        </div>
        <Grades />
      </Band>
    </div>
  );
}
