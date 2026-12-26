import type { Locale } from "@/types";

export const locales = ["en", "sv"] as const;
export const isLocale = (l: string): l is Locale => l === "en" || l === "sv";
// English lives at the root, where it always was, Swedish under /sv. proxy.ts sends the root to app/[lang] as "en".
export const to = (lang: Locale, path: string) => (lang === "sv" ? `/sv${path === "/" ? "" : path}` : path);
