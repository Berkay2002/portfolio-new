import type { texts } from "../story";
import { Ring } from "./ends";
import { Level } from "./finly-level";
import { Phrase, type PhraseWords } from "./finly-phrase";
import { Band, css, type Find, Near } from "./parts";
import "./finly.css";

// Finly: the page is one month, drawn to scale. What is left is a yellow level that sinks while the bills pass, and from the last bill on the page stays in what is left.
// The bills are the ones in the example plan the app offers (src/store/sampleData.ts), a month of each as its own engine counts them on 7 October 2026.
export const last = "#f5c53b";
const INCOME = 34200, COSTS = 25532, SAVED = 5700;
type Bill = [amount: number, en: string, sv: string];
// Each inner list is a row on a phone and a column on a computer.
const paid: Bill[][][] = [
  [[[7300, "Rent", "Hyra"]]],
  [[[2200, "Car loan", "Billån"]], [[1500, "Student loan", "Studielån"], [500, "Credit card", "Kreditkort"]], [[500, "Electricity", "El"], [350, "Internet", "Internet"], [350, "Home insurance", "Hem\u00adförsäkring"]]],
  [[[3207, "Food", "Mat"]], [[900, "Restaurants", "Restaurang"], [400, "Clothes", "Kläder"], [300, "Haircuts", "Frisör"]]],
  [[[850, "Fuel", "Bensin"], [450, "Car insurance", "Bil\u00adförsäkring"]], [[800, "Nights out", "Utekvällar"], [500, "Hobbies", "Hobbyer"]], [[450, "Gym", "Gym"], [300, "Streaming", "Strömning"], [300, "Phone", "Mobil"]], [[325, "Parking", "Parkering"], [208, "Car service", "Service"], [192, "Car tax", "Bilskatt"]], [[280, "Software", "Program"], [200, "Games", "Spel"], [150, "Cinema", "Bio"], [120, "Music", "Musik"]]],
  [[[667, "Holidays", "Semester"], [500, "Christmas", "Jul"]], [[500, "Electronics", "Elektronik"], [450, "Yearly bills", "Årsavgifter"], [383, "Presents", "Presenter"]], [[250, "Life insurance", "Liv\u00adförsäkring"], [150, "Income insurance", "Inkomst\u00adförsäkring"]]],
];
const saved: Bill[][][] = [[[[1800, "Long-term savings", "Långsiktigt sparande"]], [[1300, "A buffer", "En buffert"], [600, "A new laptop", "En ny dator"]], [[1000, "A trip", "En resa"], [1000, "Another car", "En annan bil"]]]];
const sum = (b: Bill[]) => b.reduce((n, [v]) => n + v, 0);

const copy = {
  en: { month: "An example month in Finly. This much comes in.", costs: "The bills of the month", saved: "Put aside", left: "Left" },
  sv: { month: "En exempelmånad i Finly. Så här mycket kommer in.", costs: "Månadens räkningar", saved: "Undanlagt", left: "Kvar" },
};
// The phrase was made for this page by the app's own code, and what it sealed is the same example plan.
const PHRASE = "tortoise escape rare toilet whip notable pave uncover oak project voice exhaust".split(" ");
const phrase: Record<"en" | "sv", PhraseWords> = {
  en: { how: "Put the last word in its place.", words: "Example words", shut: "This is all the sync server ever has.", open: "All twelve are there, so the plan can be read.", plan: "The example plan" },
  sv: { how: "Sätt det sista ordet på plats.", words: "Exempelord", shut: "Det här är allt synkservern har.", open: "Alla tolv är där, så planen går att läsa.", plan: "Exempelplanen" },
};
const SEALED = "bjFtNiMYntGAFlEizERt5gQmoPbLGTwur6h8XkafdWXE1lTt4uw4jwh+bHmauK2IRbZs+1QHl2cGTXJw5RKfdM/unPs6HusRaljU1J5LJlKmTrSkt5ZMqFACCQyT/oU0A9y2VLldi168SahMxwXO4fh7I+Kyg7mrI1SjlPSbGVjzFB3+c/EE68CTTqbbdqEpmBpHm2msyjkZ/4SLokXRsGDy8Ik7ddDhj0TDaHy7R6NOK4HVA/NSfU6gGxYYHdxj++WYGf8KHd704nmYoaVLyjtqyFvM9bEqi7o+nm+Zpl1As6FsDbTqdmFYLi5S5/QFlveSE7J5u9XDyqOxMkuL4Ub/kLTTHObLQRDoYnS07GVtMCN7tXS7WJGAFOdTlik5/Id4ekFezOZIqQ9ogpNNZGsZ26WqLzkK6nBlA+BIvHNZoDfW+agsMadxzKT9ru9kmGqj7xLOnjw3dZoTbbtNpm+GKc/FxwsO0X5olsgkiYutO65ZiatgERGyFCb8s4dS37JKATMgJWpAesNyQPa6WUXozxhFtYkrD6X2QiY2vhppM8zJgkUP0lSboNsZsEyaMbdERm2SJfVEXHlLSlD4MlNnXKnENJqgdI8U9itilzVQeTHXUFaCefg2DgC1/HFFddXWGNtbKTAk6nSPZUfmdJbA7MAXn2zGVTTdhMP23WPaopWEnQcdseMJXVSy";

const said = (v: number, lang: "en" | "sv") => v.toLocaleString(lang === "sv" ? "sv-SE" : "en-GB");
const Bills = ({ of, name, lang }: { of: Bill[][][]; name: string; lang: "en" | "sv" }) => (
  <ul aria-label={name}>
    {of.map((part, i) => (
      <li className="fnl-part" key={i} style={css({ "--n": sum(part.flat()) })}>
        <ul>
          {part.map((row) => (
            <li key={row[0]![1]} style={css({ "--n": sum(row) })}>
              <ul>{row.map(([v, en, sv]) => <li className={v > 3000 ? "fnl-huge" : v > 1200 ? "fnl-big" : undefined} key={en} style={css({ "--n": v })}><span>{lang === "sv" ? sv : en}</span> <b>{said(v, lang)}</b></li>)}</ul>
            </li>
          ))}
        </ul>
      </li>
    ))}
  </ul>
);

export function Finly({ t, lang, find }: { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find }) {
  const s = copy[lang];
  return (
    <div className="own fnl">
      <Band className="fnl-all last" field={last} ink="#2d2100">
        <Level
          after={<div className="fnl-now"><section className="when">{t.now}</section><Near find={find} lang={lang} name="afford" /></div>}
          costs={COSTS + SAVED}
          income={INCOME}
          lang={lang}
          left={<><p className="vh">{s.left}</p><p className="fnl-sum">{said(INCOME - COSTS - SAVED, lang)}</p></>}
          level={<div className="fnl-why">{t.why}<p>{s.month}</p></div>}
        >
          <div className="fnl-costs"><Bills lang={lang} name={s.costs} of={paid} /></div>
          <div className="fnl-saved"><Bills lang={lang} name={s.saved} of={saved} /></div>
        </Level>
        <div className="fnl-key">
          {t.title}
          <div className="fnl-says">{t.problem}{t.choice}</div>
          <Phrase plan={[...paid, ...saved].flat(2).map(([v, en, sv]) => `${(lang === "sv" ? sv : en).replace("\u00ad", "")} ${said(v, lang)}`).join(", ")} sealed={SEALED} t={phrase[lang]} words={PHRASE} />
        </div>
        <div className="fnl-end">{t.part}{t.more}</div>
        <Ring />
      </Band>
    </div>
  );
}
