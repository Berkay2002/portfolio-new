import type { Project } from "@/types";
import { film, image } from "../media";

export const litheplan: Project = {
  id: "litheplan",
  name: "LiTHePlan",
  group: "product",
  entry: "page",
  summary: {
    en: "Plan the last terms of an engineering degree at Linköping University.",
    sv: "Planera de sista terminerna på civilingenjörsutbildningen vid Linköpings universitet.",
  },
  color: "#bf2f18",
  colorInk: "#ffffff",
  palette: ["#1e1e1e", "#e4e4e2", "#ff5a36"],
  why: {
    en: "The courses for the last terms were spread over several of the university’s systems. I wanted one place to search them and see the whole plan.",
    sv: "Kurserna för de sista terminerna låg utspridda i flera av universitetets system. Jag ville ha ett ställe där man kan söka bland dem och se hela planen.",
  },
  decision: {
    problem: {
      en: "Some courses can’t count in the same degree. The university often says so on only one of the two courses’ pages, and sometimes in only one language.",
      sv: "Vissa kurser får inte räknas i samma examen. Universitetet skriver det ofta bara på den ena kursens sida, och ibland bara på ett språk.",
    },
    choice: {
      en: "A program reads the pages in both languages and checks every pair from both sides. When it finds a sentence it doesn’t know, it stops until a person has read the page.",
      sv: "Ett program läser sidorna på båda språken och kontrollerar varje par från båda håll. Hittar det en mening det inte känner igen stannar det tills en människa har läst sidan.",
    },
  },
  result: {
    date: "2026-12-26",
    text: {
      en: "You search among 545 courses and see your plan as a timetable, where two courses at the same time turn red. No account is needed. I made it as a student, and it isn’t the university’s own.",
      sv: "Du söker bland 545 kurser och ser din plan som ett schema, där två kurser på samma tid blir röda. Inget konto behövs. Jag gjorde den som student, och den är inte universitetets egen.",
    },
  },
  role: {
    en: "My own product: the idea, the design, the course data and the code.",
    sv: "Min egen produkt: idén, designen, kursdatan och koden.",
  },
  stack: ["Next.js", "TypeScript", "Supabase", "Playwright"],
  milestones: [
    { date: "2025-07-29", title: { en: "The first version", sv: "Första versionen" } },
    { date: "2025-11-02", title: { en: "A page for every course", sv: "En sida för varje kurs" } },
    { date: "2026-12-25", title: { en: "A new course catalogue", sv: "En ny kurskatalog" }, text: { en: "Read from the university’s public pages.", sv: "Läst från universitetets publika sidor." } },
    { date: "2026-12-26", title: { en: "The redesign is live", sv: "Den nya designen är live" }, href: "https://litheplan.vercel.app" },
  ],
  links: [
    { kind: "live", label: { en: "Open LiTHePlan", sv: "Öppna LiTHePlan" }, href: "https://litheplan.vercel.app" },
    { kind: "source", label: { en: "Source code", sv: "Källkod" }, href: "https://github.com/Berkay2002/LiTHePlan" },
  ],
  repos: ["Berkay2002/LiTHePlan"],
  media: [
    film("litheplan/start", { en: "The start page: two courses clash in red, one of them moves to another term, everything fits, and all three terms unfold", sv: "Startsidan: två kurser krockar i rött, en av dem flyttar till en annan termin, allt får plats och alla tre terminerna vecklas ut" }, { screen: "desktop" }),
    film("litheplan/start-phone", { en: "The same plan on a phone", sv: "Samma plan på en mobil" }, { screen: "phone" }),
    image("litheplan/planner", { en: "A plan in the planner: two courses clash in red, and every open place says how many courses fit there", sv: "En plan i planeraren: två kurser krockar i rött, och varje ledig plats säger hur många kurser som får plats där" }, { screen: "desktop" }),
    image("litheplan/planner-close", { en: "The plan on a phone, where two courses in term 7 clash", sv: "Planen på en mobil, där två kurser i termin 7 krockar" }),
    image("litheplan/count", { en: "Two courses can count as one: 6 + 6 = 6", sv: "Två kurser kan räknas som en: 6 + 6 = 6" }, { screen: "desktop" }),
    image("litheplan/count-close", { en: "Two courses can count as one, on a phone", sv: "Två kurser kan räknas som en, på en mobil" }),
  ],
  title: "LiTHePlan: LIU Course Planner",
  description:
    "A free, unofficial course planner for the last terms of an engineering degree at Linköping University. Find the courses you can take, see when they run, and put together a plan that is checked for clashes and degree requirements. No account needed.",
  descriptionSv:
    "En gratis, inofficiell kursplanerare för de sista terminerna på en ingenjörsutbildning vid Linköpings universitet. Hitta kurserna du kan läsa, se när de går och sätt ihop en plan som kontrolleras mot krockar och examenskrav. Inget konto behövs.",
  technologies: ["Next.js", "TypeScript", "Supabase", "PostgreSQL"],
  link: "https://litheplan.vercel.app",
  image: "/images/projects/litheplan/planner.avif",
  imageAlt: "LiTHePlan’s planner with a half-finished sample plan: two courses clash, and each open place says how many courses fit",
  imageAltSv: "LiTHePlans planerare med en halvfärdig exempelplan: två kurser krockar, och varje ledig plats visar hur många kurser som passar",
  detailedDescription:
    "LiTHePlan covers terms 7 to 9 of the five-year civilingenjör programmes and terms 1 to 3 of the two-year master’s programmes at LiU. The plan is drawn as a timetable: each course is a piece that takes up its real periods and blocks, and each open place says how many courses fit there. The site checks credits, level, main field, courses at the same time and courses that can’t count in the same degree, and shows the programme’s own rules beside the plan. The plan lives in the browser and can be shared as a link that holds the whole plan. An optional account keeps a backup of it. The course data is read from the university’s public pages, and the site has no connection to the university.",
  detailedDescriptionSv:
    "LiTHePlan täcker termin 7 till 9 på de femåriga civilingenjörsprogrammen och termin 1 till 3 på de tvååriga masterprogrammen vid LiU. Planen ritas som ett schema: varje kurs är en bit som tar upp sina verkliga perioder och block, och varje ledig plats visar hur många kurser som passar där. Sajten kontrollerar poäng, nivå, huvudområde, kurser som går samtidigt och kurser som inte får räknas i samma examen, och visar programmets egna regler bredvid planen. Planen sparas i webbläsaren och kan delas som en länk som innehåller hela planen. Ett valfritt konto håller en säkerhetskopia. Kursdatan läses från universitetets publika sidor, och sajten har ingen koppling till universitetet.",
  features: [
    "Search and filters for programme, term, period, block, level, main field, campus, examination and language, each choice with the number of courses it leaves, plus a switch for only the courses that fit your plan",
    "A plan drawn as a timetable, where two courses at the same time are pushed apart and marked in red, with a suggestion for another time when a clashing course has one that is free",
    "Checks for 90 credits in total, 60 of them at advanced level and 30 of those in one main field, adjusted to the programme where its own rules say otherwise",
    "Course pages with prerequisites, scheduled hours, the courses that build on it, similar courses, and what the course would do to your plan",
    "A page that compares two courses side by side, and a \"Maybe\" list for those you haven’t decided on",
    "Sharing without a database: the link itself holds the programme and the course codes for each term",
  ],
  featuresSv: [
    "Sökning och filter för program, termin, period, block, nivå, huvudområde, campus, examination och språk, där varje val visar hur många kurser det lämnar kvar, plus ett val för bara de kurser som passar din plan",
    "En plan ritad som ett schema, där två kurser på samma tid skjuts isär och blir röda, med förslag på en annan tid när en av kurserna har en som är ledig",
    "Kontroll av 90 hp totalt, varav 60 på avancerad nivå och 30 av dem inom ett huvudområde, anpassat efter programmet när dess egna regler säger något annat",
    "Kurssidor med förkunskaper, schemalagda timmar, kurser som bygger vidare, liknande kurser och vad kursen skulle göra med din plan",
    "En sida som jämför två kurser sida vid sida, och en \"Maybe\"-lista för dem du inte har bestämt dig för",
    "Delning utan databas: länken själv innehåller programmet och kurskoderna för varje termin",
  ],
  challenges: [
    "A course’s time is more than a term: it can run in one or two periods, in different blocks in each, be given more than once, or have no set block at all",
    "The university’s pages don’t always agree. A rule that two courses can’t count in the same degree often stands on only one of them, or in only one language",
    "Students have plans saved from earlier versions of the site, and they must still open when the format or the course list changes",
    "An account that syncs can overwrite a newer plan with an older one if the browser and the account have both changed",
  ],
  challengesSv: [
    "En kurs tid är mer än en termin: den kan gå i en eller två perioder, i olika block i varje, ges flera gånger eller sakna bestämt block",
    "Universitetets sidor stämmer inte alltid överens. En regel om att två kurser inte får räknas i samma examen står ofta bara på den ena, eller bara på ett språk",
    "Studenter har planer sparade från tidigare versioner av sajten, och de måste gå att öppna även när formatet eller kurslistan ändras",
    "Ett konto som synkar kan skriva över en nyare plan med en äldre om både webbläsaren och kontot har ändrats",
  ],
  solution:
    "A build script reads the course and programme pages and writes them to JSON files in the repo. It stops at anything it doesn’t recognise, such as a new kind of examination or an unknown sentence about excluded courses, so that a person reads the page first. The planning rules are plain TypeScript without React, with tests beside them, and exclusions are looked up from both courses. The plan in the browser is the working copy. Supabase only holds the backup: nothing is written before the account’s plan has been read, an update only goes through if the row is unchanged, and the student is asked when both sides differ. Playwright runs what students do in Chromium and in Safari’s engine, against a stand-in for Supabase.",
  solutionSv:
    "Ett byggskript läser kurs- och programsidorna och skriver dem till JSON-filer i repot. Det stannar vid allt det inte känner igen, till exempel en ny examinationsform eller en okänd mening om uteslutna kurser, så att en människa läser sidan först. Planeringsreglerna är ren TypeScript utan React, med tester bredvid, och uteslutningar slås upp från båda kurserna. Planen i webbläsaren är arbetskopian. Supabase håller bara säkerhetskopian: inget skrivs innan kontots plan har lästs, en uppdatering går bara igenom om raden är oförändrad, och studenten får frågan när de två skiljer sig åt. Playwright kör det studenter gör i Chromium och i Safaris motor, mot en ersättare för Supabase.",
  outcome:
    "Live at litheplan.vercel.app, free and open source under the MIT licence. Everything except the backup works without an account. The site is open about its limits: it can’t tell whether a plan meets every rule of a programme or whether you meet a course’s entry requirements, and points to Studieinfo and the study counsellor for that.",
  outcomeSv:
    "Live på litheplan.vercel.app, gratis och med öppen källkod under MIT-licensen. Allt utom säkerhetskopian fungerar utan konto. Sajten är öppen med sina gränser: den kan inte säga om en plan uppfyller alla regler för ett program eller om du är behörig till en kurs, och hänvisar till Studieinfo och studievägledaren för det.",
  githubLink: "https://github.com/Berkay2002/LiTHePlan",
  gallery: [
    {
      image: "/images/projects/litheplan/start-poster.avif",
      alt: "LiTHePlan start page with the headline Plan your last three terms and an example plan",
      caption: "The start page, with an example term and how many courses still fit in the open places",
      captionSv: "Startsidan, med en exempeltermin och hur många kurser som fortfarande passar på de lediga platserna",
    },
    {
      image: "/images/projects/litheplan/course.webp",
      alt: "Course page showing Graph Theory metadata: credits, level, hours, and its place in the timetable",
      caption: "A course page: credits, level, hours of work, content and the exact time it takes",
      captionSv: "En kurssida: poäng, nivå, arbetstid, innehåll och exakt vilken tid den tar",
    },
    {
      image: "/images/projects/litheplan/compare.webp",
      alt: "Machine Learning and Computer Graphics compared side by side",
      caption: "Two courses compared: when they run, how they are examined and what you should know before",
      captionSv: "Två kurser jämförda: när de går, hur de examineras och vad du bör kunna innan",
    },
  ],
};
