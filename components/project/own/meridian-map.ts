import type { Text } from "@/types";

// The Meridian's page is the film itself, bent into a ring that begins and ends at the tower. This file says where in the film every place
// on the page is, and what is said there. The pictures are made by design/tools/meridian_page.py, which has the same three numbers.
export const FPS = 24, FROM = 3432, SLOW = 40, JOIN = 48, FILM = 4032;
export const FIRST = SLOW * 3, SEAM = FIRST + FILM - JOIN - FROM - SLOW, DAY = SEAM + JOIN, RING = DAY + FROM - JOIN; // places in the ring

// Second of the film to place in the ring. The tower at 143 s is both the first place and the last; `back` asks for the last.
export function placeOf(second: number, back = false) {
  const f = second * FPS;
  if (f >= FROM - 0.001 && !back) return f < FROM + SLOW ? (f - FROM) * 3 : f - FROM - SLOW + FIRST;
  return f - JOIN + DAY;
}
// The other way. In the sunrise two moments of the film lie over each other: the first half shows the end, the second the beginning.
export function secondOf(k: number) {
  const f = k < FIRST ? FROM + k / 3 : k < SEAM ? k - FIRST + FROM + SLOW : k < DAY ? (k < SEAM + JOIN / 2 ? k - FIRST + FROM + SLOW : k - SEAM) : k - DAY + JOIN;
  return f / FPS;
}

// The scroll, in screens, and the second of the film one has come to there.
const TEMPO = 0.8;
const way = ([
  [0, 143], [0.45, 143.5], [1.1, 145.6], [1.9, 149.2], [2.8, 154.5], [3.72, 160], [4.47, 164.6], [4.74, 166],
  [5.22, 2, true], [6.08, 5.6], [6.78, 8.6], [7.58, 13], [8.28, 17], [9.07, 22.5], [9.97, 29.4], [10.58, 33.2], [11.95, 35.1], [12.5, 36.6], [13.57, 39.4],
  [14.28, 44.2], [14.82, 46.9], [15.28, 48.6], [15.98, 53.2], [16.57, 56], [17.58, 63], [18.48, 70.4], [19.17, 76.4], [19.77, 82], [20.22, 85.6], [20.77, 88],
  [21.98, 92.2], [23.16, 95.9], [23.58, 97], [23.97, 97.2], [26.47, 97.25], [26.88, 98.2], [27.38, 101], [27.92, 103.2], [28.83, 105.2], [29.86, 107.8], [31.17, 111.4], [32.82, 115.6], [33.95, 119.4], [34.45, 123.2], [34.95, 127.6],
  [35.45, 131.6], [35.95, 134.9], [36.45, 136.8], [38.45, 138], [39.65, 143, true],
] as [number, number, boolean?][]).map(([u, s, back]) => [u * TEMPO, s, back] as const);
export const EYE = [23.38 * TEMPO, 26.67 * TEMPO] as const; // the screens the eye closes, is shut and opens in
export const DIAL = [36.35 * TEMPO, 38.55 * TEMPO] as const; // and those where the time can be held
export const LONG = way.at(-1)![0];

// Through the points with a speed that never jumps (Fritsch and Carlson's slopes).
const U = way.map((w) => w[0]), K = way.map(([, s, back], i) => placeOf(s, back || i > way.findIndex((w) => w[2])));
const rise = U.slice(1).map((u, i) => (K[i + 1]! - K[i]!) / (u - U[i]!));
const slope = U.map((_, i) => (i && i < rise.length ? (2 * rise[i - 1]! * rise[i]!) / (rise[i - 1]! + rise[i]! || 1) : i ? 0 : 50));
export function ringAt(u: number) {
  if (u <= 0) return 0;
  if (u >= LONG) return RING;
  let i = 0;
  while (U[i + 1]! < u) i++;
  const h = U[i + 1]! - U[i]!, t = (u - U[i]!) / h, a = t * t * (3 - 2 * t);
  return K[i]! * (1 - a) + K[i + 1]! * a + h * (slope[i]! * t * (1 - t) * (1 - t) - slope[i + 1]! * t * t * (1 - t));
}
export function screenAt(k: number) {
  let a = 0, b = LONG;
  for (let i = 0; i < 40; i++) {
    const m = (a + b) / 2;
    if (ringAt(m) < k) a = m;
    else b = m;
  }
  return a;
}

