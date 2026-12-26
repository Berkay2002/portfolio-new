import type { MetadataRoute } from "next";

import { papers } from "@/lib/data/papers";
import { projects } from "@/lib/data/portfolio-data";
import { to } from "@/lib/site/i18n";

const SITE = "https://berkay.se";

// Every page in both languages, each pointing at the other.
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/projects", "/papers", "/playground", "/playground/tdde19", "/photography", "/ask", ...projects.map((p) => `/projects/${p.id}`), ...papers.map((p) => `/papers/${p.id}`)];
  const address = (lang: "en" | "sv", path: string) => SITE + to(lang, path).replace(/^\/$/, "");
  return paths.flatMap((path) => {
    const languages = { en: address("en", path), sv: address("sv", path) };
    return [{ url: languages.en, alternates: { languages } }, { url: languages.sv, alternates: { languages } }];
  });
}
