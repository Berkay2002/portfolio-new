import metrics from "@/app/fonts/full-colour.json";

// The display face can be 50 to 150 percent wide. Given a word, this finds the width that makes it as tall as wished when it
// fills its line, so the browser gets finished numbers and no script has to measure anything.
const { widths, cap } = metrics;
const adv = metrics.adv as Record<string, number[]>;

// The length of a word in its own font size.
export function em(word: string, wdth: number) {
  const i = Math.min(widths.length - 2, Math.max(0, widths.findIndex((w) => w > wdth) - 1));
  const t = (wdth - widths[i]!) / (widths[i + 1]! - widths[i]!);
  let sum = 0;
  for (const ch of word) {
    const a = adv[ch] ?? adv.n!;
    sum += a[i]! + (a[i + 1]! - a[i]!) * t;
  }
  return sum;
}

// `ratio` is line length divided by capital height: small is tall. Returns the width axis and the font size in percent of the line.
export function fit(word: string, ratio: number, max = 60) {
  let [lo, hi] = [50, 150];
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    if (em(word, mid) / cap < ratio) lo = mid;
    else hi = mid;
  }
  const wdth = Math.round(lo);
  return { wdth, size: Math.min(max, Math.round((9960 / em(word, wdth))) / 100) };
}
