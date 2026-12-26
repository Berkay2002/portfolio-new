import type { Project } from "@/types";
import { film } from "../media";

export const atom: Project = {
  id: "atom",
  name: "Atom",
  group: "other",
  entry: "short",
  summary: { en: "The electron cloud of one atom, drawn as light.", sv: "Elektronmolnet runt en atom, ritat som ljus." },
  color: "#f5c53b",
  colorInk: "#111111",
  why: { en: "The pictures in chemistry books are flat. I wanted to turn an electron cloud around and see how it changes.", sv: "Bilderna i kemiböcker är platta. Jag ville kunna vrida på ett elektronmoln och se hur det förändras." },
  decision: {
    problem: { en: "The same mathematics is needed in the browser and in the desktop app, and a mistake in it would not be seen.", sv: "Samma matematik behövs i webbläsaren och i skrivbordsappen, och ett fel i den skulle inte märkas." },
    choice: { en: "It is written once, in Rust, and checked against another program’s answers. The browser runs the same code.", sv: "Den är skriven en gång, i Rust, och kontrollerad mot ett annat programs svar. Webbläsaren kör samma kod." },
  },
  result: { date: "2026-05-27", text: { en: "Step through the first eighteen elements, turn each cloud around and follow a guided tour. It runs in the browser and as a desktop app.", sv: "Gå igenom de första arton grundämnena, vrid på varje moln och följ en guidad tur. Den körs i webbläsaren och som skrivbordsapp." } },
  role: { en: "My own project.", sv: "Mitt eget projekt." },
  stack: ["Rust", "WebAssembly", "WebGL2"],
  links: [
    { kind: "live", label: { en: "Open Atom", sv: "Öppna Atom" }, href: "https://atom-eta-smoky.vercel.app" },
    { kind: "source", label: { en: "Source code", sv: "Källkod" }, href: "https://github.com/Berkay2002/atom" },
  ],
  repos: ["Berkay2002/atom"],
  media: [
    film("atom/3d", { en: "A 3d orbital of silicon, four glowing lobes, turns one whole turn", sv: "En 3d-orbital hos kisel, fyra glödande lober, vrids ett helt varv" }),
    film("atom/4f", { en: "A 4f orbital of silicon, with two large lobes and a ring of smaller ones, turns one whole turn", sv: "En 4f-orbital hos kisel, med två stora lober och en ring av mindre, vrids ett helt varv" }),
    film("atom/controls", { en: "Someone picks one orbital after another in the panel, and the cloud beside it changes shape while it turns", sv: "Någon väljer den ena orbitalen efter den andra i panelen, och molnet bredvid byter form medan det vrids" }, { screen: "desktop" }),
  ],
  title: "Atom: Electron Clouds in 3D",
  description:
    "Shows where the electron of an atom is likely to be, from hydrogen to argon, as a glowing cloud you can turn. The same Rust code calculates it in the browser and in the desktop app.",
  descriptionSv:
    "Visar var elektronen i en atom troligen finns, från väte till argon, som ett lysande moln som går att vrida. Samma Rustkod räknar ut det i webbläsaren och i skrivbordsappen.",
  technologies: ["Rust", "WebAssembly", "WebGL2", "wgpu", "Next.js"],
  link: "https://atom-eta-smoky.vercel.app",
  githubLink: "https://github.com/Berkay2002/atom",
  image: "/images/projects/atom/controls-poster.avif",
  imageAlt: "A neon orbital as a glowing cloud, with the controls beside it",
  imageAltSv: "En neonorbital som ett lysande moln, med reglagen bredvid",
};
