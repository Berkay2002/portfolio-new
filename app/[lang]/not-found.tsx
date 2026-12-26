import Link from "next/link";
import "./not-found.css";

import { InLanguage } from "@/components/lost/in-language";
import { Colours } from "@/components/site/colours";
import { FootLinks } from "@/components/site/foot";
import { Word } from "@/components/site/word";
import { homeLook, paint } from "@/lib/site/fields";
import { to } from "@/lib/site/i18n";
import { lostLook } from "@/lib/site/quiet";
import type { Locale } from "@/types";

const copy = {
  title: { en: ["This page", "does not exist"], sv: ["Sidan", "finns inte"] },
  home: { en: "Go to the start page", sv: "Till startsidan" },
};

// The edge of the green, in points that follow the word's height: up through the first 4, down through the 0, up through the last.
const edge = Array.from({ length: 49 }, (_, i) => {
  const x = i / 48;
  const y = Math.sin(x * Math.PI * 3.4 - 0.2) * -0.8 + Math.sin(x * Math.PI * 1.3) * 0.3;
  return `${(x * 100).toFixed(2)}% calc(var(--mid) - var(--bar) + var(--swell) * ${y.toFixed(3)})`;
}).join(",");

// The bar stands on the blush all the time: the green begins below it and says nothing to it (no data-field).
// The start page's two colours the other way round. The green rises until it is almost the start page again, and the way on is in it.
function Lost({ lang }: { lang: Locale }) {
  const lines = copy.title[lang];
  const title = lines.join(" ");
  return (
    <main className="lo" id="main">
      <h1 className="vh">{title}</h1>
      <div aria-hidden="true" className="lo-word"><Word as="p" lines={["404"]} tall={1.3} wide={3.5} max={120} /></div>
      <div className="lo-green" style={{ ...paint(homeLook), clipPath: `polygon(0 100%,${edge},100% 100%)` }}>
        <div className="lo-still">
          <div aria-hidden="true" className="lo-word"><Word as="p" lines={["404"]} tall={1.3} wide={3.5} max={120} /></div>
          <div className="lo-on">
            <div aria-hidden="true" className="lo-lines"><Word as="p" lines={lines} tall={5.6} wide={6.2} /></div>
            <div aria-hidden="true" className="lo-line"><Word as="p" lines={[title]} tall={15} wide={15} /></div>
            <Link className="go" href={to(lang, "/")}>{copy.home[lang]}</Link>
            <FootLinks lang={lang} />
          </div>
        </div>
      </div>
    </main>
  );
}

export default function NotFound() {
  return (
    <>
      <Colours look={lostLook} />
      <InLanguage en={<Lost lang="en" />} sv={<Lost lang="sv" />} />
    </>
  );
}
