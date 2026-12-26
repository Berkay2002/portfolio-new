import type { Project } from "@/types";
import { film, image } from "../media";

export const kliv: Project = {
  id: "kliv",
  name: "KLIV IF",
  group: "client",
  entry: "page",
  summary: {
    en: "The website of a sports club for children in Norra Botkyrka, south of Stockholm.",
    sv: "Webbplatsen för en idrottsförening för barn i Norra Botkyrka, söder om Stockholm.",
  },
  color: "#d8231c",
  colorInk: "#ffffff",
  palette: ["#a7af9b", "#000000", "#ffffff"],
  why: {
    en: "Parents want to see what their child can do, when it is and what it costs. The club has to be able to change that without calling me.",
    sv: "Föräldrar vill se vad barnet kan göra, när det är och vad det kostar. Föreningen måste kunna ändra det utan att ringa mig.",
  },
  decision: {
    problem: {
      en: "The club’s activities are in Google Calendar. A second list on the site would soon say something else.",
      sv: "Föreningens aktiviteter finns i Google Kalender. En andra lista på sajten skulle snart visa något annat.",
    },
    choice: {
      en: "The calendar is the only list. The site reads it, and the club’s own admin page writes to the same calendar. Nothing is mailed to subscribers until an administrator has said yes.",
      sv: "Kalendern är den enda listan. Sajten läser den, och föreningens egen adminsida skriver i samma kalender. Inget mejlas till prenumeranterna förrän en administratör har sagt ja.",
    },
  },
  result: {
    date: "2026-12-25",
    text: {
      en: "Parents see the day, the place and the price straight away, and the first session is free to try. When the club changes its calendar, the site follows.",
      sv: "Föräldrar ser dagen, platsen och priset direkt, och första träningen är gratis att prova. När föreningen ändrar i sin kalender följer sajten med.",
    },
  },
  role: {
    en: "I design it, build it and keep it running.",
    sv: "Jag ansvarar för designen, koden och driften.",
  },
  stack: ["Next.js", "TypeScript", "PostgreSQL", "Google Calendar API"],
  milestones: [
    { date: "2025-06-26", title: { en: "The first version", sv: "Första versionen" } },
    { date: "2025-08-05", title: { en: "An admin page", sv: "En adminsida" }, text: { en: "The club can add its activities itself.", sv: "Föreningen kan lägga in sina aktiviteter själv." } },
    { date: "2026-12-25", title: { en: "The rebuilt site", sv: "Den ombyggda sajten" }, text: { en: "A new design, a new server side and a new admin page.", sv: "Ny design, ny serverdel och ny adminsida." }, href: "https://www.klivif.se" },
  ],
  links: [{ kind: "live", label: { en: "Visit the site", sv: "Besök sajten" }, href: "https://www.klivif.se" }],
  repos: ["Berkay2002/kliv"],
  media: [
    film("kliv/week", { en: "The club’s start page: judo for children, and Monday as a red bar that grows down over the week as the page moves", sv: "Föreningens startsida: judo för barn, och måndagen som en röd stapel som växer ner över veckan när sidan rör sig" }, { screen: "desktop" }),
    film("kliv/week-phone", { en: "The same week on a phone: the red bar for Monday grows past the time, the place and the price", sv: "Samma vecka på en mobil: den röda stapeln för måndag växer förbi tiden, platsen och priset" }, { screen: "phone" }),
    image("kliv/first-time", { en: "How the first training works, drawn as a staircase the child walks up", sv: "Så går första träningen till, ritat som en trappa som barnet går uppför" }, { screen: "desktop" }),
    image("kliv/first-time-close", { en: "The five steps of the staircase, close up", sv: "De fem stegen i trappan, på nära håll" }),
    image("kliv/way", { en: "The site’s own map: three minutes on foot from the underground to the sports hall. Map data from OpenStreetMap", sv: "Sajtens egen karta: tre minuter till fots från tunnelbanan till idrottshallen. Kartdata från OpenStreetMap" }, { screen: "desktop" }),
    image("kliv/way-close", { en: "The map of the way from the underground to the hall, close up. Map data from OpenStreetMap", sv: "Kartan över vägen från tunnelbanan till hallen, på nära håll. Kartdata från OpenStreetMap" }),
    image("kliv/monday-phone", { en: "Every Monday 17.30 to 19.30, on the judo page on a phone", sv: "Varje måndag 17.30 till 19.30, på judosidan i en mobil" }, { screen: "phone" }),
  ],
  title: "Kliv Idrottsförening",
  description:
    "Website for Kliv, a sports club for children and young people in Norra Botkyrka with judo on Mondays and activities in the school holidays. The club runs its activities from Google Calendar or a simple admin page, and an administrator decides which ones are mailed to subscribers.",
  descriptionSv:
    "Webbplats för Kliv, en idrottsförening för barn och unga i Norra Botkyrka med judo på måndagar och aktiviteter på skolloven. Föreningen sköter sina aktiviteter i Google Kalender eller på en enkel adminsida, och en administratör väljer vilka som ska mejlas till prenumeranterna.",
  technologies: ["Next.js", "TypeScript", "PostgreSQL", "Google Calendar API", "Clerk"],
  link: "https://www.klivif.se",
  image: "/images/projects/kliv.webp",
  imageAlt: "Kliv’s start page: judo for children, with the week drawn as seven bars and Monday in red",
  imageAltSv: "Klivs startsida: judo för barn, med veckan ritad som sju staplar och måndagen i rött",
  detailedDescription:
    "Kliv Idrottsförening is a sports club in Norsborg, south of Stockholm. It has judo for children aged 7 to 12 and activities in the school holidays where children try different sports. The idea is sport with fewer demands: the children don’t have to come every time or compete every weekend.\n\nThe site answers what a parent needs to know: when and where training is, what it costs, how the first visit works and what happens in the next holiday. A short form books a free judo trial. Each activity has its own page with a calendar file and a share button. Behind a login, the club adds and changes activities, sees them as visitors will, and decides whether subscribers get a mail.",
  detailedDescriptionSv:
    "Kliv Idrottsförening är en idrottsförening i Norsborg, söder om Stockholm. Den har judo för barn 7 till 12 år och aktiviteter på skolloven där barn får prova olika idrotter. Tanken är idrott med färre krav: barnen behöver inte komma varje gång eller tävla varje helg.\n\nSajten svarar på det en förälder behöver veta: när och var träningen är, vad den kostar, hur första gången går till och vad som händer på nästa lov. Ett kort formulär bokar en gratis träning i judo. Varje aktivitet har en egen sida med en kalenderfil och en delningsknapp. Bakom en inloggning lägger föreningen in och ändrar aktiviteter, ser dem som besökarna kommer att se dem och bestämmer om prenumeranterna ska få ett mejl.",
  features: [
    "A design built from the club’s own mark: photos and the training week are drawn as bars cut at 30 degrees, on white, with red kept for the trial button and the one day that matters",
    "Holiday activities read from Google Calendar, with age, price and sign-up shown only when the club has filled them in, and the next school holiday when nothing is planned",
    "A page for each activity with a calendar file, a share button and its own share picture",
    "Admin page behind Clerk where the club adds, changes and removes activities, uploads pictures and previews the page with the same component the public site uses",
    "Newsletter by email: a new calendar event waits in a queue, the club gets a mail about it, and an administrator decides if the subscribers do too",
    "One-click unsubscribe through a random token in each person’s own mail",
    "Public forms that work without JavaScript, with limits per network and a hidden field against robots",
    "Texts, prices, times and pictures kept in one file with instructions in Swedish, so the club can edit them",
  ],
  featuresSv: [
    "En design byggd på föreningens eget märke: foton och träningsveckan ritas som staplar snedskurna i 30 grader, på vitt, med rött bara för provaknappen och den dag som gäller",
    "Lovaktiviteter som läses från Google Kalender, där ålder, pris och anmälan bara visas när föreningen har fyllt i dem, och nästa skollov när inget är planerat",
    "En sida för varje aktivitet med kalenderfil, delningsknapp och egen delningsbild",
    "Adminsida bakom Clerk där föreningen lägger in, ändrar och tar bort aktiviteter, laddar upp bilder och förhandsgranskar sidan med samma komponent som den publika sajten använder",
    "Nyhetsbrev via mejl: en ny händelse i kalendern väntar i en kö, föreningen får ett mejl om den och en administratör bestämmer om prenumeranterna också ska få det",
    "Avprenumeration med ett klick genom en slumpad kod i varje persons eget mejl",
    "Publika formulär som fungerar utan JavaScript, med gränser per nätverk och ett dolt fält mot robotar",
    "Texter, priser, tider och bilder samlade i en fil med instruktioner på svenska, så att föreningen kan ändra dem",
  ],
  challenges: [
    "Google Calendar only says that something changed, not what. A watch also ends after a week, and then the site hears nothing until somebody renews it",
    "Pictures, buttons, age and price all have to fit in the calendar’s plain description field, which Google’s own editor saves as HTML",
    "A mail to many people can stop halfway, and nobody should get the same mail twice or miss it because an administrator pressed the button again",
    "The site handles email addresses, so nothing may leak through an API route, an error message or the log",
  ],
  challengesSv: [
    "Google Kalender säger bara att något har ändrats, inte vad. En bevakning tar dessutom slut efter en vecka, och sedan hör sajten ingenting förrän någon förnyar den",
    "Bilder, knappar, ålder och pris måste rymmas i kalenderns vanliga beskrivningsfält, som Googles egen redigerare sparar som HTML",
    "Ett utskick till många kan stanna halvvägs, och ingen ska få samma mejl två gånger eller missa det för att en administratör trycker på knappen igen",
    "Sajten hanterar mejladresser, så inget får läcka genom en API-route, ett felmeddelande eller loggen",
  ],
  solution:
    "Google Calendar holds the activities, and extra fields are lines in the description that the site reads and writes. When Google calls the webhook, the site fetches the coming events, looks two weeks back so that missed calls are made up for, and queues what is new in Postgres. A scheduled job renews the watch every third day and mails the club if that fails. The database remembers who already has the mail about an activity, so a new try only goes to those who are left. Apart from the public forms, every API route that reads personal data, sends mail or changes something checks for an administrator or a secret, and a test finds all the routes and proves that strangers are refused. The tests run against a real Postgres in memory.",
  solutionSv:
    "Google Kalender håller aktiviteterna, och extra fält är rader i beskrivningen som sajten läser och skriver. När Google anropar webhooken hämtar sajten de kommande händelserna, tittar två veckor bakåt för att ta igen missade anrop och lägger det som är nytt i en kö i Postgres. Ett schemalagt jobb förnyar bevakningen var tredje dag och mejlar föreningen om det misslyckas. Databasen minns vem som redan har fått mejlet om en aktivitet, så ett nytt försök går bara till dem som är kvar. Förutom de publika formulären gäller att varje API-route som läser personuppgifter, skickar mejl eller ändrar något kontrollerar att det är en administratör eller en hemlig nyckel, och ett test hittar alla routes och bevisar att obehöriga nekas. Testerna körs mot en riktig Postgres i minnet.",
  outcome:
    "Live at klivif.se. The club adds activities in Google Calendar or on the admin page, and they show up on the site without a separate CMS. Subscribers only get a mail when an administrator has said yes.",
  outcomeSv:
    "Live på klivif.se. Föreningen lägger in aktiviteter i Google Kalender eller på adminsidan, och de syns på sajten utan ett separat CMS. Prenumeranterna får bara ett mejl när en administratör har sagt ja.",
  githubLink: "https://github.com/Berkay2002/kliv",
};
