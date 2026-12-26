import type { texts } from "../story";
import { Drive, Road } from "./formula-road";
import { Band, type Find, Pic } from "./parts";
import "./formula.css";

// FORMULA: the page is a stretch of Silverstone, to scale, and it is driven by scrolling. Each line across the road is one of the 240 calculations of a second, where the game's own physics put the car.
export const last = "#25282b";
const copy = {
  en: {
    lines: "Each red line is one calculation of your car. Where it brakes for the first bend, they lie closer.",
    sent: "Every eighth line is wide. About that often, 30 times a second, the other players' computers are told where the car is.",
    alone: "The C++ file calculated these lines on its own. The game was never started.",
    all: "Now all six leave lines. It is the same calculation for each of them.",
    say: "The road on this page takes the car {s} seconds. It is calculated {n} times on the way.",
    go: "See the page at that speed",
    map: "The road is drawn from map data,",
  },
  sv: {
    lines: "Varje rött streck är en beräkning av din bil. Där den bromsar in för första kurvan ligger de tätare.",
    sent: "Vart åttonde streck är brett. Ungefär så ofta, 30 gånger i sekunden, får de andra spelarnas datorer veta var bilen är.",
    alone: "C++-filen har räknat ut strecken på egen hand. Spelet startades aldrig.",
    all: "Nu lämnar alla sex streck efter sig. Det är samma beräkning för var och en.",
    say: "Vägen på den här sidan tar {s} sekunder för bilen. Den räknas ut {n} gånger på vägen.",
    go: "Se sidan i den farten",
    map: "Vägen är ritad efter kartdata,",
  },
};

export function Formula({ t, lang, find }: { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find }) {
  const s = copy[lang];
  return (
    <Road>
      <Band className="frm-road frm-grid" field={last} ink="#ffffff">
        <div data-from="-62">
          <div className="frm-say">{t.why}</div>
          <div className="frm-say frm-off">{t.title}{t.problem}</div>
        </div>
      </Band>
      <Pic className="frm-pic" lang={lang} m={find("silverstone-aerial")} />
      <Band className="frm-road frm-brake" field={last} ink="#ffffff">
        <div data-from="206" data-lines="yours">
          <div className="frm-say"><div className="frm-choice">{t.choice}</div></div>
          <p className="frm-say">{s.lines}</p>
          <p className="frm-say">{s.sent}</p>
          <p className="frm-say">{s.alone}</p>
        </div>
      </Band>
      <Pic className="frm-pic" lang={lang} m={find("race-hud")} />
      <Band className="frm-road frm-all last" field={last} ink="#ffffff">
        <div data-from="372" data-lines="all">
          <div className="frm-say">{t.now}</div>
          <p className="frm-say">{s.all}</p>
          <div className="frm-say"><Drive go={s.go} lang={lang} say={s.say} /></div>
          <div className="frm-say">{t.part}{t.more}<p className="frm-map">{s.map} <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a></p></div>
        </div>
      </Band>
    </Road>
  );
}
