// bun components/project/own/animatch-check.ts: the fan gives what the project's method gives, and no two arrows lie on each other.
import assert from "node:assert";
import { like, names } from "./animatch-data";
import { closest, FIELDS, REPORT, spread } from "./animatch-like";

const n = names.length, of = (s: string) => names.indexOf(s);
assert.equal(like.length, n * (n - 1) * FIELDS);
const near = closest(like, n, of("Spirited Away"), REPORT, 3);
assert.deepEqual(near.map((x) => names[x.id]), ["My Neighbor Totoro", "Princess Mononoke", "Your Name"]);
assert.equal(Math.round(near[0]!.angle), 23);
assert.equal(names[closest(like, n, of("Attack on Titan"), REPORT, 1)[0]!.id], "Demon Slayer"); // as in the report
assert.deepEqual(closest(like, n, 0, [0, 0, 0, 0], 7), []);
for (let base = 0; base < n; base++) for (const w of [REPORT, [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]) {
  const at = spread(closest(like, n, base, w, 7).map((x) => x.angle), 9, 79);
  at.forEach((a, i) => assert(a - (at[i - 1] ?? 0) >= 8.999 && a <= 79));
}
console.log("ok, the fan is the project's");