// ---- what is said -----------------------------------------------------------------------------------------------------------------------
// Each line stands in the film's own space: at the second `at` it is where `tall` (a phone) and `wide` say, [left, top, width] in shares of
// the screen, `far` metres from the camera, and from there the film's camera moves past it. It is there from the second `from` to `to`.
type Spot = [number, number, number];
export type Line = { id: string; at: number; from: number; to: number; far: number; tall: Spot; wide: Spot; ink?: "dark"; size?: "small" | "large"; text: Text };
export const lines: Line[] = [
  { id: "fly", at: 150.4, from: 147.2, to: 153.6, far: 60000, tall: [0.05, 0.2, 0.9], wide: [0.05, 0.32, 0.5], text: { en: "I wanted to fly over Coruscant, the city planet in Star Wars.", sv: "Jag ville flyga över Coruscant, stadsplaneten i Star Wars." } },
  { id: "fan", at: 159.5, from: 156.6, to: 162.6, far: 4e6, size: "small", tall: [0.05, 0.13, 0.8], wide: [0.05, 0.16, 0.4], text: { en: "This is an unofficial fan film.", sv: "Det här är en inofficiell fanfilm." } },
  { id: "there", at: 5.2, from: 2.6, to: 8, far: 9e5, tall: [0.05, 0.46, 0.8], wide: [0.62, 0.26, 0.34], text: { en: "It should look as if a camera had been there.", sv: "Det skulle se ut som om en kamera hade varit där." } },
  { id: "space", at: 13.4, from: 9.8, to: 16.8, far: 3e6, tall: [0.05, 0.16, 0.9], wide: [0.05, 0.16, 0.56], text: { en: "From space down to a market stall, and back up again.", sv: "Från rymden ner till ett marknadsstånd, och upp igen." } },
  { id: "hide", at: 34.6, from: 33.5, to: 35.35, far: 900, ink: "dark", tall: [0.05, 0.3, 0.9], wide: [0.2, 0.32, 0.6], text: { en: "Films usually hide a jump like that behind a cut.", sv: "Filmer brukar gömma ett sådant språng bakom ett klipp." } },
  { id: "none", at: 37.6, from: 36.4, to: 39.6, far: 900, ink: "dark", size: "large", tall: [0.05, 0.13, 0.9], wide: [0.05, 0.13, 0.4], text: { en: "Here there is none.", sv: "Här finns inget." } },
  { id: "code", at: 57.4, from: 53.4, to: 61.4, far: 700, tall: [0.05, 0.4, 0.9], wide: [0.3, 0.38, 0.44], text: { en: "Nobody drew any of this. The code works out every house and every passer-by.", sv: "Ingen har ritat det här. Koden räknar ut varje hus och varje människa." } },
  { id: "one", at: 90, from: 88.2, to: 92.2, far: 60, tall: [0.05, 0.13, 0.9], wide: [0.28, 0.12, 0.44], text: { en: "One picture like this took about 25 seconds to make.", sv: "En sådan här bild tog ungefär 25\u00a0sekunder att göra." } },
  { id: "all", at: 94.8, from: 93, to: 96.3, far: 60, tall: [0.05, 0.13, 0.9], wide: [0.26, 0.12, 0.48], text: { en: "The film has 4,032 of them. That is about 28 hours on one graphics card.", sv: "Filmen har 4\u00a0032. Det blev ungefär 28\u00a0timmar på ett grafikkort." } },
  { id: "led", at: 104, from: 102.4, to: 105.3, far: 200, size: "large", tall: [0.05, 0.6, 0.9], wide: [0.05, 0.62, 0.42], text: { en: "I was the director.", sv: "Jag var regissören." } },
  { id: "judged", at: 107.6, from: 106.2, to: 109.2, far: 30, tall: [0.05, 0.14, 0.9], wide: [0.06, 0.2, 0.42], text: { en: "I wrote what the film should be and judged every scene.", sv: "Jag skrev vad filmen skulle vara och bedömde varje scen." } },
  { id: "back", at: 111.6, from: 110.2, to: 113.2, far: 40, tall: [0.05, 0.6, 0.9], wide: [0.05, 0.62, 0.46], text: { en: "What wasn’t good enough, I sent back.", sv: "Det som inte höll skickade jag tillbaka." } },
  { id: "wrote", at: 115.8, from: 114.4, to: 117.6, far: 40, tall: [0.05, 0.58, 0.9], wide: [0.05, 0.56, 0.56], text: { en: "AI models, mainly GPT-\u20606.3 Astra and Claude Opus\u00a05.6, wrote the code.", sv: "AI-modeller, främst GPT-\u20606.3 Astra och Claude Opus\u00a05.6, skrev koden." } },
];
