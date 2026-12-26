import { flows } from "@/lib/data/flows";
import { landingCopy } from "@/lib/data/landing";
import { papers } from "@/lib/data/papers";
import { about, email, projectMeta, projects, socialLinks } from "@/lib/data/portfolio-data";
import type { Text } from "@/types";
import { type AskDoc, matches, terms, words } from "./search";

// What "Ask the site" can find: only what the site already shows. Each paper is its title, authors, year, PDF
// and abstract; the sections stay out on purpose, because they carry the thesis benchmark's numbers (the
// Ericsson logs behind them are under NDA). Server only: the page
// passes the index to the browser, and the answer route reads `excerpt` for the model.

// What the model reads about a page: a lead it always gets, then the sentences that match the question
// (in either language), then the rest in English, up to 1,200 characters.
type Excerpt = { lead: string; en?: (string | undefined)[]; sv?: (string | undefined)[] };
const excerpts = new Map<string, Excerpt>();

const unique = (text: string, skip = new Set<string>()) => [...new Set(words(text))].filter((w) => !skip.has(w)).join(" ");

function doc({ excerpt, ...d }: AskDoc & { excerpt: Excerpt }): AskDoc {
  excerpts.set(d.id, excerpt);
  const head = unique(d.head);
  return { ...d, head, body: unique(d.body, new Set(head.split(" "))) };
}

// A project page below its description: its facts and links, the long description, features, challenges,
// solution, outcome, services, the trace's stations and the picture captions.
function pageText(p: (typeof projects)[number], l: "en" | "sv") {
  const sv = l === "sv";
  const t = (en?: string, s?: string) => (sv ? (s ?? en) : en);
  // Labelled, so "What challenges did VoxelCraft face?" picks the challenges out of the excerpt.
  const label = (en: string, s: string, texts?: (string | undefined)[]) => (texts ?? []).flatMap((x) => (x ? [`${t(en, s)}: ${x}`] : []));
  return [
    projectMeta[p.id] && `${sv ? "Startat" : "Started"} ${projectMeta[p.id]!.year}.`,
    p.institution,
    p.link && t(p.linkLabel, p.linkLabelSv), // what the page calls its main link, like "Download Add-on (.zip)"
    ...(p.projectInfo ?? []).map((f) => `${t(f.label, f.labelSv)}: ${t(f.value, f.valueSv)}.`),
    ...(p.projectLinks ?? []).flatMap((k) => [`${t(k.label, k.labelSv)}${k.href ? `: ${k.href}` : ""}.`, ...(k.items ?? []).map((i) => `${t(i.label, i.labelSv)}${i.command ? `: ${i.command}` : ""}.`)]),
    p.summary[l],
    p.why?.[l],
    ...label("Hardest decision", "Svåraste beslutet", [p.decision && `${p.decision.problem[l]} ${p.decision.choice[l]}`]),
    p.result && `${t("Result", "Resultat")} (${p.result.date}): ${p.result.text[l]}`,
    p.role && `${t("Role", "Roll")}: ${p.role[l]}`,
    ...(p.milestones ?? []).map((m) => `${m.date}: ${m.title[l]}. ${m.text?.[l] ?? ""}`),
    ...(p.links ?? []).map((k) => `${k.label[l]}: ${k.href}.`),
    t(p.imageAlt, p.imageAltSv),
    ...(p.gallery ?? []).flatMap((g) => [t(g.caption, g.captionSv), g.alt]),
    sv ? p.detailedDescriptionSv : p.detailedDescription,
    ...label("Feature", "Funktion", sv ? p.featuresSv : p.features),
    ...label("Challenge", "Utmaning", sv ? p.challengesSv : p.challenges),
    ...label("Solution", "Lösning", [sv ? p.solutionSv : p.solution]),
    ...label("Outcome", "Resultat", [sv ? p.outcomeSv : p.outcome]),
    ...(p.microservices ?? []).map((m) => `${m.name}: ${sv ? m.descriptionSv : m.description} ${(m.technologies ?? []).join(", ")}${m.link ? ` ${m.link}` : ""}`),
    ...(flows[p.id] ?? []).map((st) => `${sv ? (st.nameSv ?? st.name) : st.name}: ${sv ? st.whatSv : st.what}.`),
  ];
}

