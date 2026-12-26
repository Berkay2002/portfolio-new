import type { Project } from "@/types";

export const alertz: Project = {
  id: "alertz",
  name: "Alertz",
  group: "other",
  entry: "short",
  summary: {
    en: "A shared stock watchlist with price alerts, for a small group of friends.",
    sv: "En delad bevakningslista för aktier med prislarm, för en liten grupp vänner.",
  },
  color: "#16a34a",
  colorInk: "#111111",
  why: { en: "A few friends and I wanted to follow the same shares and hear when a price reached the level we had written down.", sv: "Några vänner och jag ville följa samma aktier och få veta när en kurs nådde nivån vi hade skrivit ner." },
  result: { date: "2026-03-14", text: { en: "When a share falls to a price one of us has written down, we all get an email. Every share has a thread where we argue about it.", sv: "När en aktie faller till ett pris som någon av oss har skrivit upp får vi alla ett mejl. Varje aktie har en tråd där vi diskuterar den." } },
  role: { en: "My own project, from the idea to the code.", sv: "Mitt eget projekt, från idén till koden." },
  stack: ["Next.js", "TypeScript", "Supabase"],
  title: "Alertz",
  description:
    "A private stock watchlist for a small group of friends, with price alerts by email and a page that updates by itself.",
  descriptionSv:
    "En privat bevakningslista för aktier för en liten grupp vänner, med prislarm via mejl och en sida som uppdateras av sig själv.",
  technologies: [
    "TypeScript",
    "Next.js 16",
    "React 19",
    "Supabase",
    "PostgreSQL",
    "Twelve Data API",
    "Yahoo Finance",
    "Resend",
    "Recharts",
    "Tailwind CSS",
    "shadcn/ui",
    "Deno (Edge Functions)",
    "pg_cron",
  ],
  detailedDescription:
    "Friends post the shares they want to follow. Each share can have up to three support levels, the prices where they would like to buy, and a note of how large the position should be. Every hour from Monday to Saturday, while the share’s exchange is open, a function in Supabase fetches the latest prices from Twelve Data and saves them. When a share has fallen to one of its levels, the group gets an email through Resend. The database marks the level as reached and writes down the alert in the same step, so the same alert is not sent twice even if the function runs twice. Older prices come from Yahoo Finance, through a job that can continue where it stopped. The page never asks the price service itself. It reads the saved prices, and Supabase Realtime tells it when something changes.",
  detailedDescriptionSv:
    "Vännerna lägger upp de aktier de vill följa. Varje aktie kan ha upp till tre stödnivåer, alltså priser där de gärna vill köpa, och en uppgift om hur stor positionen ska vara. Varje timme från måndag till lördag, medan aktiens börs är öppen, hämtar en funktion i Supabase de senaste kurserna från Twelve Data och sparar dem. När en aktie har fallit till en av sina nivåer får gruppen ett mejl via Resend. Databasen markerar nivån som nådd och skriver ner larmet i samma steg, så samma larm skickas inte två gånger även om funktionen körs två gånger. Äldre kurser kommer från Yahoo Finance, genom ett jobb som kan fortsätta där det slutade. Sidan frågar aldrig kurstjänsten själv. Den läser de sparade kurserna, och Supabase Realtime säger till när något ändras.",
  features: [
    "Price alerts: every hour the prices are compared with the support levels, and an email goes out when a level is reached",
    "A page that updates by itself: new prices and changed levels appear in place, and the list reloads when a share is added or changed",
    "Two price sources: Twelve Data for the hourly prices and Yahoo Finance for older ones, with the same share matched between them on NASDAQ, Stockholm and Frankfurt",
    "Reactions, comments in threads, and a mark for where each friend stands: watching, planning, bought or passed",
    "A small bar that shows the support levels and the current price on one line, so you see how close a share is",
    "Charts with the support levels drawn in, for one share or the whole list, over the period you choose",
  ],
  featuresSv: [
    "Prislarm: varje timme jämförs kurserna med stödnivåerna, och ett mejl går ut när en nivå nås",
    "En sida som uppdateras av sig själv: nya kurser och ändrade nivåer syns direkt, och listan laddas om när en aktie läggs till eller ändras",
    "Två kurskällor: Twelve Data för kurserna varje timme och Yahoo Finance för äldre kurser, där samma aktie paras ihop på NASDAQ, Stockholm och Frankfurt",
    "Reaktioner, kommentarer i trådar och en markering för var varje vän står: bevakar, planerar, har köpt eller avstår",
    "En liten stapel som visar stödnivåerna och den aktuella kursen på samma linje, så att man ser hur nära en aktie är",
    "Diagram med stödnivåerna inritade, för en aktie eller hela listan, över den period man väljer",
  ],
  challenges: [
    "The price check can run several times while a share is close to a level. The level has to be marked and the alert saved in one step, and the level has to be opened again if the email fails.",
    "The page starts with data from the server and then receives changes as they happen. A new comment can arrive that way even though the page already shows it.",
    "The two price services name the same share differently. Twelve Data writes the symbol and then the exchange, Yahoo adds an ending such as .ST or .DE, and every exchange has its own opening hours.",
  ],
  challengesSv: [
    "Priskontrollen kan köras flera gånger medan en aktie ligger nära en nivå. Nivån måste markeras och larmet sparas i ett enda steg, och nivån måste öppnas igen om mejlet inte går iväg.",
    "Sidan börjar med data från servern och får sedan ändringarna när de sker. En ny kommentar kan komma den vägen fast sidan redan visar den.",
    "De två kurstjänsterna kallar samma aktie olika saker. Twelve Data skriver symbolen och sedan börsen, Yahoo lägger till en ändelse som .ST eller .DE, och varje börs har egna öppettider.",
  ],
  solution:
    "The whole chain for the alerts runs inside Supabase. A schedule in the database (pg_cron) calls the function, which reads its address and key from Supabase’s own store for secrets. One database call marks the level and saves the alert as waiting. If Resend cannot deliver the email, another call opens the level again so that the next run tries once more. On the page, new prices are matched to the right share by exchange and symbol, and comments by their id, so nothing appears twice. Shared code translates between the two services’ names and checks that older prices make sense before they are saved.",
  solutionSv:
    "Hela kedjan för larmen körs i Supabase. Ett schema i databasen (pg_cron) anropar funktionen, som hämtar sin adress och nyckel från Supabases eget förråd för hemligheter. Ett enda databasanrop markerar nivån och sparar larmet som väntande. Om Resend inte kan leverera mejlet öppnar ett annat anrop nivån igen, så att nästa körning gör ett nytt försök. På sidan paras nya kurser ihop med rätt aktie genom börs och symbol, och kommentarer genom sitt id, så att inget visas två gånger. Gemensam kod översätter mellan de två tjänsternas namn och kontrollerar att äldre kurser är rimliga innan de sparas.",
  outcome:
    "A private watchlist that works for a group of friends, with shares on American, Swedish and German exchanges. The levels are checked every hour, and the email says how large a position was suggested. Reactions, comments and the marks for interest show who is watching what.",
  outcomeSv:
    "En privat bevakningslista som fungerar för en grupp vänner, med aktier på amerikanska, svenska och tyska börser. Nivåerna kontrolleras varje timme, och mejlet säger hur stor position som föreslogs. Reaktioner, kommentarer och markeringar visar vem som bevakar vad.",
};
