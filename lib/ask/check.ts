// Run with `bun lib/ask/check.ts`: the search finds what it should, and the index holds nothing from the
// thesis benchmark data.
import assert from "node:assert/strict";

import { whenAgenticWorkflowsPaper } from "@/lib/data/when-agentic-workflows-paper";
import { askDocs, excerpt, profile } from "./docs";
import { matches, search } from "./search";

const ids = (q: string) => search(askDocs, q, askDocs.length).map((h) => h.doc.id); // every match, as /ask lists them
assert.ok(ids("Has he shipped anything with voice?").includes("fasttalk"));
assert.ok(ids("What did he do at Ericsson?").includes("experience"));
assert.ok(ids("Vad gjorde han på Ericsson?").includes("experience"));
assert.ok(ids("Which projects use LangGraph?").includes("researcher"));
assert.ok(ids("What has he built with AI?").length > 0); // two-letter terms count
assert.deepEqual(ids("has he the and"), []);
assert.ok(ids("trådsäker").includes("voxel-project")); // a word only in a project's Swedish challenges
assert.ok(ids("renderingspass").includes("voxel-project")); // a station on the project's trace
assert.ok(ids("kanallistan").includes("vokko")); // a word only in a cover's caption
assert.ok(ids("reload-plugins").includes("agent-tooling")); // an install command under a project link
assert.deepEqual(ids("Which projects use Java?"), []); // "java" is not "javascript"
assert.ok(ids("berkayorhan@hotmail.se").includes("contact")); // the address itself finds the contact page
assert.ok(profile.includes("(2025;")); // every project's year, for list questions
assert.deepEqual(ids("Which projects use Go?"), []); // "go" is a whole word, not "Google"
assert.ok(ids("Which projects are from 2025?").length > 0); // the year a project started
assert.ok(ids("Which projects are from 2025?").every((id) => askDocs.find((d) => d.id === id)!.kind === "project")); // "projects" asks for projects
assert.ok(ids("Which papers are from 2025?").every((id) => id.startsWith("paper"))); // and "papers" for papers
assert.equal(ids("What projects has he made?").length, askDocs.filter((d) => d.kind === "project").length); // every project
assert.ok(excerpt("statsforspotify").includes("github.com/Berkay2002/statsforspotify")); // the source link, always
assert.ok(excerpt("agent-tooling").includes("npmjs.com/package/wikillm")); // a project link's address, not just its label
assert.ok(excerpt("fasttalk").includes("github.com/Berkay2002/fasttalk-stt-microservice")); // a service's repository
assert.ok(askDocs.filter((d) => d.kind === "paper").every((d) => excerpt(d.id).includes("PDF: "))); // where to download it
// Its own PDF path finds it (a project that links the same PDF may rank first).
for (const d of askDocs.filter((d) => d.kind === "paper")) assert.ok(ids(excerpt(d.id).match(/PDF: (\S+)\./)![1]!).includes(d.id), d.id);
assert.ok(ids("Jonatan Ebenholm").length > 0); // a coauthor, as /papers lists them
assert.ok(ids("Where has he worked?").includes("experience")); // "worked" is not a stop word
assert.ok(ids("Var har han jobbat?").includes("experience"));
assert.equal(ids("https://github.com/Berkay2002/statsforspotify")[0], "statsforspotify"); // a page's own address finds it
assert.ok(ids("Graph Theory metadata").includes("litheplan")); // a screenshot's alt text
assert.ok(ids("download add-on").includes("solar-system")); // the main link's own label
assert.ok(!ids("Vilka projekt använder LangGraph?").includes("statsforspotify")); // "använder" is a stop word
assert.ok(!ids("Which projects use Bun?").includes("agent-tooling")); // "Bun" is not "bundle"
assert.ok(profile.includes("Next.js")); // every project's stack, for list questions
assert.equal(ids("Where is he working?")[0], "now"); // an inflected question finds the base word
assert.ok(ids("What did he study?").includes("education")); // "study" finds "studied"
assert.ok(!ids("Which project uses LangGraph?").includes("statsforspotify")); // "uses" is a stop word
assert.deepEqual(ids("Which projects use AudioWorklet API?"), ["fasttalk"]);
assert.ok(!ids("Which projects use Web Audio API?").includes("statsforspotify")); // every rarer word, when a page has them all // "API" alone doesn't let a page in
assert.ok(excerpt("voxel-project", "What challenges did VoxelCraft face?").includes("Challenge: ")); // the section asked about
assert.ok(excerpt("contact").includes("linkedin.com/in/"));
assert.ok(!ids("Which projects use React?").includes("paper-when-agentic-workflows-help")); // "ReAct" is not React
for (const q of ["CV", "Can I get his CV?", "Where can I download his CV?", "Kan jag få hans CV?"]) assert.equal(ids(q)[0], "cv", q);
assert.equal(askDocs.find((d) => d.id === "cv")!.href, "/Resume.pdf"); // the file itself
assert.deepEqual(ids("Which projects use React Query?").sort(), ["animatch"]); // a tech's name is one phrase, not every React project
assert.equal(ids("Vad handlar hans exjobb om?")[0], "paper-when-agentic-workflows-help");
// Ordinary words weigh nothing, in either language.
for (const q of ["Vad handlade examensarbetet om", "Vad handlade examensarbetet om och vad kom ni fram till?", "What was the thesis about, and what did you come to?"])
  assert.match(ids(q)[0] ?? "", /^(thesis|paper-when-agentic-workflows-help)$/, q);
