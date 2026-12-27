"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { usePull } from "@/components/site/pull";
import type { Shot } from "./rows";

type Copy = { previous: string; next: string; close: string; label: string };
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// The photos are links to their files. With a script a press opens them here instead: a native dialog around a row that
// scrolls sideways, so swiping is the browser's own. `children` is the page with the links.
export function Viewer({ shots, t, children }: { shots: Shot[]; t: Copy; children: React.ReactNode }) {
  const [at, setAt] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const shown = at === null ? undefined : shots[at];

  const aim = useRef(0); // where the row is going, so that quick presses add up
  const rest = useRef(0);

  // From one photo to the next: less than the screen on a phone, where the edges of the neighbours show.
  const pitch = ({ children: [a, b] }: HTMLElement) => (b as HTMLElement).offsetLeft - (a as HTMLElement).offsetLeft;

  function go(i: number, smooth: boolean) {
    aim.current = Math.min(shots.length - 1, Math.max(0, i));
    track.current?.scrollTo({ left: aim.current * pitch(track.current), behavior: smooth && !calm() ? "smooth" : "instant" });
  }
  function scrolled(row: HTMLElement) {
    const now = Math.round(row.scrollLeft / pitch(row));
    setAt(now);
    clearTimeout(rest.current);
    rest.current = window.setTimeout(() => (aim.current = now), 120); // when it lies still: the first step of a slide is also close to a photo, the old one
  }
  const thumb = (i: number) => document.querySelector<HTMLImageElement>(`a[data-photo="${i}"] img`);
  const slide = (i: number) => track.current?.children[i]?.querySelector("img");

  // The photo grows out of its place on the page, and goes back to it. Only for a pointer; a key changes at once.
  function morph(from: HTMLElement | null | undefined, to: () => HTMLElement | null | undefined, change: () => void) {
    if (!from || !document.startViewTransition || calm()) return change();
    from.style.viewTransitionName = "photo";
    let end: HTMLElement | null | undefined;
    const run = document.startViewTransition(() => {
      from.style.viewTransitionName = "";
      change();
      end = to();
      if (end) end.style.viewTransitionName = "photo";
    });
    run.finished.finally(() => end && (end.style.viewTransitionName = ""));
  }

  function open(e: React.MouseEvent) {
    const a = (e.target as Element).closest<HTMLAnchorElement>("a[data-photo]");
    if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const i = Number(a.dataset.photo);
    const change = () => {
      flushSync(() => setAt(i));
      dialog.current!.showModal();
      dialog.current!.querySelector<HTMLElement>(".view-bar button:last-child")!.focus(); // not the row, which can scroll and would come first
      go(i, false);
    };
    if (e.detail) morph(thumb(i), () => slide(i), change);
    else change();
  }

  function close(pointer: boolean) {
    const i = at!;
    const change = () => {
      dialog.current!.close();
      thumb(i)?.closest("a")!.focus({ preventScroll: true });
      const r = thumb(i)?.getBoundingClientRect();
      if (r && (r.bottom < 60 || r.top > innerHeight - 60)) thumb(i)!.scrollIntoView({ block: "center", behavior: "instant" });
      flushSync(() => setAt(null));
    };
    if (pointer) morph(slide(i), () => thumb(i), change);
    else change();
  }

  const pull = usePull(() => close(true));

  // Turning the phone or changing the window keeps the same photo in view.
  useEffect(() => {
    if (at === null) return;
    const keep = () => go(at, false);
    addEventListener("resize", keep);
    return () => removeEventListener("resize", keep);
  });

  return (
    <div onClick={open}>
      {children}
      <dialog
        aria-label={t.label}
        className="photo-view"
        onCancel={(e) => {
          e.preventDefault();
          close(false);
        }}
        onClick={(e) => {
          e.stopPropagation();
          const touched = [...track.current!.children].findIndex((li) => li.contains(e.target as Element));
          if ((e.target as Element).closest("img") && touched !== at) go(touched, true); // the edge of the next one
          else if (!(e.target as Element).closest("img, button, p")) close(true);
        }}
        onKeyDown={(e) => {
          const step = { ArrowRight: 1, ArrowLeft: -1, Home: -shots.length, End: shots.length }[e.key];
          if (!step || at === null) return;
          e.preventDefault();
          go(aim.current + step, false);
        }}
        ref={dialog}
      >
        {at === null ? null : (
          <>
            <ul {...pull} onScroll={(e) => scrolled(e.currentTarget)} ref={track} tabIndex={-1}>
              {shots.map((s, i) => (
                <li aria-hidden={i !== at} key={s.id}>
                  {/* The small file is already here, so it stands in until the large one has come. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt={s.alt} height={s.h} sizes={`min(100vw, calc((100dvh - 76px) * ${(s.w / s.h).toFixed(3)}))`} srcSet={Math.abs(i - at) < 2 ? s.set : undefined} src={Math.abs(i - at) < 2 ? s.src : undefined} style={Math.abs(i - at) < 3 ? { "--r": s.w / s.h, backgroundImage: `url(${s.small})` } as React.CSSProperties : ({ "--r": s.w / s.h } as React.CSSProperties)} width={s.w} />
                </li>
              ))}
            </ul>
            <div className="view-bar">
              <p aria-live="polite">{shown?.alt}</p>
              <span aria-hidden="true" className="view-n">{at + 1} / {shots.length}</span>
              <button className="view-step" disabled={at === 0} onClick={(e) => go(aim.current - 1, e.detail > 0)} type="button">{t.previous}</button>
              <button className="view-step" disabled={at === shots.length - 1} onClick={(e) => go(aim.current + 1, e.detail > 0)} type="button">{t.next}</button>
              <button onClick={(e) => close(e.detail > 0)} type="button">{t.close}</button>
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}
