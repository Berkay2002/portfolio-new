import type { Project } from "@/types";
import { film } from "../media";

const example = { en: "Example reports with the names changed.", sv: "Exempelrapporter med ändrade namn." };

export const genomlyst: Project = {
  id: "genomlyst",
  name: "Genomlyst",
  group: "product",
  entry: "page",
  summary: {
    en: "Reads a housing association’s annual report before you buy the flat.",
    sv: "Läser bostadsrättsföreningens årsredovisning innan du köper lägenheten.",
  },
  color: "#b4532a",
  colorInk: "#ffffff",
  why: {
    en: "Whoever wants to buy a flat gets a few days to judge a report of 20 to 60 pages. The tools I found mostly trusted the printed figures, or gave a grade without explaining it.",
    sv: "Den som vill köpa en bostadsrätt får några dagar på sig att bedöma en rapport på 20 till 60\u00a0sidor. Verktygen jag hittade litade mest på de tryckta siffrorna, eller satte ett betyg utan att förklara det.",
  },
  decision: {
    problem: {
      en: "An AI can read a messy report, but if it also sets the grade, the same report can get different grades on different days.",
      sv: "En AI kan läsa en rörig rapport, men om den också sätter betyget kan samma rapport få olika betyg olika dagar.",
    },
    choice: {
      en: "The AI only reads out the figures and explains the result. Ordinary code recalculates every figure and sets the grade by published rules, and each figure says which page it came from.",
      sv: "AI:n läser bara ut siffrorna och förklarar resultatet. Vanlig kod räknar om varje nyckeltal och sätter betyget efter publicerade regler, och varje siffra anger vilken sida den kommer från.",
    },
  },
  result: {
    date: "2026-10-24",
    text: {
      en: "Upload the report, and you see a grade, what it rests on and the page each figure came from. Three reports a month are free.",
      sv: "Ladda upp årsredovisningen, så ser du ett betyg, vad det bygger på och vilken sida varje siffra kommer från. Tre rapporter i månaden är gratis.",
    },
  },
  role: {
    en: "My own product: the idea, the rules, the design, the app, and keeping it running.",
    sv: "Min egen produkt: idén, reglerna, designen, appen och driften.",
  },
  stack: ["React", "TypeScript", "Hono", "Cloudflare Workers"],
  milestones: [
    { date: "2026-09-29", title: { en: "The idea is written down", sv: "Idén skrivs ner" }, text: { en: "The code sets the grade, never the AI.", sv: "Koden sätter betyget, aldrig AI:n." } },
    { date: "2026-09-30", title: { en: "A public demo", sv: "En publik demo" }, text: { en: "Three example reports with the names changed.", sv: "Tre exempelrapporter med ändrade namn." } },
    { date: "2026-10-24", title: { en: "Open to everyone", sv: "Öppen för alla" }, text: { en: "Anyone can upload their own report.", sv: "Vem som helst kan ladda upp en egen rapport." }, href: "https://genomlyst.berkay.se" },
  ],
  links: [{ kind: "live", label: { en: "Open Genomlyst", sv: "Öppna Genomlyst" }, href: "https://genomlyst.berkay.se" }],
  media: [
    film("genomlyst/report", { en: "A report with grade D is read again: every figure comes with its page, is placed as weak, okay or good, and at last the grade is stamped", sv: "En rapport med betyg D läses en gång till: varje siffra kommer med sin sida, placeras som svag, okej eller bra, och sist stämplas betyget" }, { screen: "desktop", caption: example }),
    film("genomlyst/report-phone", { en: "The same report is read on a phone", sv: "Samma rapport läses på en mobil" }, { screen: "phone" }),
    film("genomlyst/monthly-cost", { en: "What the flat costs per month: the interest rate goes from 3.90 to 4.90 percent, and 12\u00a0789\u00a0kr becomes 14\u00a0764\u00a0kr", sv: "Vad lägenheten kostar per månad: räntan går från 3,90 till 4,90 procent, och 12\u00a0789\u00a0kr blir 14\u00a0764\u00a0kr" }, { screen: "desktop" }),
    film("genomlyst/monthly-cost-close", { en: "The rate and the cost per month on a phone, while the rate is changed", sv: "Räntan och månadskostnaden på en mobil, medan räntan ändras" }),
  ],
  title: "Genomlyst: Reading a BRF’s Annual Report",
  description:
    "Swedish web app for homebuyers that reads a housing association’s annual report, recomputes and cross-checks its figures with page references, grades the association with versioned rules in code, and compares up to four associations.",
  descriptionSv:
    "Svensk webbapp för bostadsköpare som läser en bostadsrättsförenings årsredovisning, räknar om och korskontrollerar nyckeltalen med sidhänvisningar, sätter betyg med versionerade regler i kod och jämför upp till fyra föreningar.",
  technologies: [
    "React 19",
    "TypeScript",
    "Vite",
    "React Router",
    "Tailwind CSS 4",
    "shadcn/ui",
    "Hono",
    "Cloudflare Workers",
    "Cloudflare D1",
    "Cloudflare R2",
    "Zod",
    "pdf.js",
    "Vitest",
    "pnpm",
  ],
  link: "https://genomlyst.berkay.se",
  linkLabel: "Open Genomlyst",
  linkLabelSv: "Öppna Genomlyst",
  image: "/images/projects/genomlyst/report-poster.avif",
  imageAlt:
    "Genomlyst report for an example housing association: grade D with a breakdown, and each figure placed as weak, okay or good with its page reference",
  imageAltSv: "Genomlyst-rapport för en exempelförening: betyg D med uppdelning, och varje nyckeltal på Svag, Okej eller Bra med sin sidhänvisning",
  detailedDescription:
    "Anyone bidding on a bostadsrätt has to judge the association’s finances from a 20-60 page annual report, usually within days, and most buyers cannot read one well. Genomlyst reads the årsredovisning and recomputes the key figures from the report’s raw numbers instead of trusting the printed ones, shows any conflict between the two, and cites the page every figure and flag came from. The grade is set by published, versioned rules in code and always shown with its breakdown. The AI only explains it and never sets it. A buyer can compare two to four associations side by side and see what the apartment would cost per month in two years from the association’s loan resets and their own mortgage. Anyone can upload a report of their own, three a month for free, or look at three example reports with the names changed.",
  detailedDescriptionSv:
    "Den som lägger bud på en bostadsrätt ska bedöma föreningens ekonomi utifrån en årsredovisning på 20-60\u00a0sidor, oftast inom några dagar, och de flesta köpare har svårt att läsa en. Genomlyst läser årsredovisningen och räknar om nyckeltalen från rapportens råa siffror istället för att lita på de tryckta, visar eventuella konflikter mellan de två och hänvisar till den sida varje siffra och varningsflagga kommer från. Betyget sätts av publicerade, versionerade regler i kod och visas alltid med sin uppdelning. AI:n förklarar bara och sätter aldrig betyget. Köparen kan jämföra två till fyra föreningar sida vid sida och se vad lägenheten skulle kosta per månad om två år, utifrån när föreningens lån får nya villkor och utifrån sitt eget bolån. Vem som helst kan ladda upp en egen rapport, tre i månaden gratis, eller titta på tre exempelrapporter med ändrade namn.",
  features: [
    "Figures recomputed from the report’s raw numbers and cross-checked against what the association printed, with conflicts shown instead of hidden",
    "Every figure and flag carries the page it came from",
    "Grade from A to E set by versioned rules in code (Regler 2026.1) with published thresholds and sources, always shown with its points per group: debt, operations, and income and cash",
    "Every figure drawn across the same three zones, Svag, Okej and Bra, so the report reads as one picture instead of a table",
    "Compare two to four associations side by side on the same figures, with the best value in each row marked",
    "Monthly cost projection from the association’s loan resets, the buyer’s own loan, rate and amortisation, including the effect of a one-point rate rise and the tax deduction",
    "Swedish-language AI summary and chat about the report, grounded in the extracted figures",
    "Uploaded PDFs are never shared, and only the extracted facts are cached",
  ],
  featuresSv: [
    "Nyckeltal omräknade från rapportens råa siffror och korskontrollerade mot det föreningen har tryckt, med konflikter synliga istället för dolda",
    "Varje siffra och varningsflagga anger sidan den kommer från",
    "Betyg från A till E satt av versionerade regler i kod (Regler 2026.1) med publicerade gränsvärden och källor, alltid med poäng per grupp: skuld, drift samt intäkter och kassa",
    "Alla nyckeltal ritade över samma tre zoner, Svag, Okej och Bra, så att rapporten läses som en bild istället för en tabell",
    "Jämför två till fyra föreningar sida vid sida på samma nyckeltal, med bästa värdet i varje rad markerat",
    "Månadskostnad utifrån när föreningens lån får nya villkor och köparens eget lån, ränta och amortering, inklusive effekten av en procentenhets ränteökning och ränteavdraget",
    "AI-sammanfattning och chatt om rapporten på svenska, förankrade i de extraherade nyckeltalen",
    "Uppladdade PDF:er delas aldrig och bara de extraherade fakta cachas",
  ],
  challenges: [
    "Buyers act on a grade, so it has to be reproducible and explainable: a language model that scores its own reading gives a different answer each run",
    "Annual reports are long PDFs with e-signature pages, attachments and layouts that vary between associations, and every figure has to point back to the right page",
    "A false conflict on a correct report costs more trust than a missed one, so the cross-check has to be careful about what it calls a mismatch",
    "Reading a report takes longer than one web request may, so the work has to continue on the server even if the buyer closes the tab",
  ],
  challengesSv: [
    "Köpare agerar på ett betyg, så det måste vara reproducerbart och förklarbart: en språkmodell som själv poängsätter sin läsning ger olika svar varje körning",
    "Årsredovisningar är långa PDF:er med e-signeringssidor, bilagor och layouter som varierar mellan föreningar, och varje siffra måste peka tillbaka på rätt sida",
    "En falsk konflikt på en korrekt rapport kostar mer förtroende än en missad, så korskontrollen måste vara försiktig med vad den kallar en avvikelse",
    "Att läsa en rapport tar längre tid än ett webbanrop får göra, så arbetet måste fortsätta på servern även om köparen stänger fliken",
  ],
  solution:
    "The model only extracts: the PDF is prepared by dropping e-signature verification pages and embedded attachments while keeping a page map, then the model returns an extraction that is validated with Zod. Everything after that is plain TypeScript in a core package with no I/O: metrics, cross-checks, bands, the grade, flags and the monthly cost. The grade follows published bands with sources and caps such as a loss-making streak, and the rules page renders its thresholds straight from the same code, with a test that checks the two stay in step. The extraction is cached on the file hash, schema version, prompt version and model, so the same report is never read twice. The app is a Vite and React front end served by a Hono worker on Cloudflare, where each uploaded report gets its own background job.",
  solutionSv:
    "Modellen extraherar bara: PDF:en förbereds genom att e-signeringens verifikationssidor och inbäddade bilagor tas bort medan en sidkarta behålls, och modellen returnerar sedan en extraktion som valideras med Zod. Allt därefter är vanlig TypeScript i ett core-paket utan I/O: nyckeltal, korskontroller, band, betyget, flaggor och månadskostnaden. Betyget följer publicerade band med källor och tak, till exempel en följd av förlustår, och regelsidan renderar sina gränsvärden direkt från samma kod, med ett test som kontrollerar att de stämmer överens. Extraktionen cachas på filens hash, schemaversion, promptversion och modell, så samma rapport läses aldrig två gånger. Appen är ett Vite- och React-gränssnitt som serveras av en Hono-worker på Cloudflare, där varje uppladdad rapport får ett eget bakgrundsjobb.",
  outcome:
    "Live at genomlyst.berkay.se since 24 October 2026: upload a report and get the grade with its breakdown, figures with page references, a comparison and a monthly cost projection. Three reports a month are free, and three example reports with the names changed show how it works.",
  outcomeSv:
    "Live på genomlyst.berkay.se sedan den 24 oktober 2026: ladda upp en rapport och få betyget med uppdelning, nyckeltal med sidhänvisningar, en jämförelse och en beräkning av månadskostnaden. Tre rapporter i månaden är gratis, och tre exempelrapporter med ändrade namn visar hur det fungerar.",
  gallery: [
    {
      image: "/images/projects/genomlyst/report-poster.avif",
      alt: "Genomlyst report with grade D and every figure across three zones",
      caption:
        "A report: the grade with its points per group, and every figure in its zone with the page it came from",
      captionSv:
        "En rapport: betyget med poäng per grupp och varje nyckeltal i sin zon med sidan det kommer från",
    },
    {
      image: "/images/projects/genomlyst/compare.webp",
      alt: "Genomlyst comparison of three example associations",
      caption:
        "Compare: three associations side by side, with a summary worked out from the figures",
      captionSv:
        "Jämför: tre föreningar sida vid sida, med en sammanfattning räknad ur siffrorna",
    },
    {
      image: "/images/projects/genomlyst/monthly-cost-poster.avif",
      alt: "Genomlyst monthly cost projection for a 70 sqm apartment",
      caption:
        "Monthly cost: the buyer’s own loan and rate, today and after a one-point rate rise",
      captionSv:
        "Månadskostnad: köparens eget lån och ränta, i dag och efter en procentenhets ränteökning",
    },
  ],
};
