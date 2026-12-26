import type { Project } from "@/types";

export const freeTvAddon: Project = {
  id: "free-tv-addon",
  name: "Free TV",
  group: "other",
  entry: "short",
  summary: { en: "Free television channels in one list, checked every day.", sv: "Gratis tv-kanaler i en lista som kontrolleras varje dag." },
  color: "#7b5bf5",
  colorInk: "#ffffff",
  why: { en: "The open lists of free channels are long, and many of the channels in them no longer work.", sv: "De öppna listorna med gratiskanaler är långa, och många av kanalerna i dem fungerar inte längre." },
  decision: {
    problem: { en: "Channels stop working without warning.", sv: "Kanaler slutar fungera utan förvarning." },
    choice: { en: "Every stream is tested once a day. A channel keeps up to three working sources, so the next one can take over.", sv: "Varje ström testas en gång om dagen. En kanal behåller upp till tre fungerande källor, så att nästa kan ta över." },
  },
  result: { date: "2026-11-22", text: { en: "You open one list in the video app Stremio, and the channels in it work. About half of them also show what is on in the coming days.", sv: "Du öppnar en enda lista i videoappen Stremio, och kanalerna i den fungerar. Ungefär hälften visar också vad som sänds de närmaste dagarna." } },
  role: { en: "My own project. I wrote the check, and GitHub runs it every day.", sv: "Mitt eget projekt. Jag har skrivit kontrollen, och GitHub kör den varje dag." },
  stack: ["Python", "GitHub Actions"],
  links: [
    { kind: "source", label: { en: "Source code", sv: "Källkod" }, href: "https://github.com/Berkay2002/free-tv-addon" },
  ],
  repos: ["Berkay2002/free-tv-addon"],
  title: "Free TV: Live Channels for Stremio",
  description:
    "An add-on for Stremio with free Swedish, Turkish and English channels. A job on GitHub tests every stream daily, removes the dead ones and adds a programme guide.",
  descriptionSv:
    "Ett tillägg till Stremio med gratis svenska, turkiska och engelska kanaler. Ett jobb på GitHub testar varje ström dagligen, tar bort de döda och lägger till en programtablå.",
  technologies: ["Python", "GitHub Actions", "Stremio"],
  githubLink: "https://github.com/Berkay2002/free-tv-addon",
};
