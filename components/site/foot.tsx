import Link from "next/link";

import { email, socialLinks } from "@/lib/data/portfolio-data";
import { copy } from "@/lib/site/copy";
import { homeLook } from "@/lib/site/fields";
import { to } from "@/lib/site/i18n";
import type { Locale } from "@/types";
import { CopyButton } from "./copy-button";
import { Pour } from "./pour";
import { OtherLanguage } from "./rooms";
import { Word } from "./word";

// The site's own green comes back at the end of every page that doesn't lead to another project.
export function Foot({ lang, before }: { lang: Locale; before: string }) {
  return (
    <Pour as="footer" before={before} className="foot" id="foot" look={homeLook} seed="foot">
      <Word as="p" lines={["Berkay", "Orhan"]} tall={3} wide={7} />
      <FootLinks lang={lang} />
    </Pour>
  );
}

// His address, to press or to copy.
export function Mail({ lang }: { lang: Locale }) {
  return (
    <p className="mail">
      <a href={`mailto:${email}`}>{email}</a>
      <CopyButton done={copy.copied[lang]} label={copy.copyMail[lang]} text={email} />
    </p>
  );
}

// `pages`: only the site's own pages, where the other links already stand large above.
export function FootLinks({ lang, pages = false }: { lang: Locale; pages?: boolean }) {
  return (
    <div className="foot-links">
      {pages ? null : <Mail lang={lang} />}
      <nav aria-label={copy.pages[lang]}>
        <Link href={to(lang, "/")} prefetch={false}>{copy.home[lang]}</Link>
        {copy.rooms.map((r) => (
          <Link href={to(lang, r.path)} key={r.path} prefetch={false}>{r.name[lang]}</Link>
        ))}
      </nav>
      <p>
        {pages ? null : (
          <>
            <a href={socialLinks.github} rel="noopener noreferrer" target="_blank">GitHub</a>
            <a href={socialLinks.linkedin} rel="noopener noreferrer" target="_blank">LinkedIn</a>
            <a href={socialLinks.cv}>{copy.cv[lang]}</a>
          </>
        )}
        <OtherLanguage lang={lang}>{copy.other[lang]}</OtherLanguage>
      </p>
    </div>
  );
}
