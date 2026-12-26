import type { Text } from "@/types";

// The FastTalk benchmark: three local language models in the same voice loop, measured 5 December 2025, 30 runs per model.
// `wait` is the time in ms from the end of the speech to the first sound of the answer.
export const models = [
  { name: "Qwen3 8B", ok: 28, median: 280.37, slowest: 928.8, wait: [317.89, 139.1, 265.4, 265.89, 369.74], start: [277, 144.01], token: [194.5, 603.77], whole: 1723.71, heard: [480.39, 27.06, 1.45], tokens: [161.4, 80.5, 209.05] },
  { name: "Llama 3.1 8B", ok: 26, median: 308.43, slowest: 378.49, wait: [313.72, 26.5, 275.09, 276.7, 345.55], start: [303.5, 49.3], token: [226, 401.25], whole: 1331.04, heard: [499.04, 46.51, 1.56], tokens: [123, 76.5, 163.83] },
  { name: "Ministral 3 8B", ok: 30, median: 319.5, slowest: 987.77, wait: [365.75, 148.97, 258.66, 268.9, 435.63], start: [307.5, 142.4], token: [243.5, 485.38], whole: 2250.63, heard: [492.7, 35.1, 1.56], tokens: [228, 136.5, 238.64] },
];

// The wait in every run with a short question (the first ten) or a medium one.
export const runs = [
  [268.78, 270.4, 282.41, 278.32, 288.55, 296.99, 267.52, 265.4, 285.57, 278.16, 306.37, 269.81, 267.87, 278.13, 265.81, 270.52, 292.95, 298.51, 350.81, 311.07],
  [298.56, 314.0, 307.98, 308.88, 300.28, 321.66, 275.09, 305.3, 324.09, 303.16, 315.66, 318.3, 334.81, 316.66, 345.09, 320.32, 300.09, 304.87, 378.49, 331.66],
  [315.18, 283.09, 302.43, 258.66, 268.15, 295.43, 296.21, 328.57, 316.08, 299.17, 322.12, 335.73, 363.65, 341.82, 416.87, 302.46, 430.82, 435.89, 402.69, 426.88],
];

// The median wait by the length of the question. A long question to Llama has none: the sound began before the speech was over.
export const lengths: { ask: string; seconds: number; waits: (number | null)[] }[] = [
  { ask: "What’s the last thing that genuinely surprised you?", seconds: 2.3, waits: [278, 306, 296] },
  { ask: "If you could redesign one everyday object…", seconds: 8.4, waits: [291, 320, 378] },
  { ask: "How would this reshape education, careers…", seconds: 16.8, waits: [650, null, 652] },
];

type Row = { name: Text; unit: string; values: number[] };
const row = (en: string, sv: string, unit: string, f: (m: (typeof models)[number]) => number): Row => ({ name: { en, sv }, unit, values: models.map(f) });
export const table: { name: Text; rows: Row[] }[] = [
  {
    name: { en: "Wait until the answer is heard", sv: "Väntan tills svaret hörs" },
    rows: [
      row("Median", "Median", "ms", (m) => m.median),
      row("Mean", "Medelvärde", "ms", (m) => m.wait[0]!),
      row("Standard deviation", "Standardavvikelse", "ms", (m) => m.wait[1]!),
      row("Fastest", "Snabbast", "ms", (m) => m.wait[2]!),
      row("5th percentile", "5:e percentilen", "ms", (m) => m.wait[3]!),
      row("95th percentile", "95:e percentilen", "ms", (m) => m.wait[4]!),
      row("Slowest", "Långsammast", "ms", (m) => m.slowest),
    ],
  },
  {
    name: { en: "The language model", sv: "Språkmodellen" },
    rows: [
      row("Time to start reply, median", "Tid till svarets början, median", "ms", (m) => m.start[0]!),
      row("Time to start reply, standard deviation", "Tid till svarets början, standardavvikelse", "ms", (m) => m.start[1]!),
      row("Time to first token, median", "Tid till första token, median", "ms", (m) => m.token[0]!),
      row("Time to first token, standard deviation", "Tid till första token, standardavvikelse", "ms", (m) => m.token[1]!),
      row("Whole answer, mean", "Hela svaret, medelvärde", "ms", (m) => m.whole),
      row("Tokens in an answer, mean", "Tokens i ett svar, medelvärde", "", (m) => m.tokens[0]!),
      row("Tokens in an answer, median", "Tokens i ett svar, median", "", (m) => m.tokens[1]!),
      row("Tokens in an answer, standard deviation", "Tokens i ett svar, standardavvikelse", "", (m) => m.tokens[2]!),
    ],
  },
  {
    name: { en: "Speech to text", sv: "Tal till text" },
    rows: [
      row("First words, mean", "Första orden, medelvärde", "ms", (m) => m.heard[0]!),
      row("First words, standard deviation", "Första orden, standardavvikelse", "ms", (m) => m.heard[1]!),
      row("Last words after the speech ends", "Sista orden efter att talet slutat", "ms", (m) => m.heard[2]!),
    ],
  },
  { name: { en: "Runs", sv: "Körningar" }, rows: [row("That worked, of 30", "Som fungerade, av 30", "", (m) => m.ok)] },
];
