"use client";

import Link from "next/link";
import { type FormEvent, useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import metrics from "@/app/fonts/full-colour.json";
import { CopyButton } from "@/components/site/copy-button";
import { type AskDoc, type AskHit, matches, terms } from "@/lib/ask/search";
import { copy } from "@/lib/site/copy";
import { to } from "@/lib/site/i18n";
import { em, fit } from "@/lib/site/type";
import type { Locale } from "@/types";
import { find, opening } from "./find";
import { Line } from "./line";
import { questions } from "./questions";

type Doc = AskDoc & { name?: AskDoc["title"]; line?: AskDoc["summary"]; field?: string; tech?: string[] };
type Answer = { q: string; state: "wait" | "done" | "rate" | "failed"; text?: string };
export type AskCopy = Record<"label" | "submit" | "waiting" | "none" | "rate" | "clear" | "one" | "many" | "more", string> & { word: string };
export type Reach = { email: string; linkedin: string; github: string; cv: string };

// The index and whether answers are on: fetched once, when the field is touched or the browser has nothing else to do.
let index: Promise<Doc[]> | undefined;
const loadIndex = () =>
  (index ??= fetch("/api/ask/docs")
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .catch((e) => {
      index = undefined; // the next try starts over
      throw e;
    }));

type Said = (word: string) => boolean;
// Marks the words a question matched, by the search's own rule, so "Go" doesn't mark "Google's".
function Marked({ text, said }: { text: string; said: Said }) {
  return text.split(/([\p{L}\p{N}]+)/u).map((part, i) => (i % 2 && said(part.toLowerCase()) ? <mark key={i}>{part}</mark> : part));
}

// One result. A question about a technology gets the project's own sentence about it; when nothing shown has a word from the question,
// it says which technology or text did.
function Hit({ hit: { doc, note }, lang, said }: { hit: AskHit & { doc: Doc }; lang: Locale; said: Said }) {
  const has = (text: string) => (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).some(said);
  const name = doc.name?.[lang] ?? doc.title[lang];
  const line = note?.[lang] ?? doc.line?.[lang] ?? doc.summary[lang];
  const tech = has(name) || has(line) ? [] : (doc.tech ?? []).filter(has);
  const text = has(name) || has(line) || tech.length || !has(doc.summary[lang]) ? line : doc.summary[lang];
  return (
    <Link href={/\.\w+$/.test(doc.href) ? doc.href : to(lang, doc.href)} prefetch={false}>
      <h2 className="title"><Marked said={said} text={name} /></h2>
      <p>
        <Marked said={said} text={text} />
        {tech.length ? <> {lang === "sv" ? "Byggt med" : "Built with"} <mark>{tech.join(", ")}</mark>.</> : null}
      </p>
    </Link>
  );
}

// His address, large enough to be the answer, with the button that copies it.
function Address({ lang, reach }: { lang: Locale; reach: Reach }) {
  const [user, host] = reach.email.split(/(?=@)/) as [string, string];
  return (
    <div className="as-mail">
      <a href={`mailto:${reach.email}`}><Line text={`${user}|${host}`} tight wide={13} /></a>
      <p>
        <CopyButton className="link" done={copy.copied[lang]} label={copy.copyAddress[lang]} text={reach.email} />
        <a className="link" href={reach.linkedin} rel="noopener noreferrer" target="_blank">LinkedIn</a>
        <a className="link" href={reach.github} rel="noopener noreferrer" target="_blank">GitHub</a>
      </p>
    </div>
  );
}

// `given`: the question in the address.
export function Ask({ given, lang, reach, t }: { given: string; lang: Locale; reach: Reach; t: AskCopy }) {
  const [q, setQ] = useState(given);
  const [docs, setDocs] = useState<Doc[] | null>(null);
  const [direct] = useState(!!given);
  const [up, setUp] = useState<boolean>(); // whether answers are on; not known at first
  const [sent, setSent] = useState(!!given); // asked and not being written any more: on a phone the question gets the whole line
  const [answer, setAnswer] = useState<Answer | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const said = q.trim();
  const asked = useDeferredValue(said.length > 1 ? said : ""); // one letter is the beginning of a word
  const { hits, begun, asked: read } = useMemo(() => (docs && asked && !opening(asked) ? find(docs, asked) : { hits: [], begun: "", asked }), [docs, asked]);
  const told = hits[0]?.answer ? hits[0].doc : undefined; // a question about him: its answer, and then where to read more
  const places = told ? hits.filter((h) => h.doc !== told && h.doc.id !== "contact") : hits;
  const isSaid = useMemo<Said>(() => {
    const qs = terms(read);
    return (w) => qs.some((q) => matches(w, q)) || (begun !== "" && w.startsWith(begun));
  }, [read, begun]);
  const shown = answer?.q === said ? answer : null;

  const load = () => loadIndex().then(setDocs, () => {});
  const checked = useRef(false);
  // The index first: it says which questions the site answers by itself.
  const check = () => {
    if (checked.current) return;
    checked.current = true;
    Promise.all([fetch("/api/ask").then((r) => r.json()) as Promise<{ up?: boolean }>, load()]).then(([d]) => setUp(!!d.up), () => setUp(false));
  };

  useEffect(() => {
    if (given) load();
    else if (matchMedia("(hover: hover) and (pointer: fine)").matches) input.current?.focus({ preventScroll: true });
    const idle = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 1200));
    idle(check);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `check` runs once by itself
  }, [given]);

  // The address follows the question, so a search can be shared and survives a reload. The first question is a step of its own: Back returns
  // to the questions, and forward to this one.
  const inHistory = useRef(false);
  const left = useRef(0); // how far down the questions one was when one was pressed
  useLayoutEffect(() => {
    // Back from a page that was opened from the answers: the page is the one the router kept, without the question.
    const q = new URL(location.href).searchParams.get("q");
    if (q && !given) {
      setQ(q);
      load();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when it comes
  }, []);
  useEffect(() => {
    const id = setTimeout(() => {
      const url = new URL(location.href);
      const had = url.searchParams.has("q");
      if (asked) url.searchParams.set("q", asked);
      else url.searchParams.delete("q");
      if (url.href === location.href) return;
      if (asked && !had) {
        history.pushState(null, "", url);
        inHistory.current = true;
      } else if (!asked && inHistory.current) history.back();
      else history.replaceState(null, "", url);
    }, 400);
    return () => clearTimeout(id);
  }, [asked]);
  useEffect(() => {
    const step = () => {
      const now = new URL(location.href).searchParams.get("q") ?? "";
      inHistory.current = !!now;
      setQ((q) => (q.trim() === now ? q : now));
      setAnswer(null);
      if (!now) requestAnimationFrame(() => scrollTo({ top: left.current, behavior: "instant" }));
    };
    addEventListener("popstate", step);
    return () => removeEventListener("popstate", step);
  }, []);

  const alone = (text: string) => !!docs && !!find(docs, text).hits[0]?.answer; // the site answers it by itself
  async function send(text: string) {
    const r = await fetch("/api/ask", { method: "POST", body: JSON.stringify({ question: text, locale: lang }) }).catch(() => null);
    if (r?.status === 503) setUp(false);
    const d = r?.ok ? ((await r.json().catch(() => null)) as { answer?: string } | null) : null;
    setAnswer((cur) => (cur?.q !== text ? cur : r?.status === 429 ? { q: text, state: "rate" } : d?.answer ? { q: text, state: "done", text: d.answer } : { q: text, state: "failed" }));
  }
  function ask(question: string) {
    const text = question.trim();
    if (!text || up === false || alone(text) || (up && answer?.state === "wait")) return; // one at a time: each spends the visitor's hourly allowance
    setAnswer({ q: text, state: "wait" });
    if (up) send(text);
    else check(); // it is kept, and sent when the page knows that answers are on
  }
  useEffect(() => {
    if (up === undefined || answer?.state !== "wait") return;
    if (up && answer.q === said && !alone(said)) send(said);
    else setAnswer(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when it is known
  }, [up]);

  // To the results: puts the phone's keyboard away and the field at the top.
  function go(question: string) {
    setSent(true);
    input.current?.blur();
    form.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    ask(question);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (q.trim()) go(q);
    else input.current?.focus();
  }

  const huge = (
    <ul className="as-questions">
      {questions.map(({ ask: { [lang]: text } }) => (
        <li key={text}>
          <button
            onClick={() => {
              const x = text.replace("|", " ");
              left.current = scrollY;
              setQ(x);
              load();
              go(x);
            }}
            type="button"
          >
            <Line text={text} />
          </button>
        </li>
      ))}
    </ul>
  );

  // What you write keeps its size while there is room, then gets narrower, then smaller, down to where it is still easy to read; from
  // there the line scrolls (ask.css). The numbers are its size in percent of the line. A letter the display face lacks takes all of it
  // to the system's face, instead of standing out alone.
  const line = q || t.word;
  const other = [...line].some((c) => !(c in metrics.adv));
  const set = (max: number) => {
    const { wdth, size } = fit(line, Math.min(em(line, 72), 99 / max) / 0.675, max);
    const least = other ? 105 : 64;
    return wdth < least ? { wdth: least, size: Math.min(max, 99 / em(line, least)) } : { wdth, size };
  };
  const [phone, wide] = [set(17), set(6.6)];
  return (
    <>
      <form action={to(lang, "/ask")} className={sent && q ? "as-form as-sent" : "as-form"} onSubmit={submit} ref={form} role="search">
        <div className="as-line" style={{ "--tw": phone.wdth, "--ts": phone.size, "--ww": wide.wdth, "--ws": wide.size } as React.CSSProperties}>
          <input
            aria-label={t.label}
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            className={other ? "as-other" : undefined}
            enterKeyHint="search"
            maxLength={200}
            name="q"
            onChange={(e) => {
              setQ(e.target.value);
              if (!docs) load(); // the first try may have failed
            }}
            onFocus={() => {
              setSent(false);
              load();
            }}
            placeholder={t.word}
            ref={input}
            spellCheck={false}
            type="text"
            value={q}
          />
        </div>
        <button className="go" type="submit">{t.submit}</button>
      </form>
      <p className="vh" role="status">{told && places.length ? told.summary[lang] : ""}</p>
      {said.length > 1 && (docs || shown || direct) && !(docs && !shown && !hits.length && !terms(asked).length) ? ( // until the index is here the questions keep their place
        <div className={direct ? "as-results as-direct" : "as-results"}>
          {shown && shown.state !== "failed" ? (
            <p aria-live="polite" className={`as-answer as-${shown.state}`}>
              {shown.state === "wait" ? t.waiting : shown.state === "rate" ? t.rate : shown.text}
            </p>
          ) : null}
          {told && shown?.state !== "done" ? (
            <div className="as-told">
              {told.id === "contact" ? null : <p className="as-answer">{told.summary[lang]}</p>}
              {told.id === "contact" || told.id === "now" ? <Address lang={lang} reach={reach} /> : null}
              {told.id === "cv" ? <p><a className="go" href={reach.cv}>{copy.cv[lang]}</a></p> : null}
            </div>
          ) : null}
          {/* Where the answer will stand: with the line under it, the answer would push it down when it comes. */}
          {!docs && !shown ? <p className="as-answer"><span className="as-wait">{t.waiting}</span></p> : (
          <div className="as-count">
            <p aria-live="polite" className={!docs ? "as-wait" : told && !places.length ? "vh" : undefined}>{!docs ? t.waiting : !asked ? "\u00a0" : told ? (places.length ? t.more : told.summary[lang]) : hits.length ? (hits.length === 1 ? t.one : t.many.replace("#", String(hits.length))) : t.none}</p>
            <button
              className="link"
              onClick={() => {
                setQ("");
                input.current?.focus();
              }}
              type="button"
            >
              {t.clear}
            </button>
          </div>
          )}
          <ol>
            {places.map((hit) => (
              <li key={hit.doc.id}>
                <Hit hit={hit} lang={lang} said={isSaid} />
              </li>
            ))}
          </ol>
          {docs && asked && !hits.length && !shown ? <Address lang={lang} reach={reach} /> : null}
        </div>
      ) : huge}
    </>
  );
}
