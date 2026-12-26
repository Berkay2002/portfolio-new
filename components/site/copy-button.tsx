"use client";

import { useEffect, useRef, useState } from "react";

// Copies a text and says so in its own place. Both words keep their room, so nothing moves when they change.
export function CopyButton({ text, label, done, className = "" }: { text: string; label: string; done: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    let ok = await (navigator.clipboard?.writeText(text) ?? Promise.reject()).then(() => true, () => false);
    if (!ok) {
      // A browser that keeps the clipboard to itself, or a page without https.
      const back = document.activeElement as HTMLElement | null;
      const field = document.body.appendChild(Object.assign(document.createElement("textarea"), { value: text, className: "vh" }));
      field.select();
      ok = document.execCommand("copy");
      field.remove();
      back?.focus({ preventScroll: true });
    }
    if (!ok) return; // the address stands beside the button
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2200);
  }
  return (
    <button className={`copy ${className}`} data-copied={copied || undefined} onClick={copy} type="button">
      <span>{label}</span>
      <span aria-hidden="true">{done}</span>
      <span className="vh" role="status">{copied ? done : ""}</span>
    </button>
  );
}
