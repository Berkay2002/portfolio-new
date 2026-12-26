import type { texts } from "../story";
import { Ask, type AskWords } from "./inkwell-ask";
import { Tiles } from "./inkwell-tiles";
import { Band, css, type Find, Near, Pic } from "./parts";
import "./inkwell.css";

// Inkwell: one drop of ink. It runs out of the first screen and on down the page, past what he wanted, a page of his thesis one can ask about, and
// pages that are drawn in tiles, and fills the pool the page ends in.
const PAPER = "#e9e5db", INK = "#14213f";
export const last = "#2f5bea";

const copy = {
  en: {
    want: "I wanted to edit, sign and search PDF files",
    without: "without a new account and without a cloud.",
    pay: "And I already pay for an AI, so it should be able to help me inside the document.",
    how: "Ask about the document, or ask for a change, and each edit comes as a card that you apply or reject.",
    ask: {
      title: "Ask it for something",
      made: "This is a real page of my thesis. The answers are written beforehand.",
      page: "Page 2",
      asks: [
        { ask: "Which words are explained here? Mark them.", say: "Three: artifact, corpus and trace link.", card: "Highlight 3 words on page 2", done: "Marked. The three words stay yellow." },
        { ask: "Black out every “requirement”.", say: "The word is on the page three times.", card: "Black out 3 words on page 2", done: "Blacked out. The words are removed from the file, not just covered." },
        { ask: "Turn the page.", say: "A quarter turn to the right.", card: "Rotate page 2 by 90°", done: "Turned." },
      ],
      busy: "Reading the page",
      apply: "Apply", reject: "Reject",
      kept: "Nothing was changed. It is up to you.",
      undo: "Undo", undone: "Undone. The page is as it was before.",
      gone: "blacked out",
    } satisfies AskWords,
    runs: "It runs on the ChatGPT or Claude subscription you already have, through Codex or Claude Code, with no API key.",
    outside: "Claude Code and Codex can also work from outside, in the PDF you have open in Inkwell. You turn that on yourself, allow each document, and every change waits for your Apply.",
    off: "Leave both off, and nothing leaves your computer.",
    pages: "Six pages of my thesis, with diagrams and tables",
    tiles: { none: "Every tile had time to arrive. Scroll past the pages faster.", one: "You scrolled past 1 tile before it was drawn, so it was skipped.", many: "You scrolled past {n} tiles before they were drawn, so they were skipped." },
    build: "For now you build the app from its source code.",
  },
  sv: {
    want: "Jag ville kunna redigera, signera och söka i PDF-filer",
    without: "utan ett nytt konto och utan moln.",
    pay: "Och jag betalar redan för en AI, så den borde kunna hjälpa mig inne i dokumentet.",
    how: "Fråga om dokumentet, eller be om en ändring, så kommer varje ändring som ett kort som du godkänner eller avvisar.",
    ask: {
      title: "Be den om något",
      made: "Det här är en riktig sida ur mitt examensarbete. Svaren är skrivna i förväg.",
      page: "Sida 2",
      asks: [
        { ask: "Vilka ord förklaras här? Markera dem.", say: "Tre: artifact, corpus och trace link.", card: "Markera 3 ord på sida 2", done: "Markerat. De tre orden förblir gula." },
        { ask: "Maska varje ”requirement”.", say: "Ordet står tre gånger på sidan.", card: "Maska 3 ord på sida 2", done: "Maskat. Orden är borttagna ur filen, inte bara övertäckta." },
        { ask: "Vrid sidan.", say: "Ett kvarts varv åt höger.", card: "Vrid sida 2 med 90°", done: "Vriden." },
      ],
      busy: "Läser sidan",
      apply: "Godkänn", reject: "Avvisa",
      kept: "Inget ändrades. Det är du som bestämmer.",
      undo: "Ångra", undone: "Ångrat. Sidan är som den var innan.",
      gone: "maskat",
    } satisfies AskWords,
    runs: "Det går på den prenumeration på ChatGPT eller Claude som du redan har, genom Codex eller Claude Code, utan API-nyckel.",
    outside: "Claude Code och Codex kan också arbeta utifrån, i den PDF du har öppen i Inkwell. Det slår du på själv, du tillåter varje dokument, och varje ändring väntar på ditt godkännande.",
    off: "Låt båda vara av, så lämnar inget din dator.",
    pages: "Sex sidor ur mitt examensarbete, med figurer och tabeller",
    tiles: { none: "Alla rutor hann fram. Rulla förbi sidorna snabbare.", one: "Du rullade förbi 1 ruta innan den var ritad, så den hoppades över.", many: "Du rullade förbi {n} rutor innan de var ritade, så de hoppades över." },
    build: "Än så länge bygger du appen från källkoden.",
  },
};

