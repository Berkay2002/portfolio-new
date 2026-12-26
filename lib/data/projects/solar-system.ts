import type { Project } from "@/types";
import { film } from "../media";

export const solarSystem: Project = {
  id: "solar-system",
  name: "Solar System",
  nameSv: "Solsystemet",
  group: "other",
  entry: "short",
  summary: {
    en: "A Blender add-on that builds and animates solar systems.",
    sv: "Ett tillägg till Blender som bygger och animerar solsystem.",
  },
  color: "#1b2a5c",
  colorInk: "#ffffff",
  why: { en: "A course project about modelling movement with mathematics.", sv: "Ett kursprojekt om att modellera rörelse med matematik." },
  result: { date: "2025-01-27", text: { en: "Build your own solar system in Blender, press play and watch the planets find their paths.", sv: "Bygg ditt eget solsystem i Blender, tryck på play och se planeterna hitta sina banor." } },
  role: { en: "One of four in the course TNM085 at Linköping University.", sv: "En av fyra i kursen TNM085 vid Linköpings universitet." },
  stack: ["Python", "Blender", "NumPy"],
  links: [
    { kind: "download", label: { en: "Download the add-on", sv: "Ladda ner tillägget" }, href: "/downloads/SolarSystem.zip" },
    { kind: "source", label: { en: "Source code", sv: "Källkod" }, href: "https://github.com/Sahriz/BlenderSolarsystemSim" },
  ],
  media: [
    film("solar-system/planets", { en: "Mercury, Venus, Earth, Mars and Jupiter move around a glowing sun, with stars behind them", sv: "Merkurius, Venus, jorden, Mars och Jupiter rör sig runt en glödande sol, med stjärnor bakom" }),
  ],
  title: "Interactive Solar System Simulation",
  description:
    "A Blender add-on that calculates the planets’ paths step by step and turns them into an animation. A panel in Blender lets you build your own solar system.",
  descriptionSv:
    "Ett tillägg till Blender som beräknar planeternas banor steg för steg och gör dem till en animation. I en panel i Blender bygger man sitt eget solsystem.",
  technologies: [
    "Blender",
    "Python",
    "NumPy",
    "Blender API (bpy)",
    "Euler Method",
  ],
  institution: "Linköping University",
  image: "/images/projects/solar-system/planets-poster.avif",
  imageAlt: "Planets around a sun, made with the add-on",
  imageAltSv: "Planeter runt en sol, gjorda med tillägget",
  detailedDescription:
    "The add-on is for Blender 4.0 and later. Four of us made it in the course TNM085 Modelling Project. It calculates how planets move around a sun with Euler’s method: in every small step, gravity changes the speed and the speed changes the position. The eight real planets have pictures of their surfaces, and planets of your own get a pattern made by code. There are two modes. The simple one only counts the sun’s gravity, and the advanced one also counts the pull between the planets. The result is saved as an animation in Blender, so you can move back and forth in time or render the orbits as a film.",
  detailedDescriptionSv:
    "Tillägget är för Blender 4.0 och senare. Vi var fyra som gjorde det i kursen TNM085 Modelleringsprojekt. Det beräknar hur planeter rör sig runt en sol med Eulers metod: i varje litet steg ändrar gravitationen farten, och farten ändrar läget. De åtta riktiga planeterna har bilder av sina ytor, och egna planeter får ett mönster som görs med kod. Det finns två lägen. Det enkla räknar bara med solens gravitation, och det avancerade räknar också med hur planeterna drar i varandra. Resultatet sparas som en animation i Blender, så att man kan flytta sig fram och tillbaka i tiden eller rendera banorna som film.",
  features: [
    "The orbits are calculated in steps of 300 seconds, for as many years as you choose",
    "Mercury to Neptune are ready to use, with their real masses and their real greatest distances from the sun. Each starts at the speed that would give a circular orbit, √(GM/r)",
    "An advanced mode where the planets also pull at each other. It soon becomes slow with many planets",
    "Your own planets get a pattern and random colours made by code, and the real ones have pictures of their surfaces",
    "The sun glows, with a pattern that moves between a few fiery colours",
    "The result becomes an ordinary animation on Blender’s timeline",
  ],
  featuresSv: [
    "Banorna beräknas i steg om 300\u00a0sekunder, för så många år som man väljer",
    "Merkurius till Neptunus finns färdiga, med sina verkliga massor och sina verkliga största avstånd till solen. Var och en startar med farten som skulle ge en cirkelrund bana, √(GM/r)",
    "Ett avancerat läge där planeterna också drar i varandra. Det blir snabbt långsamt med många planeter",
    "Egna planeter får ett mönster och slumpade färger som görs med kod, och de riktiga har bilder av sina ytor",
    "Solen lyser, med ett mönster i några eldiga färger",
    "Resultatet blir en vanlig animation på Blenders tidslinje",
  ],
  challenges: [
    "Newer versions of Blender had changed names in the system for materials, so the code for the surfaces had to be updated.",
    "In the advanced mode every pair of planets has to be calculated in every step. Twice as many planets means about four times as much work, and there are many steps of 300 seconds in a year.",
    "The whole calculation runs in Blender’s main thread, so Blender cannot be used until it has finished.",
  ],
  challengesSv: [
    "Nyare versioner av Blender hade bytt namn på delar av systemet för material, så koden för ytorna fick uppdateras.",
    "I det avancerade läget måste varje par av planeter beräknas i varje steg. Dubbelt så många planeter ger ungefär fyra gånger så mycket arbete, och det går många steg om 300\u00a0sekunder på ett år.",
    "Hela beräkningen körs i Blenders huvudtråd, så Blender går inte att använda förrän den är klar.",
  ],
  solution:
    "The add-on has a panel of its own in Blender’s sidebar. In the code, planets and moons are built on the same description of a celestial body, with position, speed and acceleration in NumPy. Every hundredth position is saved, and when the calculation is finished they become the animation. While it runs, the panel says “Running simulation, please wait”.",
  solutionSv:
    "Tillägget har en egen panel i Blenders sidofält. I koden bygger planeter och månar på samma beskrivning av en himlakropp, med läge, fart och acceleration i NumPy. Vart hundrade läge sparas, och när beräkningen är klar blir de till animationen. Under tiden står det “Running simulation, please wait” i panelen.",
  outcome:
    "You can build a solar system from nothing or start from the real planets, run the calculation and get an animation. The simple mode is the quick one. The advanced one can take a long time, depending on how many planets there are and how many years you choose. The instructions therefore say that you should save your project and keep a copy first.",
  outcomeSv:
    "Man kan bygga ett solsystem från noll eller utgå från de riktiga planeterna, köra beräkningen och få en animation. Det enkla läget är det snabba. Det avancerade kan ta lång tid, beroende på hur många planeter det finns och hur många år man väljer. Därför står det i instruktionerna att man ska spara sitt projekt och ha en kopia först.",
  link: "/downloads/SolarSystem.zip",
  linkLabel: "Download Add-on (.zip)",
  linkLabelSv: "Ladda ner tillägg (.zip)",
  githubLink: "https://github.com/Sahriz/BlenderSolarsystemSim",
};