const sentences = (texts: (string | undefined)[] = []) => texts.flatMap((t) => t?.split(/(?<=[.!?])\s+/) ?? []).filter(Boolean);

// The first short sentence about each technology, and about voice, the plain texts before the technical ones, when both languages have one.
function notes(p: (typeof projects)[number]) {
  const first = (tech: string, l: "en" | "sv") => {
    const sv = l === "sv";
    const texts = [p.summary[l], p.decision?.choice[l], p.result?.text[l], p.role?.[l], ...(p.milestones ?? []).map((m) => m.text?.[l]), sv ? p.descriptionSv : p.description, sv ? p.detailedDescriptionSv : p.detailedDescription, ...((sv ? p.featuresSv : p.features) ?? []), sv ? p.solutionSv : p.solution, ...((sv ? p.challengesSv : p.challenges) ?? []), ...(p.microservices ?? []).map((m) => (sv ? m.descriptionSv : m.description))];
    const plain = (t: string) => ` ${words(t).join(" ").replaceAll("-", " ")} `;
    return sentences(texts).find((s) => s.length <= 220 && !s.includes(" --") && [tech, ...(short[tech] ?? [])].some((t) => plain(s).includes(plain(t))));
  };
  return Object.fromEntries(
    [...stackOf(p).map((tech) => [tech, tech] as const), ["voice", "röst"] as const].flatMap(([inEn, inSv]) => {
      const [en, sv] = [first(inEn, "en"), first(inSv, "sv")];
      return en && sv ? [inEn, inSv, ...(short[inEn] ?? [])].map((t) => [words(t).join(" "), { en, sv }]) : [];
    })
  );
}

const stackOf = (p: (typeof projects)[number]) => [...new Set([...(p.stack ?? []), ...p.technologies])];
// What the texts and the visitors call a technology.
const short: Record<string, string[]> = { PostgreSQL: ["Postgres"] };
// What a visitor calls it, when no name or technology says so.
const also: Record<string, string> = { fasttalk: "voice röst", "the-meridian": "film movie", "voxel-project": "game games spel", "fractured-crown": "game games spel", "formula-racing": "game games spel" };

const moments = (l: "en" | "sv") => landingCopy[l].experience.moments.map((m) => `${m.title}, ${m.line}.`).join(" ");

const ericsson = {
  en: "First the master’s thesis: an AI agent that helps engineers find the right tests among 11,366, tried on 52 tasks. Then an internship in research and development until September 2026. Software developer in Linköping since October 2026.",
  sv: "Först examensarbetet: en AI-agent som hjälper ingenjörer att hitta rätt tester bland 11\u00a0366, prövad på 52 uppgifter. Sedan praktik inom forskning och utveckling till september 2026. Mjukvaruutvecklare i Linköping sedan oktober 2026.",
};
// Only what the projects' own pages say about who they are for.
const users = {
  en: "A sports club, a building company, a youth organisation and a student section use websites that I have built or helped build: KLIV IF, EA Bygg & Detalj, Albyrådet and the Media Technology section. Genomlyst and LiTHePlan are open to anyone, Upstage is by invitation, and a group of friends shares Alertz.",
  sv: "En idrottsförening, ett byggföretag, en ungdomsorganisation och en studentsektion använder webbplatser som jag har byggt eller hjälpt till att bygga: KLIV IF, EA Bygg & Detalj, Albyrådet och Medietekniksektionen. Genomlyst och LiTHePlan är öppna för alla, Upstage är på inbjudan, och en grupp vänner delar Alertz.",
};

