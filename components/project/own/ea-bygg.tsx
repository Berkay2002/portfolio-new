import { Bridge } from "./lazy";
import { cloneElement } from "react";
import { look } from "@/lib/site/fields";
import type { texts } from "../story";
import { Band, type Find, Pic } from "./parts";
import "./ea-bygg.css";

// EA Bygg & Detalj: what the form does with an enquiry. A photo from the site shrinks, to scale, to what is sent, the enquiry goes over a bridge
// that breaks, and the email it becomes is shown. The numbers are the form's own (lib/contact-photos.ts in its repository).
const copy = {
  en: {
    who: "A building company gets its jobs from people who ask for a quote, often on a phone and with pictures.",
    size: ["A phone photo can be 4032 pixels long.", "The form sends 1600."],
    note: "Shown to scale. The photo is one of the company’s own, from the site.",
    through: "The enquiry has to get through.",
    play: {
      send: "Send the enquiry", again: "Try again", more: "Send it once more",
      idle: "A made-up enquiry, and a bridge that won’t hold the first time.", going: "On its way.",
      broke: "Did the email leave? The form can’t know.", came: "It got through.", same: "It is the same enquiry, so the company gets it only once.",
    },
    tally: { one: "try", many: "tries", mail: "email", mails: "emails" },
    gets: "And this is what the company gets.",
    made: "The site’s own email. The enquiry and the name are made up.",
    mine: "I build and run the site for the company: design, code and publishing.",
  },
  sv: {
    who: "Ett byggföretag får sina jobb från människor som ber om offert, ofta på mobilen och med bilder.",
    size: ["En mobilbild kan vara 4032 pixlar lång.", "Formuläret skickar 1600."],
    note: "Visat i skala. Bilden är en av företagets egna, från sajten.",
    through: "Förfrågan ska komma fram.",
    play: {
      send: "Skicka förfrågan", again: "Försök igen", more: "Skicka en gång till",
      idle: "En påhittad förfrågan, och en bro som inte håller första gången.", going: "På väg.",
      broke: "Kom mejlet iväg? Det kan formuläret inte veta.", came: "Den kom fram.", same: "Det är samma förfrågan, så företaget får den bara en gång.",
    },
    tally: { one: "försök", many: "försök", mail: "mejl", mails: "mejl" },
    gets: "Och det här får företaget.",
    made: "Sajtens eget mejl. Förfrågan och namnet är påhittade.",
    mine: "Jag bygger och driver sajten åt företaget: design, kod och publicering.",
  },
};
const c = look("ea-bygg-detalj");
const DECK = "/images/projects/ea-bygg-detalj/deck";
export const last = "#d98a12";

// eslint-disable-next-line @next/next/no-img-element
const Deck = ({ sizes }: { sizes: string }) => <img alt="" decoding="async" height={1608} loading="lazy" sizes={sizes} src={`${DECK}.avif`} srcSet={`${DECK}-640.avif 640w, ${DECK}.avif 1206w`} width={1206} />;

export function Eabygg({ t, lang, find }: { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find }) {
  const s = copy[lang];
  return (
    <div className="own eabb">
      <Band className="eabb-first" field={c.field} ink={c.ink}>
        <p className="title eabb-who">{s.who}</p>
        <div className="eabb-far"><div className="eabb-frame">
          <p className="title">{s.size.map((l) => <span key={l}>{l} </span>)}</p>
          <p className="eabb-note">{s.note}</p>
          <div aria-hidden="true" className="eabb-photo"><Deck sizes="(min-width: 760px) 63vh, 100vw" /></div>
        </div></div>
        <div className="eabb-over">
          <h2 className="title">{s.through}</h2>
          <div>{t.problem}{t.choice}</div>
        </div>
        <Bridge photo={<Deck sizes="(min-width: 760px) 13vw, 26vw" />} t={s.play} words={s.tally} />
        <div className="eabb-gets">
          <div><h2 className="title">{s.gets}</h2><p>{s.made}</p></div>
          <Pic className="if-wide" lang={lang} m={find("mail-photo")} sizes="54vw" />
          <Pic className="if-narrow" lang={lang} m={find("mail-photo-close")} sizes="100vw" />
        </div>
      </Band>
      <Band className="eabb-end last" field={c.field} ink="#0b0c0e">
        <section className="when">{t.now}</section>
        <div><h2 className="title">{s.mine}</h2>{cloneElement(t.part, { role: undefined })}</div>
        <div>{t.more}</div>
      </Band>
    </div>
  );
}
