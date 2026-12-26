import { Pick } from "./lazy";
import { look } from "@/lib/site/fields";
import { Jars, sketch } from "../sketch";
import type { texts } from "../story";
import type { PickWords } from "./pantry-pick";
import { Band, css } from "./parts";
import "./rust-pantry.css";

// rust-pantry: the shelves, then the same jar over and over, which is what he was tired of, then one jar to fill from the shelves. What fits what is the store's own rule.
export const last = "#ce422b";
const DEEP = "#450a03", PALE = "#feeeeb";

const words: Record<"en" | "sv", PickWords> = {
  en: {
    how: "Pick a starting point and fill the jar.",
    start: "Starting point",
    part: "Parts",
    starts: [{ name: "Command line", as: "A command-line tool" }, { name: "Server", as: "A server" }, { name: "Tauri", as: "A desktop app with Tauri" }, { name: "egui", as: "A desktop app with egui" }],
    parts: [
      { name: "Agent-ready", as: "commands an agent can use" },
      { name: "Assistant", as: "an assistant of its own" },
      { name: "Jobs", as: "jobs in the background" },
      { name: "Settings", as: "settings" },
      { name: "Services", as: "outside services that can be faked in tests" },
      { name: "One instance", as: "only one copy running at a time" },
      { name: "File handles", as: "file paths that stay hidden" },
      { name: "Login", as: "a login" },
      { name: "Self-update", as: "updates it fetches itself" },
    ],
    plain: "{start}, and nothing more.",
    with: "{start}, with {parts}.",
    and: "and",
    left: "{n} parts stay on the shelf.",
    no: "{part} only fits with {starts}.",
    or: "or",
    along: "The assistant can only do what the app’s own commands do, so Agent-ready came along.",
    gone: "Back on the shelf, since that doesn’t fit here: {parts}.",
  },
  sv: {
    how: "Välj en startpunkt och fyll burken.",
    start: "Startpunkt",
    part: "Delar",
    starts: [{ name: "Kommandorad", as: "Ett kommandoradsverktyg" }, { name: "Server", as: "En server" }, { name: "Tauri", as: "En skrivbordsapp med Tauri" }, { name: "egui", as: "En skrivbordsapp med egui" }],
    parts: [
      { name: "Agentredo", as: "kommandon som en agent kan använda" },
      { name: "Assistent", as: "en egen assistent" },
      { name: "Jobb", as: "jobb i bakgrunden" },
      { name: "Inställ\u00adningar", as: "inställningar" },
      { name: "Tjänster", as: "externa tjänster som kan bytas ut i tester" },
      { name: "En instans", as: "bara en kopia igång åt gången" },
      { name: "Filhandtag", as: "sökvägar som hålls dolda" },
      { name: "Inloggning", as: "inloggning" },
      { name: "Uppdatering", as: "uppdateringar som den hämtar själv" },
    ],
    plain: "{start}, och inget mer.",
    with: "{start}, med {parts}.",
    and: "och",
    left: "{n} delar står kvar på hyllan.",
    no: "{part} passar bara med {starts}.",
    or: "eller",
    along: "Assistenten kan bara göra det som appens egna kommandon gör, så Agentredo följde med.",
    gone: "Tillbaka på hyllan, för det passar inte här: {parts}.",
  },
};

// The same jar again, and again.
const Same = ({ n }: { n: number }) => <div aria-hidden="true" className="pan-same" style={css({ "--r": n })}>{Array.from({ length: 9 }, (_, i) => <svg key={i} viewBox="0 0 100 120"><rect fill={PALE} height="96" rx="14" width="84" x="8" y="24" /><path d="M17 62H83V101a10 10 0 0 1 -10 10H27a10 10 0 0 1 -10 -10Z" fill="#a0facd" /><rect fill="#7a1a0f" height="20" rx="6" width="70" x="15" y="6" /></svg>)}</div>;

export function Pantry({ t, lang }: { t: ReturnType<typeof texts>; lang: "en" | "sv" }) {
  return (
    <div className="own pant">
      <Band className="pan-top" field={last} ink="#fff">{sketch("rust-pantry", look("rust-pantry"), lang)!.picture}</Band>
      <Band className="pan-again" field={DEEP} ink={PALE}><Same n={0} />{t.why}<Same n={1} /></Band>
      <Band className="pan-store last" field={last} ink="#fff">
        <Pick t={words[lang]} />
        <div className="pan-end"><section className="when">{t.now}</section>{t.part}{t.more}</div>
        <Jars />
      </Band>
    </div>
  );
}
