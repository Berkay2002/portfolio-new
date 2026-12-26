import { thesis } from "@/lib/data/projects/thesis";
import type { Locale } from "@/types";
import { Searching } from "./thesis-search";
import "./thesis.css";

// The thesis as what it is: a change is told in ordinary words, a search goes out among 11,366 tests in three ways, and the few that matter come out as a
// short list one can read. The third change touches nothing, and then the right answer is that no test matches. The changes and the names of the tests are made up from general words of mobile networks, none from the thesis' data, and it says so.
const copy = {
  en: { ask: "Which tests matter?", made: "Made-up example", none: "No test matches.", also: "That is an answer too.", next: "Try another change",
    label: "A card index with a card for every one of 11,366 tests. A change is told in ordinary words, a search runs through the cards, and the few that matter come out as a short list. For one of the changes no test matches. The example is made up.",
    sets: [
      { what: "Handover has changed.", tests: [["Handover during a call", "Found by words"], ["Phone moves to a new cell", "Found by meaning"], ["Call from a fast train", "Found by links"]] },
      { what: "Paging has changed.", tests: [["Wake a sleeping phone", "Found by meaning"], ["Paging in a crowded cell", "Found by words"], ["Battery saving mode", "Found by links"]] },
      { what: "The mast is now green.", tests: [] },
    ] },
  sv: { ask: "Vilka tester spelar roll?", made: "Påhittat exempel", none: "Inget test passar.", also: "Det är också ett svar.", next: "Prova en annan ändring",
    label: "Ett kortregister med ett kort för vart och ett av 11\u00a0366 tester. En ändring berättas med vanliga ord, en sökning går genom korten, och de få som spelar roll kommer ut som en kort lista. För en av ändringarna passar inget test. Exemplet är påhittat.",
    sets: [
      { what: "Handovern är ändrad.", tests: [["Handover mitt i ett samtal", "Hittat efter ord"], ["Telefonen byter cell", "Hittat efter betydelse"], ["Samtal på ett snabbtåg", "Hittat efter länkar"]] },
      { what: "Pagingen är ändrad.", tests: [["Väck en vilande telefon", "Hittat efter betydelse"], ["Paging i en full cell", "Hittat efter ord"], ["Strömsparläge", "Hittat efter länkar"]] },
      { what: "Masten är nu grön.", tests: [] },
    ] },
};

// `page`: the top of the project's own page, where it is told to those who can't see it and has a button. In the list a press opens the project.
export function Tests({ lang = "en", page }: { lang?: Locale; page?: boolean }) {
  const t = copy[lang];
  return (
    <Searching className={page ? "tst on-page" : "tst"} field={thesis.color} next={page ? t.next : undefined} paints={["#c93a5b", "#f0603f", "#ff9a52", "#ffc879", "#fff0d2"]}>
      <div aria-label={page ? t.label : undefined} className="tst-all" role={page ? "img" : undefined}>
        {t.sets.map((s, i) => (
          <div className="tst-set" key={s.what}>
            <p className="tst-ask"><b>{s.what}</b> {t.ask}</p>
            {i === 2 ? <p className="tst-card tst-none" data-found=""><b>{t.none}</b> <span>{t.also} <i>{t.made}</i></span></p> : s.tests.map(([name, way], k) => <p className="tst-card" data-found="" key={name}><b>{name}</b> <span><em>{way}</em> {k === 2 ? <i>{t.made}</i> : null}</span></p>)}
          </div>
        ))}
      </div>
    </Searching>
  );
}
