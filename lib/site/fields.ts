import { projectGroups, projects } from "@/lib/data/portfolio-data"; // server only
import type { Locale, Project } from "@/types";
import { tones, wordOn } from "./colour";

export const HOME = "#0c4a3b"; // the site's own green, his portrait is printed in it
export const BLUSH = "#f6c3b2"; // the words on it

// A project's field is its own main colour. These use the colour of the picture they are shown with, or a strength words can be read on.
const fields: Record<string, string> = {
  "the-meridian": "#35245f", // the dusk under the clouds in the film
  "ignition-lab": "#f58a1f", // the sun it comes out of
  statsforspotify: "#ffc8d2", // Upstage's own page
  "fractured-crown": "#dcb04a", // the gold of its own title and button
  "free-tv-addon": "#7453ee",
  "voxel-project": "#86d2f7", // the sky its piece of the world floats in
  fasttalk: "#0a7f7e", // its teal, a little deeper so that light words can be read on it
};
// Kliv IF is red, white and black, and nothing else.
export const ownWord: Record<string, string | undefined> = { kliv: "#ffffff", oversee: "#edc05b" /* the car on its page */, "fractured-crown": "#7d0c0c", "voxel-project": "#07004f", thesis: "#f58a1f" /* Ignition Lab's, two before it */, spotifast: "#35c27c" }; // the last three: deeper or lighter than the colour before them, or the word can hardly be read
// Where a long name breaks when it stands as a huge word.
const breaks: Record<string, string> = {
  "municipality-chatbot": "Municipality|Chatbot",
  "ea-bygg-detalj": "EA Bygg|& Detalj",
  "fractured-crown": "Fractured|Crown",
  "agent-tooling": "Agent|tooling",
};

export const fieldOf = (p: Project) => fields[p.id] ?? p.color;
// "The master's thesis" is "Examensarbetet" in Swedish; most names are the same.
export const nameOf = (p: Project, lang: Locale) => (lang === "sv" && p.nameSv) || p.name;
export const wordOf = (p: Project, lang: Locale = "en") => (lang === "sv" && p.nameSv ? [p.nameSv] : (breaks[p.id] ?? p.name).split("|"));

// The order the colours follow each other in, the same on the list and from page to page.
export const sequence = projectGroups.flatMap((g) => projects.filter((p) => p.group === g.id));

export function look(id: string) {
  const i = sequence.findIndex((p) => p.id === id);
  const p = sequence[i]!;
  const field = fieldOf(p);
  return { ...tones(field), word: wordOn(field, [BLUSH, ...sequence.slice(0, i).map(fieldOf)], ownWord[id]), next: sequence[(i + 1) % sequence.length]! };
}
export type Look = ReturnType<typeof look>;

const home = tones(HOME);
export const homeLook = { ...home, ink: "#fbe4da", word: BLUSH };

// The colours of one part of a page, as custom properties.
export const paint = (l: { field: string; ink: string; deep: string; pale: string; word: string }) =>
  ({ "--field": l.field, "--ink": l.ink, "--deep": l.deep, "--pale": l.pale, "--word": l.word }) as React.CSSProperties;
