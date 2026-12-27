import Link from "next/link";

import { FootLinks } from "@/components/site/foot";
import { CopyButton } from "@/components/site/copy-button";
import { Pour, shore } from "@/components/site/pour";
import { Word } from "@/components/site/word";
import { email, socialLinks } from "@/lib/data/portfolio-data";
import { tones } from "@/lib/site/colour";
import { copy } from "@/lib/site/copy";
import { HOME, homeLook, paint } from "@/lib/site/fields";
import { to } from "@/lib/site/i18n";
import { fit } from "@/lib/site/type";
import type { Locale } from "@/types";
import "./hello.css";

const SKY = "#87a8d3"; // over Mount Fuji in his photo, whose colours hello.css makes a little stronger
const fuji = (part: "far" | "near") => [900, 1400, 2240, 2800, 4032].map((w) => `/scene/fuji-${part}-${w}.avif ${w}w`).join(", "); // design/tools/fuji.py
const wide = "(max-width: 759px) 172vw, (orientation: portrait) 150vw, 104vw"; // --w in hello.css
const words = {
  who: {
    en: ["I’ve been a software developer at Ericsson in Linköping since October 2026. Before that I wrote my master’s thesis there and stayed on as an intern.", "I have a master’s in machine learning and a bachelor’s in media technology from Linköping University."],
    sv: ["Sedan oktober 2026 är jag mjukvaruutvecklare på Ericsson i Linköping. Innan dess skrev jag mitt examensarbete där och stannade som praktikant.", "Jag har en master i maskininlärning och en kandidat i medieteknik från Linköpings universitet."],
  },
  about: { en: "About me", sv: "Om mig" },
  thesis: { en: "Read my thesis", sv: "Läs mitt examensarbete" },
  photos: { en: "More of my photos", sv: "Fler av mina bilder" },
  hi: { en: "Say hi", sv: "Säg hej" },
  fuji: { en: "Mount Fuji with snow on its summit, photographed by Berkay", sv: "Fuji med snö på toppen, fotograferat av Berkay" },
};

// His address is the last large word: one line on a wide screen, and broken before the @ on a phone, where each half fills the line.
const [user, host] = email.split(/(?=@)/) as [string, string];
const whole = fit(email, 13);
const half = (part: string) => { const { wdth, size } = fit(part, 5.2); return { "--tw": wdth, "--ts": size } as React.CSSProperties; };

// Who he is and how to reach him. The last word stands behind the mountain in his own photo.
export function Hello({ lang, before }: { lang: Locale; before: string }) {
  const look = { ...tones(SKY), ink: "#0b2536", word: HOME };
  return (
    <>
      <Pour before={before} className="sky" look={look} seed="sky">
        <h2 className="vh">{words.about[lang]}</h2>
        <div className="about" id="experience">
          {words.who[lang].map((t) => <p key={t}>{t}</p>)}
          <Link className="link" href={to(lang, "/papers/when-agentic-workflows-help")} prefetch={false}>{words.thesis[lang]}</Link>
          <Link className="link" href={to(lang, "/photography")} prefetch={false}>{words.photos[lang]}</Link>
        </div>
        <div className="fuji round-word">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt={words.fuji[lang]} className="far" height={3024} loading="lazy" sizes={wide} src="/scene/fuji-far-1400.avif" srcSet={fuji("far")} width={4032} />
          <Word as="h2" lines={[words.hi[lang]]} tall={3} wide={9.2} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="" className="near" height={1545} loading="lazy" sizes={wide} src="/scene/fuji-near-1400.avif" srcSet={fuji("near")} width={4032} />
        </div>
      </Pour>
      <footer className="reach" id="contact" data-field={homeLook.field} data-ink={homeLook.ink} style={paint(homeLook)}>
        <svg aria-hidden="true" className="tide" preserveAspectRatio="none" viewBox="0 0 1000 100"><path d={shore("reach139")} /></svg>
        <a className="reach-mail" href={`mailto:${email}`} style={{ "--ww": whole.wdth, "--ws": whole.size } as React.CSSProperties}>
          <span style={half(user)}>{user}</span>
          <span style={half(host)}>{host}</span>
        </a>
        <div className="reach-ways">
          <CopyButton className="go" done={copy.copied[lang]} label={copy.copyAddress[lang]} text={email} />
          <a href={socialLinks.linkedin} rel="noopener noreferrer" target="_blank">LinkedIn</a>
          <a href={socialLinks.github} rel="noopener noreferrer" target="_blank">GitHub</a>
          <a href={socialLinks.cv}>{copy.cv[lang]}</a>
        </div>
        <FootLinks lang={lang} pages />
      </footer>
    </>
  );
}
