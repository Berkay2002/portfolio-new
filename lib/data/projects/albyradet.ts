import type { Project } from "@/types";
import { film, image } from "../media";

const newDesign = { en: "The new design, not live yet.", sv: "Den nya designen, inte publicerad än." };
const groupPhoto = "Albyrådet (the people in the group photo)";

export const albyradet: Project = {
  id: "albyradet",
  name: "Albyrådet",
  group: "client",
  entry: "page",
  summary: {
    en: "The website of a youth organisation in Alby, Botkyrka.",
    sv: "Webbplatsen för en ungdomsorganisation i Alby, Botkyrka.",
  },
  color: "#fcc107",
  colorInk: "#111111",
  palette: ["#111111", "#f4f3ef"],
  why: {
    en: "Albyrådet is run by young people for young people. The site shows what they do and lets new members apply.",
    sv: "Albyrådet drivs av unga för unga. Sajten visar vad de gör och låter nya medlemmar ansöka.",
  },
  decision: {
    problem: {
      en: "Many who apply are young. Every place that stores their details is one more place to protect.",
      sv: "Många som ansöker är unga. Varje ställe som sparar deras uppgifter är ett ställe till att skydda.",
    },
    choice: {
      en: "The site has no database. The forms send an email to the association, and the site keeps nothing.",
      sv: "Sajten har ingen databas. Formulären skickar ett mejl till föreningen, och sajten sparar ingenting.",
    },
  },
  result: {
    date: "2026-12-25",
    text: {
      en: "Yellow paint on white, with real brush strokes behind the words that matter. This is my proposal for their next design, so the site you visit today still looks different.",
      sv: "Gul färg på vitt, med riktiga penseldrag bakom de viktiga orden. Det här är mitt förslag till deras nästa design, så sajten du besöker i dag ser annorlunda ut.",
    },
  },
  role: {
    en: "I am responsible for the design and the code. I do it unpaid.",
    sv: "Jag ansvarar för designen och koden. Jag gör det ideellt.",
  },
  stack: ["Next.js", "TypeScript", "Tailwind CSS", "Nodemailer"],
  milestones: [
    { date: "2024-06-24", title: { en: "Work starts", sv: "Arbetet börjar" } },
    { date: "2025-06-18", title: { en: "A large update", sv: "En stor uppdatering" } },
    { date: "2026-12-25", title: { en: "A proposal for a new design", sv: "Ett förslag till ny design" }, text: { en: "Drawn with yellow and black paint.", sv: "Målad i gult och svart." } },
  ],
  links: [{ kind: "live", label: { en: "Visit the site", sv: "Besök sajten" }, href: "https://www.albyradet.se" }],
  repos: ["Berkay2002/albyradet"],
  media: [
    film("albyradet/words", { en: "The new design: brush strokes mark and strike out the words the association works for and against, and the project Botkyrka Chill gets a stroke of yellow paint", sv: "Den nya designen: penseldrag markerar och stryker över orden som föreningen arbetar för och emot, och projektet Botkyrka Chill får ett gult penseldrag" }, { screen: "desktop", caption: newDesign }),
    film("albyradet/words-phone", { en: "The same words on a phone", sv: "Samma ord på en mobil" }, { screen: "phone" }),
    image("albyradet/join", { en: "How to become a member, in three steps, with yellow paint on black", sv: "Så blir man medlem, i tre steg, med gul färg på svart" }, { screen: "desktop" }),
    image("albyradet/join-phone", { en: "How to become a member, on a phone", sv: "Så blir man medlem, på en mobil" }, { screen: "phone" }),
    image("albyradet/goals-phone", { en: "Everything the association works for, on a phone", sv: "Allt som föreningen arbetar för, på en mobil" }, { screen: "phone" }),
    film("albyradet/start", { en: "The start page of the new design, with a group photo on yellow paint, and on down to the words", sv: "Startsidan i den nya designen, med ett gruppfoto på gul färg, och vidare ner till orden" }, { screen: "desktop", needsPermission: groupPhoto }),
    image("albyradet/start-phone", { en: "The start page on a phone: By the young, for the young", sv: "Startsidan på en mobil: Av unga, för unga" }, { screen: "phone", needsPermission: groupPhoto }),
    image("albyradet/member", { en: "The page for new members, with a group photo of twelve people", sv: "Sidan för nya medlemmar, med ett gruppfoto på tolv personer" }, { screen: "desktop", needsPermission: groupPhoto }),
  ],
  title: "Albyrådet",
  description:
    "Website for Albyrådet, a youth organization in Alby, Botkyrka. A Next.js site whose API routes send membership applications and contact messages by email.",
  descriptionSv:
    "Webbplats för Albyrådet, en ungdomsorganisation i Alby, Botkyrka. En Next.js-sajt vars API-routes skickar medlemsansökningar och kontaktmeddelanden som mejl.",
  technologies: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion", "Nodemailer"],
  link: "https://www.albyradet.se",
  image: "/images/projects/albyradet/words-poster.avif",
  imageAlt: "Albyrådet youth organization platform homepage",
  imageAltSv: "Startsidan på ungdomsorganisationen Albyrådets webbplats",
  detailedDescription: 
    "The website of a youth organisation in Alby, Botkyrka, that works for safety and for young people taking part. It presents the association, its projects and its sponsors, and has a contact form and an application form for new members.",
  detailedDescriptionSv: 
    "Webbplatsen för en ungdomsorganisation i Alby, Botkyrka, som arbetar för trygghet och för att unga ska vara med. Den presenterar föreningen, projekten och sponsorerna, och har ett kontaktformulär och ett ansökningsformulär för nya medlemmar.",
  features: [
    "A membership form that sends the application to the association by email. The site keeps nothing.",
    "A contact form that works the same way",
    "Pages for the projects, the sponsors and how to become a member",
  ],
  featuresSv: [
    "Ett medlemsformulär som mejlar ansökan till föreningen. Sajten sparar ingenting.",
    "Ett kontaktformulär som fungerar på samma sätt",
    "Sidor om projekten, sponsorerna och hur man blir medlem",
  ],
  solution: 
    "One Next.js app shows the pages and takes care of the forms. It checks what was written and sends it on by email, without a database in between.",
  solutionSv: 
    "En enda Next.js-app visar sidorna och tar hand om formulären. Den kontrollerar det som har skrivits och skickar det vidare som mejl, utan en databas emellan.",
  outcome: 
    "Live at albyradet.se, where the site takes in membership applications and messages. Built without pay for a local youth organisation.",
  outcomeSv: 
    "Live på albyradet.se, där sajten tar emot medlemsansökningar och meddelanden. Byggd ideellt åt en lokal ungdomsorganisation.",
  githubLink: "https://github.com/Berkay2002/albyradet",
};
