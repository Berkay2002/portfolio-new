import type { Metadata } from "next";

import type { Locale } from "@/types";
import { to } from "./i18n";

// The top of the page itself, taken by design/tools/share.mjs.
export const shareOf = (lang: Locale, path: string) => `/share/${lang === "sv" ? "sv-" : ""}${path.slice(1).replaceAll("/", "-") || "home"}.jpg`;

// Title, description, address and sharing picture for one page in one language, with a pointer to the other language.
export function pageMeta({ lang, path, title, description }: { lang: Locale; path: string; title: string; description: string }): Metadata {
  const url = to(lang, path);
  const full = path === "/" ? title : `${title} | Berkay Orhan`;
  const images = [{ url: shareOf(lang, path), width: 1200, height: 630, alt: title }];
  return {
    title: full,
    description,
    alternates: { canonical: url, languages: { en: to("en", path), sv: to("sv", path), "x-default": to("en", path) } },
    openGraph: { type: "website", siteName: "Berkay Orhan", locale: lang === "sv" ? "sv_SE" : "en_US", alternateLocale: lang === "sv" ? "en_US" : "sv_SE", url, title: full, description, images },
    twitter: { card: "summary_large_image", title: full, description, images: images.map((i) => i.url) },
  };
}
