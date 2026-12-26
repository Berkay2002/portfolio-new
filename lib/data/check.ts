// Run with `bun lib/data/check.ts`: every project has what CONTENT.md promises, in both languages.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";

import type { Text } from "@/types";
import files from "./media-files.json";
import { projectGroups, projectMeta, projects } from "./portfolio-data";

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};
const day = /^\d{4}(-\d{2}(-\d{2})?)?$/;

for (const [path, f] of Object.entries(files)) assert.equal(statSync(`public${path}`).size, f.bytes, `${path} changed: run bun scripts/media-files.mjs`);

for (const f of readdirSync("lib/data", { recursive: true, encoding: "utf8" }))
  if (f.endsWith(".ts")) assert.doesNotMatch(readFileSync(`lib/data/${f}`, "utf8"), /\d \d{3}(?!\d)/, `${f}: a line can break inside a number, write 1\\u00a0494`);

// Every text a project has, the long ones too: no dash as punctuation.
const plain = (v: unknown, where: string): void => {
  if (typeof v === "string") assert.doesNotMatch(v, /[\u2013\u2014]|\S - \S/, `${where} has a dash between words`);
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) plain(x, `${where}.${k}`);
};
for (const p of projects) plain(p, p.id);

const thin: string[] = [];
assert.equal(new Set(projects.map((p) => p.id)).size, projects.length);
for (const p of projects) {
  const where = (what: string) => `${p.id}: ${what}`;
  const text = (t: Text | undefined, what: string) => {
    if (!t) return;
    for (const l of ["en", "sv"] as const) {
      assert.ok(t[l].trim(), where(`${what}.${l} is empty`));
      assert.ok(!/[\u2013\u2014]/.test(t[l]), where(`${what}.${l} has a long dash`));
    }
  };
  assert.match(p.id, /^[a-z0-9-]+$/);
  assert.ok(projectMeta[p.id], where("no year in projectMeta"));
  assert.ok(projectGroups.some((g) => g.id === p.group));
  assert.match(p.color + p.colorInk, /^(#[0-9a-f]{6}){2}$/i);
  assert.ok(contrast(p.color, p.colorInk) >= 4.5, where(`colorInk is hard to read, ${contrast(p.color, p.colorInk).toFixed(1)}`));
  text(p.summary, "summary");
  text(p.why, "why");
  text(p.role, "role");
  text(p.decision?.problem, "decision.problem");
  text(p.decision?.choice, "decision.choice");
  text(p.result?.text, "result");
  if (p.result) assert.match(p.result.date, day);
  for (const m of p.milestones ?? []) {
    assert.match(m.date, day);
    text(m.title, "milestone");
    text(m.text, "milestone");
  }
  const dates = (p.milestones ?? []).map((m) => m.date);
  assert.deepEqual(dates, [...dates].sort(), where("milestones are not oldest first"));
  for (const k of p.links ?? []) text(k.label, "link");
  for (const m of p.media ?? []) {
    text(m.alt, m.src);
    text(m.caption, m.src);
    for (const src of [...m.sizes, ...(m.posterSizes ?? [])].map((s) => s.src)) assert.ok(existsSync(`public${src}`), where(src));
    if (m.kind === "film") assert.ok(m.poster && m.sizes.length > 1, where(`${m.src} needs a poster and a small copy`));
  }
  const missing = (["why", "decision", "result", "role", "stack", "milestones", "links", "media"] as const).filter((k) => !p[k]?.toString());
  if (p.stack && (p.stack.length < 1 || p.stack.length > 5)) missing.push("stack");
  if (missing.length) thin.push(`${p.id} (${p.entry}): ${missing.join(", ")}`);
}
console.log("content: ok,", projects.length, "projects");
if (thin.length) console.log(`Still missing:\n  ${thin.join("\n  ")}`);
