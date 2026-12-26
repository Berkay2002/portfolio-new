import assert from "node:assert/strict";
import { allies, deal, sizes } from "./crown-rules";

// bun components/project/own/crown-check.ts
const want: Record<number, [number, number]> = { 5: [3, 1], 6: [4, 1], 7: [4, 2], 8: [5, 2], 9: [5, 3], 10: [6, 3] };
for (const n of sizes) {
  const roles = deal(n), count = (r: string) => roles.filter((x) => x === r).length;
  assert.deepEqual([count("loyalist"), count("traitor"), count("usurper")], [...want[n]!, 1]);
  roles.forEach((r, me) => {
    const told = allies(roles, me);
    assert.equal(told.length, r === "loyalist" ? 0 : r === "traitor" ? want[n]![1] : n <= 6 ? 1 : 0);
    assert.ok(told.every((i) => i !== me && roles[i] !== "loyalist"));
  });
}
console.log("crown: the deal and who is told are the game's");
