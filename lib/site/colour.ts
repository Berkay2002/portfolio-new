// Colour maths for the site, run on the server only. Every page is one hue in a few strengths (design/README.md).
type RGB = [number, number, number];
export type Tones = { field: string; ink: string; deep: string; pale: string };

const parse = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as RGB;
const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

function oklch(hex: string): [number, number, number] {
  const [r, g, b] = parse(hex).map(toLinear) as RGB;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), Math.atan2(B, A)];
}

// Lowers the chroma until the colour exists on a screen.
function hex([L, C, h]: [number, number, number]): string {
  for (let c = C; ; c -= 0.004) {
    const a = Math.max(c, 0) * Math.cos(h);
    const b = Math.max(c, 0) * Math.sin(h);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    if (c <= 0 || rgb.every((v) => v > -0.0005 && v < 1.0005)) return "#" + rgb.map((v) => Math.round(toGamma(Math.min(1, Math.max(0, v))) * 255).toString(16).padStart(2, "0")).join("");
  }
}

const luminance = (c: string) => {
  const [r, g, b] = parse(c).map(toLinear) as RGB;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export function contrast(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p) as [number, number];
  return (x + 0.05) / (y + 0.05);
}

export function tones(field: string): Tones {
  const [, C, h] = oklch(field);
  const c = Math.min(C, 0.13);
  const deep = hex([0.255, Math.min(c, 0.09), h]);
  const pale = hex([0.962, Math.min(c * 0.3, 0.026), h]);
  const up = contrast(pale, field) >= contrast(deep, field);
  let ink = up ? pale : deep;
  for (let l = up ? 0.962 : 0.255; contrast(ink, field) < 4.6 && l > 0.08 && l < 1; l += up ? 0.005 : -0.01) ink = hex([l, up ? 0.01 : c * 0.4, h]);
  return { field, deep, pale, ink };
}

// The text colour held back a fifth towards the field: the names that wait. The same strength on every field, at least 4.6:1.
export function faded(ink: string, field: string, need = 4.6): string {
  const [a, b] = [parse(ink), parse(field)];
  for (let t = 0.2; t > 0; t -= 0.02) {
    const c = "#" + a.map((v, i) => Math.round((v * (1 - t) + b[i]! * t) * 255).toString(16).padStart(2, "0")).join("");
    if (contrast(c, field) >= need) return c;
  }
  return ink;
}

// How different two colours look, about 0.02 for a difference that can just be seen.
export function apart(a: string, b: string) {
  const [L, C, h] = oklch(a);
  const [M, D, g] = oklch(b);
  return Math.hypot(L - M, C * Math.cos(h) - D * Math.cos(g), C * Math.sin(h) - D * Math.sin(g));
}

// A word wears the colour before it. Where that can't be read on the new field it gets lighter or darker, in its own hue and
// as little as possible.
export function worn(before: string, field: string, need = 3.8): string {
  if (contrast(before, field) >= need) return before;
  const [L, C, h] = oklch(before);
  for (let d = 0.01; d < 0.8; d += 0.01)
    for (const l of [L + d, L - d]) {
      if (l < 0.2 || l > 0.985) continue;
      const c = hex([l, C, h]);
      if (contrast(c, field) >= need) return c;
    }
  return tones(field).ink;
}

// The best of the colours before: not mistaken for the text on the new field, changed little, and not far back.
// `before` has the latest one last.
export function wordOn(field: string, before: string[], own?: string): string {
  if (own) return own;
  const { ink } = tones(field);
  const all = before.toReversed().map((b, i) => {
    const c = worn(b, field);
    return { c, cost: apart(b, c) + i * 0.03 + (apart(c, ink) < 0.1 ? 1 : 0) + (luminance(c) > luminance(field) === luminance(ink) > luminance(field) ? 0 : 0.3) };
  });
  return all.sort((a, b) => a.cost - b.cost)[0]?.c ?? ink;
}