// The drops at the foot of the first screen: where, how wide and how long. Each is a skirt that narrows to a stem with a round end.
const drops = [[-3, 12, 9], [7, 15, 24], [19, 12, 13], [28, 16, 37], [41, 10, 15], [61, 13, 11], [71, 15, 33], [83, 13, 15], [92, 14, 25]] as const;
const drop = (w: number, h: number) => {
  const m = w / 2, r = w * 0.17, n = r * 0.72, e = h - r;
  return `M0 -1V0C${m * 0.62} 0 ${m - n} ${h * 0.12} ${m - n} ${h * 0.36}V${e - r * 1.3}C${m - n} ${e - r * 0.6} ${m - r} ${e - r * 0.5} ${m - r} ${e}A${r} ${r} 0 0 0 ${m + r} ${e}C${m + r} ${e - r * 0.5} ${m + n} ${e - r * 0.6} ${m + n} ${e - r * 1.3}V${h * 0.36}C${m + n} ${h * 0.12} ${w - m * 0.62} 0 ${w} 0V-1Z`;
};

export function Inkwell({ t, lang, find }: { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find }) {
  const s = copy[lang];
  return (
    <div className="own inkp">
      <Band className="inkp-paper" field={PAPER} ink={INK}>
        <div aria-hidden="true" className="inkp-drops">{drops.map(([x, w, h], i) => <svg key={x} style={css({ "--x": x, "--w": w, "--n": i % 4 })} viewBox={`0 0 ${w} ${h}`}><path d={drop(w, h)} /></svg>)}<svg className="inkp-root" viewBox="0 0 180 90"><path d="M0 -1V0C62 0 85 22 85 85A5 5 0 0 0 95 85C95 22 118 0 180 0V-1Z" /></svg></div>
        <div aria-hidden="true" className="inkp-thread"><i /></div>
        <h2 className="title inkp-want">{s.want}</h2>
        <Near className="inkp-film" find={find} kind="film" lang={lang} name={find("fill", "film") ? "fill" : "move"} />
        <p className="title inkp-without">{s.without}</p>
        <p className="title inkp-pay">{s.pay}</p>
        <p className="large inkp-how">{s.how}</p>
        <Ask t={s.ask} />
        <div className="inkp-runs"><div><p className="large">{s.runs}</p><p className="large">{s.outside}</p></div><p className="title">{s.off}</p></div>
        <Tiles label={s.pages} t={s.tiles}>{t.problem}{t.choice}</Tiles>
        <div className="inkp-shows"><Pic className="if-wide" lang={lang} m={find("viewer")} sizes="74vw" />{find("tools-close") ? <Pic className="if-narrow" lang={lang} m={find("tools-close")} sizes="100vw" /> : <Pic className="if-narrow inkp-near" lang={lang} m={find("viewer")} sizes="150vw" />}</div>
        <svg aria-hidden="true" className="inkp-level" preserveAspectRatio="none" viewBox="0 0 1000 100"><path d="M0 101V46C90 20 170 24 260 44S430 74 520 52S700 14 790 34S930 66 1000 46V101Z" /></svg>
      </Band>
      <Band className="inkp-pool last" field={last} ink="#ffffff">
        <p className="title inkp-build">{s.build}</p>
        <div>{t.part}{t.more}</div>
      </Band>
    </div>
  );
}
