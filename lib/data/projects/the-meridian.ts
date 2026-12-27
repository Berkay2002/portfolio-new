import type { Project } from "@/types";
import { image } from "../media";

export const theMeridian: Project = {
  id: "the-meridian",
  name: "The Meridian",
  group: "film",
  entry: "page",
  summary: {
    en: "A short film in one flight without a cut, over a city that covers a whole planet. Both the picture and the music are written as code.",
    sv: "En kortfilm i en enda flygtur utan klipp, över en stad som täcker en hel planet. Både bilden och musiken är skrivna som kod.",
  },
  color: "#c98a6b",
  colorInk: "#111111",
  why: {
    en: "I wanted one uninterrupted shot over Coruscant, the city planet in Star Wars, that looks as if a camera had been there. It had to sound right too: high air, a canyon of traffic and the lower city should be told apart with your eyes closed.",
    sv: "Jag ville göra en enda obruten tagning över Coruscant, stadsplaneten i Star Wars, som ser ut som om en kamera hade varit där. Den skulle låta rätt också: hög höjd, en ravin full av trafik och den undre staden ska gå att skilja åt när man blundar.",
  },
  decision: {
    problem: {
      en: "The flight goes from space down to a market stall and back up again. Films usually hide such a change of scale behind a cut, and this one has none.",
      sv: "Flygturen går från rymden ner till ett marknadsstånd och upp igen. Filmer brukar gömma en sådan skalförändring bakom ett klipp, och den här har inga.",
    },
    choice: {
      en: "Everything follows from the time. Pick a moment, and the code works out where the camera, every ship and the sun are. Picture and sound both come from that answer. So any frame can be made on its own, the long render could stop and continue, and the planet can turn from a map into real streets while you watch.",
      sv: "Allt utgår från tiden. Välj ett ögonblick, så räknar koden ut var kameran, varje skepp och solen är. Både bild och ljud kommer ur det svaret. Därför kan varje bildruta göras för sig, den långa renderingen kunde stanna och fortsätta, och planeten kan gå från karta till riktiga gator medan man tittar.",
    },
  },
  result: {
    date: "2026-12-25",
    text: {
      en: "2 minutes and 48 seconds without a cut: 4,032 frames in 4K, about 28 hours of rendering on one graphics card.",
      sv: "2\u00a0minuter och 48\u00a0sekunder utan ett enda klipp: 4\u00a0032\u00a0bildrutor i 4K, ungefär 28\u00a0timmars rendering på ett grafikkort.",
    },
  },
  role: {
    en: "Director. I wrote what the film should be, judged every scene and sent back what wasn’t good enough. AI models, mainly GPT-6.3 Astra and Claude Opus 5.6, wrote the code.",
    sv: "Regissör. Jag skrev vad filmen skulle vara, bedömde varje scen och skickade tillbaka det som inte höll. AI-modeller, främst GPT-6.3 Astra och Claude Opus 5.6, skrev koden.",
  },
  stack: ["C++", "CUDA", "NVIDIA OptiX", "Python"],
  milestones: [
    { date: "2026-12-15", title: { en: "The brief", sv: "Idén skrivs ner" }, text: { en: "A written page describes the whole flight, from space to the night market and back.", sv: "En sida text beskriver hela flygturen, från rymden till nattmarknaden och tillbaka." } },
    { date: "2026-12-16", title: { en: "One large ship", sv: "Ett enda stort skepp" }, text: { en: "The small ships in the opening looked like toys. One enormous ship replaces them.", sv: "De små skeppen i öppningen såg ut som leksaker. Ett enormt skepp ersätter dem." } },
    { date: "2026-12-22", title: { en: "The city underneath", sv: "Staden under staden" }, text: { en: "The film grows from 144 to 168 seconds, to make room for the abandoned city below the market.", sv: "Filmen växer från 144 till 168\u00a0sekunder, för att få plats med den övergivna staden under marknaden." } },
    { date: "2026-12-23", title: { en: "The final render starts", sv: "Slutrenderingen börjar" }, text: { en: "A frame takes about 25 seconds on average.", sv: "En bildruta tar i snitt ungefär 25\u00a0sekunder." } },
    { date: "2026-12-25", title: { en: "Finished and published", sv: "Klar och publicerad" }, text: { en: "The film goes up on YouTube, and the code becomes public under the MIT licence.", sv: "Filmen läggs upp på YouTube, och koden blir öppen under MIT-licensen." }, href: "https://www.youtube.com/watch?v=dfK4ZOxDFTk" },
  ],
  links: [
    { kind: "watch", label: { en: "Watch in 4K on YouTube", sv: "Se den i 4K på YouTube" }, href: "https://www.youtube.com/watch?v=dfK4ZOxDFTk" },
    { kind: "source", label: { en: "Source code", sv: "Källkod" }, href: "https://github.com/Berkay2002/the-meridian" },
    { kind: "download", label: { en: "Download the film, the music and stills", sv: "Ladda ner filmen, musiken och stillbilder" }, href: "https://drive.google.com/drive/folders/18p4Ap14dbJzCGYuEhA2srcG5S7jgn5w6" },
  ],
  repos: ["Berkay2002/the-meridian"],
  media: [
    image("the-meridian/crown-poster", { en: "A golden tower above the clouds at sunset, with the sun framed between its piers and a passenger ship passing", sv: "Ett gyllene torn ovanför molnen i solnedgången, med solen inramad mellan pelarna och ett passagerarskepp som passerar" }),
  ],
  title: "The Meridian: A Single-Shot Film Made by Code",
  description:
    "Animated fan film of Coruscant, the city planet from Star Wars: one flight without a cut, from space down to a night market and back. The city, the light and most of the sound come from code, and the picture is drawn by a ray-tracing renderer built on NVIDIA OptiX. The music is written as code and played with recorded instruments.",
  descriptionSv:
    "Animerad fanfilm om Coruscant, stadsplaneten från Star Wars: en enda flygning utan klipp, från rymden ner till en nattmarknad och tillbaka. Staden, ljuset och det mesta av ljudet kommer från kod, och bilden ritas av en egen renderare med ray tracing i NVIDIA OptiX. Musiken är skriven som kod och spelas med inspelade instrument.",
  technologies: ["C++", "CUDA", "NVIDIA OptiX", "Python"],
  projectInfo: [
    {
      label: "Type",
      labelSv: "Typ",
      value: "Animated short film, unofficial fan work",
      valueSv: "Animerad kortfilm, inofficiellt fanverk",
    },
    {
      label: "Length",
      labelSv: "Längd",
      value: "2 min 48 s, one shot",
      valueSv: "2\u00a0min 48\u00a0s, en enda tagning",
    },
    {
      label: "Picture",
      labelSv: "Bild",
      value: "3840 × 2160 at 24 frames a second, ray traced",
      valueSv: "3840 × 2160 med 24 bilder per sekund, ray tracing",
    },
    {
      label: "Render",
      labelSv: "Rendering",
      value: "About 28 hours on one GeForce RTX 3090",
      valueSv: "Omkring 28\u00a0timmar på ett GeForce RTX 3090",
    },
    {
      label: "License",
      labelSv: "Licens",
      value: "MIT for the source code",
      valueSv: "MIT för källkoden",
    },
  ],
  link: "https://www.youtube.com/watch?v=dfK4ZOxDFTk",
  linkLabel: "Watch in 4K on YouTube ↗",
  linkLabelSv: "Se filmen i 4K på YouTube ↗",
  githubLink: "https://github.com/Berkay2002/the-meridian",
  image: "/images/projects/the-meridian/crown-poster.avif",
  imageAlt: "A frame from the film: a tower above the clouds at sunset, with a passenger liner passing",
  imageAltSv: "En bild ur filmen: ett torn ovanför molnen i solnedgången, med ett passagerarskepp på väg förbi",
  detailedDescription:
    "The film starts in space under a passing ship, falls through the clouds, joins the traffic between the towers and follows a freight lift down to a night market. Then the street opens onto the abandoned city below, and the flight climbs to the top of a tower at sunset and back out to the planet. There is no game engine and no 3D package behind it, and no downloaded models or image textures. Buildings, ships and people are geometry generated in C++, and a renderer written for the film traces the light through them. The sound is worked out from the same scene, and the orchestral score is written note by note as Python and played with recorded instruments. A few free field recordings, such as the murmur of a market, are mixed in. AI models wrote the code. I decided what the film should be and sent back what wasn’t good enough.",
  detailedDescriptionSv:
    "Filmen börjar i rymden under ett passerande skepp, faller genom molnen, ger sig in i trafiken mellan tornen och följer en godshiss ner till en nattmarknad. Sedan öppnar sig gatan mot den övergivna staden under, och flygningen stiger till toppen av ett torn i solnedgången och vidare ut till planeten. Bakom den finns ingen spelmotor och inget 3D-program, och inga nedladdade modeller eller bildtexturer. Byggnader, skepp och människor är geometri som genereras i C++, och en renderare skriven för filmen följer ljuset genom dem. Ljudet räknas fram ur samma scen, och orkestermusiken är skriven not för not som Python och spelas med inspelade instrument. Några fria ljudinspelningar, som sorlet från en marknad, är inmixade. AI-modeller skrev koden. Jag bestämde vad filmen skulle vara och skickade tillbaka det som inte var bra nog.",
  features: [
    "One unbroken shot, from orbit to a market street and back, with every frame rendered in 4K and no upscaling",
    "Ray-traced light with 48 samples per pixel, real motion blur from an open shutter, and denoising that leaves some of the grain",
    "Clouds simulated from rising, moist air, which the towers cast shadows through",
    "Engine sound that follows each ship: pitch, delay and echoes come from where it is, with sound travelling at 343 metres a second",
    "Footsteps in the market timed to when each shoe touches the ground, with a different sound on wet and dry stone",
    "An original orchestral score written as code, rendered from freely licensed instrument samples",
    "Small check programs that fly the route and look for faults, such as a ship that would hit the camera",
  ],
  featuresSv: [
    "En obruten tagning, från omloppsbana till en marknadsgata och tillbaka, där varje bild är renderad i 4K utan uppskalning",
    "Ljus med ray tracing och 48 sampel per pixel, riktig rörelseoskärpa från en öppen slutare och brusreducering som lämnar kvar en del av kornet",
    "Moln simulerade från fuktig luft som stiger, och som tornen kastar skuggor genom",
    "Motorljud som följer varje skepp: tonhöjd, fördröjning och ekon beror på var det är, med ljud som färdas i 343 meter per sekund",
    "Fotsteg på marknaden som hörs just när varje sko tar i marken, med olika ljud på våt och torr sten",
    "Egen orkestermusik skriven som kod, renderad från fritt licensierade instrumentinspelningar",
    "Små kontrollprogram som flyger hela vägen och letar efter fel, till exempel ett skepp som skulle krocka med kameran",
  ],
  challenges: [
    "Going from a whole planet to a market stall without a cut, so there is nowhere to hide the change from map to street",
    "Making sound and picture agree on where everything is, when one is made in Python and the other on the graphics card",
    "Rendering for more than a day without losing the work if something stops along the way",
    "Finding mistakes in a flight that is too long to check by eye after every change",
  ],
  challengesSv: [
    "Att gå från en hel planet till ett marknadsstånd utan klipp, så att det inte finns någonstans att gömma övergången från karta till gata",
    "Att få ljud och bild att vara överens om var allt är, när det ena görs i Python och det andra på grafikkortet",
    "Att rendera i mer än ett dygn utan att förlora arbetet om något stannar på vägen",
    "Att hitta fel i en flygning som är för lång för att granska med ögat efter varje ändring",
  ],
  solution:
    "Everything is a function of time: ask the code about any moment and it says where the camera, the ships and the sun are. That lets any frame be rendered on its own, and the sound programs read the same positions as the picture. Far away the planet is a detailed map on a globe, and close up the city is real geometry, with one turning into the other as the camera moves. The film is rendered in sections of four seconds, each saved with a checksum, so a stopped render picks up at the section it was on. Separate checks test the camera path, the clearances and the geometry after a change.",
  solutionSv:
    "Allt är en funktion av tiden: fråga koden om vilket ögonblick som helst så svarar den var kameran, skeppen och solen är. Därför kan varje bild renderas för sig, och ljudprogrammen läser samma positioner som bilden. På långt håll är planeten en detaljerad karta på en glob, och på nära håll är staden riktig geometri, där det ena övergår i det andra när kameran rör sig. Filmen renderas i avsnitt på fyra sekunder som vart och ett sparas med en kontrollsumma, så en avbruten rendering fortsätter från det avsnitt den var på. Separata kontroller testar kamerans väg, avstånden och geometrin efter en ändring.",
  outcome:
    "The final render finished on 25 December 2026. The film is on YouTube in 4K, and the code is open source under the MIT licence. Rendering it yourself takes Windows and an NVIDIA RTX card. It is an unofficial fan interpretation that uses no film footage, models or music from Star Wars, and the licence gives no rights to the setting or its names.",
  outcomeSv:
    "Den slutliga renderingen blev klar den 25 december 2026. Filmen finns på YouTube i 4K, och koden är öppen under MIT-licensen. För att rendera den själv behövs Windows och ett NVIDIA RTX-kort. Det är en inofficiell fantolkning som inte använder filmklipp, modeller eller musik från Star Wars, och licensen ger inga rättigheter till miljön eller dess namn.",
};
