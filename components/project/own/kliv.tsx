import { kliv } from "@/lib/data/projects/kliv";
import type { texts } from "../story";
import { Bars } from "./ends";
import type { ClubWords } from "./kliv-calendar";
import { Calendar } from "./lazy";
import { Band, type Find, Near, Pic } from "./parts";
import "./kliv.css";

// KLIV IF: the week that hangs from the top of the club's own page hangs over this one too. It is the club's calendar, and the visitor may change it.
const GREEN = "#a7af9b";
export const last = "#d8231c";

// What the site writes, by its own rules (lib/activity-dates.ts, lib/activity-facts.ts and config/content.ts in github.com/Berkay2002/kliv).
// When an activity costs money the word "free" goes from its headings by itself.
const words: Record<"en" | "sv", ClubWords> = {
  en: {
    short: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    month: "March",
    mon: "Mar",
    sports: ["Boxing", "Archery", "Gymnastics", "Floorball", "Chess", "Giant Jenga", "Football"],
    free: "Free",
    paid: "Costs money",
    pick: "The day in the club’s calendar",
    other: "Another sport",
    price: "Another price",
    how: "You are the club now. Change the day, the sport or the price.",
    second: "The second list",
    differs: "It still says {d}.",
    agrees: "Right now they happen to say the same.",
    says: "All four now say {d}, {s}, {p}.",
    home: "The start page",
    next: "Next holiday activity",
    place: "Kärsbyhallen",
    costs: { free: "All children. Free.", paid: "All children. Costs money." },
    list: "The holiday page",
    heads: { free: "Free holiday activities", paid: "Holiday activities" },
    search: "What search engines read",
    titles: { free: "Free holiday activities in Norsborg and Botkyrka", paid: "Holiday activities in Norsborg and Botkyrka" },
    shared: "The picture in the chat when a parent shares it",
    mail: "The mail to subscribers",
    subject: "New activity: {s}",
    yes: "Say yes",
    back: "Hang it up again",
    sent: "On its way.",
    example: "The activity is an example and no mail is sent from here. The rules are the site’s own.",
  },
  sv: {
    short: ["mån", "tis", "ons", "tor", "fre", "lör", "sön"],
    days: ["måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag", "söndag"],
    month: "mars",
    mon: "mars",
    sports: ["Boxning", "Bågskytte", "Gymnastik", "Innebandy", "Schack", "Jättejenga", "Fotboll"],
    free: "Gratis",
    paid: "Kostar",
    pick: "Dagen i föreningens kalender",
    other: "En annan idrott",
    price: "Ett annat pris",
    how: "Nu är du föreningen. Ändra dagen, idrotten eller priset.",
    second: "Den andra listan",
    differs: "Den säger fortfarande {d}.",
    agrees: "Just nu råkar de säga samma sak.",
    says: "Alla fyra säger nu {d}, {s}, {p}.",
    home: "Startsidan",
    next: "Nästa lovaktivitet",
    place: "Kärsbyhallen",
    costs: { free: "Alla barn. Gratis.", paid: "Alla barn. Kostar pengar." },
    list: "Sidan om loven",
    heads: { free: "Gratis lovaktiviteter", paid: "Lovaktiviteter" },
    search: "Det sökmotorerna läser",
    titles: { free: "Gratis lovaktiviteter i Norsborg och Botkyrka", paid: "Lovaktiviteter i Norsborg och Botkyrka" },
    shared: "Bilden i chatten när en förälder delar den",
    mail: "Mejlet till prenumeranterna",
    subject: "Ny aktivitet: {s}",
    yes: "Säg ja",
    back: "Häng upp det igen",
    sent: "På väg.",
    example: "Aktiviteten är ett exempel, och inget mejl skickas härifrån. Reglerna är sajtens egna.",
  },
};

export function Kliv({ t, lang, find }: { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find }) {
  const { problem, choice } = kliv.decision!, cut = choice[lang].lastIndexOf(". ") + 1; // its last sentence is about the mail
  return (
    <div className="own klv">
      <Band className="klv-club" field={GREEN} ink="#000000">
        <Calendar
          film={<Pic lang={lang} m={find("week-phone", "film")} sizes="(max-width: 759px) 100vw, 26vw" />}
          mail={<p>{choice[lang].slice(cut + 1)}</p>}
          only={<>{t.title}<p>{choice[lang].slice(0, cut)}</p></>}
          problem={<p>{problem[lang]}</p>}
          t={words[lang]}
          why={t.why}
        />
      </Band>
      <Band className="klv-steps" field="#ffffff" ink="#000000">
        <Near find={find} lang={lang} name="first-time" />
        <section className="when">{t.now}</section>
      </Band>
      <Band className="klv-hang" field="#000000" ink="#ffffff">
        <Pic className="if-wide" lang={lang} m={find("way")} sizes="62vw" />
        <Pic className="if-narrow" lang={lang} m={find("way-close")} sizes="100vw" />
        <Pic className="if-wide" lang={lang} m={find("monday-phone")} sizes="25vw" />
        <i aria-hidden="true" />
      </Band>
      <Band className="klv-end last" field={last} ink="#ffffff">
        <div className="klv-mine">{t.part}{t.more}</div>
        <Bars />
      </Band>
    </div>
  );
}
