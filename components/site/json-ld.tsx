import { personalInfo, projects, socialLinks } from "@/lib/data/portfolio-data";
import { nameOf } from "@/lib/site/fields";
import type { Locale } from "@/types";

export function JsonLd({ lang }: { lang: Locale }) {
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "Person",
      "@id": "https://berkay.se/#person",
      name: personalInfo.name,
      givenName: "Berkay",
      familyName: "Orhan",
      jobTitle: personalInfo.title,
      worksFor: { "@type": "Organization", name: "Ericsson" },
      alumniOf: { "@type": "CollegeOrUniversity", name: "Linköping University" },
      url: "https://berkay.se",
      sameAs: [socialLinks.github, socialLinks.linkedin],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      url: "https://berkay.se",
      name: "Berkay Orhan",
      inLanguage: ["en", "sv"],
      author: { "@id": "https://berkay.se/#person" },
      hasPart: projects.filter((p) => p.entry === "page").map((p) => ({ "@type": "CreativeWork", name: nameOf(p, lang), description: p.summary[lang], url: `https://berkay.se${lang === "sv" ? "/sv" : ""}/projects/${p.id}` })),
    },
  ];
  return <script dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} type="application/ld+json" />;
}