assert.equal(ids("Var pluggade han?")[0], "education");
assert.ok(ids("What papers has he written?").includes("paper-when-agentic-workflows-help"));
assert.deepEqual(ids("Hej!"), []); // a greeting finds no page // the address, not just the word
assert.ok(excerpt("voxel-project", "How many lines is VoxelCraft?").includes("10,000 lines")); // the model reads what matched

// The example questions the sites offer, in both languages, open with the page that answers them.
for (const [first, ...qs] of [
  ["users", "Who uses what you have built?", "Vilka använder det du har byggt?"],
  ["ericsson", "What did you do at Ericsson?", "Vad gjorde du på Ericsson?", "What did he do at Ericsson?", "Vad gjorde han på Ericsson?"],
  ["fasttalk", "What have you built with voice?", "Vad har du byggt med röst?", "Has he built anything with voice?", "Har han byggt något med röst?"],
  ["the-meridian", "How was the film made?", "Hur gjordes filmen?"],
  ["ignition-lab", "Hur fungerar V8-motorn?"],
  ["photography", "photography", "Has he taken any photos?", "Har han tagit några bilder?", "foton", "Bilder från Japan"],
  ["playground", "playground", "lekplats"],
  ["papers", "papers", "rapporter", "What papers has he written?"],
  ["education", "Where did he study?", "Var har han studerat?"],
  ["paper-when-agentic-workflows-help", "What was the thesis about?", "Vad handlade exjobbet om?", "Vad handlade uppsatsen om?"],
])
  for (const q of qs) assert.equal(ids(q)[0], first, q);
// What an employer types, half of it badly spelled or half a word. The first page is the answer, marked as one when the question is about him.
for (const [first, ...qs] of [
  ["contact", "Hur når jag honom", "hur nar jag honom?", "E-post", "epost", "kontkat", "Hur kontaktar jag honom?", "how do i get in touch", "how to conact him", "whats his emial", "telefonnummer", "linkedn", "can I hire him", "Hur får jag tag på honom?"],
  ["who", "Who is he", "vem är han", "berkay", "tell me about him"],
  ["now", "is he looking for a job", "söker han jobb", "is he avalible", "när kan han börja", "where does he work", "var jobbar han nu"],
  ["home", "where does he live", "var bor han", "where is he based"],
  ["education", "utbildnig", "what did he studdy", "does he have a degree", "vilken examen har han"],
  ["skills", "what does he work with", "Vad jobbar han med?", "vad kan han", "vad gör han", "what are his skils", "programing languages", "what tech stack does he use"],
  ["best", "best project", "bästa projekt", "vad är han mest stolt över"],
  ["design", "can he do design", "är han bra på design"],
  ["team", "has he worked in a team", "har han jobbat i team"],
  ["experience", "how many years of experience", "är han junior eller senior"],
  ["now", "Kan han jobba på distans?", "is he open to remote work", "jobb"],
  ["cv", "get his resum", "cv"],
])
  for (const q of qs) {
    const hits = search(askDocs, q, 99);
    assert.ok(hits[0]?.doc.id === first && hits[0].answer && hits.length < 5, `${q}: ${hits.map((h) => h.doc.id)}`);
  }
