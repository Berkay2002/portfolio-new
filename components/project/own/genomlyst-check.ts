// bun components/project/own/genomlyst-check.ts: the page's rules give what the app's own code gives for the example report.
import assert from "node:assert";
import { example, grade, level, order } from "./genomlyst-rules";

assert.deepEqual(order.map((k) => level(k, example.figures[k])), [0, 2, 2, 2, 0, 2, 0, 2, 1]);
assert.deepEqual(grade(example), { points: 11, most: 18, by: "C", letter: "D" });
assert.equal(grade({ ...example, lossYears: 2 }).letter, "C");
const all = (v: Partial<typeof example.figures>) => ({ ...example, lossYears: 0, figures: { ...example.figures, ...v } });
assert.equal(grade(all({ saving: 250, flow: 300, energy: 199 })).letter, "A"); // 17 of 18
assert.equal(grade({ ...all({ cash: 0, debt: 10001, sensitive: 11, fees: 79, interest: 41, shock: 11 }), lossYears: 3 }).letter, "E"); // a cap never lifts a grade
// The edges, as published.
assert.deepEqual([level("saving", 249), level("saving", 149.6), level("debt", 5000), level("debt", 10000), level("fees", 90), level("energy", 250), level("shock", 5), level("cash", 5), level("flow", 0)], [1, 1, 1, 1, 1, 1, 2, 1, 1]);
console.log("ok, the grade is the app's");
