import type { Text } from "@/types";

// The few words that belong to the design. Facts come from lib/data.
export const copy = {
  skip: { en: "Skip to the content", sv: "Hoppa till innehållet" },
  menu: { en: "Menu", sv: "Meny" },
  pages: { en: "All pages", sv: "Alla sidor" },
  close: { en: "Close", sv: "Stäng" },
  rooms: [
    { path: "/projects", name: { en: "Projects", sv: "Projekt" } },
    { path: "/papers", name: { en: "Papers", sv: "Rapporter" } },
    { path: "/playground", name: { en: "Playground", sv: "Prova själv" } },
    { path: "/photography", name: { en: "Photography", sv: "Foto" } },
    { path: "/ask", name: { en: "Ask", sv: "Fråga" } },
  ],
  other: { en: "Svenska", sv: "English" },
  contact: { en: "Contact", sv: "Kontakt" },
  copyMail: { en: "Copy", sv: "Kopiera" },
  copyAddress: { en: "Copy the address", sv: "Kopiera adressen" },
  copied: { en: "Copied", sv: "Kopierad" },
  cv: { en: "Download CV", sv: "Ladda ner CV" },
  play: { en: "Play", sv: "Spela" },
  pause: { en: "Pause", sv: "Pausa" },
  home: { en: "Start page", sv: "Startsidan" },
} satisfies Record<string, Text | { path: string; name: Text }[]>;
