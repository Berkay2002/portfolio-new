import type { Locale } from "@/types";
import { ANSWER, ASKED, draw, PAUSE, parts, SPAN, type Turn } from "./fasttalk-line";
import { Talking } from "./fasttalk-play";
import { turns } from "./fasttalk-voice";
import "./fasttalk.css";

// FastTalk as what it is: somebody asks aloud, it is quiet for 0.49 seconds, and the computer answers. One line of time, drawn at the pace it happens.
// The conversation is made up, the voices are real sound (design/tools/fasttalk_voice.py), and the wait is the one he measured.
const copy = {
  en: { or: "or less, in 95 per cent of the turns in my own test", listen: "Listen", stop: "Stop",
    label: "One line of time from left to right. A voice asks: What can I make with cold rice? The line lies still for 0.49 seconds. Then another voice answers: Fried rice, in ten minutes. The conversation is made up." },
  sv: { or: "eller mindre, i 95 procent av replikerna i mitt eget test", listen: "Lyssna", stop: "Stopp",
    label: "En enda tidslinje från vänster till höger. En röst frågar på engelska: Vad kan jag laga av kallt ris? Linjen ligger stilla i 0,49 sekunder. Sedan svarar en annan röst: Stekt ris, på tio minuter. Samtalet är påhittat." },
};
const Said = ({ text, from, said }: { text: string; from: number; said?: number[] }) => text.split(" ").map((w, i) => <span data-at={(from + said![i]!).toFixed(2)} key={w + i}>{w} </span>);

function One({ t, lang, k }: { t: Turn; lang: Locale; k: number }) {
  const d = draw(t, SPAN);
  return (
    <div className="ftk-turn" data-turn={k} style={{ left: `${k * 100}%` }}>
      <i className="ftk-hush" />
      <svg preserveAspectRatio="none" viewBox="0 0 1000 1000"><path className="ftk-time" d="M0 500H1000" />{parts.map((p) => <path className={`ftk-${p}`} d={d[p]} key={p} />)}</svg>
      <p className="ftk-long"><b><span>{lang === "sv" ? "0,49" : PAUSE}</span> s</b> <small>{copy[lang].or}</small></p>
      <p className="ftk-asks" lang="en"><Said from={ASKED - t.asks} said={t.said[0]} text={t.ask} /></p>
      <p className="ftk-says" lang="en"><Said from={ANSWER} said={t.said[1]} text={t.answer} /></p>
    </div>
  );
}

// `page`: the top of the project's own page, where it is told to those who can't see it and can be heard. In the list a press opens the project.
export function Talk({ lang = "en", page }: { lang?: Locale; page?: boolean }) {
  const t = copy[lang];
  return (
    <Talking className={page ? "ftk on-page" : "ftk"} listen={page ? [t.listen, t.stop] : undefined}>
      <div aria-label={page ? t.label : undefined} className="ftk-track" role={page ? "img" : undefined}>
        {turns.map((one, k) => <One k={k} key={one.ask} lang={lang} t={one} />)}
      </div>
    </Talking>
  );
}
