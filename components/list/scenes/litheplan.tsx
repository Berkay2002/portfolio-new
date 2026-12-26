import { clashing, courses, EXAMPLE, LAST, type Term } from "@/components/project/own/litheplan-plan";
import { css } from "@/components/project/own/parts";
import type { Locale } from "@/types";
import { Planning } from "./litheplan-live";
import "./litheplan.css";

// LiTHePlan as what it is: three terms fill up with courses. The last one, Software Testing, wants the same time as another course; in spring it isn't given, and in the
// term after that its place is free. The plan is the example on the app's own start page, and what each term answers is worked out by the app's own rules (litheplan-plan.ts).
const copy = {
  en: { term: "Term", seasons: ["Autumn", "Spring", "Autumn"], clash: "Same time", not: "Not given in spring", fits: "Fits", of: "of 90 credits",
    label: "An example plan: fifteen courses in three terms. One of them, Software Testing, can be moved. In term 7 it is at the same time as Advanced Computer Architecture, in term 8 it isn’t given, and in term 9 it fits." },
  sv: { term: "Termin", seasons: ["Höst", "Vår", "Höst"], clash: "Samma tid", not: "Ges inte på våren", fits: "Får plats", of: "av 90 hp",
    label: "En exempelplan: femton kurser i tre terminer. En av dem, Programvarutestning, går att flytta. I termin 7 går den samtidigt som Datorarkitektur, i termin 8 ges den inte, och i termin 9 får den plats." },
};
const terms = [7, 8, 9] as const, ROWS = 5, ROW = 2; // the courses of a term stand in the order they are given, and Software Testing is second in both its terms
const rest = EXAMPLE.filter((c) => c.id !== LAST);
const rowOf = (id: string, term: Term) => { const n = rest.filter((c) => c.term === term).findIndex((c) => c.id === id) + 1; return term === 9 && n >= ROW ? n + 1 : n; };

// `page`: the top of the project's own page, where the terms can be pressed and it is told to those who can't see it. In the list a press opens the project.
export function Terms({ lang = "en", page }: { lang?: Locale; page?: boolean }) {
  const t = copy[lang];
  const says = terms.map((term) => (!courses[LAST]!.at[term] ? t.not : clashing(rest, { id: LAST, term }).length ? t.clash : t.fits));
  const rival = clashing(rest, { id: LAST, term: 7 })[0], Head = page ? "button" : "p";
  return (
    <Planning className={page ? "ltl on-page" : "ltl"} label={page ? t.label : undefined} says={says}>
      <div className="ltl-board">
        {terms.map((term, k) => <Head className="ltl-term" data-term={k} key={term} style={css({ "--t": k + 1 })} type={page ? "button" : undefined}><b>{t.term} {term}</b> <span>{t.seasons[k]}</span></Head>)}
        {Array.from({ length: 3 * ROWS }, (_, n) => <i aria-hidden="true" className="ltl-hole" key={n} style={css({ "--t": (n % 3) + 1, "--r": Math.floor(n / 3) + 2 })} />)}
        {rest.map(({ id, term }) => <p className="ltl-course" data-rival={id === rival || undefined} key={id} style={css({ "--t": term - 6, "--r": rowOf(id, term) + 1 })}><b>{courses[id]![lang]}</b><small>{id}</small></p>)}
        <p className="ltl-course ltl-last" style={css({ "--t": 1, "--r": ROW + 1 })}><b>{courses[LAST]![lang]}</b><small>{LAST}</small><em aria-live={page ? "polite" : undefined}>{says[0]}</em></p>
      </div>
      <p className="ltl-sum"><b>90</b> <span>{t.of}</span><i aria-hidden="true">{EXAMPLE.map((c) => <i data-full="" key={c.id} />)}</i></p>
    </Planning>
  );
}
