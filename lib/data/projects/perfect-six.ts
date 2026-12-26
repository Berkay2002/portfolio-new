import type { Project } from "@/types";
import { image } from "../media";

export const perfectSix: Project = {
  id: "perfect-six",
  name: "Perfect Six",
  group: "other",
  entry: "short",
  summary: { en: "Picks a balanced Pokémon team for a Minecraft adventure.", sv: "Väljer ett balanserat Pokémonlag för ett äventyr i Minecraft." },
  color: "#c8dccb",
  colorInk: "#111111",
  why: { en: "A strong team on paper is not much help if you can’t get it until the end of the game.", sv: "Ett starkt lag på pappret är inte till stor hjälp om du får det först i slutet av spelet." },
  decision: {
    problem: { en: "Advice that changes every time is hard to trust.", sv: "Råd som ändras varje gång är svåra att lita på." },
    choice: { en: "The same settings always give the same team. The game’s own data decides what is allowed.", sv: "Samma inställningar ger alltid samma lag. Spelets egna data avgör vad som är tillåtet." },
  },
  result: { date: "2026-07-23", text: { en: "Say what you like to play with, and it builds a team of six that you can catch in time. It can also help the team you already have.", sv: "Säg vad du gillar att spela med, så bygger den ett lag på sex som du hinner fånga. Den kan också hjälpa laget du redan har." } },
  role: { en: "My own project.", sv: "Mitt eget projekt." },
  stack: ["Next.js", "TypeScript"],
  links: [
    { kind: "live", label: { en: "Open Perfect Six", sv: "Öppna Perfect Six" }, href: "https://perfect-six-one.vercel.app" },
    { kind: "source", label: { en: "Source code", sv: "Källkod" }, href: "https://github.com/Berkay2002/perfect-six" },
  ],
  repos: ["Berkay2002/perfect-six"],
  media: [
    image("perfect-six/cards", { en: "A finished team with Gyarados, Charizard and Espeon among its six, a score of 90 out of 100 and the weaknesses they share", sv: "Ett färdigt lag med Gyarados, Charizard och Espeon bland de sex, 90 poäng av 100 och svagheterna de delar" }, { screen: "desktop" }),
    image("perfect-six/owned", { en: "The Pokémon the team starts from, Magikarp, Charmander and Eevee, under the settings for style and how early they can be caught", sv: "Pokémonen som laget utgår från, Magikarp, Charmander och Eevee, under inställningarna för stil och hur tidigt de går att fånga" }, { screen: "desktop" }),
    image("perfect-six/cards-phone", { en: "Gyarados, Charizard and Espeon as large cards on a phone, each with its role and its types", sv: "Gyarados, Charizard och Espeon som stora kort på en mobil, vart och ett med sin roll och sina typer" }, { screen: "phone" }),
    image("perfect-six/owned-close", { en: "Three slots filled with Magikarp, Charmander and Eevee, and a fourth that is still empty", sv: "Tre platser fyllda med Magikarp, Charmander och Eevee, och en fjärde som ännu är tom" }),
  ],
  title: "Perfect Six: A Team Builder for Cobbleverse",
  description:
    "Builds a team of six for the Minecraft pack Cobbleverse, or helps the team you already have. The same settings always give the same team, and everything runs in the browser.",
  descriptionSv:
    "Bygger ett lag på sex för Minecraft-paketet Cobbleverse, eller hjälper laget du redan har. Samma inställningar ger alltid samma lag, och allt körs i webbläsaren.",
  technologies: ["Next.js", "TypeScript", "Vitest"],
  link: "https://perfect-six-one.vercel.app",
  githubLink: "https://github.com/Berkay2002/perfect-six",
  image: "/images/projects/perfect-six/cards.avif",
  imageAlt: "Perfect Six with a team of six and its score",
  imageAltSv: "Perfect Six med ett lag och dess poäng",
};