// What a question about him, and not about a project, is answered with (lib/ask/intent.ts). Only what the site already says elsewhere.
const answers: { id: string; href: string; title: Text; text: Text; head: string }[] = [
  { id: "who", href: "/#experience", title: { en: "Berkay Orhan", sv: "Berkay Orhan" }, text: about, head: "about bio presentation" },
  {
    id: "now",
    href: "/#experience",
    title: { en: "My job now", sv: "Mitt jobb nu" },
    text: {
      en: "I have been a software developer at Ericsson in Linköping since October 2026. If you want to talk about work, write to me.",
      sv: "Jag är mjukvaruutvecklare på Ericsson i Linköping sedan oktober 2026. Vill du prata om jobb, skriv till mig.",
    },
    head: "employer arbetsgivare",
  },
  {
    id: "home",
    href: "/#experience",
    title: { en: "In Linköping", sv: "I Linköping" },
    text: { en: "I work in Linköping, Sweden, and studied there too.", sv: "Jag jobbar i Linköping och har pluggat här också." },
    head: "linköping",
  },
  {
    id: "education",
    href: "/#experience",
    title: { en: "Education", sv: "Utbildning" },
    text: {
      en: "I have a master’s in machine learning and a bachelor’s in media technology, both from Linköping University. I studied there from 2021 to 2026.",
      sv: "Jag har en master i maskininlärning och en kandidat i medieteknik, båda från Linköpings universitet. Där pluggade jag från 2021 till 2026.",
    },
    head: "education utbildning study studied studera studerar studerade studerat plugga pluggade university universitet degree examen",
  },
  {
    id: "skills",
    href: "/projects",
    title: { en: "What I work with", sv: "Vad jag jobbar med" },
    text: {
      en: "Mostly web apps in TypeScript, React and Next.js, and AI and language models in Python. I have also built apps in Rust and graphics in C++.",
      sv: "Mest webbappar i TypeScript, React och Next.js, och AI och språkmodeller i Python. Jag har också byggt appar i Rust och grafik i C++.",
    },
    head: "skills kompetens kompetenser färdigheter kunskaper",
  },
  {
    id: "best",
    href: "/projects",
    title: { en: "Where to start", sv: "Börja här" },
    text: {
      en: "Start with The Meridian, a short film made with code. KLIV IF is a site for a sports club, and Genomlyst is a product of my own.",
      sv: "Börja med The Meridian, en kortfilm gjord med kod. KLIV IF är en sajt för en idrottsförening, och Genomlyst är min egen produkt.",
    },
    head: "",
  },
  {
    id: "design",
    href: "/projects",
    title: { en: "Design", sv: "Design" },
    text: {
      en: "Yes. I am responsible for both the design and the code of KLIV IF, EA Bygg & Detalj and Albyrådet, and of my own products, like Genomlyst.",
      sv: "Ja. Jag ansvarar för både designen och koden till KLIV IF, EA Bygg & Detalj och Albyrådet, och till mina egna produkter, som Genomlyst.",
    },
    head: "",
  },
  {
    id: "team",
    href: "/projects",
    title: { en: "With others", sv: "Tillsammans med andra" },
    text: {
      en: "Yes. We were four on Solar System and two on AniMatch, and medieteknik.nu is built by several students. Most of my other projects I have made alone.",
      sv: "Ja. Vi var fyra som gjorde Solar System och två som gjorde AniMatch, och medieteknik.nu byggs av flera studenter. De flesta andra projekt har jag gjort själv.",
    },
    head: "",
  },
];

