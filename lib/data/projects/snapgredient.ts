import type { Project } from "@/types";
import { image } from "../media";

export const snapgredient: Project = {
  id: "snapgredient",
  name: "Snapgredient",
  group: "other",
  entry: "short",
  summary: {
    en: "Take a photo of your ingredients and get a recipe.",
    sv: "Ta en bild på dina råvaror och få ett recept.",
  },
  color: "#f97316",
  colorInk: "#111111",
  why: { en: "I wanted something to cook from what is already in the fridge.", sv: "Jag ville få fram något att laga av det som redan finns i kylen." },
  result: { date: "2025-12-17", text: { en: "The app finds the ingredients in the photo and suggests a recipe. A chat helps while you cook.", sv: "Appen hittar råvarorna på bilden och föreslår ett recept. En chatt hjälper till medan du lagar maten." } },
  role: { en: "A course project in TDDE02 at Linköping University.", sv: "Ett kursprojekt i TDDE02 vid Linköpings universitet." },
  stack: ["Flutter", "Firebase", "Gemini"],
  links: [
    { kind: "source", label: { en: "Source code", sv: "Källkod" }, href: "https://github.com/Berkay2002/tdde02" },
  ],
  repos: ["Berkay2002/tdde02"],
  media: [
    image("snapgredient/recipe", { en: "A suggested recipe for tomato and feta pasta: 30\u00a0minutes, easy, and two of its six ingredients ticked off", sv: "Ett föreslaget recept på pasta med tomat och fetaost: 30\u00a0minuter, lätt, och två av de sex ingredienserna avbockade" }, { screen: "phone", caption: { en: "An example recipe.", sv: "Ett exempelrecept." } }),
    image("snapgredient/ingredients", { en: "Six ingredients the app has found, each with a button that takes it away, and a button that makes the recipe", sv: "Sex råvaror som appen har hittat, var och en med en knapp som tar bort den, och en knapp som gör receptet" }, { screen: "phone", caption: { en: "Example ingredients.", sv: "Exempelråvaror." } }),
  ],
  title: "Snapgredient: AI Recipe Generator",
  description:
    "Flutter + Firebase mobile app that scans ingredient photos, detects items with Gemini, and generates personalized recipes with a pantry, favorites and an in-app cooking chat.",
  descriptionSv:
    "Flutter + Firebase-mobilapp som skannar ingrediensfoton, identifierar dem med Gemini och genererar personliga recept med skafferi, favoriter och en matlagningschatt i appen.",
  technologies: [
    "Flutter",
    "Firebase Auth",
    "Firestore",
    "Firebase AI",
    "Gemini AI",
    "Riverpod",
    "Hive",
  ],
  link: "https://github.com/Berkay2002/tdde02",
  imageAlt: "Snapgredient mobile recipe flow",
  imageAltSv: "Snapgredients receptflöde i mobilen",
  detailedDescription:
    "You take a photo of what is in the pantry. Gemini finds the ingredients and suggests recipes. Gemini 3 Pro runs through Firebase AI with Google Search grounding, per-user rate limits keep usage in check, and recipes, pantry and preferences are stored in Firebase with Google Sign-In and App Check hardening. Includes extensive setup guides and troubleshooting for first-time Flutter/Firebase developers.",
  detailedDescriptionSv:
    "Man tar en bild på det som finns i skafferiet. Gemini hittar ingredienserna och föreslår recept. Gemini 3 Pro körs via Firebase AI med förankring i Google Search, användningsgränser per användare håller nere belastningen, och recept, skafferi och preferenser sparas i Firebase med Google-inloggning och App Check-skydd. Innehåller omfattande setup-guider och felsökning för nya Flutter/Firebase-utvecklare.",
  features: [
    "Camera capture and ingredient detection via Gemini AI",
    "Recipe generation tailored to available ingredients",
    "User profiles with dietary preferences and cooking skill",
    "Pantry of detected ingredients and a favorites list for saved recipes",
    "Ask Chef chat for cooking questions, with Google Search sources",
    "Firebase Auth + Firestore sync with per-user rate limits",
  ],
  featuresSv: [
    "Kamerafångst och ingrediensdetektion via Gemini AI",
    "Receptgenerering anpassad till tillgängliga ingredienser",
    "Användarprofiler med kostpreferenser och matlagningsnivå",
    "Skafferi med identifierade ingredienser och favoritlista för sparade recept",
    "Ask Chef-chatt för matlagningsfrågor, med källor från Google Search",
    "Firebase Auth + Firestore-synk med användningsgränser per användare",
  ],
  challenges: [
    "Onboarding developers through Firebase SHA/App Check setup",
    "Keeping AI detections reliable across varied lighting and inputs",
    "Synchronizing camera, AI, and storage flows on mobile",
  ],
  challengesSv: [
    "Onboarda utvecklare genom Firebase SHA/App Check-setup",
    "Hålla AI-detektioner pålitliga över varierande ljus och input",
    "Synka kamera-, AI- och lagringsflöden på mobil",
  ],
  solution:
    "Documented Quick Start and troubleshooting guides, Riverpod-driven state management around capture→detect→generate→save, Firebase Auth with Firestore sync of pantry and favorites, and Gemini prompt templates for more stable ingredient detection.",
  solutionSv:
    "Dokumenterade Quick Start- och felsökningsguider, Riverpod-baserad statehantering kring fånga→detektera→generera→spara samt Firebase Auth med Firestore-synk av skafferi och favoriter, och promptmallar för Gemini som ger stabilare ingrediensdetektion.",
  outcome:
    "A university course project: a mobile app that turns pantry snapshots into recipes, with setup and troubleshooting guides covering the full Firebase + Gemini configuration.",
  outcomeSv:
    "Ett universitetsprojekt: en mobilapp som gör om bilder på skafferiet till recept, med guider för installation och felsökning som täcker hela Firebase + Gemini-konfigurationen.",
  githubLink: "https://github.com/Berkay2002/tdde02",
};
