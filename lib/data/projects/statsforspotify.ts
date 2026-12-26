import type { Project } from "@/types";
import { film, image } from "../media";

const madeUp = { en: "The artists are made up.", sv: "Artisterna är påhittade." };

export const statsforspotify: Project = {
  id: "statsforspotify",
  name: "Upstage",
  group: "product",
  entry: "page",
  summary: {
    en: "Saves your Spotify top lists every day and shows who climbed, who fell and who came back.",
    sv: "Sparar dina topplistor från Spotify varje dag och visar vem som klättrade, vem som föll och vem som kom tillbaka.",
  },
  color: "#ff5a36",
  colorInk: "#111111",
  palette: ["#f599b4", "#3a0a18", "#ffc9d3"],
  why: {
    en: "Spotify only shows your top lists as they are now. I wanted to see how they change.",
    sv: "Spotify visar bara dina topplistor som de är just nu. Jag ville se hur de förändras.",
  },
  decision: {
    problem: {
      en: "Some days have no list, so the history has holes. Comparing friends across a hole can say the opposite of the truth about who had an artist first.",
      sv: "Vissa dagar saknar lista, så historiken har luckor. Jämför man två vänner över en sådan lucka kan svaret på vem som hade en artist först bli helt fel.",
    },
    choice: {
      en: "The app only says who was first when both people’s saved lists prove it. If a pause is too long, it says nothing.",
      sv: "Appen säger bara vem som var först när bådas sparade listor bevisar det. Är uppehållet för långt säger den ingenting.",
    },
  },
  result: {
    date: "2026-12-25",
    text: {
      en: "Every artist is a coloured line that climbs, falls and crosses the others, so you can see your taste change. Friends can lay their lists beside yours. Sign-in is by invitation, because Spotify limits a personal app to five users besides its owner.",
      sv: "Varje artist är en färgad linje som klättrar, faller och korsar de andra, så att du ser din smak förändras. Vänner kan lägga sina listor bredvid dina. Inloggning sker på inbjudan, eftersom Spotify begränsar en personlig app till fem användare utöver ägaren.",
    },
  },
  role: {
    en: "My own product: the idea, the design decisions, the app, and keeping it running.",
    sv: "Min egen produkt: idén, besluten om designen, appen och driften.",
  },
  stack: ["Next.js", "TypeScript", "Supabase", "Spotify API"],
  milestones: [
    { date: "2026-01-07", title: { en: "The first version", sv: "Första versionen" }, text: { en: "The app, then called Stats for Spotify, starts saving top lists.", sv: "Appen, som då hette Stats for Spotify, börjar spara topplistor." } },
    { date: "2026-01-08", title: { en: "Friends", sv: "Vänner" }, text: { en: "Friends can compare their lists.", sv: "Vänner kan jämföra sina listor." } },
    { date: "2026-09-10", title: { en: "A smaller database", sv: "En mindre databas" }, text: { en: "Names and pictures are stored once instead of on every row. No history is lost.", sv: "Namn och bilder sparas en gång i stället för på varje rad. Ingen historik försvinner." } },
    { date: "2026-09-20", title: { en: "Open source", sv: "Öppen källkod" }, text: { en: "The code becomes public under the MIT licence.", sv: "Koden blir öppen under MIT-licensen." }, href: "https://github.com/Berkay2002/statsforspotify" },
    { date: "2026-12-25", title: { en: "Upstage", sv: "Upstage" }, text: { en: "A new name and a new design, drawn as bands.", sv: "Nytt namn och ny design, ritad som band." }, href: "https://upstage.berkay.se" },
  ],
  links: [
    { kind: "live", label: { en: "Open Upstage", sv: "Öppna Upstage" }, href: "https://upstage.berkay.se" },
    { kind: "source", label: { en: "Source code", sv: "Källkod" }, href: "https://github.com/Berkay2002/statsforspotify" },
  ],
  repos: ["Berkay2002/statsforspotify"],
  media: [
    film("upstage/start", { en: "The start page: a pink band climbs from number nine to number one, and further down two friends’ lists cross each other", sv: "Startsidan: ett rosa band klättrar från nian till ettan, och längre ner korsar två vänners listor varandra" }, { screen: "desktop", caption: madeUp }),
    film("upstage/start-phone", { en: "The same chart on a phone: the pink band is followed from number one down to number nine", sv: "Samma diagram på en mobil: det rosa bandet följs från ettan ner till nian" }, { screen: "phone" }),
    image("upstage/artist", { en: "One artist’s page: over the months the band goes from 9 up to 3, down to 20 and up to number 1", sv: "En artists sida: bandet går genom månaderna från 9 upp till 3, ner till 20 och upp till plats 1" }, { screen: "desktop" }),
    image("upstage/artist-phone", { en: "The artist’s page on a phone, with the band and its months", sv: "Artistens sida på en mobil, med bandet och dess månader" }, { screen: "phone" }),
    film("upstage/friend", { en: "Two friends’ top ten side by side. The day is dragged from November back to the autumn and on, and the bands between the artists they share move", sv: "Två vänners tio i topp sida vid sida. Dagen dras från november bakåt till hösten och framåt igen, och banden mellan artisterna de har gemensamt flyttar sig" }, { screen: "desktop", caption: { en: "The friends are made up too.", sv: "Vännerna är också påhittade." } }),
    film("upstage/friend-close", { en: "The two lists on a phone, while the day is dragged", sv: "De två listorna på en mobil, medan dagen dras" }, { screen: "phone" }),
    image("upstage/overview", { en: "The overview: Ferro Norte climbed from number 2 to number 1 in a month", sv: "Översikten: Ferro Norte klättrade från plats 2 till plats 1 på en månad" }, { screen: "desktop" }),
    image("upstage/overview-phone", { en: "The overview on a phone", sv: "Översikten på en mobil" }, { screen: "phone" }),
  ],
  title: "Upstage: Your Spotify Top Lists Over Time",
  description:
    "Web app that saves your Spotify top lists and shows who climbed, who fell and who came back. Every artist is a band that moves through time, and you can compare your lists with friends on any saved day. Formerly called Stats for Spotify.",
  descriptionSv:
    "Webbapp som sparar dina topplistor från Spotify och visar vem som klättrade, vem som föll och vem som kom tillbaka. Varje artist är ett band som rör sig genom tiden, och du kan jämföra dina listor med vänners på vilken sparad dag som helst. Hette tidigare Stats for Spotify.",
  technologies: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Spotify API"],
  link: "https://upstage.berkay.se",
  githubLink: "https://github.com/Berkay2002/statsforspotify",
  image: "/images/projects/statsforspotify-overview.webp",
  imageAlt: "Upstage’s overview with made-up artists: bands show who climbed to number one and into today’s list",
  imageAltSv: "Upstages översikt med påhittade artister: band visar vilka som klättrade till ettan och in på dagens lista",
  detailedDescription:
    "Spotify only has your top lists as they are now. Upstage saves them at most once a day, so that you can see them change. It keeps your top artists, songs and albums for about 4 weeks, 6 months and a year, and draws the movement between then and now as solid bands that climb, fall and cross each other. Press a band to follow that artist through the saved lists. Friends who accept each other can put their lists side by side, on any day both have one, and see who had an artist first. You can also play songs on your own Spotify and control it from the app, which needs Spotify Premium. Sign-in is by invitation for now, because Spotify lets a personal app have five users besides its owner, but the code is open and you can run your own copy.",
  detailedDescriptionSv:
    "Spotify har bara dina topplistor som de är just nu. Upstage sparar dem högst en gång per dag, så att du kan se dem förändras. Appen håller dina toppartister, låtar och album för ungefär 4 veckor, 6 månader och ett år, och ritar rörelsen mellan då och nu som hela band som klättrar, faller och korsar varandra. Tryck på ett band för att följa artisten genom de sparade listorna. Vänner som har accepterat varandra kan lägga sina listor sida vid sida, på vilken dag som helst där båda har en, och se vem som hade en artist först. Du kan också spela låtar på din egen Spotify och styra den från appen, vilket kräver Spotify Premium. Inloggning sker än så länge på inbjudan, eftersom Spotify låter en personlig app ha fem användare utöver ägaren, men koden är öppen och du kan köra en egen kopia.",
  features: [
    "Top artists, songs and albums for about 4 weeks, 6 months and a year, saved as a snapshot at most once a day",
    "The overview shows what moved, with the largest moves in colour and everything that stood still left quiet",
    "One artist, song or album through time, over the saved lists, also when it left the list and came back",
    "Your number ones: who was at the top, and for how long",
    "Friends by request, with both your lists on any saved day, who had something first, and all of you beside each other",
    "Three privacy levels for your lists (everyone, friends only or nobody), enforced by row level security in the database",
    "A player bar that shows and controls the Spotify you already have open on a phone, computer or speaker, and buttons to follow artists",
    "Export as JSON or CSV, and separate choices to delete your lists, disconnect Spotify or delete the account",
    "Made for the phone first, in dark and light, and it can be installed as an app",
  ],
  featuresSv: [
    "Toppartister, låtar och album för ungefär 4 veckor, 6 månader och ett år, sparade som en ögonblicksbild högst en gång per dag",
    "Översikten visar det som har rört sig, med de största förändringarna i färg och allt som stått still nedtonat",
    "En artist, låt eller ett album genom tiden, över de sparade listorna, även när den lämnade listan och kom tillbaka",
    "Dina ettor: vilka som låg överst, och hur länge",
    "Vänner genom förfrågan, med bådas listor på vilken sparad dag som helst, vem som hade något först och alla bredvid varandra",
    "Tre sekretessnivåer för dina listor (alla, bara vänner eller ingen), som upprätthålls med Row Level Security i databasen",
    "En spelarrad som visar och styr den Spotify du redan har öppen på mobil, dator eller högtalare, och knappar för att följa artister",
    "Export som JSON eller CSV, och separata val för att radera listorna, koppla bort Spotify eller radera kontot",
    "Gjord för mobilen först, i mörkt och ljust, och kan installeras som en app",
  ],
  challenges: [
    "People don’t open the app every day, so the history has holes, and a missing day must not look as if an artist left the list",
    "Spotify can replace a refresh token when it is used. If two requests renew the key at once, or the new token isn’t saved, the person has to connect again",
    "A band that climbs many places gets steep, and a steep band drawn the simple way turns into a thin line just where the picture matters most",
    "Spotify’s Personal tier decides what can be built: few users, shared quotas and no genres",
  ],
  challengesSv: [
    "Alla öppnar inte appen varje dag, så historiken har luckor, och en dag som saknas får inte se ut som att en artist lämnade listan",
    "Spotify kan byta ut en refresh token när den används. Om två förfrågningar förnyar nyckeln samtidigt, eller om den nya inte sparas, måste personen ansluta igen",
    "Ett band som klättrar många platser blir brant, och ett brant band ritat på det enkla sättet blir en tunn linje just där bilden betyder som mest",
    "Spotifys Personal-nivå avgör vad som går att bygga: få användare, delade kvoter och inga genrer",
  ],
  solution:
    "The snapshots are saved in Postgres, one per person, period and day, and one that fails halfway is removed as a whole. When a pause in the lists hides who had an artist first, the app says nothing instead of guessing. Every Spotify call goes through one helper: requests that need a new key share the same renewal, and a replaced token is only written where the old one is still stored. The bands are plain SVG paths from tested geometry, where the two edges of a steep band bend a little apart so that it stays broad. The privacy level is checked in the database for every row, so a friend’s page can’t show more than it should. For development there is a stand-in for Supabase and Spotify with made-up accounts and artists, so the whole app can be tested in a browser without touching real people’s data.",
  solutionSv:
    "Ögonblicksbilderna sparas i Postgres, en per person, period och dag, och en som misslyckas halvvägs tas bort i sin helhet. När ett uppehåll i listorna döljer vem som hade en artist först säger appen inget i stället för att gissa. Alla Spotify-anrop går genom en hjälpfunktion: förfrågningar som behöver en ny nyckel delar på samma förnyelse, och en utbytt token skrivs bara där den gamla fortfarande är sparad. Banden är vanliga SVG-banor från testad geometri, där de två kanterna på ett brant band böjs lite isär så att det förblir brett. Sekretessnivån kontrolleras i databasen för varje rad, så en väns sida kan inte visa mer än den ska. För utvecklingen finns en ersättare för Supabase och Spotify med påhittade konton och artister, så hela appen kan testas i en webbläsare utan att röra riktiga personers data.",
  outcome:
    "Live at upstage.berkay.se, where the start page shows an example list to anyone. The code is open source under the MIT licence, with instructions for running your own copy on Supabase and Vercel. It is an independent project, not affiliated with Spotify.",
  outcomeSv:
    "Live på upstage.berkay.se, där startsidan visar en exempellista för alla. Koden är öppen under MIT-licensen, med instruktioner för att köra en egen kopia på Supabase och Vercel. Det är ett fristående projekt utan koppling till Spotify.",
  gallery: [
    {
      image: "/images/projects/statsforspotify-start.webp",
      alt: "Upstage start page with an example list as crossing bands",
      caption: "The start page, with made-up artists: the number one was once number nine",
      captionSv: "Startsidan, med påhittade artister: ettan var en gång nia",
    },
    {
      image: "/images/projects/statsforspotify-friends.webp",
      alt: "Two people’s top lists side by side, joined by bands",
      caption: "Comparing with a friend: a band joins the same artist on both lists",
      captionSv: "Jämförelse med en vän: ett band binder ihop samma artist på båda listorna",
    },
    {
      image: "/images/projects/statsforspotify-phone.webp",
      alt: "The Upstage overview on a phone",
      caption: "The overview on a phone",
      captionSv: "Översikten på en mobil",
    },
  ],
};
