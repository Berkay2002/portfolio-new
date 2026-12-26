// Retrofy: what the drawn landscape understands of a wish, in English or Swedish. The real one hands the sentence to Google's Gemini.
export type Things = "trees" | "houses" | "balloons";
export type Scene = { time: "day" | "evening" | "night"; season: "summer" | "autumn" | "winter" | "spring"; rain: boolean; bow: boolean; hills?: string; sky?: string } & Record<Things, string[]>; // a thing is its colour, or "" for the one it has by itself
export const first: Scene = { time: "day", season: "summer", rain: false, bow: false, trees: [], houses: [], balloons: [] };
const room: Record<Things, number> = { trees: 5, houses: 3, balloons: 3 };

const colours: [string, RegExp][] = [["#e0301e", /^(red|röd\p{L}*|rött)$/u], ["#2f6fe0", /^(blue|blå\p{L}*|blått)$/u], ["#ffd23f", /^(yellow|gul\p{L}*)$/u], ["#2f9a48", /^(green|grön\p{L}*|grönt)$/u], ["#ffffff", /^(white|vita?|vitt)$/u], ["#f58fb6", /^(pink|rosa)$/u], ["#f5822a", /^orange\p{L}*$/u], ["#8a4fd0", /^(purple|violet|lila)$/u], ["#241a2b", /^(black|svart\p{L}*)$/u]];
const nouns: [Things | "hills" | "sky", RegExp][] = [["trees", /^(trees?|forest|träd|trädet|träden|skog\p{L}*)$/u], ["houses", /^(houses?|cabins?|cottages?|hus|huset|husen|stug\p{L}*)$/u], ["balloons", /^(balloons?|\p{L}*ballong\p{L}*)$/u], ["hills", /^(hills?|mountains?|grass|kull\p{L}*|berg|bergen|berget|gräs\p{L}*)$/u], ["sky", /^(sky|himmel\p{L}*|himlen)$/u]];
const times: [Scene["time"], RegExp][] = [["evening", /^(evening|sunset|dusk|kväll\p{L}*|solnedgång\p{L}*|skymning\p{L}*)$/u], ["night", /^(night\p{L}*|midnight|dark\p{L}*|moon\p{L}*|stars?|starry|natt\p{L}*|mörk\p{L}*|mörkt|måne|månen|månsken|stjärn\p{L}*)$/u], ["day", /^(day\p{L}*|morning|noon|dag|dagen|dagtid|dagsljus|morgon\p{L}*)$/u]];
const seasons: [Scene["season"], RegExp][] = [["winter", /^(winter|snow\p{L}*|vinter\p{L}*|snö\p{L}*)$/u], ["autumn", /^(autumn|fall|höst\p{L}*)$/u], ["spring", /^(spring|blossom\p{L}*|flowers?|vår|våren|vårigt|blomm\p{L}*)$/u], ["summer", /^(summer\p{L}*|sommar\p{L}*)$/u]];
const no = /^(no|not|without|remove|delete|away|stop|utan|ingen|inget|inga|inte|bort|sluta)$/u;
const pick = <T>(list: [T, RegExp][], w: string) => list.find(([, r]) => r.test(w))?.[0];

/** The scene as the sentence asks for it, or nothing when no word in it is known. */
export function read(wish: string, now: Scene): Scene | undefined {
 
  const said = wish.toLowerCase().normalize("NFC").match(/\p{L}+/gu) ?? [], to = structuredClone(now), away = said.some((w) => no.test(w));
  let known = false, time = false, sun = false;
  const named = said.flatMap((w, i) => { const n = pick(nouns, w); return n ? [{ n, i, colour: "" }] : []; });
  said.forEach((w, i) => {
    const t = pick(times, w), s = pick(seasons, w), c = pick(colours, w);
    if (t && !away) { to.time = t; delete to.sky; known = time = true; }
    if (s) { to.season = away ? "summer" : s; delete to.hills; known = true; }
    if (/^(rain\p{L}*|regn\p{L}*|storm\p{L}*)$/u.test(w)) { to[/bow|båg/.test(w) ? "bow" : "rain"] = !away; known = true; }
    if (/^(sun|sunny|sunshine|sol|solen|soligt|solsken)$/u.test(w) && !away) { to.rain = false; known = sun = true; }
    if (!c) return;
    const near = named.toSorted((a, b) => Math.abs(a.i - i) - Math.abs(b.i - i) || b.i - a.i)[0]; // "a red house and a blue balloon"
    if (near) near.colour = c; else to.hills = c;
    known = true;
  });
  if (sun && !time && to.time === "night") to.time = "day";
  for (const { n, i, colour } of named) {
    if (n === "hills" || n === "sky") { if (colour) to[n] = colour; continue; }
    known = true;
    if (away) to[n] = [];
    else for (let k = /^(forest|skog)/u.test(said[i]!) ? room[n] : 1; k > 0 && to[n].length < room[n]; k--) to[n].push(colour);
  }
  return known ? to : undefined;
}
