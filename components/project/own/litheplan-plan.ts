// LiTHePlan's own rules (lib/plan-checks.ts, lib/course-conflict-utils.ts and lib/plan-exclusions.ts in the public repo) on its own course data of
// 25 December 2026: the fifteen courses of the example plan on its start page, and two that can't count in the same degree.
export type Term = 7 | 8 | 9;
export type Course = { id: string; en: string; sv: string; hp: number; at: Partial<Record<Term, [period: 1 | 2, block: 1 | 2 | 3 | 4][]>>; not?: string[] };
export type Plan = { id: string; term: Term }[];

export const courses: Record<string, Course> = Object.fromEntries(([
  { id: "TDDE01", en: "Machine Learning", sv: "Maskin\u00adinlärning", hp: 6, at: { 7: [[2, 1]] } },
  { id: "TDTS08", en: "Advanced Computer Architecture", sv: "Dator\u00adarkitektur", hp: 6, at: { 7: [[1, 2]] } },
  { id: "TGTU99", en: "Ethical Issues in AI", sv: "Etiska frågor inom AI", hp: 6, at: { 7: [[1, 1], [2, 2]] } },
  { id: "TDDE45", en: "Software Design and Construction", sv: "Avancerad programvaru\u00addesign", hp: 6, at: { 7: [[1, 4]] } },
  { id: "TDDD07", en: "Real Time Systems", sv: "Realtidssystem", hp: 6, at: { 7: [[2, 4]] } },
  { id: "TAOP88", en: "Engineering Optimization", sv: "Optimering för ingenjörer", hp: 6, at: { 8: [[1, 1]] } },
  { id: "TSBK07", en: "Computer Graphics", sv: "Datorgrafik", hp: 6, at: { 8: [[1, 4], [2, 1]] } },
  { id: "TDDE07", en: "Bayesian Learning", sv: "Bayesianska metoder", hp: 6, at: { 8: [[2, 2]] } },
  { id: "TDDD20", en: "Design and Analysis of Algorithms", sv: "Konstruktion och analys av algoritmer", hp: 6, at: { 8: [[1, 3]] } },
  { id: "TDDE31", en: "Big Data Analytics", sv: "Big Data Analytics", hp: 6, at: { 8: [[2, 3]] } },
  { id: "TDDE15", en: "Advanced Machine Learning", sv: "Avancerad maskin\u00adinlärning", hp: 6, at: { 9: [[1, 1]] } },
  { id: "TDDC90", en: "Software Security", sv: "Software Security", hp: 6, at: { 9: [[2, 1]] } },
  { id: "TDDE19", en: "Advanced Project Course, AI", sv: "Avancerad projektkurs, AI", hp: 6, at: { 9: [[1, 4], [2, 4]] } },
  { id: "TDDD89", en: "Scientific Method", sv: "Vetenskaplig metod", hp: 6, at: { 9: [[2, 3]] } },
  { id: "TDDD04", en: "Software Testing", sv: "Programvaru\u00adtestning", hp: 6, at: { 7: [[1, 2]], 9: [[1, 2]] } },
  { id: "TDDC17", en: "Artificial Intelligence", sv: "Artificiell intelligens", hp: 6, at: { 7: [[1, 3]] }, not: ["TNM096"] },
  { id: "TNM096", en: "Artificial Intelligence, Principles and Techniques", sv: "Artificiell intelligens, principer och tekniker", hp: 6, at: { 8: [[2, 1]] } },
] satisfies Course[]).map((c) => [c.id, c]));
export const LOOSE = ["TDDC17", "TNM096"];
/** Stood in term 7 at first, at the same time as another course. */
export const LAST = "TDDD04";
/** In the order the courses are given. */
export const EXAMPLE: Plan = Object.values(courses).filter((c) => !LOOSE.includes(c.id)).map((c) => ({ id: c.id, term: (c.id === LAST ? 9 : Number(Object.keys(c.at)[0])) as Term }))
  .sort((a, b) => a.term - b.term || first(a) - first(b));
/** On the board further down the page, without the course that has the same time as TNM096. */
export const START = EXAMPLE.filter((c) => c.id !== "TSBK07");

function first({ id, term }: Plan[number]) { const [[period, block] = [0, 0]] = courses[id]!.at[term]!; return period * 10 + block; }
const places = ({ id, term }: Plan[number]) => (courses[id]!.at[term] ?? []).map(([p, b]) => `${term} ${p} ${b}`);
/** Those already in the plan that want one of its places. */
export const clashing = (plan: Plan, one: Plan[number]) => plan.filter((o) => o.id !== one.id && places(o).some((p) => places(one).includes(p))).map((o) => o.id);
/** The rule may stand on either of the two pages, so the pair is looked up from both. */
export const excluded = (a: string, b: string) => Boolean(courses[a]!.not?.includes(b) || courses[b]!.not?.includes(a));
/** Of two that can't count together, the one that was put in first counts. */
export function sum(plan: Plan) {
  const counted: string[] = [], out: string[] = [];
  for (const { id } of plan) (counted.some((o) => excluded(o, id)) ? out : counted).push(id);
  return { hp: counted.reduce((a, id) => a + courses[id]!.hp, 0), out };
}

// Every pair in the catalogue that can't count in the same degree, and whose page says so: the first one's, the second one's or both.
export const pairs: [string, string, "first" | "second" | "both"][] = (
  "TDDC17 TNM096 1,TANA21 TANA24 2,NBID72 NBID86 3,TDDD53 TDDD90 2,TAOP07 TAOP33 3,TDDD12 TDDE49 2,TDDD89 TNM107 3,TDDD55 TDDE66 2,NVFA09 NVFA10 3,TEAE01 TEIE53 1,TDDE18 TDDE79 3,TEIE72 TEIN01 2,TDDE56 TMPS36 3,TKMJ39 TMPS31 1,TDTS04 TDTS06 3,TEIO06 TKMJ59 2,TEIM13 TINT01 3,TDDD89 TMQU48 2,TEIO13 TEIO29 3,TDDE01 TNM108 2,TETS27 TNK114 3,TDDE15 TNM108 2,TETS36 TNSL15 3,TDDE16 TNM108 2,TFYA87 TFYB12 3,TBMI26 TNM112 2,TKMJ35 TKMJ55 3,TDDD27 TNM125 2,TMQU03 TMQU46 3,TDDD53 TNM125 2,TSBB06 TSBB36 3"
).split(",").map((p) => { const [a, b, by] = p.split(" ") as [string, string, string]; return [a, b, by === "1" ? "first" : by === "2" ? "second" : "both"]; });
export const oneSided = pairs.filter((p) => p[2] !== "both").length;
