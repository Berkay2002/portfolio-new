"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase(); // "pokemon" finds Pokémon

// Filters the rows that are already in the page, and lights the one you are at. The search stands in the address, so it is still there after Back.
export function Find({ title, label, none, children }: { title: React.ReactNode; label: string; none: string; children: React.ReactNode }) {
  const list = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const only = useRef<HTMLElement>(null); // the one project that is left
  const light = useRef(() => {});
  const note = useRef<HTMLParagraphElement>(null);

  const filter = (text: string) => {
    const want = plain(text).split(/\s+/).filter(Boolean);
    const rows = [...list.current!.querySelectorAll<HTMLElement>("[data-find]")];
    const by = (said: "find" | "also") => rows.filter((row) => want.every((w) => plain(`${row.dataset.find} ${said === "also" ? row.dataset.also : ""}`).includes(w)));
    const named = by("find");
    const hits = new Set(named.length ? named : by("also")); // the longer texts only when nothing else has the word
    for (const row of rows) row.hidden = !hits.has(row);
    for (const year of list.current!.querySelectorAll<HTMLElement>("[data-year]")) year.hidden = !year.querySelector("[data-find]:not([hidden])");
    only.current = hits.size === 1 ? [...hits][0]! : null;
    note.current!.textContent = hits.size ? "" : none;
    light.current();
  };

  useLayoutEffect(() => {
    const was = new URLSearchParams(location.search).get("find");
    if (!was) return;
    field.current!.value = was;
    filter(was);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once, before the page is seen

  useEffect(() => {
    const rows = [...list.current!.querySelectorAll<HTMLElement>("[data-find]")];
    let queued = false;
    // The row in the middle of the screen. On the last screen the line sinks with the scroll, so the last rows get their turn too.
    light.current = () => {
      queued = false;
      const left = document.documentElement.scrollHeight - innerHeight - scrollY;
      const line = innerHeight * (0.5 + 0.4 * Math.max(0, 1 - left / (innerHeight * 0.6)));
      let at = only.current;
      let near = Infinity;
      if (!at) for (const row of rows) {
        const { top, bottom } = row.getBoundingClientRect();
        const away = Math.max(top - line, line - bottom, 0) - (row.hasAttribute("data-at") ? 14 : 0); // the lit one stays a little past its edge, so a slow finger does not flip it
        if (bottom > top && away < near) [at, near] = [row, away];
      }
      if (!only.current && at && at.getBoundingClientRect().top - line > innerHeight * 0.2 + (at.hasAttribute("data-at") ? 14 : 0)) at = null; // still above the list
      for (const row of rows) row.toggleAttribute("data-at", row === at);
    };
    const onScroll = () => {
      if (!queued) requestAnimationFrame(light.current);
      queued = true;
    };
    list.current!.dataset.live = "";
    light.current();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, []);

  // Written when one leaves the field or goes to a project, not at every letter: Safari allows a hundred changes in half a minute.
  const keep = () => {
    const url = new URL(location.href);
    const text = field.current!.value.trim();
    if (text === (url.searchParams.get("find") ?? "")) return;
    if (text) url.searchParams.set("find", text);
    else url.searchParams.delete("find");
    history.replaceState(history.state, "", url);
  };
  const enter = (e: React.KeyboardEvent) => {
    if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
    keep();
    if (only.current) only.current.querySelector("a")!.click();
    else field.current!.blur(); // puts the phone's keyboard away
  };
  return (
    <>
      <div className="years-top">
        {title}
        <input aria-label={label} autoComplete="off" autoCorrect="off" enterKeyHint="search" name="find" onBlur={keep} onChange={(e) => filter(e.target.value)} onKeyDown={enter} placeholder={label} ref={field} spellCheck={false} type="search" />
      </div>
      <div ref={list} suppressHydrationWarning>{children}</div>
      <p aria-live="polite" className="none" ref={note} />
    </>
  );
}
