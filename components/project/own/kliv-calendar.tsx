"use client";

import { useRef, useState } from "react";
import { css } from "./parts";

type ByPrice = { free: string; paid: string };
export type ClubWords = Record<"short" | "days" | "sports", readonly string[]> & Record<"costs" | "heads" | "titles", ByPrice> &
  Record<"month" | "mon" | "free" | "paid" | "pick" | "other" | "price" | "how" | "second" | "differs" | "agrees" | "says" | "home" | "next" | "place" | "list" | "search" | "shared" | "mail" | "subject" | "yes" | "back" | "sent" | "example", string>;
type Entry = { day: number; sport: number; price: "free" | "paid" };

// The club's calendar, a week in March 2027. It stays in sight, and every place under it reads the same entry.
export function Calendar({ t, why, film, problem, only, mail }: { t: ClubWords; why: React.ReactNode; film: React.ReactNode; problem: React.ReactNode; only: React.ReactNode; mail: React.ReactNode }) {
  const [now, setNow] = useState<Entry>({ day: 2, sport: 0, price: "free" });
  const [sent, setSent] = useState(false);
  const [how, setHow] = useState<"" | "moved" | "still">(""); // nothing moves before the first change, or for the keys
  const held = useRef<{ x: number; y: number }>(undefined), byKey = useRef(false);
  const change = (next: Partial<Entry>) => {
    setHow(byKey.current ? "still" : "moved");
    setNow({ ...now, ...next });
  };
  const date = (e: Entry) => `${t.days[e.day]} ${e.day + 1} ${t.month}`;
  const under = (e: React.PointerEvent) => {
    const b = e.currentTarget.getBoundingClientRect();
    return Math.max(0, Math.min(6, Math.floor(((e.clientX - b.left) / b.width) * 7)));
  };
  const same = now.day === 0 && now.sport === 0 && now.price === "free";
  
  return (
    <div className={`klv-all ${how}`} onKeyDownCapture={() => (byKey.current = true)} onPointerDownCapture={() => (byKey.current = false)}>
      <div className="klv-week">
        <fieldset
          className="klv-days"
          onLostPointerCapture={(e) => e.target === e.currentTarget && (held.current = undefined)} // a finger leaves the day it began on, and that is not the end
          onPointerDown={(e) => {
            if (!e.button) held.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerMove={(e) => {
            const from = held.current;
            if (!from || !e.buttons) return;
            if (!e.currentTarget.hasPointerCapture(e.pointerId) && Math.abs(e.clientX - from.x) < 8 + Math.abs(e.clientY - from.y)) return;
            const day = under(e);
            if (day === now.day) return;
            e.currentTarget.setPointerCapture(e.pointerId); // from here on it is a drag along the week
            change({ day });
          }}
          onPointerUp={() => (held.current = undefined)}
        >
          <legend className="vh">{t.pick}</legend>
          <i aria-hidden="true" className="klv-red" style={css({ "--d": now.day })} />
          {t.short.map((name, i) => (
            <label key={name}>
              <input checked={now.day === i} name="klv-day" onChange={() => change({ day: i })} type="radio" value={i} />
              <span className="vh">{t.days[i]} {i + 1} {t.month}</span>
              <b aria-hidden="true">{name}</b>
            </label>
          ))}
        </fieldset>
        <p className="klv-entry">
          <button onClick={() => change({ sport: (now.sport + 1) % t.sports.length })} type="button"><span key={now.sport}>{t.sports[now.sport]}</span><span className="vh">. {t.other}</span></button>
          <button onClick={() => change({ price: now.price === "free" ? "paid" : "free" })} type="button"><span key={now.price}>{t[now.price]}</span><span className="vh">. {t.price}</span></button>
        </p>
      </div>

      <div className="klv-top">
        <div className="klv-why">{why}<p className="klv-how">{t.how}</p></div>
        {film}
        <div className="klv-second">
          <div aria-hidden="true" className="klv-old">{t.short.map((n) => <i key={n} />)}</div>
          <div>{problem}<p className="klv-still"><span key={String(same)}>{same ? t.agrees : t.differs.replace("{d}", `${t.days[0]} 1 ${t.month}`)}</span></p></div>
        </div>
      </div>

      <div className="klv-only">{only}</div>
      <div className="klv-places">
        <section style={css({ "--n": 0 })}>
          <h3>{t.home}</h3>
          <p className="klv-big">{t.next} <em key={now.day}>{date(now)}</em></p>
          <p><b key={now.sport}>{t.sports[now.sport]}</b></p>
          <p>{t.place}</p>
          <p><b key={now.price}>{t.costs[now.price]}</b></p>
        </section>
        <section style={css({ "--n": 1 })}>
          <h3>{t.list}</h3>
          <p className="klv-big"><em key={now.price}>{t.heads[now.price]}</em></p>
          <p><b key={now.day}>{date(now)}</b></p>
          <p><b key={now.sport}>{t.sports[now.sport]}</b></p>
        </section>
        <section style={css({ "--n": 2 })}>
          <h3>{t.search}</h3>
          <p className="klv-big"><em key={now.price}>{t.titles[now.price]}</em></p>
        </section>
        <section style={css({ "--n": 3 })}>
          <h3>{t.shared}</h3>
          <p className="klv-date" key={now.day}><span>{t.short[now.day]}</span> <strong>{now.day + 1}</strong> <span>{t.mon}</span></p>
          <p><b key={now.sport}>{t.sports[now.sport]}</b></p>
        </section>
      </div>
      <p aria-live="polite" className="vh">{how ? t.says.replace("{d}", date(now)).replace("{s}", t.sports[now.sport]!).replace("{p}", t[now.price]) : ""}</p>

      <div className={`klv-mail ${sent ? "gone" : ""}`}>
        <div className="klv-letter">
          <h3>{t.mail}</h3>
          <p className="klv-big">{t.subject.replace("{s}", t.sports[now.sport]!)}</p>
          <p>{date(now)}<br />{t.place}<br />{t.costs[now.price]}</p>
        </div>
        <p aria-live="polite" className="klv-big klv-gone">{sent ? t.sent : ""}</p>
        <div className="klv-ask">
          {mail}
          <button onClick={() => setSent(!sent)} type="button">{sent ? t.back : t.yes}</button>
          <p className="klv-example">{t.example}</p>
        </div>
      </div>
    </div>
  );
}
