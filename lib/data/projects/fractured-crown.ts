import type { Project } from "@/types";
import { image } from "../media";

export const fracturedCrown: Project = {
  id: "fractured-crown",
  name: "Fractured Crown",
  group: "other",
  entry: "short",
  summary: {
    en: "A game of hidden roles for five to ten players, in the browser.",
    sv: "Ett spel med hemliga roller för fem till tio spelare, i webbläsaren.",
  },
  color: "#b8892b",
  colorInk: "#111111",
  why: { en: "I wanted to play a game of hidden roles with friends without printed cards.", sv: "Jag ville spela ett spel med hemliga roller med vänner utan tryckta kort." },
  decision: {
    problem: { en: "Anyone can open the browser’s tools and look for the others’ secret roles.", sv: "Vem som helst kan öppna webbläsarens verktyg och leta efter de andras hemliga roller." },
    choice: { en: "The server decides everything. A role or a hand of cards is only sent to the player it belongs to.", sv: "Servern bestämmer allt. En roll eller en hand med kort skickas bara till spelaren den tillhör." },
  },
  result: { date: "2026-03-08", text: { en: "Share a room code, and five to ten friends are in the game without an account. Then nobody can be trusted.", sv: "Dela en rumskod, så är fem till tio vänner med i spelet utan konto. Sedan går ingen att lita på." } },
  role: { en: "The idea and the design. Most of the code was written with Lovable, a tool that builds apps with AI. The rules follow the board game Secret Hitler.", sv: "Idén och utformningen. Det mesta av koden skrevs med Lovable, ett verktyg som bygger appar med AI. Reglerna följer brädspelet Secret Hitler." },
  stack: ["React", "TypeScript", "Supabase"],
  links: [
    { kind: "live", label: { en: "Open the game", sv: "Öppna spelet" }, href: "https://fractured-crown.lovable.app/" },
    { kind: "source", label: { en: "Source code", sv: "Källkod" }, href: "https://github.com/Berkay2002/fractured-crown" },
  ],
  repos: ["Berkay2002/fractured-crown"],
  media: [
    image("fractured-crown/council", { en: "Aldric leads the council and must throw away one of three edicts, while the others accuse each other in the chat", sv: "Aldric leder rådet och måste kasta en av tre lagar, medan de andra anklagar varandra i chatten" }, { screen: "desktop" }),
    image("fractured-crown/council-close", { en: "The choice on a phone: two Shadow edicts and one Loyalist, above what has happened and what the players say", sv: "Valet på en mobil: två Shadow-lagar och en Loyalist, ovanför det som har hänt och det spelarna säger" }),
  ],
  title: "Fractured Crown",
  description:
    "A game of hidden roles for 5 to 10 players in the browser. The server keeps the rules and the secrets, and the game can also be played inside Discord.",
  descriptionSv:
    "Ett spel med hemliga roller för 5 till 10 spelare i webbläsaren. Servern håller reglerna och hemligheterna, och spelet kan också spelas inne i Discord.",
  technologies: [
    "TypeScript",
    "React",
    "Vite",
    "Tailwind CSS",
    "Supabase",
    "Supabase Edge Functions",
    "Supabase Realtime",
    "Framer Motion",
    "Discord Activity SDK",
    "Web Audio API",
    "PWA",
  ],
  link: "https://fractured-crown.lovable.app/",
  githubLink: "https://github.com/Berkay2002/fractured-crown",
  video: "/videos/fractured-crown-intro.mp4",
  image: "/images/projects/fractured-crown/council.avif",
  imageAlt: "The council in Fractured Crown, where a player chooses between three edicts",
  imageAltSv: "Rådet i Fractured Crown, där en spelare väljer mellan tre lagar",
  detailedDescription:
    "The game follows the board game Secret Hitler, moved to a dark medieval fantasy world. Loyalists, Traitors and a hidden Usurper fight through elections, laws and executions. The browser is never trusted: 13 functions on the server (Supabase Edge Functions) deal out the roles, shuffle the cards, count the votes and decide who has won. Supabase Realtime sends the changes to the players from seven tables in the database, and also carries cursors, emoji reactions and who is in the lobby. If a message doesn’t arrive, the page also asks the server regularly. The game works as an ordinary web page or as an Activity inside Discord.",
  detailedDescriptionSv:
    "Spelet följer brädspelet Secret Hitler, flyttat till en mörk medeltida fantasivärld. Lojalister, förrädare och en dold usurpator kämpar genom val, lagar och avrättningar. Webbläsaren är aldrig betrodd: 13 funktioner på servern (Supabase Edge Functions) delar ut rollerna, blandar korten, räknar rösterna och avgör vem som har vunnit. Supabase Realtime skickar ändringarna till spelarna från sju tabeller i databasen, och bär också markörer, emojireaktioner och vilka som är i lobbyn. Om ett meddelande inte kommer fram frågar sidan dessutom servern med jämna mellanrum. Spelet fungerar som en vanlig webbsida eller som en aktivitet inne i Discord.",
  features: [
    "The server runs the game: 13 functions handle elections, laws, the leader’s powers, the veto, the law that passes by itself after three failed votes, and every way to win. The browser never changes the game itself",
    "Changes reach every player as they happen, and the page also asks the server every two seconds, because the live messages don’t always arrive",
    "The more shadow laws are passed, the more the board decays, in six stages: ash, darker edges, red stains and a shaking screen",
    "The secrets stay on the server: votes are hidden until all are counted, a role is only shown to its owner until the game is over, and a hand of cards is sent only to the player who holds it",
    "The game can be played inside Discord, with Discord’s own login",
    "All sounds are made by code in the browser, without a single sound file",
    "Made for phones too, with an action bar of its own, the keys J and N for voting, and cards that turn over when the roles are shown",
  ],
  featuresSv: [
    "Servern kör spelet: 13 funktioner sköter val, lagar, ledarens befogenheter, vetot, lagen som går igenom av sig själv efter tre misslyckade omröstningar och alla sätt att vinna. Webbläsaren ändrar aldrig själva spelet",
    "Ändringar når alla spelare när de sker, och sidan frågar dessutom servern varannan sekund, eftersom direktmeddelandena inte alltid kommer fram",
    "Ju fler skugglagar som går igenom, desto mer förfaller brädet, i sex steg: aska, mörkare kanter, röda fläckar och en skärm som skakar",
    "Hemligheterna stannar på servern: röster är dolda tills alla är räknade, en roll visas bara för sin ägare tills spelet är slut, och korten på handen skickas bara till spelaren som har dem",
    "Spelet kan spelas inne i Discord, med Discords egen inloggning",
    "Alla ljud görs med kod i webbläsaren, utan en enda ljudfil",
    "Gjort även för mobilen, med en egen rad för knapparna, tangenterna J och N för att rösta och kort som vänds när rollerna visas",
  ],
  challenges: [
    "The rules have many exceptions. With five players there are other limits for who may be elected again, the order has to be restored after a special election, and a law passes by itself after three failed votes in a row. All of it has to be right across 13 separate functions.",
    "The rules for who may read what in the database (row-level security) silently stop the live messages if they are too strict. It took several attempts to find out why.",
    "The rule for the table of players has to know which room a player is in, and to find out it reads the same table again. A helper function in the database breaks the circle.",
    "Seven live subscriptions have to stay in step when the game changes phase quickly, without missing a change or showing them in the wrong order.",
  ],
  challengesSv: [
    "Reglerna har många undantag. Med fem spelare gäller andra gränser för vem som får väljas om, turordningen måste återställas efter ett extraval, och en lag går igenom av sig själv efter tre misslyckade omröstningar i rad. Allt måste stämma i 13 separata funktioner.",
    "Reglerna för vem som får läsa vad i databasen (row-level security) stoppar direktmeddelandena utan att säga till om de är för stränga. Det tog flera försök att förstå varför.",
    "Regeln för tabellen med spelare måste veta vilket rum en spelare är i, och för att ta reda på det läser den samma tabell igen. En hjälpfunktion i databasen bryter cirkeln.",
    "Sju direktprenumerationer måste hålla jämna steg när spelet snabbt byter fas, utan att missa en ändring eller visa dem i fel ordning.",
  ],
  solution:
    "Every function first checks who is asking, and only then changes the game with rights that the browser never has. The deck of cards is rows in the database, each with a pile and a place. A column decides whether the votes may be seen, and the server switches it when all are counted. Cursors and reactions are sent directly between the players without being saved. The page also asks the server every two seconds as a safety net.",
  solutionSv:
    "Varje funktion kontrollerar först vem som frågar, och ändrar sedan spelet med rättigheter som webbläsaren aldrig har. Kortleken är rader i databasen, var och en med en hög och en plats. En kolumn bestämmer om rösterna får synas, och servern slår om den när alla är räknade. Markörer och reaktioner skickas direkt mellan spelarna utan att sparas. Sidan frågar dessutom servern varannan sekund som ett säkerhetsnät.",
  outcome:
    "The whole game can be played by 5 to 10 people at the same time, on the web or inside Discord. All the rules of Secret Hitler are there, including the veto, the special elections and the law that passes by itself after three failed votes. The database has 10 tables, each with its own rules for who may read it.",
  outcomeSv:
    "Hela spelet kan spelas av 5 till 10 personer samtidigt, på webben eller inne i Discord. Alla regler från Secret Hitler finns med, även vetot, extravalen och lagen som går igenom av sig själv efter tre misslyckade omröstningar. Databasen har 10 tabeller, var och en med egna regler för vem som får läsa den.",
};
