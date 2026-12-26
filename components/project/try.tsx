"use client";

import { useRef, useState } from "react";

// The main button of something that runs in the browser: it opens here, over the page. The other site is fetched first when somebody asks for it.
export function Try({ href, label, name, close, outside }: { href: string; label: string; name: string; close: string; outside: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [on, setOn] = useState(false);
  return (
    <>
      <a
        className="go"
        href={href}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          const d = dialog.current!;
          d.classList.toggle("still", e.detail === 0); // opened with the keyboard: no movement
          d.style.setProperty("--x", `${e.clientX}px`);
          d.style.setProperty("--y", `${e.clientY}px`);
          setOn(true);
          d.showModal();
        }}
        rel="noopener noreferrer"
        target="_blank"
      >
        {label}
      </a>
      <dialog aria-label={name} className="play" onClose={() => setOn(false)} ref={dialog}>
        <p>
          <button autoFocus onClick={() => dialog.current!.close()} type="button">{close}</button>
          <a href={href} rel="noopener noreferrer" target="_blank">{outside}</a>
        </p>
        {on ? <iframe allow="autoplay; fullscreen" src={href} title={name} /> : null}
      </dialog>
    </>
  );
}
