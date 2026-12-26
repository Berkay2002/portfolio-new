// PROJECTS IMPORTS:

import type {
  PersonalInfo,
  Project,
  ProjectGroup,
  SocialLinks,
  Text,
} from "@/types";
import { agentTooling } from "./projects/agent-tooling";
import { eaByggDetalj } from "./projects/ea-bygg-detalj";
import { finly } from "./projects/finly";
import { formulaRacing } from "./projects/formula-racing";
import { genomlyst } from "./projects/genomlyst";
import { ignitionLab } from "./projects/ignition-lab";
import { inkwell } from "./projects/inkwell";
import { rustPantry } from "./projects/rust-pantry";
import { spotifast } from "./projects/spotifast";
import { stackkit } from "./projects/stackkit";
import { vokko } from "./projects/vokko";
import { alertz } from "./projects/alertz";
import { retrofy } from "./projects/ai-image-editor";
import { albyradet } from "./projects/albyradet";
import { animatch } from "./projects/animatch";
import { chatbot } from "./projects/chatbot";
import { clairvoyant } from "./projects/clairvoyant";
import { fasttalk } from "./projects/fasttalk";
import { fracturedCrown } from "./projects/fractured-crown";
import { kliv } from "./projects/kliv";
import { litheplan } from "./projects/litheplan";
import { medieteknik } from "./projects/medieteknik";
import { oversee } from "./projects/oversee";
import { primitiveUi } from "./projects/primitive-ui";
import { researcher } from "./projects/researcher";
import { snapgredient } from "./projects/snapgredient";
import { solarSystem } from "./projects/solar-system";
import { statsforspotify } from "./projects/statsforspotify";
import { thesis } from "./projects/thesis";
import { atom } from "./projects/atom";
import { perfectSix } from "./projects/perfect-six";
import { freeTvAddon } from "./projects/free-tv-addon";
import { theMeridian } from "./projects/the-meridian";
import { voxelProject } from "./projects/voxel-project";

export const personalInfo: PersonalInfo = {
  name: "Berkay Orhan",
  title: "Software Developer",
  bio: "Berkay Orhan is a software developer at Ericsson in Linköping. Here are a film, a V8 engine in the browser, apps and research that he has made.",
};

// A plain sentence about him, for a design that wants one.
export const about: Text = {
  en: "Software developer at Ericsson in Linköping. I studied media technology and machine learning at Linköping University. In my spare time I have made a film, a chat app and a V8 engine, among other things.",
  sv: "Mjukvaruutvecklare på Ericsson i Linköping. Jag läste medieteknik och maskininlärning vid Linköpings universitet. På fritiden har jag bland annat gjort en film, en chattapp och en V8-motor.",
};

// The groups in the order they are shown.
export const projectGroups: { id: ProjectGroup; title: Text }[] = [
  { id: "film", title: { en: "Film", sv: "Film" } },
  { id: "client", title: { en: "Client work", sv: "Uppdrag" } },
  { id: "product", title: { en: "My own products", sv: "Egna produkter" } },
  { id: "challenge", title: { en: "Things I wanted to build myself", sv: "Sådant jag ville bygga själv" } },
  { id: "research", title: { en: "Research", sv: "Forskning" } },
  { id: "other", title: { en: "More projects", sv: "Fler projekt" } },
];

// In the order they are shown: by group, the full pages first.
export const projects: Project[] = [
  theMeridian,
  kliv,
  eaByggDetalj,
  albyradet,
  genomlyst,
  statsforspotify,
  litheplan,
  vokko,
  inkwell,
  ignitionLab,
  voxelProject,
  thesis,
  fasttalk,
  atom,
  formulaRacing,
  finly,
  stackkit,
  spotifast,
  perfectSix,
  freeTvAddon,
  agentTooling,
  rustPantry,
  fracturedCrown,
  chatbot,
  researcher,
  clairvoyant,
  animatch,
  oversee,
  alertz,
  retrofy,
  snapgredient,
  primitiveUi,
  solarSystem,
  medieteknik,
];

// The year each project started (its repository's creation date) and its groups on /projects.
export type ProjectTag = "ai" | "web" | "graphics" | "mobile";
export const projectMeta: Record<string, { year: number; tags: ProjectTag[] }> = {
  "the-meridian": { year: 2026, tags: ["graphics"] },
  thesis: { year: 2026, tags: ["ai"] },
  atom: { year: 2026, tags: ["graphics", "web"] },
  "perfect-six": { year: 2026, tags: ["web"] },
  "free-tv-addon": { year: 2026, tags: ["web"] },
  "agent-tooling": { year: 2026, tags: ["ai"] },
  vokko: { year: 2026, tags: ["web"] },
  inkwell: { year: 2026, tags: ["graphics"] },
  spotifast: { year: 2026, tags: ["ai"] },
  genomlyst: { year: 2026, tags: ["web", "ai"] },
  "formula-racing": { year: 2026, tags: ["graphics"] },
  "ignition-lab": { year: 2026, tags: ["web", "graphics"] },
  stackkit: { year: 2026, tags: ["web"] },
  "ea-bygg-detalj": { year: 2026, tags: ["web"] },
  finly: { year: 2026, tags: ["web"] },
  "rust-pantry": { year: 2026, tags: ["ai"] },
  "fractured-crown": { year: 2026, tags: ["web"] },
  "voxel-project": { year: 2026, tags: ["graphics"] },
  statsforspotify: { year: 2026, tags: ["web"] },
  "municipality-chatbot": { year: 2025, tags: ["ai", "web"] },
  alertz: { year: 2026, tags: ["web"] },
  fasttalk: { year: 2025, tags: ["ai"] },
  researcher: { year: 2025, tags: ["ai"] },
  oversee: { year: 2025, tags: ["web"] },
  "primitive-ui": { year: 2025, tags: ["mobile", "graphics"] },
  snapgredient: { year: 2025, tags: ["mobile", "ai"] },
  retrofy: { year: 2025, tags: ["ai", "web"] },
  albyradet: { year: 2024, tags: ["web"] },
  animatch: { year: 2024, tags: ["ai", "web"] },
  clairvoyant: { year: 2025, tags: ["ai"] },
  kliv: { year: 2025, tags: ["web"] },
  litheplan: { year: 2025, tags: ["web"] },
  medieteknik: { year: 2022, tags: ["web"] },
  "solar-system": { year: 2024, tags: ["graphics"] },
};

// The address he has made public himself, on the site.
export const email = "berkayorhan@hotmail.se";

export const socialLinks: SocialLinks = {
  github: "https://github.com/Berkay2002",
  linkedin: "https://linkedin.com/in/berkay-orhan-b71256204",
  cv: "/Resume.pdf",
};
