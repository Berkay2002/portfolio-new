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
  bars: { en: "Seven tall padded bars hang on chains like punch bags over a floor of judo mats, cut below so that together they make the point of the club's mark. They are called Boxing, Archery, Gymnastics, Floorball, Chess, Giant Jenga and Football. A black judo belt is tied round the white one, an arrow is stuck in Archery, and boxing gloves and a football hang under the two outermost.", sv: "Sju höga vadderade staplar hänger i kedjor som boxningssäckar över ett golv av judomattor, snett avskurna så att de tillsammans bildar spetsen i föreningens märke. På dem står Boxning, Bågskytte, Gymnastik, Innebandy, Schack, Jättejenga och Fotboll. Ett svart judobälte är knutet om den vita, en pil sitter i Bågskytte, och under de två yttersta hänger boxhandskar och en fotboll." },
  square: { en: "Albyrådet's new page laid down like a town square, with a basketball hoop, giant chess, minigolf, four in a row and a candy floss machine standing on it. A ball is on its way through the hoop.", sv: "Albyrådets nya sida utlagd som ett torg, och på den står en basketkorg, jätteschack, minigolf, fyra i rad och en sockervaddsmaskin. En boll är på väg genom korgen." },
  reader: { en: "A drawing of a woman who looks up from the annual report of a housing association", sv: "En tecknad kvinna som tittar upp från en bostadsrättsförenings årsredovisning" },
  house: { en: "An apartment building folded out of a sheet of an annual report. A light sees through its walls and finds a full cash box in the attic, 185% on page 8, a warm wall, 291 kr on page 13, a small loan, 1,724 kr on page 9, and an empty savings pig under zero, −77 kr on page 7. The house is stamped with a D.", sv: "Ett flerfamiljshus vikt ur ett blad i en årsredovisning. Ett ljus ser genom väggarna och hittar en full kassalåda på vinden, 185 % på sidan 8, en varm vägg, 291 kr på sidan 13, ett litet lån, 1 724 kr på sidan 9, och en tom spargris under noll, −77 kr på sidan 7. Huset är stämplat med ett D." },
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
