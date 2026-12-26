import { Drive, Road } from "./lazy";
import type { texts } from "../story";
import { Band, css, type Find, Pic } from "./parts";
import "./formula.css";

// FORMULA: the page is a stretch of Silverstone, to scale, and it is driven by scrolling. Each line across the road is one of the 240 calculations of a second, where the game's own physics put the car.
// The words stand on bridges, and where the red land closes over the road: the cars drive in under them and come out again.
export const last = "#e10600";
const copy = {
  en: {
    lines: "Each red line is one calculation of your car, made by that C++ file without starting the game. Where the car brakes for the first bend, they lie closer.",
    sent: "Every eighth line is wide. About that often, 30 times a second, the other players' computers are told where the car is.",
    all: "All six leave lines here. It is the same calculation for each of them.",
    say: "The road on this page takes the car {s} seconds. It is calculated {n} times on the way.",
    go: "See the page at that speed",
    map: "The road is drawn from map data,",
  },
  sv: {
    lines: "Varje rött streck är en beräkning av din bil, gjord av C++-filen utan att spelet startades. Där bilen bromsar in för första kurvan ligger de tätare.",
    sent: "Vart åttonde streck är brett. Ungefär så ofta, 30 gånger i sekunden, får de andra spelarnas datorer veta var bilen är.",
    all: "Här lämnar alla sex streck efter sig. Det är samma beräkning för var och en.",
    say: "Vägen på den här sidan tar {s} sekunder för bilen. Den räknas ut {n} gånger på vägen.",
    go: "Se sidan i den farten",
    map: "Vägen är ritad efter kartdata,",
  },
};

// So many metres of open road.
const Open = ({ metres }: { metres: number }) => <div className="frm-open" style={css({ "--n": metres })} />;
// Something that crosses over the road, with an edge that leans like a bend. `lean` says which way.
const Edge = ({ end }: { end?: boolean }) => <svg aria-hidden="true" className={end ? "frm-edge frm-under" : "frm-edge"} preserveAspectRatio="none" viewBox="0 0 100 100"><path d={end ? "M0 0V30C38 30 52 100 100 100V0Z" : "M0 100V0C48 0 62 70 100 70V100Z"} /></svg>;
const Over = ({ children, className = "", open }: { children: React.ReactNode; className?: string; open?: boolean }) => <div className={`frm-over ${className}`}><Edge /><div>{children}</div>{open ? null : <Edge end />}</div>;

export function Formula({ t, lang, find }: { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find }) {
  const s = copy[lang];
  return (
    <Road>
      <Band className="frm-road" field="#25282b" ink="#ffffff">
        <div data-from="-60">
          <div className="frm-first">{t.why}</div>
          <Open metres={15} />
          <Over className="frm-white">{t.title}{t.problem}</Over>
          <Open metres={12} />
        </div>
      </Band>
      <Pic className="frm-pic" lang={lang} m={find("silverstone-aerial")} />
      <Band className="frm-road last" field="#25282b" ink="#ffffff">
        <div data-from="226" data-lines="yours">
          <Over className="frm-land frm-other">{t.choice}</Over>
          <Open metres={15} />
          <Over className="frm-white frm-right"><p>{s.lines}</p></Over>
          <Open metres={15} />
          <Over className="frm-land frm-other"><p>{s.sent}</p></Over>
          <Open metres={25} />
        </div>
        <div data-from="on" data-lines="all">
          <Over className="frm-white frm-right frm-other">{t.now}</Over>
          <Open metres={17} />
          <div data-field={last} data-ink="#ffffff"><Over className="frm-land frm-end" open><p>{s.all}</p><Drive go={s.go} lang={lang} say={s.say} />{t.part}{t.more}<p className="frm-map">{s.map} <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a></p></Over></div>
        </div>
      </Band>
    </Road>
  );
}
