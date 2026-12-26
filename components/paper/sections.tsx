"use client";

import { useEffect, useRef, useState } from "react";

// The way around in a long paper: a strip that names the part you are in and opens the list. Without a script it is a plain list
// that opens and closes.
export function Sections({ items, label }: { items: { id: string; title: string }[]; label: string }) {
  const box = useRef<HTMLDetailsElement>(null);
  const [at, setAt] = useState("");
  const [out, setOut] = useState(false); // before the first part and after the last there is nothing to find the way in
  useEffect(() => {
    const parts = items.map((s) => document.getElementById(s.id)!);
    let queued = false;
    const update = () => {
      queued = false;
      if (!box.current) return; // the visitor has gone on to another page
      const now = parts.findLast((p) => p.getBoundingClientRect().top < innerHeight * 0.4)?.id ?? "";
      setAt(now);
      setOut(!now || box.current.previousElementSibling!.getBoundingClientRect().bottom < innerHeight - 60);
    };
    const onScroll = () => {
      if (!queued) requestAnimationFrame(update);
      queued = true;
    };
    const away = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current!.contains(e.target as Node)) box.current!.open = false;
    };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("pointerdown", away);
    addEventListener("keydown", away);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("pointerdown", away);
      removeEventListener("keydown", away);
    };
  }, [items]);
  return (
    <details className={out ? "toc out" : "toc"} ref={box}>
      <summary>
        <span>{items.find((s) => s.id === at)?.title}</span> <span>{label}</span>
      </summary>
      <nav aria-label={label}>
        {items.map((s) => (
          <a aria-current={s.id === at || undefined} href={`#${s.id}`} key={s.id} onClick={() => (box.current!.open = false)}>
            {s.title}
          </a>
        ))}
      </nav>
    </details>
  );
}
