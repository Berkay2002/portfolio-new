import { cloneElement } from "react";
import { look } from "@/lib/site/fields";
import type { texts } from "../story";
import { Bridge } from "./ea-bygg-bridge";
import { Band, type Find, Near } from "./parts";
import "./ea-bygg.css";

// EA Bygg & Detalj: what the form does with an enquiry. A photo of a room shrinks, to scale, to what is sent, and the enquiry goes over a bridge
// that breaks. Whole without any of the client's pictures: the room is drawn here. The numbers are the form's own (lib/contact-photos.ts in its repository).
const copy = {
  en: {
    who: "A building company gets its jobs from people who ask for a quote, often on a phone and with pictures of the room.",
    size: ["A phone photo can be 4032 pixels long.", "The form sends 1600."],
    note: "Shown to scale. The room is drawn for this page.",
    through: "The enquiry has to get through.",
    play: {
      send: "Send the enquiry", again: "Try again", more: "Send it once more",
      idle: "A made-up enquiry, and a bridge that won’t hold the first time.", going: "On its way.",
      broke: "Did the email leave? The form can’t know.", came: "It got through.", same: "It is the same enquiry, so the company gets it only once.",
    },
    tally: { one: "try", many: "tries", mail: "email", mails: "emails" },
    mine: "I build and run the site for the company: design, code and publishing.",
  },
  sv: {
    who: "Ett byggföretag får sina jobb från människor som ber om offert, ofta på mobilen och med bilder på rummet.",
    size: ["En mobilbild kan vara 4032 pixlar lång.", "Formuläret skickar 1600."],
    note: "Visat i skala. Rummet är ritat för den här sidan.",
    through: "Förfrågan ska komma fram.",
    play: {
      send: "Skicka förfrågan", again: "Försök igen", more: "Skicka en gång till",
      idle: "En påhittad förfrågan, och en bro som inte håller första gången.", going: "På väg.",
      broke: "Kom mejlet iväg? Det kan formuläret inte veta.", came: "Den kom fram.", same: "Det är samma förfrågan, så företaget får den bara en gång.",
    },
    tally: { one: "försök", many: "försök", mail: "mejl", mails: "mejl" },
    mine: "Jag bygger och driver sajten åt företaget: design, kod och publicering.",
  },
};
const c = look("ea-bygg-detalj");
export const last = "#d98a12";

// The room: half the wall is painted and some of the floor is laid.
const Room = () => (
  <svg preserveAspectRatio="xMidYMid slice" viewBox="0 0 1008 756">
    <path d="M0 0H1008V520H0Z" fill="#f6c3b3" />
    <path d="M0 0H1008V520H640V430H560V300H610V190H520V80H590V0Z" fill="#fff3ea" />
    <path d="M596 0V84H526V186H616V304H566V426H646V520H630V436H550V294H600V196H510V70H580V0Z" fill="#e9a794" />
    <path d="M150 96H412V372H150Z" fill="#7a4c06" /><path d="M166 112H396V356H166Z" fill="#ffd98f" /><path d="M166 268L240 216L300 262L352 226L396 260V356H166Z" fill="#8fb0a0" /><path d="M274 112H288V356H274ZM166 226H396V238H166Z" fill="#7a4c06" /><path d="M136 372H426V392H136Z" fill="#a86a0c" />
    <path d="M0 520H1008V756H0Z" fill="#5b3a06" />
    <path d="M0 520H1008V536H0Z" fill="#fff" />
    <path d="M0 536H700L664 580H0ZM0 586H658L618 634H0ZM0 640H520L474 692H0ZM0 698H468L420 756H0Z" fill="#d98a12" />
    <path d="M0 536H700L696 541H0ZM0 586H658L654 591H0ZM0 640H520L516 645H0ZM0 698H468L464 703H0Z" fill="#ffc25c" />
    <path d="M250 541L228 580H233L255 541ZM470 591L440 634H446L475 591ZM180 645L150 692H156L185 645ZM330 703L300 756H306L335 703Z" fill="#a86a0c" />
    <path d="M700 700L1008 640V676L712 736Z" fill="#d98a12" /><path d="M700 700L1008 640V648L702 708Z" fill="#ffc25c" />
    <path d="M790 92L700 640H722L812 92ZM916 92L980 640H958L894 92Z" fill="#1e2f2d" /><path d="M782 150H924L926 166H779ZM766 240H934L936 256H763ZM751 330H944L946 346H748ZM736 420H955L957 436H733ZM721 510H965L967 526H718Z" fill="#1e2f2d" />
    <path d="M540 600H650L638 706H552Z" fill="#dfe9e4" /><path d="M536 590H654V608H536Z" fill="#fff" /><path d="M540 594H650C646 580 544 580 540 594Z" fill="#f6c3b3" /><path d="M640 608H650L646 650C642 658 636 650 638 640Z" fill="#f6c3b3" />
  </svg>
);

export function Eabygg({ t, lang, find }: { t: ReturnType<typeof texts>; lang: "en" | "sv"; find: Find }) {
  const s = copy[lang];
  return (
    <div className="own eabb">
      <Band className="eabb-first" field={c.field} ink={c.ink}>
        <p className="title eabb-who">{s.who}</p>
        <div className="eabb-far"><div className="eabb-frame">
          <p className="title">{s.size.map((l) => <span key={l}>{l} </span>)}</p>
          <p className="eabb-note">{s.note}</p>
          <div aria-hidden="true" className="eabb-photo"><Room /></div>
        </div></div>
        <div className="eabb-over">
          <h2 className="title">{s.through}</h2>
          <div>{t.problem}{t.choice}</div>
        </div>
        <Bridge photo={<Room />} t={s.play} words={s.tally} />
        <Near className="eabb-form" find={find} lang={lang} name="quote" />
      </Band>
      <Band className="eabb-end last" field={c.field} ink="#0b0c0e">
        <section className="when">{t.now}</section>
        <div><h2 className="title">{s.mine}</h2>{cloneElement(t.part, { role: undefined })}</div>
        <div>{t.more}</div>
      </Band>
    </div>
  );
}
