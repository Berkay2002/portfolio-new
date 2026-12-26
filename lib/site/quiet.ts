import type { Text } from "@/types";
import { tones, wordOn } from "./colour";
import { BLUSH, fieldOf, HOME, look, sequence } from "./fields"; // server only

// The word wears the colour before it, which is the last in the list.
const make = (field: string, ...before: string[]) => ({ ...tones(field), word: wordOn(field, before) });

// The pages that are not a project have a hue of their own.
export const askLook = make("#8a1c54", HOME, BLUSH);
export const photoLook = make("#22304c", "#f0713f"); // the sky behind the first photo and the gate in it
export const playLook = make("#c5b3ff", BLUSH, HOME);
export const lostLook = make(BLUSH, HOME); // the start page turned inside out

export const thesisField = "#8fc8ff";

// The papers in the order they pour into each other. `lines` is the huge word, `found` what came out of the work in one sentence, `more` the rest of it.
export const paperPages: Record<string, { lines: string[]; found: Text; more: Text }> = {
  "when-agentic-workflows-help": {
    lines: ["When agentic", "workflows help"],
    found: {
      en: "Several AI agents solved noticeably more tasks than one, but only with one of three language models.",
      sv: "Flera AI-agenter löste betydligt fler uppgifter än en ensam, men bara med en av tre språkmodeller.",
    },
    more: {
      en: "When software changes, which tests should run? I built an assistant that searches 11,366 of them, and compared one agent that does everything with several that share the work.",
      sv: "När programvara ändras, vilka tester ska köras? Jag byggde en assistent som söker bland 11 366 av dem, och jämförde en agent som gör allt med flera som delar på arbetet.",
    },
  },
  researcher: {
    lines: ["SynGraph"],
    found: {
      en: "One agent leads, several search at the same time, and the answer comes back with its sources.",
      sv: "En agent leder, flera söker samtidigt och svaret kommer tillbaka med sina källor.",
    },
    more: { en: "When the question is unclear, it asks first.", sv: "Är frågan otydlig frågar den först." },
  },
  animatch: {
    lines: ["AniMatch"],
    found: {
      en: "Finds anime by what it is about, not by who watched it.",
      sv: "Hittar anime efter vad den handlar om, inte efter vem som har sett den.",
    },
    more: { en: "It needs no account and no history to give good matches.", sv: "Den behöver varken konto eller historik för att ge bra träffar." },
  },
};

export function paperLook(id: string) {
  const fields = Object.keys(paperPages).map((i, n) => (n ? look(i).field : thesisField));
  const at = Object.keys(paperPages).indexOf(id);
  return make(fields[at]!, BLUSH, HOME, ...fields.slice(0, at));
}

// The colour every page opens with, by its English address. A link to it floods the screen with that colour.
export const opens: Record<string, string> = {
  "/": HOME,
  "/projects": fieldOf(sequence.find((p) => p.entry === "page")!),
  "/papers": thesisField,
  "/playground": playLook.field,
  "/playground/tdde19": look("fasttalk").field,
  "/photography": photoLook.field,
  "/ask": askLook.field,
  ...Object.fromEntries(Object.keys(paperPages).map((id) => [`/papers/${id}`, paperLook(id).field])),
  ...Object.fromEntries(sequence.map((p) => [`/projects/${p.id}`, fieldOf(p)])),
};
