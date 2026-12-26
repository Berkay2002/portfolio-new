import { Tower } from "./lazy";
import type { texts } from "../story";
import { Band, css } from "./parts";
import type { TowerWords } from "./stackkit-tower";
import "./stackkit.css";

// Stackkit: one command, and the project it makes as a tower of its own files, a block for each part. The parts can be taken out and put in again, and every file that goes
// or comes is one the generator itself listed for that choice (packages/cli, `create --dry-run` for all sixteen, 26 December 2026).
export const last = "#0d2b22";
const FIELD = "#175a4a", INK = "#eaf0ec", SUN = "#f5c53b", MINT = "#8fd3b6";

// The command as the project's own page writes it, each choice in the colour of the block it becomes.
const command: [string, string?][] = [["npx @berkayorhan/\u200bstackkit create my-app"], ["--web next", INK], ["--api fastapi", INK], ["--db postgres", SUN], ["--auth auth0", MINT]];

const words: Record<"en" | "sv", TowerWords> = {
  en: {
    label: "The parts of the project",
    first: "Press a part to take it out, or to put it in.",
    out: "{part} is out, and {k} files went with it.",
    in: "{part} is in, with {k} files.",
    both: "Six of them were Auth0’s. They needed both.",
    needs: "Postgres is out, so six of Auth0’s files have to wait.",
    kept: "You have written in auth.py yourself, so Auth0 stays.",
    write: "Write something in auth.py yourself",
    undo: "Undo what you wrote",
    wrote: "Now try to take Auth0 out.",
    files: "{n} files",
    floor: "Next.js and FastAPI",
  },
  sv: {
    label: "Projektets delar",
    first: "Tryck på en del för att ta bort den eller lägga till den.",
    out: "{part} är borta, och {k} filer följde med.",
    in: "{part} är på plats, med {k} filer.",
    both: "Sex av dem var Auth0:s. De behövde båda.",
    needs: "Postgres är borta, så sex av Auth0:s filer får vänta.",
    kept: "Du har själv skrivit i auth.py, så Auth0 är kvar.",
    write: "Skriv något eget i auth.py",
    undo: "Ångra det du skrev",
    wrote: "Prova nu att ta bort Auth0.",
    files: "{n} filer",
    floor: "Next.js och FastAPI",
  },
};

export function Stackkit({ t, lang }: { t: ReturnType<typeof texts>; lang: "en" | "sv" }) {
  return (
    <div className="own stk">
      <Band className="stk-all" field={FIELD} ink={INK}>
        <div className="stk-say">
          {t.why}
          <p className="stk-command">{command.map(([text, c]) => <span key={text} style={c ? { color: c } : undefined}>{text} </span>)}</p>
        </div>
        <Tower t={words[lang]} />
      </Band>
      <Band className="stk-ground last" field={last} ink={INK}>
        <div className="stk-end"><section className="when">{t.now}</section>{t.part}{t.more}</div>
        <div aria-hidden="true" className="tail stk-tail">{[MINT, SUN, INK].map((c, i) => <i key={c} style={css({ "--c": c, "--n": i })} />)}</div>
      </Band>
    </div>
  );
}