for (const [right, wrong] of [["Rust", "does he know ruts"], ["Python", "Pyhton"], ["LangGraph", "langraph"], ["Genomlyst", "genomlist"], ["Ericsson", "ericson"]]) assert.deepEqual(ids(wrong!), ids(right!), wrong);
// A tool he has not used is never taken for one he has, and a question about a project is not one about him.
for (const q of ["Angular", "Which projects use Swift?", "Scala", "Kafka", "Django", "Laravel", "Terraform", "MySQL", "Svelte", "Vue", "Kotlin", "Unity", "Figma"]) assert.deepEqual(ids(q), [], q);
for (const q of ["Does he have a contact form?", "Which project has a design system?", "Who made the music in the film?", "Can I play a game?"]) assert.ok(!search(askDocs, q)[0]?.answer, q);
// What no page answers finds nothing, however it is asked.
for (const q of ["Kubernetes", "Does he know Kubernetes?", "Does he know Java?", "Does he know Go?", "Kan han Java?", "Har han jobbat med Kubernetes?", "Has he worked with Kubernetes?", "Is he good at Kubernetes?", "Does he have experience with Kubernetes?", "Har han erfarenhet av Kubernetes?", "Does he have professional experience with Kubernetes clusters in production?",
  "What is the weather?", "Hur är vädret?", "What time is it?", "Vad är klockan?", "How old is he?", "Hur gammal är han?", "Does he speak Swedish?", "Vad kostar det?", "Tell me a joke"]) assert.deepEqual(ids(q), [], q);
// Filler finds nothing by itself.
for (const q of ["know", "good", "used", "kan", "använt", "Does he know?", "Is he good?", "Är han duktig?"]) assert.deepEqual(ids(q), [], q);
// The words around a technology change nothing.
for (const tech of ["Python", "Rust", "React", "Docker", "PostgreSQL", "Flutter"])
  for (const q of [`Does he know ${tech}?`, `Is he good at ${tech}?`, `Has he used ${tech}?`, `Has he worked with ${tech}?`, `Does he have experience with ${tech}?`, `Kan han ${tech}?`, `Har han jobbat med ${tech}?`, `Har han använt ${tech}?`, `Är han duktig på ${tech}?`])
    assert.deepEqual(ids(q), ids(tech), q);
assert.ok(ids("Python").length > 5);
assert.ok(ids("PostgreSQL").every((id) => ids("Does he know Postgres?").includes(id)));
assert.ok(ids("Does he know React and Kubernetes?").includes("vokko")); // what he does know is still found
assert.ok(ids("Does he know machine learning?").includes("experience"));
assert.equal(ids("Is he available for hire?")[0], "contact");
assert.equal(ids("Where did he work before?")[0], "experience");
// Typed without its accents, a word finds the same pages.
for (const [plain, accented] of [["pokemon", "pokémon"], ["albyradet", "albyrådet"], ["tradsaker", "trådsäker"], ["Vilka projekt anvander Rust?", "Vilka projekt använder Rust?"]]) {
  assert.ok(ids(accented!).length > 0, accented);
  assert.deepEqual(ids(plain!), ids(accented!), plain);
}
assert.ok(!matches("låter", "later") && !matches("stör", "stores") && !matches("for", "för")); // other words
assert.ok(ids("weather").includes("voxel-project")); // by itself it is a search
// A question about a technology says what it does in each project.
for (const q of ["What have you built with voice?", "Vad har du byggt med röst?"]) {
  assert.match(search(askDocs, q).find((h) => h.doc.id === "vokko")?.note?.sv ?? "", /röst/, q);
  assert.ok(!ids(q).includes("fractured-crown"), `${q}: Fractured Crown is about votes`);
}
for (const q of ["Which projects use Rust?", "Vilka projekt använder Rust?"]) for (const h of search(askDocs, q, 99)) assert.match(h.note?.sv ?? "", /Rust/, h.doc.id);
// A long question that shares only ordinary words with the pages doesn't list them.
assert.deepEqual(ids("I am looking for a developer who can work with our team on a large web application and I wonder when you would be able to start working with us, and what kind of work you like best of all"), ["experience"]);

// Everything that leaves the server: the browser's index, and the profile and excerpts the model reads. None of
// the benchmark's measured values (the non-integer numbers, like a pass rate of 71.2) may appear in it.
const index = JSON.stringify(askDocs);
const sent = [index, profile, ...askDocs.map((d) => excerpt(d.id))].join("\n");
const values = whenAgenticWorkflowsPaper.benchmark.mainResults.flatMap((row) => Object.values(row).filter((v) => typeof v === "number" && !Number.isInteger(v)));
assert.ok(values.length > 0);
for (const v of values) assert.ok(!new RegExp(`(^|[^0-9.])${String(v).replace(".", "[.]")}(?![0-9])`).test(sent), `benchmark value ${v} leaks`);
console.log("ask: ok", { docs: askDocs.length, bytes: index.length });
