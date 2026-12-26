import type { Project } from "@/types";
import { film } from "../media";

export const voxelProject: Project = {
  id: "voxel-project",
  name: "VoxelCraft",
  group: "challenge",
  entry: "page",
  summary: {
    en: "An endless block world, in an engine written from scratch.",
    sv: "En oändlig blockvärld i en motor skriven från grunden.",
  },
  color: "#5a8f3c",
  colorInk: "#111111",
  why: {
    en: "I wanted to build the engine itself: the land, the light, the water and the sky, without a ready-made game engine.",
    sv: "Jag ville bygga själva motorn: marken, ljuset, vattnet och himlen, utan en färdig spelmotor.",
  },
  decision: {
    problem: {
      en: "New land has to be made while you walk. Only one part of the program may talk to the graphics card, and if that part also builds the land, the picture stutters.",
      sv: "Ny mark måste skapas medan du går. Bara en del av programmet får prata med grafikkortet, och om den delen också bygger marken hackar bilden.",
    },
    choice: {
      en: "Other threads build the shape of the land. The main thread only sends finished pieces to the graphics card, at most four per frame.",
      sv: "Andra trådar bygger markens form. Huvudtråden skickar bara färdiga bitar till grafikkortet, högst fyra per bildruta.",
    },
  },
  result: {
    date: "2026-01-06",
    text: {
      en: "Walk in any direction and the world keeps going, with caves, ore and rivers, weather, and day and night.",
      sv: "Gå åt vilket håll som helst så fortsätter världen, med grottor, malm och floder, väder, dag och natt.",
    },
  },
  role: {
    en: "My own project: the engine and the game.",
    sv: "Mitt eget projekt: motorn och spelet.",
  },
  stack: ["C++20", "OpenGL", "GLSL", "CMake"],
  milestones: [
    { date: "2026-01-03", title: { en: "The first hills", sv: "De första kullarna" }, text: { en: "Land, caves and different landscapes.", sv: "Mark, grottor och olika landskap." } },
    { date: "2026-01-04", title: { en: "Sky and light", sv: "Himmel och ljus" }, text: { en: "Sun, clouds and shadows.", sv: "Sol, moln och skuggor." } },
    { date: "2026-01-06", title: { en: "Tests on every change", sv: "Tester vid varje ändring" } },
  ],
  links: [{ kind: "source", label: { en: "Source code", sv: "Källkod" }, href: "https://github.com/Berkay2002/voxel-project" }],
  repos: ["Berkay2002/voxel-project"],
  media: [
    film("voxel-project/hills", { en: "Flying over green block hills in warm morning light, with long shadows", sv: "Flygtur över gröna blockkullar i varmt morgonljus, med långa skuggor" }),
    film("voxel-project/night", { en: "The sun goes down behind the block hills and it gets dark", sv: "Solen går ner bakom blockkullarna och det blir mörkt" }),
    film("voxel-project/caves", { en: "Block after block is dug away in a dark tunnel, until it opens on a green valley", sv: "Block efter block grävs bort i en mörk tunnel, tills den öppnar sig mot en grön dal" }, { caption: { en: "I dug the way out myself.", sv: "Jag grävde vägen ut själv." } }),
  ],
  title: "VoxelCraft: C++20 Voxel Game Engine",
  description:
    "A block world inspired by Minecraft, in an engine written from scratch in C++20 and OpenGL. The land has no end and is built by several threads while you walk.",
  descriptionSv:
    "En blockvärld inspirerad av Minecraft, i en motor skriven från grunden i C++20 och OpenGL. Marken tar aldrig slut och byggs av flera trådar medan man går.",
  technologies: [
    "C++20",
    "OpenGL 4.6",
    "GLAD",
    "CMake 3.28+",
    "GLFW 3.4",
    "GLM 1.0.1",
    "FastNoiseLite 1.1.1",
    "stb_image",
    "nlohmann/json",
    "BS::thread_pool",
    "Google Test",
  ],
  link: "https://github.com/Berkay2002/voxel-project",
  githubLink: "https://github.com/Berkay2002/voxel-project",
  image: "/images/projects/voxel-project/hills-poster.avif",
  imageAlt: "Block hills in VoxelCraft, seen from the ground",
  imageAltSv: "Blockkullar i VoxelCraft, sedda från marken",
  detailedDescription:
    "The engine and the game are kept apart in the code, and the program moves between a title screen, settings, loading and play. The land comes from Perlin noise, a kind of even randomness that gives hills instead of chaos. Plains and mountains blend into each other, caves are carved with noise in three dimensions, ore lies at different depths and rivers cut through the land. The world is divided into square pieces called chunks. Several threads build the pieces, and the main thread sends at most four of them to the graphics card per frame. The picture is made in several rounds: first the shadows, then the darker corners where little light gets in (SSAO), the land itself, the water, the clouds and the weather. The kinds of blocks are described in a JSON file instead of in the code.",
  detailedDescriptionSv:
    "Motorn och spelet hålls isär i koden, och programmet går mellan titelskärm, inställningar, laddning och spel. Marken kommer från Perlin-brus, en sorts jämn slump som ger kullar i stället för kaos. Slätter och berg går över i varandra, grottor skärs ut med brus i tre dimensioner, malm ligger på olika djup och floder skär genom marken. Världen är uppdelad i kvadratiska bitar som kallas chunkar. Flera trådar bygger bitarna, och huvudtråden skickar högst fyra av dem till grafikkortet per bildruta. Bilden görs i flera omgångar: först skuggorna, sedan de mörkare hörnen dit lite ljus når (SSAO), själva marken, vattnet, molnen och vädret. Blocksorterna beskrivs i en JSON-fil i stället för i koden.",
  features: [
    "Land without end, with plains, mountains, winding caves, ore and rivers",
    "The picture is drawn in several rounds: shadows, darker corners, the land, clear water, clouds with volume, and rain or snow",
    "Several threads build the land. Each piece keeps track of how far it has come, and at most four are sent to the graphics card per frame",
    "Every corner of a block gets darker when other blocks are close to it, and caves stay equally dark by day and by night",
    "The kinds of blocks are read from a JSON file, with what they let through and whether they take the colour of the landscape",
    "A title screen, settings that take effect at once and a loading screen with a progress bar. The text is ready-made pictures, so no library for fonts is needed",
    "Tests that run on GitHub at every change, for rays, storage, the shape of the land, the blocks and finding the block you point at",
  ],
  featuresSv: [
    "Mark utan slut, med slätter, berg, slingrande grottor, malm och floder",
    "Bilden ritas i flera omgångar: skuggor, mörkare hörn, marken, genomskinligt vatten, moln med volym och regn eller snö",
    "Flera trådar bygger marken. Varje bit håller reda på hur långt den har kommit, och högst fyra skickas till grafikkortet per bildruta",
    "Varje hörn på ett block blir mörkare när andra block ligger nära, och grottor är lika mörka på dagen som på natten",
    "Blocksorterna läses från en JSON-fil, med vad de släpper igenom och om de tar färg av landskapet",
    "En titelskärm, inställningar som gäller direkt och en laddningsskärm med förloppsmätare. Texten är färdiga bilder, så det behövs inget bibliotek för typsnitt",
    "Tester som körs på GitHub vid varje ändring, för strålar, lagring, markens form, blocken och att hitta blocket man pekar på",
  ],
  challenges: [
    "Only one thread may talk to the graphics card. The work had to be divided into a thread-safe part that calculates and a part that sends, with a protected queue between them. It took a few attempts before each piece went through its steps without collisions or stops.",
    "Shadows shimmer when the camera moves. They stay still if the light’s view only moves in whole steps of the shadow picture’s pixels, which has to be calculated exactly.",
    "Water has to be drawn after everything that is solid, and must not hide what is behind it. Where two pieces of land meet, the water would otherwise get a wall in the middle.",
    "To know which corners should be darker, the engine has to work out where in the world each pixel is, from depth alone. It also has to leave out things far away, or they cast a darkness that shouldn’t be there.",
  ],
  challengesSv: [
    "Bara en tråd får prata med grafikkortet. Arbetet fick delas i en trådsäker del som räknar och en del som skickar, med en skyddad kö emellan. Det tog några försök innan varje bit gick genom sina steg utan krockar eller stopp.",
    "Skuggor flimrar när kameran rör sig. De ligger still om ljusets vy bara flyttas i hela steg av skuggbildens pixlar, vilket måste räknas ut exakt.",
    "Vatten måste ritas efter allt som är fast, och får inte dölja det som finns bakom. Där två bitar av marken möts skulle vattnet annars få en vägg i mitten.",
    "För att veta vilka hörn som ska vara mörkare måste motorn räkna ut var i världen varje pixel finns, bara utifrån djupet. Den måste också hoppa över sådant som är långt bort, annars ger det ett mörker som inte ska finnas.",
  ],
  solution:
    "The threads do all the work on the shape: they read about 65,000 blocks per piece, check six sides of each and calculate how dark every corner is. The finished shape is put in a queue, and the main thread collects at most four per frame. The picture is always drawn in the same order: shadows, darker corners at half resolution, sky, solid blocks, the frame around the chosen block, water and last the weather. The caves are carved less near the surface, so they don’t break the land above. That part of the code can be exchanged for another way of making caves.",
  solutionSv:
    "Trådarna gör allt arbete med formen: de går igenom ungefär 65\u00a0000 block per bit, kontrollerar sex sidor på varje och räknar ut hur mörkt varje hörn är. Den färdiga formen läggs i en kö, och huvudtråden hämtar högst fyra per bildruta. Bilden ritas alltid i samma ordning: skuggor, mörkare hörn i halv upplösning, himmel, fasta block, ramen runt det valda blocket, vatten och sist vädret. Grottorna skärs ut mindre nära ytan, så att de inte förstör marken ovanför. Den delen av koden går att byta mot ett annat sätt att göra grottor.",
  outcome:
    "As standard you see 20 pieces of land in every direction, and new land is added around you while you walk. The day has a sunrise and a night with eight phases of the moon, and the clouds have volume. The code is about 10,000 lines of C++ and 800 lines of GLSL, the language of the graphics card. The tests run at every change and cover the parts that don’t need a graphics card.",
  outcomeSv:
    "Som standard ser man 20 bitar av marken åt varje håll, och ny mark läggs till runt en medan man går. Dagen har en soluppgång och en natt med åtta månfaser, och molnen har volym. Koden är ungefär 10\u00a0000 rader C++ och 800 rader GLSL, grafikkortets språk. Testerna körs vid varje ändring och täcker de delar som inte behöver ett grafikkort.",
  gallery: [
    {
      image: "/images/projects/voxel-project/night-poster.avif",
      alt: "Block hills in VoxelCraft, seen from the ground",
      caption:
        "A walk on the surface, from one landscape to another",
      captionSv:
        "En promenad på ytan, från ett landskap till ett annat",
    },
    {
      image: "/images/projects/voxel-project/caves-poster.avif",
      alt: "Caves in VoxelCraft",
      caption: "Winding caves with openings in the hillsides",
      captionSv:
        "Slingrande grottor med öppningar i sluttningarna",
    },
    {
      image: "/images/projects/voxel-project/hills-poster.avif",
      alt: "VoxelCraft being played",
      caption:
        "Playing: the land, the light, and placing and removing blocks",
      captionSv:
        "Spelet: marken, ljuset och att sätta och ta bort block",
    },
  ],
};
