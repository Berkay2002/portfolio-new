"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { usePull } from "@/components/site/pull";

type Item = { film: boolean; src: string; alt: string; poster?: string; width: number; height: number };

// Shows a picture as large as the screen allows, with all the others on the page beside it. It listens to the links the
// pictures are (a[data-view]) and reads what it needs from them, so nothing is sent twice.
export function Viewer({ close, before, after }: { close: string; before: string; after: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const strip = useRef<HTMLUListElement>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [at, setAt] = useState(0);

  const go = (i: number, smooth: boolean) => strip.current!.children[i]?.scrollIntoView({ inline: "center", block: "nearest", behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "instant" });

  const pull = usePull(() => dialog.current!.close());

  useEffect(() => {
    const press = (e: MouseEvent) => {
      const a = (e.target as Element).closest<HTMLAnchorElement>("a[data-view]");
      if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const all = [...document.querySelectorAll<HTMLAnchorElement>("a[data-view]")].filter((x) => x.offsetParent);
      const i = all.indexOf(a);
      const pic = a.closest("figure")!.querySelector("img")!;
      const open = () => {
        flushSync(() => {
          setItems(all.map((x) => {
            const img = x.closest("figure")!.querySelector("img")!;
            return { film: x.dataset.view === "film", src: x.href, alt: x.dataset.alt!, poster: x.dataset.poster, width: +img.getAttribute("width")!, height: +img.getAttribute("height")! };
          }));
          setAt(i);
        });
        dialog.current!.showModal();
        go(i, false);
      };
      // The picture grows from where it stands. From the keyboard, or with reduced motion, it is simply there.
      if (!e.detail || !document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return open();
      pic.style.viewTransitionName = "shown";
      const big = () => strip.current!.children[i]!.firstElementChild as HTMLElement;
      const t = document.startViewTransition(() => {
        open();
        pic.style.viewTransitionName = "";
        big().style.viewTransitionName = "shown";
      });
      t.finished.finally(() => (big().style.viewTransitionName = ""));
    };
    document.addEventListener("click", press);
    return () => document.removeEventListener("click", press);
  }, []);

  return (
    <dialog
      aria-label={items[at]?.alt}
      className="viewer"
      onClick={(e) => {
        if (!(e.target as Element).closest("img, video, button")) dialog.current!.close();
      }}
      onClose={() => setItems([])}
      onKeyDown={(e) => {
        const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!step || (e.target as Element).tagName === "VIDEO") return;
        e.preventDefault();
        go(Math.min(items.length - 1, Math.max(0, at + step)), false);
      }}
      ref={dialog}
    >
      <ul
        {...pull}
        onScroll={(e) => {
          const i = Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth);
          if (i !== at) setAt(i);
        }}
        ref={strip}
      >
        {items.map((m, i) => (
          <li className={m.film ? undefined : m.width > m.height * 1.1 ? "across" : m.height > m.width * 2.6 ? "down" : undefined} key={m.src} onPointerDown={m.height > m.width * 2.6 ? (e) => e.stopPropagation() : undefined} style={{ "--r": m.width / m.height } as React.CSSProperties}>
            {m.film ? (
              i === at ? <video aria-label={m.alt} autoPlay controls loop muted playsInline poster={m.poster} src={m.src} /> : <video aria-hidden="true" poster={m.poster} preload="none" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img alt={m.alt} height={m.height} loading={Math.abs(i - at) < 2 ? "eager" : "lazy"} src={m.src} width={m.width} />
            )}
          </li>
        ))}
      </ul>
      <p>
        <span aria-live="polite">{items[at]?.alt}</span>
        <button disabled={at === 0} onClick={() => go(at - 1, true)} type="button">{before}</button>
        <button disabled={at >= items.length - 1} onClick={() => go(at + 1, true)} type="button">{after}</button>
        <button autoFocus onClick={() => dialog.current!.close()} type="button">{close}</button>
      </p>
    </dialog>
  );
}
