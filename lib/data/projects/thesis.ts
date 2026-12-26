import type { Project } from "@/types";
import { image } from "../media";

export const thesis: Project = {
  id: "thesis",
  name: "The master’s thesis",
  nameSv: "Examensarbetet",
  group: "research",
  entry: "page",
  summary: { en: "Which existing tests matter when the software changes? An AI agent searches among 11,366 of them.", sv: "Vilka befintliga tester spelar roll när programvaran ändras? En AI-agent söker bland 11\u00a0366 av dem." },
  color: "#2f4858",
  colorInk: "#ffffff",
  why: { en: "When a product has thousands of tests, nobody remembers them all. Someone who changes the software should be able to find the tests that matter by describing the change in ordinary words.", sv: "När en produkt har tusentals tester minns ingen alla. Den som ändrar programvaran ska kunna hitta testerna som spelar roll genom att beskriva ändringen med vanliga ord." },
  decision: {
    problem: { en: "An answer can sound right and still point to the wrong tests. Sometimes the right answer is that no such test exists.", sv: "Ett svar kan låta rätt och ändå peka på fel tester. Ibland är det rätta svaret att det inte finns något sådant test." },
    choice: { en: "I built a test with 52 tasks and checked answers. For fourteen of them the right answer is that nothing matches, so the agent also has to know when to say no.", sv: "Jag byggde ett prov med 52 uppgifter och kontrollerade svar. I fjorton av dem är det rätta svaret att inget passar, så agenten måste också veta när den ska säga nej." },
  },
  result: { date: "2026-06-19", text: { en: "I compared one agent working alone with several sharing the work, on three open language models. Neither was best everywhere: what helped one model did not always help another.", sv: "Jag jämförde en ensam agent med flera som delar på arbetet, på tre öppna språkmodeller. Inget av sätten var bäst överallt: det som hjälpte en modell hjälpte inte alltid en annan." } },
  role: { en: "My master’s thesis at Linköping University, written at Ericsson.", sv: "Min masteruppsats vid Linköpings universitet, skriven på Ericsson." },
  stack: ["Python", "PostgreSQL", "pgvector", "Neo4j"],
  milestones: [
    { date: "2025-11-28", title: { en: "A first prototype", sv: "En första prototyp" } },
    { date: "2026-01-28", title: { en: "The last work on the prototype, before the thesis takes another path", sv: "Sista arbetet på prototypen, innan uppsatsen tar en annan väg" } },
    { date: "2026-06-19", title: { en: "The finished text", sv: "Den färdiga texten" } },
  ],
  links: [
    { kind: "paper", label: { en: "Read the thesis", sv: "Läs uppsatsen" }, href: "/papers/when-agentic-workflows-help" },
    { kind: "source", label: { en: "The first prototype", sv: "Den första prototypen" }, href: "https://github.com/Berkay2002/agentic-rag-test-scope-analysis" },
  ],
  media: [
    image("thesis/two-designs", { en: "The two designs, from the thesis: one agent in a loop, and a planner with three workers", sv: "De två uppläggen, ur uppsatsen: en agent i en slinga, och en planerare med tre arbetare" }),
    image("thesis/two-designs-close", { en: "One of the two designs close up: a planner hands out the work to three workers", sv: "Ett av de två uppläggen på nära håll: en planerare delar ut arbetet till tre arbetare" }),
    image("thesis/title-page", { en: "The title of the thesis, from its first page", sv: "Uppsatsens titel, från första sidan" }),
  ],
  repos: ["Berkay2002/agentic-rag-test-scope-analysis"],
  title: "When Agentic Workflows Help: Master’s Thesis",
  description:
    "Master’s thesis at Linköping University, 2026. An AI agent searches a large collection of test cases by meaning, by words and by links, and the thesis compares two ways to organise the agent.",
  descriptionSv:
    "Masteruppsats vid Linköpings universitet, 2026. En AI-agent söker i en stor samling testfall efter betydelse, ord och länkar, och uppsatsen jämför två sätt att organisera agenten.",
  technologies: ["Python", "PostgreSQL", "pgvector", "Neo4j"],
  link: "/papers/when-agentic-workflows-help",
  linkLabel: "Read the thesis",
  linkLabelSv: "Läs uppsatsen",
  institution: "Linköping University",
};
