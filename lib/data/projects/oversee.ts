import type { Project } from "@/types";

export const oversee: Project = {
  id: "oversee",
  name: "Oversee",
  group: "other",
  entry: "short",
  summary: {
    en: "Daily work, reports and figures for a workshop, in one place.",
    sv: "En verkstads dagliga arbete, rapporter och siffror på ett ställe.",
  },
  color: "#1d4ed8",
  colorInk: "#ffffff",
  why: { en: "I wanted one place for a workshop’s whole day.", sv: "Jag ville samla verkstadens hela arbetsdag på ett ställe." },
  decision: {
    problem: { en: "Real cases rarely follow the planned order.", sv: "Riktiga ärenden följer sällan den tänkta ordningen." },
    choice: { en: "The board lets every car be moved to any step, instead of forcing an order.", sv: "Tavlan låter varje bil flyttas till vilket steg som helst, i stället för att tvinga fram en ordning." },
  },
  result: { date: "2026-11-03", text: { en: "In use at a workshop. The day starts on one page, and every car is dragged from step to step on a board.", sv: "Används på en verkstad. Dagen börjar på en enda sida, och varje bil dras från steg till steg på en tavla." } },
  role: { en: "I design it, build it and keep it running.", sv: "Jag ansvarar för designen, koden och driften." },
  stack: ["Next.js", "TypeScript", "Supabase", "PostgreSQL"],
  title: "Oversee: A Workshop’s Daily Work",
  description:
    "An operations tool for car workshops: reports on vehicle problems, cars followed through insurance and booking, and figures for the managers. The interface is in Swedish.",
  descriptionSv:
    "Ett arbetsverktyg för bilverkstäder: rapporter om fel på fordon, bilar som följs genom försäkring och bokning, och siffror för cheferna. Gränssnittet är på svenska.",
  technologies: ["TypeScript", "Next.js", "React 19", "Supabase", "PostgreSQL", "Tailwind CSS", "shadcn/ui", "Vitest"],
  detailedDescription:
    "Each workshop is an organisation of its own. Its members write reports on vehicle problems, with technician, category and the number of days taken, and follow each car through insurance and booking. Managers start on a page for today and have a board where cars are dragged between steps, and there are dashboards for how the work flows.",
  detailedDescriptionSv:
    "Varje verkstad är en egen organisation. Medlemmarna skriver rapporter om fel på fordon, med tekniker, kategori och antal dagar, och följer varje bil genom försäkring och bokning. Cheferna börjar på en sida för i dag och har en tavla där bilar dras mellan steg, och det finns översikter över hur arbetet flyter.",
  features: [
    "Reports on vehicle problems, with technician, category and time",
    "A board where every car can be moved to any step, and a start page for today",
    "Owners, administrators, members and technicians see different things, and the database enforces it",
    "Dashboards for reports, categories and how the cases flow",
  ],
  featuresSv: [
    "Rapporter om fel på fordon, med tekniker, kategori och tid",
    "En tavla där varje bil kan flyttas till vilket steg som helst, och en startsida för i dag",
    "Ägare, administratörer, medlemmar och tekniker ser olika saker, och databasen upprätthåller det",
    "Översikter över rapporter, kategorier och hur ärendena flyter",
  ],
  challenges: [
    "Technicians should only see their own reports while administrators see everything, in every query",
    "Real cases are done out of order, so a fixed sequence of steps would be in the way",
  ],
  challengesSv: [
    "Tekniker ska bara se sina egna rapporter medan administratörer ser allt, i varje fråga till databasen",
    "Riktiga ärenden görs inte i tur och ordning, så en fast följd av steg skulle vara i vägen",
  ],
  solution:
    "The rules for who sees what are written in the database as row level security, and the server checks membership before every change. The board does not enforce an order.",
  solutionSv:
    "Reglerna för vem som ser vad är skrivna i databasen som Row Level Security, och servern kontrollerar medlemskapet före varje ändring. Tavlan tvingar inte fram någon ordning.",
  outcome: "In use at a workshop, behind a login.",
  outcomeSv: "Används på en verkstad, bakom inloggning.",
};
