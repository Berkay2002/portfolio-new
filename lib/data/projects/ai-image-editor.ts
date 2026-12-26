import type { Project } from "@/types";
import { image } from "../media";

export const retrofy: Project = {
  id: "retrofy",
  name: "Retrofy",
  group: "other",
  entry: "short",
  summary: {
    en: "Change a picture by writing what you want.",
    sv: "Ändra en bild genom att skriva vad du vill.",
  },
  color: "#f4c430",
  colorInk: "#111111",
  why: { en: "I wanted to change a picture by writing what should be different.", sv: "Jag ville ändra en bild genom att skriva vad som ska bli annorlunda." },
  result: { date: "2025-12-08", text: { en: "It works on phones and computers, and can be installed as an app.", sv: "Den fungerar på mobil och dator, och kan installeras som en app." } },
  role: { en: "My own project.", sv: "Mitt eget projekt." },
  stack: ["Next.js", "TypeScript", "Gemini"],
  links: [
    { kind: "live", label: { en: "Open the site", sv: "Öppna sajten" }, href: "https://image-editor-umber-chi.vercel.app" },
    { kind: "source", label: { en: "Source code", sv: "Källkod" }, href: "https://github.com/Berkay2002/image-editor" },
  ],
  repos: ["Berkay2002/image-editor"],
  media: [
    image("retrofy/edit", { en: "A picture of green hills is open, and beside it a request is written: make it evening, with a low sun over the hills", sv: "En bild av gröna kullar är öppen, och bredvid den står en önskan: gör det till kväll, med en låg sol över kullarna" }, { screen: "desktop", caption: { en: "The picture is from my game VoxelCraft.", sv: "Bilden kommer från mitt spel VoxelCraft." } }),
    image("retrofy/edit-phone", { en: "Retrofy on a phone: the green hills, and under them the request to make it evening", sv: "Retrofy på en mobil: de gröna kullarna, och under dem önskan om att göra det till kväll" }, { screen: "phone", caption: { en: "The picture is from my game VoxelCraft.", sv: "Bilden kommer från mitt spel VoxelCraft." } }),
  ],
  title: "Retrofy: AI Image Editor",
  description:
    "Change a picture by writing what should be different. Google’s Gemini makes the change, and every step is saved so you can return to it.",
  descriptionSv:
    "Ändra en bild genom att skriva vad som ska bli annorlunda. Googles Gemini gör ändringen, och varje steg sparas så att man kan gå tillbaka.",
  technologies: [
    "Next.js 15",
    "TypeScript",
    "Google Generative AI",
    "Tailwind CSS",
    "React 19",
    "PWA",
    "Canvas API",
    "Radix UI",
  ],
  link: "https://image-editor-umber-chi.vercel.app",
  image: "/images/projects/retrofy/edit.avif",
  imageAlt:
    "Green hills in Retrofy, and a request to make it evening",
  imageAltSv:
    "Gröna kullar i Retrofy, och en önskan om att göra det till kväll",
  detailedDescription:
    "You open a picture and write what you want, or write only a text and get a new picture. The request goes through the site’s server to Google’s model Gemini 2.5 Flash Image Preview, and the answer becomes the next step in a list you can move back through. The site is built with Next.js 15 and drawn in a style of its own, with thick frames, bold type and strong contrast. It is made for phones first.",
  detailedDescriptionSv:
    "Man öppnar en bild och skriver vad man vill, eller skriver bara en text och får en ny bild. Önskan går genom sajtens server till Googles modell Gemini 2.5 Flash Image Preview, och svaret blir nästa steg i en lista som man kan gå tillbaka i. Sajten är byggd med Next.js 15 och har en egen stil, med tjocka ramar, fet text och stark kontrast. Den är gjord för mobilen i första hand.",
  features: [
    "Change a picture, or make a new one, by writing what you want",
    "Made for phones: everything fits without scrolling, the buttons stay in place and are at least 44 px high",
    "Every change is saved as a small picture, and one press takes you back to it. The browser keeps the last 50",
    "Large pictures are made smaller in the browser before they are sent",
    "More pictures can be sent along with the request, and they are made smaller too",
    "A style of its own with the typefaces Archivo Black and Space Grotesk, strong contrast and frames of 2 px",
    "It can be installed as an app and says when there is a new version",
    "The page can still be used while a picture is being made, and shows that it is working",
    "On a computer the panels can be made wider or narrower, and phones have a layout of their own",
    "If something goes wrong with a picture, the rest of the page keeps working",
  ],
  featuresSv: [
    "Ändra en bild, eller gör en ny, genom att skriva vad du vill",
    "Gjord för mobilen: allt får plats utan att man skrollar, knapparna ligger kvar på sin plats och är minst 44\u00a0px höga",
    "Varje ändring sparas som en liten bild, och ett tryck tar dig tillbaka till den. Webbläsaren har kvar de senaste 50",
    "Stora bilder görs mindre i webbläsaren innan de skickas",
    "Fler bilder kan skickas med önskan, och även de görs mindre",
    "En egen stil med typsnitten Archivo Black och Space Grotesk, stark kontrast och ramar på 2\u00a0px",
    "Den kan installeras som en app och säger till när det finns en ny version",
    "Sidan går att använda medan en bild görs, och visar att den arbetar",
    "På en dator går det att göra panelerna bredare eller smalare, och mobilen har en egen layout",
    "Om något går fel med en bild fungerar resten av sidan ändå",
  ],
  challenges: [
    "Everything had to fit on a phone without scrolling, and still have the same functions as on a computer.",
    "Google’s service can say no: too many requests, a picture that its safety filter stops, or a fault. Each case needs a message that explains what happened.",
    "Pictures have to be made smaller and saved in another format in the browser, without the page freezing.",
    "The list of changes, the saved pictures and a request that is still running all have to agree with each other.",
    "Pictures take up a lot of memory. The browser has to be told when one is no longer needed, or the page gets slower and slower.",
    "The site can be installed as an app, but the changes themselves are always made on a server.",
  ],
  challengesSv: [
    "Allt skulle få plats på en mobil utan att man skrollar, och ändå ha samma funktioner som på en dator.",
    "Googles tjänst kan säga nej: för många anrop, en bild som säkerhetsfiltret stoppar eller ett fel. Varje fall behöver ett meddelande som förklarar vad som hände.",
    "Bilder måste göras mindre och sparas i ett annat format i webbläsaren, utan att sidan fryser.",
    "Listan med ändringar, de sparade bilderna och en önskan som fortfarande behandlas måste stämma överens.",
    "Bilder tar mycket minne. Webbläsaren måste få veta när en bild inte längre behövs, annars blir sidan långsammare och långsammare.",
    "Sajten går att installera som en app, men själva ändringarna görs alltid på en server.",
  ],
  solution:
    "The request to Google is sent from the server, so the key to the service never reaches the browser. Before that, the browser makes pictures over 3 MB smaller, and the server accepts requests of up to 25 MB. The list of changes is a straight line: if you return to an older one and make a new change, the later ones disappear. It is saved in the browser. A small helper keeps track of the pictures in memory and releases them. Pictures can be dragged onto the page and are checked before they are used.",
  solutionSv:
    "Önskan till Google skickas från servern, så nyckeln till tjänsten når aldrig webbläsaren. Innan dess gör webbläsaren bilder över 3\u00a0MB mindre, och servern tar emot anrop på upp till 25\u00a0MB. Listan med ändringar är en rak linje: om man går tillbaka och gör en ny ändring försvinner de senare. Den sparas i webbläsaren. En liten hjälpare håller reda på bilderna i minnet och släpper dem. Bilder går att dra till sidan och kontrolleras innan de används.",
  outcome:
    "The site works on phones and computers and can be installed as an app. You can change a picture several times and return to an earlier step, and the page says what went wrong if Google’s service refuses. It takes PNG, JPEG and WebP pictures.",
  outcomeSv:
    "Sajten fungerar på mobil och dator och kan installeras som en app. Man kan ändra en bild flera gånger och gå tillbaka till ett tidigare steg, och sidan säger vad som gick fel om Googles tjänst nekar. Den tar emot bilder i PNG, JPEG och WebP.",
  githubLink: "https://github.com/Berkay2002/image-editor",
};
