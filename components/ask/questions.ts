import type { Locale } from "@/types";

// What the page is made of: first what an employer wonders, then what shows his range. Only questions the search answers right, with what must come first (lib/site/quiet-check.tsx asks them all).
export const questions: { ask: Record<Locale, string>; first: string }[] = [
  { ask: { en: "Who is|Berkay Orhan?", sv: "Vem är|Berkay Orhan?" }, first: "who" },
  { ask: { en: "What is his|best project?", sv: "Vilket är hans|bästa projekt?" }, first: "best" },
  { ask: { en: "Has he|made a film?", sv: "Har han|gjort en film?" }, first: "the-meridian" },
  { ask: { en: "What did he do|at Ericsson?", sv: "Vad gjorde han|på Ericsson?" }, first: "ericsson" },
  { ask: { en: "Has he built|anything with voice?", sv: "Har han byggt|något med röst?" }, first: "fasttalk vokko" },
  { ask: { en: "What has he|made in Rust?", sv: "Vad har han|gjort i Rust?" }, first: "vokko" },
  { ask: { en: "Can he do|design?", sv: "Kan han|designa?" }, first: "design" },
  { ask: { en: "Where did|he study?", sv: "Var har han|studerat?" }, first: "education" },
  { ask: { en: "How do I|reach him?", sv: "Hur når|jag honom?" }, first: "contact" },
];
