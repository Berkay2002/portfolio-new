import type { Locale, Project, Text } from "@/types";

// The words of the project pages. The facts come from lib/data/projects.
export const words = {
  links: { en: "Links", sv: "Länkar" },
  why: { en: "Why I built it", sv: "Varför jag byggde det" },
  about: { en: "About the project", sv: "Om projektet" },
  decision: { en: "The hardest decision", sv: "Det svåraste beslutet" },
  result: { en: "The result", sv: "Resultatet" },
  role: { en: "My part", sv: "Min del" },
  more: { en: "More about how it works", sv: "Mer om hur det fungerar" },
  features: { en: "What it does", sv: "Vad det gör" },
  challenges: { en: "What was difficult", sv: "Vad som var svårt" },
  solution: { en: "How it is solved", sv: "Så är det löst" },
  outcome: { en: "What came of it", sv: "Vad det blev" },
  services: { en: "The parts", sv: "Delarna" },
  facts: { en: "Facts", sv: "Fakta" },
  next: { en: "The next project", sv: "Nästa projekt" },
  all: { en: "All projects", sv: "Alla projekt" },
  enlarge: { en: "Show large", sv: "Visa stort" },
  before: { en: "Previous", sv: "Förra" },
  after: { en: "Next", sv: "Nästa" },
  outside: { en: "Open on its own", sv: "Öppna för sig" },
  play: { en: "Play", sv: "Spela" },
  pause: { en: "Pause", sv: "Pausa" },
  world: { en: "A piece of the game's world, cut out and floating in the sky: green hills on top, a river under the grass, and a cave and ore in the cut side", sv: "Ett utskuret stycke av spelets värld som svävar i himlen: gröna kullar överst, en flod under gräset, och en grotta och malm i snittet" },
  square: { en: "Albyrådet's new page laid down like a town square, with a basketball hoop, giant chess, minigolf, four in a row and a candy floss machine standing on it. A ball is on its way through the hoop.", sv: "Albyrådets nya sida utlagd som ett torg, och på den står en basketkorg, jätteschack, minigolf, fyra i rad och en sockervaddsmaskin. En boll är på väg genom korgen." },
  reader: { en: "A drawing of a woman who looks up from the annual report of a housing association", sv: "En tecknad kvinna som tittar upp från en bostadsrättsförenings årsredovisning" },
  "genomlyst-report": { en: "A drawn annual report with an index tab for every page a figure came from, the grade D stamped on its cover, and a ruler that says weak, okay and good", sv: "En ritad årsredovisning med en flik för varje sida som en siffra kom från, betyget D stämplat på omslaget och en linjal där det står svag, okej och bra" },
  close: { en: "Close", sv: "Stäng" },
} satisfies Record<string, Text>;

// Older texts may still have dashes in them. Between words they become commas, between numbers "to".
export const plain = (s: string, lang: Locale) =>
  s.replace(/(\d)\s*[–—]\s*(\d)/g, lang === "sv" ? "$1 till $2" : "$1 to $2").replace(/\s*[—–]\s*(?=[.,;:!?)]|$)/g, "").replace(/\s*[—]\s*|\s+–\s+/g, ", ").replace(/–/g, "-");

// The older fields have their Swedish in a field of its own.
type Old = "description" | "detailedDescription" | "solution" | "outcome";
export function old(p: Project, key: Old, lang: Locale) {
  const s = (lang === "sv" && p[`${key}Sv`]) || p[key];
  return s ? plain(s, lang) : undefined;
}
export function oldList(p: Project, key: "features" | "challenges", lang: Locale) {
  return ((lang === "sv" && p[`${key}Sv`]) || p[key] || []).map((s) => plain(s, lang));
}

// "2026-12-25" is 25 December 2026, "2026-12" December 2026, "2026" just the year.
export function day(date: string, lang: Locale) {
  const [y, m, d] = date.slice(0, 10).split("-");
  if (!m) return y!;
  return new Intl.DateTimeFormat(lang === "sv" ? "sv-SE" : "en-GB", { year: "numeric", month: "long", day: d ? "numeric" : undefined, timeZone: "UTC" }).format(new Date(`${y}-${m}-${d ?? "01"}T12:00:00Z`));
}

// C++, CUDA and Python
export const list = (items: string[], lang: Locale) => new Intl.ListFormat(lang === "sv" ? "sv-SE" : "en-GB", { type: "conjunction" }).format(items);
