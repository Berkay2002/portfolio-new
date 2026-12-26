import type { Project } from "@/types";

export const eaByggDetalj: Project = {
  id: "ea-bygg-detalj",
  title: "EA Bygg & Detalj: A Website for a Building Company",
  description:
    "Client website in Swedish, built with Next.js. Its centre is an enquiry form with photos that is made to survive a weak phone connection, around pages that are prepared in advance and can be opened again offline.",
  descriptionSv:
    "Kundwebbplats på svenska, byggd med Next.js. I centrum står ett förfrågningsformulär med bilder som är gjort för att klara en svag mobiluppkoppling, omgivet av sidor som är färdigbyggda i förväg och kan öppnas igen utan internet.",
  technologies: [
    "Next.js 16",
    "React 19",
    "TypeScript",
    "Tailwind CSS 4",
    "Radix UI",
    "Resend",
    "sharp",
    "Service Worker",
    "Playwright",
    "Vercel",
    "Bun",
  ],
  projectInfo: [
    {
      label: "Type",
      labelSv: "Typ",
      value: "Client website",
      valueSv: "Kundwebbplats",
    },
    {
      label: "Language",
      labelSv: "Språk",
      value: "Swedish",
      valueSv: "Svenska",
    },
    {
      label: "License",
      labelSv: "Licens",
      value: "MIT for the code, not for the site's content",
      valueSv: "MIT för koden, inte för webbplatsens innehåll",
    },
  ],
  link: "https://www.eabyggdetalj.se",
  githubLink: "https://github.com/Berkay2002/Elia",
  detailedDescription:
    "The website was built for EA Bygg & Detalj. Most of the engineering is in the enquiry form. A visitor describes what they want done, adds up to five photos and sends it all as an email. The photos are made smaller in the browser before they are sent, and the form shows how much has gone through. What has been written stays while the visitor looks at other pages, and an enquiry on its way is still sent if they open another page on the site. The rest of the site is static pages built from typed data files, with a service worker that keeps pages already seen available without a connection.",
  detailedDescriptionSv:
    "Webbplatsen är byggd åt EA Bygg & Detalj. Det mesta av tekniken finns i förfrågningsformuläret. Besökaren beskriver vad som ska göras, lägger till upp till fem bilder och skickar allt som ett mejl. Bilderna görs mindre i webbläsaren innan de skickas, och formuläret visar hur mycket som har kommit iväg. Det som är skrivet finns kvar medan besökaren tittar på andra sidor, och en förfrågan som är på väg skickas klart även om de öppnar en annan sida på webbplatsen. Resten av webbplatsen är statiska sidor som byggs från typade datafiler, med en service worker som gör att redan besökta sidor går att öppna utan uppkoppling.",
  features: [
    "Enquiry form with up to five photos, resized in the browser, and a percentage while they are being sent",
    "A draft that is kept while the visitor looks at other pages, and a receipt that waits for them if they left while it was sending",
    "A suggestion when an email address looks misspelled, such as gmial.com for gmail.com",
    "Pages that have been visited open without a connection, and the others lead to an offline page",
    "A map drawn from OpenStreetMap data and served as the site's own image, so no map service is contacted",
    "A menu that can be skipped with the keyboard, and choices that stay visible in Windows high contrast mode",
    "Page titles, descriptions, structured data and a sitemap generated from the same data as the pages",
  ],
  featuresSv: [
    "Förfrågningsformulär med upp till fem bilder som skalas ner i webbläsaren, och en procentsiffra medan de skickas",
    "Ett utkast som finns kvar medan besökaren tittar på andra sidor, och ett kvitto som väntar om de lämnade sidan under tiden",
    "Ett förslag när en e-postadress ser felstavad ut, till exempel gmial.com i stället för gmail.com",
    "Sidor som har besökts går att öppna utan uppkoppling, och övriga leder till en offline-sida",
    "En karta ritad från OpenStreetMap-data som ligger på webbplatsen som en egen bild, så att ingen karttjänst kontaktas",
    "En meny som går att hoppa förbi med tangentbordet, och val som syns även i Windows högkontrastläge",
    "Sidtitlar, beskrivningar, strukturerad data och en sajtkarta som skapas från samma data som sidorna",
  ],
  challenges: [
    "Phone photos are large, and a weak connection can be slow without being broken, so a fixed time limit would stop enquiries that were still on their way",
    "When a request fails halfway, nobody knows if the email was sent, and trying again must not send it twice",
    "An open form with photos and an automatic receipt can be misused, both to send harmful files and to fill someone else's inbox",
    "A visitor can start typing before the page's JavaScript has loaded",
  ],
  challengesSv: [
    "Bilder från mobilen är stora, och en svag uppkoppling kan vara långsam utan att vara bruten, så en fast tidsgräns skulle stoppa förfrågningar som fortfarande var på väg",
    "När en förfrågan bryts halvvägs vet ingen om mejlet kom iväg, och ett nytt försök får inte skicka det två gånger",
    "Ett öppet formulär med bilder och automatiskt kvitto kan missbrukas, både för att skicka skadliga filer och för att fylla någon annans inkorg",
    "En besökare kan börja skriva innan sidans JavaScript har laddats",
  ],
  solution:
    "The form gives up only when nothing has happened for 30 seconds, not after a set total time. Every enquiry has its own key that a retry reuses, so the mail service sends it once. The server counts the bytes as they arrive and stops a request that is too large, then decodes each photo and saves it again as a new JPEG without location data or the original file name. Receipts have a key made from the address, the number of photos and the hour, which limits how many one address can get. Text and photos added before the JavaScript has loaded are picked up when it starts. Playwright tests open every page in the sitemap at several phone widths, in Chromium and WebKit, and fail if something is cut off or sticks out.",
  solutionSv:
    "Formuläret ger upp först när inget har hänt på 30 sekunder, inte efter en bestämd total tid. Varje förfrågan har en egen nyckel som återanvänds vid ett nytt försök, så att mejltjänsten skickar den en gång. Servern räknar byten medan de kommer in och stoppar en förfrågan som är för stor. Sedan avkodar den varje bild och sparar den på nytt som en JPEG utan platsdata eller ursprungligt filnamn. Kvitton har en nyckel som bygger på adressen, antalet bilder och timmen, vilket begränsar hur många en och samma adress kan få. Text och bilder som lagts till innan JavaScript har laddats tas om hand när det startar. Playwright-tester öppnar varje sida i sajtkartan i flera mobilbredder, i Chromium och WebKit, och larmar om något är avklippt eller sticker ut.",
  outcome:
    "Live at www.eabyggdetalj.se. The code is open source under the MIT licence. The pictures, texts, logo and reviews on the site are not covered by it and may not be used without permission.",
  outcomeSv:
    "Live på www.eabyggdetalj.se. Koden är öppen under MIT-licensen. Webbplatsens bilder, texter, logotyp och omdömen omfattas inte av den och får inte användas utan tillstånd.",
};
