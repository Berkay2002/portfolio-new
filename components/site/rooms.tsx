"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { Locale } from "@/types";

export function Rooms({ rooms, className }: { rooms: { href: string; name: string }[]; className?: string }) {
  const path = usePathname().replace(/^\/en(?=\/|$)/, "") || "/"; // a page made on the server still has its inner address
  return rooms.map((r) => (
    <Link aria-current={path === r.href ? "page" : path.startsWith(`${r.href}/`) || undefined} className={className} href={r.href} key={r.href} prefetch={false}>
      {r.name}
    </Link>
  ));
}

// The same page in the other language. A plain link, because the whole document changes language.
export function OtherLanguage({ lang, className, children }: { lang: Locale; className?: string; children: React.ReactNode }) {
  const path = usePathname().replace(/^\/(en|sv)(?=\/|$)/, "") || "/";
  const other = lang === "en" ? "sv" : "en";
  return (
    <a className={className} href={other === "sv" ? `/sv${path === "/" ? "" : path}` : path} hrefLang={other} lang={other}>
      {children}
    </a>
  );
}
