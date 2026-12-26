import type { texts } from "../story";
import { type Said, Seats } from "./crown-seats";
import { Band } from "./parts";
import "./crown.css";

// Fractured Crown: the points of the crown are the players. You sit down at one, and look for the others' roles.
export const last = "#dcb04a";
const copy: Record<"en" | "sv", Said> = {
  en: {
    many: "How many are you?", crown: "The crown, with a point for each player", over: "The crown when the game is over", seat: "Seat", sit: "Every point is a seat. Press one to sit down.",
    role: { loyalist: "Loyalist", traitor: "Traitor", usurper: "Usurper" }, ally: "Ally", empty: "Not sent", again: "Deal new roles",
    you: { loyalist: "You are a Loyalist.", traitor: "You are a Traitor.", usurper: "You are the Usurper." }, told: "You are also told who is on your side.", alone: "You are not told who your Traitors are.",
    look: "Now press the others and look for their roles.", nothing: "Seat {n} is empty here. The server never sent you that role, so there is nothing to find.", friend: "Seat {n} is on your side. The server told you, and only your side.", own: "This is your own seat.",
    every: "Only when the game is over may everyone see all the roles.",
  },
  sv: {
    many: "Hur många är ni?", crown: "Kronan, med en tagg för varje spelare", over: "Kronan när spelet är slut", seat: "Plats", sit: "Varje tagg är en plats. Tryck på en för att sätta dig.",
    role: { loyalist: "Lojalist", traitor: "Förrädare", usurper: "Usurpator" }, ally: "Allierad", empty: "Ej skickad", again: "Dela ut nya roller",
    you: { loyalist: "Du är lojalist.", traitor: "Du är förrädare.", usurper: "Du är usurpatorn." }, told: "Du får också veta vilka som är på din sida.", alone: "Du får inte veta vilka dina förrädare är.",
    look: "Tryck nu på de andra och leta efter deras roller.", nothing: "Plats {n} är tom här. Servern har aldrig skickat den rollen till dig, så det finns inget att hitta.", friend: "Plats {n} är på din sida. Det har servern bara berättat för er.", own: "Det här är din egen plats.",
    every: "Först när spelet är slut får alla se alla roller.",
  },
};

export function Crown({ t, lang }: { t: ReturnType<typeof texts>; lang: "en" | "sv" }) {
  return (
    <div className="own frc">
      <Band className="last" field="#dcb04a" ink="#1c1204">
        <Seats end={<><div>{t.now}</div><div className="frc-part">{t.part}{t.more}</div></>} t={copy[lang]} why={t.why}>
          <div className="frc-told">{t.title}{t.problem}{t.choice}</div>
        </Seats>
      </Band>
    </div>
  );
}
