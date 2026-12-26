import type { Project } from "@/types";

export const statsforspotify: Project = {
  id: "statsforspotify",
  title: "Upstage: Your Spotify Top Lists Over Time",
  description:
    "Web app that saves your Spotify top lists and shows who climbed, who fell and who came back. Every artist is a band that moves through time, and you can compare your lists with friends on any saved day. Formerly called Stats for Spotify.",
  descriptionSv:
    "Webbapp som sparar dina topplistor från Spotify och visar vem som klättrade, vem som föll och vem som kom tillbaka. Varje artist är ett band som rör sig genom tiden, och du kan jämföra dina listor med vänners på vilken sparad dag som helst. Hette tidigare Stats for Spotify.",
  technologies: [
    "Next.js 16",
    "React 19",
    "TypeScript",
    "Supabase",
    "PostgreSQL",
    "Spotify API",
    "Tailwind CSS 4",
    "Radix UI",
    "SVG",
    "Vercel Analytics",
    "Row Level Security (RLS)",
    "OAuth 2.0",
    "Edge Functions",
    "PWA",
    "Playwright",
    "Bun",
  ],
  link: "https://upstage.berkay.se",
  githubLink: "https://github.com/Berkay2002/statsforspotify",
  image: "/images/projects/statsforspotify-overview.webp",
  imageAlt: "Upstage's overview with made-up artists: bands show who climbed to today's top ten",
  imageAltSv: "Upstages översikt med påhittade artister: band visar vilka som klättrade till dagens tio i topp",
  detailedDescription:
    "Spotify only has your top lists as they are now. Upstage saves them at most once a day, so that you can see them change. It keeps your top artists, songs and albums for about 4 weeks, 6 months and a year, and draws the movement between then and now as solid bands that climb, fall and cross each other. Press a band to follow that artist through every saved list. Friends who accept each other can put their lists side by side, on any day both have one, and see who had an artist first. You can also play songs on your own Spotify and control it from the app, which needs Spotify Premium. Sign-in is by invitation for now, because Spotify lets a personal app have five users besides its owner, but the code is open and you can run your own copy.",
  detailedDescriptionSv:
    "Spotify har bara dina topplistor som de är just nu. Upstage sparar dem högst en gång per dag, så att du kan se dem förändras. Appen håller dina toppartister, låtar och album för ungefär 4 veckor, 6 månader och ett år, och ritar rörelsen mellan då och nu som hela band som klättrar, faller och korsar varandra. Tryck på ett band för att följa artisten genom alla sparade listor. Vänner som har accepterat varandra kan lägga sina listor sida vid sida, på vilken dag som helst där båda har en, och se vem som hade en artist först. Du kan också spela låtar på din egen Spotify och styra den från appen, vilket kräver Spotify Premium. Inloggning sker än så länge på inbjudan, eftersom Spotify låter en personlig app ha fem användare utöver ägaren, men koden är öppen och du kan köra en egen kopia.",
  features: [
    "Top artists, songs and albums for about 4 weeks, 6 months and a year, saved as a snapshot at most once a day when you open the app",
    "The overview shows what moved, with the largest moves in colour and everything that stood still left quiet",
    "One artist, song or album through time, over every list that was saved, also when it left the list and came back",
    "Your number ones: who was at the top, and for how long",
    "Friends by request, with both your lists on any saved day, who had something first, and all of you beside each other",
    "Three privacy levels for your lists (everyone, friends only or nobody), enforced by row level security in the database",
    "A player bar that shows and controls the Spotify you already have open on a phone, computer or speaker, and buttons to follow artists",
    "Export as JSON or CSV, and separate choices to delete your lists, disconnect Spotify or delete the account",
    "Made for the phone first, in dark and light, and it can be installed as an app",
  ],
  featuresSv: [
    "Toppartister, låtar och album för ungefär 4 veckor, 6 månader och ett år, sparade som en ögonblicksbild högst en gång per dag när du öppnar appen",
    "Översikten visar det som har rört sig, med de största förändringarna i färg och allt som stått still nedtonat",
    "En artist, låt eller ett album genom tiden, över alla sparade listor, även när den lämnade listan och kom tillbaka",
    "Dina ettor: vilka som låg överst, och hur länge",
    "Vänner genom förfrågan, med bådas listor på vilken sparad dag som helst, vem som hade något först och alla bredvid varandra",
    "Tre sekretessnivåer för dina listor (alla, bara vänner eller ingen), som upprätthålls med Row Level Security i databasen",
    "En spelarrad som visar och styr den Spotify du redan har öppen på mobil, dator eller högtalare, och knappar för att följa artister",
    "Export som JSON eller CSV, och separata val för att radera listorna, koppla bort Spotify eller radera kontot",
    "Gjord för mobilen först, i mörkt och ljust, och kan installeras som en app",
  ],
  challenges: [
    "People don't open the app every day, so the history has holes, and a missing day must not look as if an artist left the list",
    "Spotify can replace a refresh token when it is used. If two requests renew the key at once, or the new token isn't saved, the person has to connect again",
    "A band that climbs many places gets steep, and a steep band drawn the simple way turns into a thin line just where the picture matters most",
    "Spotify's Personal tier decides what can be built: few users, shared quotas and no genres",
  ],
  challengesSv: [
    "Alla öppnar inte appen varje dag, så historiken har luckor, och en dag som saknas får inte se ut som att en artist lämnade listan",
    "Spotify kan byta ut en refresh token när den används. Om två förfrågningar förnyar nyckeln samtidigt, eller om den nya inte sparas, måste personen ansluta igen",
    "Ett band som klättrar många platser blir brant, och ett brant band ritat på det enkla sättet blir en tunn linje just där bilden betyder som mest",
    "Spotifys Personal-nivå avgör vad som går att bygga: få användare, delade kvoter och inga genrer",
  ],
  solution:
    "The snapshots are saved in Postgres, one per person, period and day, and one that fails halfway is removed as a whole. When a pause in the lists hides who had an artist first, the app says nothing instead of guessing. Every Spotify call goes through one helper: requests that need a new key share the same renewal, and a replaced token is only written where the old one is still stored. The bands are plain SVG paths from tested geometry, where the two edges of a steep band bend a little apart so that it stays broad. The privacy level is checked in the database for every row, so a friend's page can't show more than it should. For development there is a stand-in for Supabase and Spotify with made-up accounts and artists, so the whole app can be tested in a browser without touching real people's data.",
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
      alt: "Two people's top lists side by side, joined by bands",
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
