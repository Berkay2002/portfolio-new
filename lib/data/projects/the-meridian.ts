import type { Project } from "@/types";

export const theMeridian: Project = {
  id: "the-meridian",
  title: "The Meridian: A Single-Shot Film Made by Code",
  description:
    "Animated fan film of Coruscant, the city planet from Star Wars: one flight without a cut, from space down to a night market and back. The city, the light, the sound and the music all come from code, and the picture is drawn by a ray-tracing renderer built on NVIDIA OptiX.",
  descriptionSv:
    "Animerad fanfilm om Coruscant, stadsplaneten från Star Wars: en enda flygning utan klipp, från rymden ner till en nattmarknad och tillbaka. Staden, ljuset, ljudet och musiken kommer från kod, och bilden ritas av en egen renderare med ray tracing i NVIDIA OptiX.",
  technologies: [
    "C++17",
    "CUDA",
    "NVIDIA OptiX",
    "Python",
    "NumPy",
    "SciPy",
    "NanoVDB",
    "OpenEXR",
    "FFmpeg",
    "PowerShell",
  ],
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
      valueSv: "2 min 48 s, en enda tagning",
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
      valueSv: "Omkring 28 timmar på ett GeForce RTX 3090",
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
  image: "/images/projects/the-meridian/crown.webp",
  imageAlt: "A frame from the film: a tower above the clouds at sunset, with a passenger liner passing",
  imageAltSv: "En bild ur filmen: ett torn ovanför molnen i solnedgången, med ett passagerarskepp på väg förbi",
  detailedDescription:
    "The film starts in space under a passing ship, falls through the clouds, joins the traffic between the towers and follows a freight lift down to a night market. Then the street opens onto the abandoned city below, and the flight climbs to the top of a tower at sunset and back out to the planet. There is no game engine and no 3D package behind it, and no downloaded models or image textures. Buildings, ships and people are geometry generated in C++, and a renderer written for the film traces the light through them. The sound is worked out from the same scene, and the orchestral score is written note by note as Python and played with recorded instruments. A few free field recordings, such as the murmur of a market, are mixed in. The code was written with AI models, with a person deciding what the film should be and sending back what wasn't good enough.",
  detailedDescriptionSv:
    "Filmen börjar i rymden under ett passerande skepp, faller genom molnen, ger sig in i trafiken mellan tornen och följer en godshiss ner till en nattmarknad. Sedan öppnar sig gatan mot den övergivna staden under, och flygningen stiger till toppen av ett torn i solnedgången och vidare ut till planeten. Bakom den finns ingen spelmotor och inget 3D-program, och inga nedladdade modeller eller bildtexturer. Byggnader, skepp och människor är geometri som genereras i C++, och en renderare skriven för filmen följer ljuset genom dem. Ljudet räknas fram ur samma scen, och orkestermusiken är skriven not för not som Python och spelas med inspelade instrument. Några fria ljudinspelningar, som sorlet från en marknad, är inmixade. Koden är skriven med AI-modeller, med en människa som bestämde vad filmen skulle vara och skickade tillbaka det som inte var bra nog.",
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
    "The finished film is on YouTube in 4K, and the code is open source under the MIT licence. Rendering it yourself takes Windows and an NVIDIA RTX card. It is an unofficial fan interpretation that uses no film footage, models or music from Star Wars, and the licence gives no rights to the setting or its names.",
  outcomeSv:
    "Den färdiga filmen finns på YouTube i 4K, och koden är öppen under MIT-licensen. För att rendera den själv behövs Windows och ett NVIDIA RTX-kort. Det är en inofficiell fantolkning som inte använder filmklipp, modeller eller musik från Star Wars, och licensen ger inga rättigheter till miljön eller dess namn.",
  gallery: [
    {
      image: "/images/projects/the-meridian/orbit.webp",
      alt: "The engines of a huge ship above the planet",
      caption: "The film begins in space, under a ship that takes a while to pass",
      captionSv: "Filmen börjar i rymden, under ett skepp som tar en stund att passera",
    },
    {
      image: "/images/projects/the-meridian/descent.webp",
      alt: "Clouds over towers seen from straight above",
      caption: "Straight down through a gap in the clouds",
      captionSv: "Rakt ner genom en lucka i molnen",
    },
    {
      image: "/images/projects/the-meridian/skylanes.webp",
      alt: "A red and white courier craft close to the camera in a deep canyon between towers",
      caption: "In the traffic, right behind a courier",
      captionSv: "I trafiken, precis bakom en kurir",
    },
    {
      image: "/images/projects/the-meridian/market.webp",
      alt: "A crowded, wet market street with lanterns, stalls and a large fan",
      caption: "The night market",
      captionSv: "Nattmarknaden",
    },
    {
      image: "/images/projects/the-meridian/underworld.webp",
      alt: "A vast dark cavern with hanging towers, bridges and fires, and daylight falling through one opening",
      caption: "The abandoned city under the market",
      captionSv: "Den övergivna staden under marknaden",
    },
    {
      image: "/images/projects/the-meridian/night.webp",
      alt: "The night side of the planet, covered in a web of orange and white lights",
      caption: "Back in space as night falls and the lights come on",
      captionSv: "Tillbaka i rymden när natten faller och ljusen tänds",
    },
  ],
};
