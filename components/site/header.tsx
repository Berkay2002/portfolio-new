import Link from "next/link";

import { socialLinks } from "@/lib/data/portfolio-data";
import { copy } from "@/lib/site/copy";
import { to } from "@/lib/site/i18n";
import { em } from "@/lib/site/type";
import type { Locale } from "@/types";
import { Mail } from "./foot";
import { Menu } from "./menu";
import { OtherLanguage, Rooms } from "./rooms";

export function Header({ lang }: { lang: Locale }) {
  const rooms = copy.rooms.map((r) => ({ href: to(lang, r.path), name: r.name[lang] }));
  const longest = (Math.max(...rooms.map((r) => em(r.name, 64))) * 1.01).toFixed(3); // in its own font size, so it fills the line and never leaves it
  return (
    <header className="bar">
      <Link className="tap" href={to(lang, "/")} prefetch={false}>
        Berkay Orhan
      </Link>
      <div id="sound" />
      <nav aria-label={copy.menu[lang]}>
        <Rooms className="tap" rooms={rooms} />
        <Link className="tap" href={`${to(lang, "/")}#contact`} prefetch={false}>{copy.contact[lang]}</Link>
        <OtherLanguage className="tap" lang={lang}>{copy.other[lang]}</OtherLanguage>
      </nav>
      <Menu open={copy.menu[lang]} shut={copy.close[lang]}>
        <nav className="rooms" style={{ "--longest": longest } as React.CSSProperties}>
          <Rooms rooms={rooms} />
        </nav>
        <div className="small">
          <Mail lang={lang} />
          <OtherLanguage lang={lang}>{copy.other[lang]}</OtherLanguage>
          <a href={socialLinks.github} rel="noopener noreferrer" target="_blank">GitHub</a>
          <a href={socialLinks.linkedin} rel="noopener noreferrer" target="_blank">LinkedIn</a>
          <a href={socialLinks.cv}>{copy.cv[lang]}</a>
        </div>
      </Menu>
    </header>
  );
}
