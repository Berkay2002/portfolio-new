import { cloneElement } from "react";
import { look } from "@/lib/site/fields";
import { more, tools } from "../sketch";
import type { texts } from "../story";
import { Tools } from "./ends";
import { Band, css } from "./parts";
import "./tooling.css";

// Agent tooling: the pocket knife of the first screen, so large that one walks along it. Six blades come out of the handle, one for every tool, with its name on it.
const names = ["wikillm", "babysit-pr", "htmlpub", "yt-scribe", "berkays-mods", "claude-config"];
const copy = {
  en: {
    said: ["I work with AI agents every day.", "When something annoyed me often enough, I built a small tool for it."],
    does: [
      "Reads your sources once and writes a wiki of them, so the agent can look things up.",
      "Follows a proposed code change until it is ready, and films it working.",
      "Publishes a report privately, and the agent waits for your comments.",
      "Turns a YouTube link into notes you can read.",
      "Claude stops when its five hour limit is used up. This writes “Continue” when it can go on.",
      "Lets one model plan and check, and cheaper ones do the work.",
    ],
    code: "on GitHub", free: "All six are free to use.", mine: "My own project, under the MIT licence.",
  },
  sv: {
    said: ["Jag arbetar med AI-agenter varje dag.", "När något hade stört mig tillräckligt ofta byggde jag ett litet verktyg för det."],
    does: [
      "Läser dina källor en gång och skriver en wiki av dem, så att agenten kan slå upp saker.",
      "Följer ett förslag till kodändring tills det är klart, och filmar ändringen när den fungerar.",
      "Publicerar en rapport privat, och agenten väntar på dina kommentarer.",
      "Gör en YouTube-länk till anteckningar som går att läsa.",
      "Claude stannar när femtimmarsgränsen är nådd. Det här skriver ”Continue” när den kan fortsätta.",
      "Låter en modell planera och granska, och billigare modeller göra jobbet.",
    ],
    code: "på GitHub", free: "Alla sex är fria att använda.", mine: "Mitt eget projekt, under MIT-licensen.",
  },
};
const blades = [tools[0]!, more[0]!, tools[1]!, more[1]!, tools[2]!, more[2]!];
const colours = look("agent-tooling");
export const last = colours.field;

export function Tooling({ t, lang }: { t: ReturnType<typeof texts>; lang: "en" | "sv" }) {
  const s = copy[lang];
  return (
    <div className="own knif">
      <Band className="short knif-all" field={colours.field} ink={colours.ink}>
        <div className="knif-body">
          <p className="title">{s.said.map((l) => <span key={l}>{l} </span>)}</p>
          <ul>
            {names.map((name, i) => (
              <li key={name} style={css({ "--paint": ["#feefea", "#ffdccd", "#f3b79f"][i % 3]! })}>
                <a aria-label={`${name} ${s.code}`} href={`https://github.com/Berkay2002/${name}`} rel="noopener noreferrer" target="_blank">
                  <span><svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 -42 592 86"><path d={blades[i]} /></svg><b>{name}</b></span>
                </a>
                <p>{s.does[i]}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="knif-free"><h2 className="title">{s.free}</h2><div><p>{s.mine}</p>{cloneElement(t.part, { role: undefined })}</div>{t.more}</div>
        <Tools />
      </Band>
    </div>
  );
}
