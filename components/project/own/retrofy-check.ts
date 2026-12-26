import assert from "node:assert/strict";
import { first, read } from "./retrofy-wish";

// bun components/project/own/retrofy-check.ts: the wishes on the page, and some a visitor may write.
const after = (...wishes: string[]) => wishes.reduce((s, w) => read(w, s) ?? assert.fail(w), first);
assert.equal(after("Make it evening, with a low sun over the hills").time, "evening");
assert.equal(after("Gör det till kväll, med en låg sol över kullarna").time, "evening");
assert.equal(after("Make it night", "Sun, please").time, "day");
assert.deepEqual([after("Låt det snöa").season, after("Let it snow", "No snow").season], ["winter", "summer"]);
assert.deepEqual([after("Gör det mörkt").time, after("Gör det till höst").season, after("Måla himlen blå").sky], ["night", "autumn", "#2f6fe0"]);
assert.deepEqual(after("Put in a red house and a blue balloon"), { ...first, houses: ["#e0301e"], balloons: ["#2f6fe0"] });
assert.deepEqual(after("Ställ dit ett rött hus", "Sätt in ett träd").houses, ["#e0301e"]);
assert.deepEqual([after("A rainbow").bow, after("A rainbow").rain, after("En regnbåge").bow, after("Rain").rain], [true, false, true, true]);
assert.equal(after("Plant a forest", "One more tree").trees.length, 5);
assert.deepEqual(after("Add a tree", "Remove the tree").trees, []);
assert.equal(after("Make the hills pink").hills, "#f58fb6");
assert.equal(read("A cat on a bicycle", first), undefined);
assert.equal(read("", first), undefined);
console.log("ok  retrofy");