// The summaries are shown on the site and say "I"; the excerpts are for the model, which speaks of him as "Berkay".
export const askDocs: AskDoc[] = [
  ...projects.map((p) =>
    doc({
      id: p.id,
      href: `/projects/${p.id}`,
      kind: "project",
      title: { en: p.title, sv: p.title },
      summary: { en: p.description, sv: p.descriptionSv ?? p.description },
      head: `${p.name ?? ""} ${p.nameSv ?? ""} ${p.title} ${stackOf(p).flatMap((t) => [t, ...(short[t] ?? [])]).join(" ")} ${also[p.id] ?? ""}`,
      stack: stackOf(p).map((t) => words(t).join(" ")),
      notes: notes(p),
      // Everything the project page shows, in both languages.
      body: [p.description, p.descriptionSv, p.link, p.frontendLink, p.githubLink, p.playgroundLink, p.paperLink, ...pageText(p, "en"), ...pageText(p, "sv")].join(" "),
      // The year and the page's links always reach the model, so "where's the code?" gets the address.
      excerpt: {
        lead: [
          `${p.description} Stack: ${p.technologies.join(", ")}.`,
          projectMeta[p.id] && `Started ${projectMeta[p.id]!.year}.`,
          ...Object.entries({ [p.linkLabel ?? "Live"]: p.link, Frontend: p.frontendLink, Source: p.githubLink, Playground: p.playgroundLink, Paper: p.paperLink }).flatMap(([k, v]) => (v ? [`${k}: ${v}.`] : [])),
          ...(p.projectLinks ?? []).flatMap((k) => (k.href ? [`${k.label}: ${k.href}.`] : [])),
          ...(p.microservices ?? []).flatMap((m) => (m.link ? [`${m.name}: ${m.link}.`] : [])),
        ]
          .filter(Boolean)
          .join(" "),
        en: pageText(p, "en"),
        sv: pageText(p, "sv"),
      },
    })
  ),
  // Before the papers, so "What did he do at Ericsson?" opens with this and not with the thesis's title.
  doc({
    id: "ericsson",
    href: "/#experience",
    kind: "page",
    title: { en: "At Ericsson", sv: "På Ericsson" },
    summary: ericsson,
    head: "ericsson",
    body: `${ericsson.en} ${ericsson.sv}`,
    stack: [],
    excerpt: { lead: ericsson.en },
  }),
  doc({
    id: "papers",
    href: "/papers",
    kind: "page",
    title: { en: "Papers", sv: "Rapporter" },
    summary: { en: "My master’s thesis at Ericsson and the papers from my projects.", sv: "Mitt examensarbete på Ericsson och rapporterna från mina projekt." },
    head: "papers rapporter rapporterna uppsatser research forskning",
    body: "",
    stack: [],
    excerpt: { lead: `The master’s thesis at Ericsson and the papers from his projects, at /papers: ${papers.map((p) => p.paper.title).join("; ")}.` },
  }),
  ...papers.map(({ id, paper, kind, year }) =>
    doc({
      id: `paper-${id}`,
      href: `/papers/${id}`,
      kind: "paper",
      title: { en: paper.title, sv: paper.title },
      summary: {
        en: kind === "thesis" ? "Master’s thesis at Ericsson, 2026." : "Project paper.",
        sv: kind === "thesis" ? "Masteruppsats på Ericsson, 2026." : "Projektrapport.",
      },
      head: `${paper.title} paper rapport ${kind === "thesis" ? "thesis ericsson uppsats masteruppsats exjobb examensarbete examensarbetet" : ""}`,
      // The authors and year /papers shows, so a coauthor's name or "2024" finds it.
      // "ReAct" (the agent loop) is not React, so it is indexed as "re-act".
      body: `${paper.authors.join(" ")} ${year} ${paper.pdfUrl ?? ""} ${paper.abstractContent.replace(/\bReAct\b/g, "re-act")}`,
      stack: [],
      excerpt: { lead: `${kind === "thesis" ? "Master’s thesis at Ericsson." : "Project paper."} ${year}. Authors: ${paper.authors.join(", ")}.${paper.pdfUrl ? ` PDF: ${paper.pdfUrl}.` : ""} ${paper.abstractContent}` },
    })
  ),
  ...answers.map(({ id, href, title, text, head }) => doc({ id, href, kind: "page", title, summary: text, head, body: "", stack: [], excerpt: { lead: `Berkay about himself: ${text.en}` } })),
  doc({
    id: "experience",
    href: "/#experience",
    kind: "page",
    title: { en: "Experience", sv: "Erfarenhet" },
    summary: {
      en: "Software developer at Ericsson since October 2026. From January to September that year I wrote my master’s thesis there and then worked as an intern in research and development.",
      sv: "Mjukvaruutvecklare på Ericsson sedan oktober 2026. Från januari till september samma år skrev jag mitt examensarbete där och jobbade sedan som praktikant inom forskning och utveckling.",
    },
    head: "experience erfarenhet job jobb jobbar jobbat work works worked working arbete arbetar arbetat career",
    body: `${moments("en")} ${moments("sv")}`,
    stack: [],
    excerpt: { lead: `Berkay’s path: ${moments("en")}` },
  }),
  doc({
    id: "users",
    href: "/projects",
    kind: "page",
    title: { en: "Who uses it", sv: "Vilka som använder det" },
    summary: users,
    head: "users customers clients användare kunder",
    body: `${users.en} ${users.sv}`,
    stack: [],
    excerpt: { lead: users.en.replace("I have", "Berkay has") },
  }),
  doc({
    id: "photography",
    href: "/photography",
    kind: "page",
    title: { en: "Photography", sv: "Foto" },
    summary: { en: "My photos from Japan and Portugal.", sv: "Mina foton från Japan och Portugal." },
    head: "photography photographs photos pictures camera foto foton fotografi fotografier fotograferar bilder kamera taken tagit japan portugal",
    body: "",
    stack: [],
    excerpt: { lead: "Berkay’s photos from Japan and Portugal, at /photography." },
  }),
  doc({
    id: "playground",
    href: "/playground",
    kind: "page",
    title: { en: "Playground", sv: "Prova själv" },
    summary: { en: "Things I have made that you can try in the browser.", sv: "Saker jag har gjort som du kan prova i webbläsaren." },
    head: "playground lekplats demo demos",
    body: "",
    stack: [],
    excerpt: { lead: "Things by Berkay that you can try in the browser, at /playground." },
  }),
  // A file and not a page: the address is the same in both languages.
  doc({
    id: "cv",
    href: socialLinks.cv,
    kind: "page",
    title: { en: "CV", sv: "CV" },
    summary: { en: "My CV as a PDF.", sv: "Mitt CV som PDF." },
    head: "cv resume résumé curriculum vitae meritförteckning",
    body: "download ladda ner pdf",
    stack: [],
    excerpt: { lead: `Berkay’s CV is a PDF at ${socialLinks.cv}.` },
  }),
  doc({
    id: "contact",
    href: "/#contact",
    kind: "page",
    title: { en: "Contact", sv: "Kontakt" },
    summary: { en: `Write to ${email}, or find me on LinkedIn and GitHub.`, sv: `Skriv till ${email}, eller hitta mig på LinkedIn och GitHub.` },
    head: "contact kontakt email mejl hire anställa reach available tillgänglig ledig",
    body: `github linkedin email mail ${email} ${socialLinks.github} ${socialLinks.linkedin}`,
    stack: [],
    excerpt: { lead: `Contact: email ${email}. GitHub ${socialLinks.github}. LinkedIn ${socialLinks.linkedin}. CV at ${socialLinks.cv}.` },
  }),
];

export function excerpt(id: string, question = "") {
  const e = excerpts.get(id);
  if (!e) return "";
  const qs = terms(question);
  const hit = (sentence: string) => qs.length > 0 && words(sentence).some((w) => qs.some((q) => matches(w, q)));
  const en = sentences(e.en);
  const picked = [...en, ...sentences(e.sv)].filter(hit);
  return [e.lead, ...picked, ...en.filter((s) => !picked.includes(s))].join(" ").slice(0, 1200);
}

// Who he is, sent with every question so "Who is Berkay?" has an answer whatever the search finds.
const en = landingCopy.en;
export const profile = [
  `Berkay Orhan: ${en.hero.lede}`,
  en.about.bio.join(""),
  `Path: ${moments("en")}`,
  // Each with its year and stack, so "which are from 2025?" or "which use Next.js?" gets the whole list, not just
  // the pages the search sends.
  `Projects on the site: ${projects.map((p) => `${p.title} (${[projectMeta[p.id]?.year, (p.technologies ?? []).join(", ")].filter(Boolean).join("; ")})`).join(". ")}.`,
].join("\n");
