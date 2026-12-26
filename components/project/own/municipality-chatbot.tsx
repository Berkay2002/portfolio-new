import { Hall } from "./lazy";
import type { texts } from "../story";
import type { HallWords } from "./chatbot-hall";
import { Band, css } from "./parts";
import "./municipality-chatbot.css";

// The municipality chatbot: the town hall of the first screen goes on downwards. Its windows are the pages of the website, and under the ground stand the
// municipality's own servers. The municipality, its pages and the answers are made up. The three ways to search are the project's own.
export const last = "#001a36";
const INK = "#eaf4ff";

const words: Record<"en" | "sv", HallWords> = {
  en: {
    ask: "Ask a question",
    pages: ["Schools", "Waste", "Library", "Water", "Building", "Recycling", "Parking", "Opening hours", "Permits", "Care", "Fees", "Roads", "Maps", "Contact", "Swimming", "Forms"],
    asked: [
      { question: "When is the recycling centre open?", answer: "On weekdays from 10 to 19, and on Saturdays from 10 to 15.", word: [5, 7], meaning: [1], linked: [1, 5, 7], at: 5 },
      { question: "Which day is the rubbish collected?", answer: "Every other Tuesday. Put the bin out the evening before.", word: [10], meaning: [1, 5], linked: [5, 1, 10], at: 1 },
      { question: "How do I apply for a building permit?", answer: "With a form. Send a drawing of what you want to build and a map of the plot.", word: [4, 8], meaning: [15], linked: [8, 12, 15], at: 8 },
    ],
    ways: ["It looks for the words in the question,", "for pages about the same thing,", "and for pages that are linked to them."],
    found: "From the page “{page}”.",
    made: "The municipality, its pages and the answers here are made up.",
  },
  sv: {
    ask: "Ställ en fråga",
    pages: ["Skolor", "Sopor", "Bibliotek", "Vatten", "Bygga", "Åter\u00advinning", "Parkering", "Öppet\u00adtider", "Bygglov", "Omsorg", "Avgifter", "Vägar", "Kartor", "Kontakt", "Badhus", "Blanketter"],
    asked: [
      { question: "När har återvinningscentralen öppet?", answer: "Vardagar mellan 10 och 19, och lördagar mellan 10 och 15.", word: [5, 7], meaning: [1], linked: [1, 5, 7], at: 5 },
      { question: "Vilken dag hämtas soporna?", answer: "Varannan tisdag. Ställ ut kärlet kvällen innan.", word: [1], meaning: [5], linked: [5, 1, 10], at: 1 },
      { question: "Hur söker jag bygglov?", answer: "Med en blankett. Skicka med en ritning av det du vill bygga och en karta över tomten.", word: [8], meaning: [4, 15], linked: [8, 12, 15], at: 8 },
    ],
    ways: ["Den letar efter orden i frågan,", "efter sidor om samma sak", "och efter sidor som är länkade till dem."],
    found: "Från sidan ”{page}”.",
    made: "Kommunen, sidorna och svaren här är påhittade.",
  },
};

// The cellar: the servers, with a lamp each.
const racks = [0, 1, 2, 3, 4, 5];
const Servers = () => <div aria-hidden="true" className="kom-servers">{racks.map((r) => <div key={r}>{Array.from({ length: 7 }, (_, i) => <i key={i} style={css({ "--n": (r * 5 + i * 3) % 11 })} />)}</div>)}</div>;

export function Chatbot({ t, lang }: { t: ReturnType<typeof texts>; lang: "en" | "sv" }) {
  return (
    <div className="own kom">
      <Band className="kom-wall" field="#002347" ink={INK}><Hall t={words[lang]}>{t.why}</Hall></Band>
      <Band className="kom-cellar last" field={last} ink={INK}>
        <div className="kom-now"><section className="when">{t.now}</section>{t.part}{t.more}</div>
        <Servers />
      </Band>
    </div>
  );
}
