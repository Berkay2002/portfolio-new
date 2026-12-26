import type { Project } from "@/types";

export const animatch: Project = {
  id: "animatch",
  name: "AniMatch",
  group: "other",
  entry: "short",
  summary: {
    en: "Finds anime that resembles what you already like.",
    sv: "Hittar anime som liknar det du redan gillar.",
  },
  color: "#7c3aed",
  colorInk: "#ffffff",
  why: { en: "It began as a course project about finding titles that resemble each other.", sv: "Det började som ett kursprojekt om att hitta titlar som liknar varandra." },
  result: { date: "2026-01-23", text: { en: "Choose a few titles you like, and it finds others with the same kind of story, genre and theme. The comparison runs in your own browser.", sv: "Välj några titlar du tycker om, så hittar den andra med samma slags handling, genre och tema. Jämförelsen görs i din egen webbläsare." } },
  role: { en: "A course project I made with another student, and have developed further since.", sv: "Ett kursprojekt som jag gjorde tillsammans med en annan student och sedan har utvecklat vidare." },
  stack: ["Next.js", "Python", "PostgreSQL", "Web Worker"],
  links: [
    { kind: "source", label: { en: "Source code", sv: "Källkod" }, href: "https://github.com/Berkay2002/anime-recommendation" },
    { kind: "paper", label: { en: "Read the report", sv: "Läs rapporten" }, href: "/papers/animatch" },
  ],
  repos: ["Berkay2002/anime-recommendation"],
  title: "AniMatch: Anime Recommendation",
  description:
    "Suggests anime by comparing story, genre, theme, audience and rating, either on the server or in your own browser. The list of titles is kept up to date automatically.",
  descriptionSv:
    "Föreslår anime genom att jämföra handling, genre, tema, målgrupp och betyg, antingen på servern eller i din egen webbläsare. Listan med titlar hålls uppdaterad automatiskt.",
  technologies: [
    "TypeScript",
    "Python",
    "Next.js",
    "React 19",
    "Tailwind CSS",
    "Radix UI",
    "Framer Motion",
    "Neon Postgres",
    "pgvector",
    "Google text-embedding-004",
    "Web Workers",
    "React Query",
    "IndexedDB",
    "Jikan API",
    "Clerk Auth",
    "GitHub Actions",
  ],
  detailedDescription:
    "You can browse and filter the catalogue, search in it, and choose several titles to get suggestions. Each title is described by five lists of 768 numbers, called embeddings: one each for story, genre, theme, audience and rating. Titles that resemble each other get similar numbers. The numbers are made with Google’s text-embedding-004 and saved in a Postgres database. The comparison can be made in two ways: by the database, with the extension pgvector, or in the browser, in a Web Worker that runs beside the page. Scheduled jobs on GitHub keep the list up to date. Every day they make numbers for titles that are waiting, and every quarter they fetch the new season’s titles from the Jikan API.",
  detailedDescriptionSv:
    "Man kan bläddra i katalogen, filtrera och söka, och välja flera titlar för att få förslag. Varje titel beskrivs av fem listor med 768 tal, så kallade embeddings: en var för handling, genre, tema, målgrupp och betyg. Titlar som liknar varandra får liknande tal. Talen görs med Googles text-embedding-004 och sparas i en Postgres-databas. Jämförelsen kan göras på två sätt: av databasen, med tillägget pgvector, eller i webbläsaren, i en Web Worker som arbetar vid sidan av sidan. Schemalagda jobb på GitHub håller listan uppdaterad. Varje dag gör de tal för titlar som väntar, och varje kvartal hämtar de den nya säsongens titlar från Jikan API.",
  features: [
    "Choose several titles and get suggestions based on all of them. How much story, genre, theme, audience and rating count can be changed without running a model again",
    "Two ways to compare: the database does it on each title’s own page, and the browser does it when you choose several titles, so those comparisons cost the server nothing",
    "Saved in three places: the database has the original, React Query keeps what the page has just fetched, and IndexedDB keeps all the embeddings in the browser for 24 hours",
    "A catalogue in pages, with filters for several genres, sorting and a search box on Ctrl+K that asks Jikan when a title is missing from the database",
    "Scheduled jobs on GitHub: embeddings for waiting titles every day, and new titles from the Jikan API every quarter",
    "A page for each title with facts, suggestions, reviews from MyAnimeList, characters and staff",
  ],
  featuresSv: [
    "Välj flera titlar och få förslag utifrån alla. Hur mycket handling, genre, tema, målgrupp och betyg ska väga kan ändras utan att en modell körs igen",
    "Två sätt att jämföra: databasen gör det på varje titels egen sida, och webbläsaren gör det när du väljer flera titlar, så de jämförelserna kostar servern ingenting",
    "Sparat på tre ställen: databasen har originalet, React Query har det som sidan nyss har hämtat, och IndexedDB har alla embeddings i webbläsaren i 24\u00a0timmar",
    "En katalog i sidor, med filter för flera genrer, sortering och en sökruta på Ctrl+K som frågar Jikan när en titel saknas i databasen",
    "Schemalagda jobb på GitHub: embeddings för väntande titlar varje dag och nya titlar från Jikan API varje kvartal",
    "En sida för varje titel med fakta, förslag, recensioner från MyAnimeList, rollfigurer och medarbetare",
  ],
  challenges: [
    "Comparing in the browser means that the numbers for the whole catalogue have to be downloaded. The Web Worker keeps the page from freezing, but memory sets the limit. Keeping the numbers for 24 hours was the compromise between fresh data and downloading everything on every visit.",
    "On Vercel’s free plan a function may run for ten seconds, which is enough for two titles. A Python script on GitHub therefore handles the queue once a day, 50 titles at a time.",
    "Jikan allows about three requests a second. The script pauses between pages and waits a minute when it is told to slow down. A title can be searched for as soon as it has been fetched, even if its embeddings are still in the queue.",
    "The project started with MongoDB and embeddings from the language model BERT, and was moved to Postgres and Google’s model. Doubles from different sources had to be merged, titles written the same way, and genres that the first script had saved twice cleaned up.",
  ],
  challengesSv: [
    "Att jämföra i webbläsaren betyder att talen för hela katalogen måste laddas ner. Web Workern gör att sidan inte fryser, men minnet sätter gränsen. Att spara talen i 24\u00a0timmar blev kompromissen mellan färska data och att ladda ner allt vid varje besök.",
    "På Vercels gratisnivå får en funktion köra i tio sekunder, vilket räcker till två titlar. Därför tar ett Python-skript på GitHub hand om kön en gång om dagen, 50 titlar åt gången.",
    "Jikan tillåter ungefär tre anrop i sekunden. Skriptet pausar mellan sidorna och väntar en minut när det blir ombett att sakta ner. En titel går att söka fram så snart den har hämtats, även om dess embeddings fortfarande ligger i kön.",
    "Projektet började med MongoDB och embeddings från språkmodellen BERT, och flyttades till Postgres och Googles modell. Dubbletter från olika källor fick slås ihop, titlar skrivas på samma sätt och genrer som det första skriptet hade sparat dubbelt rensas.",
  ],
  solution:
    "Next.js holds the pages and the server’s part. Postgres stores the facts about each title and its five embeddings. On a title’s own page the database makes the comparison. When you choose several titles, the browser does it with the embeddings it has saved. A title that turns up in a search without embeddings is put in a queue in the database, and the daily job on GitHub makes them with Google’s model.",
  solutionSv:
    "Next.js står för sidorna och serverns del. Postgres sparar fakta om varje titel och dess fem embeddings. På en titels egen sida gör databasen jämförelsen. När man väljer flera titlar gör webbläsaren den med de embeddings den har sparat. En titel som dyker upp i en sökning utan embeddings läggs i en kö i databasen, och det dagliga jobbet på GitHub gör dem med Googles modell.",
  outcome:
    "The app compares on the server or in the browser depending on what you do, and choosing several titles costs the server nothing. A title that someone searches for is saved, gets its embeddings overnight and can be suggested the next day. It began as a course project with MongoDB and BERT on our own computers, and later moved to Vercel and Neon with automatic updates.",
  outcomeSv:
    "Appen jämför på servern eller i webbläsaren beroende på vad man gör, och att välja flera titlar kostar servern ingenting. En titel som någon söker efter sparas, får sina embeddings under natten och kan föreslås dagen efter. Det började som ett kursprojekt med MongoDB och BERT på våra egna datorer, och flyttades senare till Vercel och Neon med automatiska uppdateringar.",
  githubLink: "https://github.com/Berkay2002/anime-recommendation",
  paperLink: "/papers/animatch-paper.pdf",
};
