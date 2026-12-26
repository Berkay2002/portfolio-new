import type { Project } from "@/types";
import { image } from "../media";

export const primitiveUi: Project = {
  id: "primitive-ui",
  name: "Primitive UI",
  group: "other",
  entry: "short",
  summary: {
    en: "Buttons, sliders and other parts for apps, drawn from scratch instead of taken ready-made.",
    sv: "Knappar, reglage och andra delar till appar, ritade från grunden i stället för hämtade färdiga.",
  },
  color: "#0468d7",
  colorInk: "#ffffff",
  why: { en: "I wanted to understand what Flutter, a toolkit for building apps, does before anything shows on the screen.", sv: "Jag ville förstå vad Flutter, en verktygslåda för att bygga appar, gör innan något syns på skärmen." },
  result: { date: "2025-12-18", text: { en: "Buttons, sliders and other parts are drawn line by line, with a page of documentation where they can be tried.", sv: "Knappar, reglage och andra delar ritas streck för streck, med en dokumentationssida där de går att prova." } },
  role: { en: "A course project in TDDC73 at Linköping University.", sv: "Ett kursprojekt i TDDC73 vid Linköpings universitet." },
  stack: ["Flutter", "Dart", "Next.js"],
  links: [
    { kind: "live", label: { en: "Read the documentation", sv: "Läs dokumentationen" }, href: "https://tddc73.vercel.app" },
    { kind: "source", label: { en: "Source code", sv: "Källkod" }, href: "https://github.com/Berkay2002/TDDC73" },
  ],
  repos: ["Berkay2002/TDDC73"],
  media: [
    image("primitive-ui/slider", { en: "The slider in the documentation: three of them running, in blue, purple and green", sv: "Reglaget i dokumentationen: tre stycken i gång, i blått, lila och grönt" }, { screen: "desktop" }),
    image("primitive-ui/button", { en: "The button in the documentation, in its six variants", sv: "Knappen i dokumentationen, i sina sex varianter" }, { screen: "desktop" }),
    image("primitive-ui/slider-close", { en: "The three sliders close up, each with its value", sv: "De tre reglagen på nära håll, vart och ett med sitt värde" }),
    image("primitive-ui/button-close", { en: "The six variants of the button close up: filled in purple, grey and red, with an outline, and as text only", sv: "Knappens sex varianter på nära håll: fyllda i lila, grått och rött, med kontur och som bara text" }),
  ],
  title: "Primitive UI Library",
  description:
    "Flutter components drawn from scratch with CustomPaint, Canvas and RenderBox instead of the ready-made widgets, with a documentation site where they can be tried.",
  descriptionSv:
    "Flutter-komponenter ritade från grunden med CustomPaint, Canvas och RenderBox i stället för de färdiga widgetarna, med en dokumentationssajt där de går att prova.",
  technologies: [
    "Flutter",
    "Dart",
    "CustomPaint",
    "Canvas API",
    "RenderBox",
    "AnimationController",
    "Next.js (docs)",
    "Nextra 4",
    "Tailwind v4",
    "Pagefind",
  ],
  link: "https://tddc73.vercel.app",
  imageAlt: "Primitive UI components and documentation site",
  imageAltSv: "Primitive UI:s komponenter och dokumentationssajt",
  detailedDescription:
    "There are nine components: a card, a toggle switch, a slider, a progress ring, a button, a text field, and three that place other components beside, below or on top of each other. Each one draws itself directly on the canvas, and none uses Flutter’s ready-made Column, Row, Stack or Card. The documentation site is built with Nextra 4. It shows the components running, has code that can be edited in DartPad and lists every component’s settings in a table.",
  detailedDescriptionSv:
    "Det finns nio komponenter: ett kort, en strömbrytare, ett reglage, en förloppsring, en knapp, ett textfält och tre som placerar andra komponenter bredvid, under eller ovanpå varandra. Var och en ritar sig själv direkt på ytan, och ingen använder Flutters färdiga Column, Row, Stack eller Card. Dokumentationssajten är byggd med Nextra 4. Den visar komponenterna i gång, har kod som går att ändra i DartPad och listar varje komponents inställningar i en tabell.",
  features: [
    "Six components to look at and press (Card, ToggleSwitch, Slider, CircularProgress, Button, Input) and three that arrange others (VStack, HStack, ZStack)",
    "Shadows, rounded corners, colour changes and blur are drawn directly on the canvas",
    "A layout of its own that shares out the space, works out sizes and aligns the parts, without Flutter’s built-in layout",
    "Soft transitions when a switch is flipped, a card is lifted or a colour changes",
    "A documentation site with more than 20 running examples, code to edit, tables of settings, search and pages that explain how it works",
    "Tests for every component: presses, changes of state and unusual cases",
  ],
  featuresSv: [
    "Sex komponenter att se och trycka på (Card, ToggleSwitch, Slider, CircularProgress, Button, Input) och tre som ordnar andra (VStack, HStack, ZStack)",
    "Skuggor, rundade hörn, färgbyten och oskärpa ritas direkt på ytan",
    "En egen layout som fördelar utrymmet, räknar ut storlekar och justerar delarna, utan Flutters inbyggda layout",
    "Mjuka övergångar när en strömbrytare slås om, ett kort lyfts eller en färg ändras",
    "En dokumentationssajt med mer än 20 exempel i gång, kod att ändra i, tabeller med inställningar, sökning och sidor som förklarar hur det fungerar",
    "Tester för varje komponent: tryck, byten av läge och ovanliga fall",
  ],
  challenges: [
    "The layout had to be built from scratch. The parts are measured in two rounds: first those with a fixed size, then those that share the space that is left.",
    "Flutter’s ready-made animations work on widgets. Here every frame of a movement has to be drawn on the canvas.",
    "The documentation is static pages, but the examples are running Flutter apps. They must not make the pages slow or clumsy.",
  ],
  challengesSv: [
    "Layouten fick byggas från grunden. Delarna mäts i två omgångar: först de som har en fast storlek, sedan de som delar på utrymmet som blir över.",
    "Flutters färdiga animationer arbetar med widgetar. Här måste varje bild i en rörelse ritas på ytan.",
    "Dokumentationen är statiska sidor, men exemplen är Flutter-appar som är i gång. De får inte göra sidorna långsamma eller klumpiga.",
  ],
  solution:
    "Every component has a painter of its own that draws it, and a clock (AnimationController) that asks for a new picture as long as something moves. The three that arrange others are built on Flutter’s lowest layer for layout, RenderBox. In the documentation the examples are finished Flutter apps in frames of their own, so they load separately from the text.",
  solutionSv:
    "Varje komponent har en egen målare som ritar den, och en klocka (AnimationController) som ber om en ny bild så länge något rör sig. De tre som ordnar andra bygger på Flutters lägsta lager för layout, RenderBox. I dokumentationen är exemplen färdiga Flutter-appar i egna ramar, så de laddas för sig, skilda från texten.",
  outcome:
    "A component library where everything you see is drawn by its own code. It was the project in the course TDDC73 and got grade 5. It also shows how Flutter draws beneath its ready-made widgets. All the examples can be tried at tddc73.vercel.app.",
  outcomeSv:
    "Ett komponentbibliotek där allt man ser ritas av den egna koden. Det var projektet i kursen TDDC73 och fick betyg 5. Det visar också hur Flutter ritar under de färdiga widgetarna. Alla exempel går att prova på tddc73.vercel.app.",
  githubLink: "https://github.com/Berkay2002/tddc73",
};
