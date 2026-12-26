// Genomlyst's published rules, version 2026.1 (genomlyst.berkay.se/regler), and the nine figures of its own example report, each with its page.
export type Level = 0 | 1 | 2; // weak, okay, good: also the points
export const order = ["saving", "cash", "debt", "sensitive", "flow", "fees", "energy", "interest", "shock"] as const; // as the report's pages come
export type Key = (typeof order)[number];

const rules: Record<Key, { decimals: number; good: (v: number) => boolean; okay: (v: number) => boolean }> = {
  saving: { decimals: 0, good: (v) => v >= 250, okay: (v) => v >= 150 },
  cash: { decimals: 1, good: (v) => v >= 15, okay: (v) => v >= 5 },
  debt: { decimals: 0, good: (v) => v < 5000, okay: (v) => v <= 10000 },
  sensitive: { decimals: 1, good: (v) => v < 6, okay: (v) => v <= 10 },
  flow: { decimals: 0, good: (v) => v >= 300, okay: (v) => v >= 0 },
  fees: { decimals: 1, good: (v) => v > 90, okay: (v) => v >= 80 },
  energy: { decimals: 0, good: (v) => v < 200, okay: (v) => v <= 250 },
  interest: { decimals: 1, good: (v) => v < 20, okay: (v) => v <= 40 },
  shock: { decimals: 1, good: (v) => v <= 5, okay: (v) => v <= 10 },
};
export type Report = { figures: Record<Key, number>; pages: Record<Key, number>; lossYears: number; lossPage: number };
export const example: Report = {
  figures: { saving: -77, cash: 185, debt: 1724, sensitive: 3, flow: -78, fees: 93, energy: 291, interest: 5.7, shock: 8.7 },
  pages: { saving: 7, cash: 8, debt: 9, sensitive: 9, flow: 10, fees: 12, energy: 13, interest: 15, shock: 16 },
  lossYears: 3,
  lossPage: 5,
};

// A figure is judged as it is shown, so the number and its zone always agree.
export function level(key: Key, value: number): Level {
  const { decimals, good, okay } = rules[key], v = Number(value.toFixed(decimals));
  return good(v) ? 2 : okay(v) ? 1 : 0;
}
export function grade({ figures, lossYears }: Report) {
  const points = order.reduce((sum, k) => sum + level(k, figures[k]), 0), most = order.length * 2;
  const by = ([["A", 85], ["B", 70], ["C", 55], ["D", 40]] as const).find(([, min]) => points * 100 >= min * most)?.[0] ?? "E";
  return { points, most, by, letter: lossYears >= 3 && by < "D" ? ("D" as const) : by }; // three years of negative saving: never better than D
}

// A figure of the example report as it is written.
const kr = new Set<Key>(["saving", "debt", "flow", "energy"]), whole = new Set<Key>(["cash", "fees"]);
export const show = (key: Key, lang: "en" | "sv") => {
  const f = new Intl.NumberFormat(lang === "sv" ? "sv-SE" : "en-GB", { minimumFractionDigits: kr.has(key) || whole.has(key) ? 0 : 1 }).format(example.figures[key]).replace("-", "−");
  return kr.has(key) ? `${f}\u00a0kr` : lang === "sv" ? `${f}\u00a0%` : `${f}%`;
};
