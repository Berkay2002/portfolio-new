"use client";

import { useRef } from "react";

// The menu on phones. Without a script the link goes to the same list at the foot of the page.
export function Menu({ open, shut, children }: { open: string; shut: string; children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <a
        aria-haspopup="dialog"
        className="tap opener"
        href="#foot"
        onClick={(e) => {
          e.preventDefault();
          dialog.current!.classList.toggle("still", e.detail === 0); // opened with the keyboard: no movement
          dialog.current!.showModal();
        }}
        role="button"
      >
        {open}
      </a>
      <dialog
        aria-label={open}
        className="menu"
        onClick={(e) => {
          if ((e.target as Element).closest("a")) dialog.current!.close();
        }}
        ref={dialog}
      >
        <button autoFocus className="shut" onClick={() => dialog.current!.close()} type="button">
          {shut}
        </button>
        {children}
      </dialog>
    </>
  );
}
