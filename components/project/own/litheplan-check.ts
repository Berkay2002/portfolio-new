// bun components/project/own/litheplan-check.ts [courses.json from the public repo]: the plan on the page follows the site's rules, and its data when given.
import assert from "node:assert";
import { clashing, courses, EXAMPLE, excluded, LAST, oneSided, pairs, type Plan, START, sum } from "./litheplan-plan";

assert.deepEqual(START.flatMap((c) => clashing(START, c)), []);
assert.deepEqual(EXAMPLE.flatMap((c) => clashing(EXAMPLE, c)), []);
assert.deepEqual([sum(EXAMPLE).hp, sum(START).hp], [90, 84]);
assert.deepEqual([7, 8, 9].map((t) => EXAMPLE.filter((c) => c.term === t).map((c) => c.id).join(" ")), ["TGTU99 TDTS08 TDDE45 TDDE01 TDDD07", "TAOP88 TDDD20 TSBK07 TDDE07 TDDE31", "TDDE15 TDDD04 TDDE19 TDDC90 TDDD89"]);
assert.deepEqual(Object.keys(courses[LAST]!.at), ["7", "9"]); // never in spring
const and = (...more: Plan) => [...START, ...more];
assert.deepEqual(clashing(EXAMPLE, { id: LAST, term: 7 }), ["TDTS08"]);
for (const one of [{ id: "TDDC17", term: 7 }, { id: "TNM096", term: 8 }] as Plan) assert.deepEqual(clashing(START, one), []);
assert(excluded("TNM096", "TDDC17") && excluded("TDDC17", "TNM096"));
assert.deepEqual(sum(and({ id: "TDDC17", term: 7 }, { id: "TNM096", term: 8 })), { hp: 90, out: ["TNM096"] });
assert.deepEqual(sum(and({ id: "TNM096", term: 8 }, { id: "TDDC17", term: 7 })), { hp: 90, out: ["TDDC17"] });
assert.deepEqual([pairs.length, oneSided], [31, 16]);

if (process.argv[2]) {
  type Real = { id: string; name: string; credits: number; excludes: string[]; offerings: { term: number; periods: Record<string, number[]> }[] };
  const real = new Map(((await import(process.argv[2])).default as { courses: Real[] }).courses.map((c) => [c.id, c]));
  for (const c of Object.values(courses)) {
    const r = real.get(c.id)!;
    assert.equal(r.credits, c.hp);
    for (const [term, at] of Object.entries(c.at)) assert.deepEqual(Object.entries(r.offerings.find((o) => o.term === Number(term))!.periods).flatMap(([p, bs]) => bs.map((b) => [Number(p), b])), at, c.id);
    assert.deepEqual(r.excludes.filter((x) => courses[x]), c.not ?? []);
  }
  const all = new Map<string, number>();
  for (const c of real.values()) for (const o of c.excludes) if (real.has(o)) { const [a, b] = [c.id, o].sort(); all.set(`${a} ${b}`, (all.get(`${a} ${b}`) ?? 0) | (c.id === a ? 1 : 2)); }
  assert.deepEqual(new Map(pairs.map(([a, b, by]) => [`${a} ${b}`, { first: 1, second: 2, both: 3 }[by]] as const).sort()), new Map([...all].sort()));
  console.log("ok, the same as the site's own data");
}
console.log("ok, the plan follows the site's rules");
