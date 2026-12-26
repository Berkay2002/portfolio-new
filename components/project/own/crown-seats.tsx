"use client";

import { useState } from "react";
import { allies, deal, type Role, sizes } from "./crown-rules";
import { css } from "./parts";

export type Said = { many: string; crown: string; over: string; seat: string; sit: string; role: Record<Role, string>; ally: string; empty: string; again: string; you: Record<Role, string>; told: string; alone: string; look: string; nothing: string; friend: string; own: string; every: string };

// A crown with a point for each player. The one you sit at shows its role, because that one was sent to you. The others are pressed and stay empty.
export function Seats({ t, why, end, children }: { t: Said; why: React.ReactNode; end: React.ReactNode; children: React.ReactNode }) {
  const [roles, setRoles] = useState<Role[]>(["loyalist", "traitor", "loyalist", "usurper", "loyalist"]);
  const [me, setMe] = useState<number>(), [seen, setSeen] = useState<number[]>([]);
  const start = (n: number) => { setRoles(deal(n)); setMe(undefined); setSeen([]); };
  const told = me === undefined ? [] : allies(roles, me), last = seen.at(-1), at = (s: string, i: number) => s.replace("{n}", String(i + 1));
  const press = (i: number) => (me === undefined ? setMe(i) : setSeen([...seen.filter((x) => x !== i), i]));
  const state = me === undefined ? t.sit : last === undefined ? `${t.you[roles[me]!]} ${told.length ? t.told : roles[me] === "usurper" ? t.alone : ""} ${t.look}` : last === me ? t.own : told.includes(last) ? at(t.friend, last) : at(t.nothing, last);
  const crown = (over: boolean) => (
    <div aria-label={over ? t.over : t.crown} className={over ? "frc-crown frc-over" : "frc-crown"} role="group" style={css({ "--n": roles.length })}>
      {roles.map((r, i) => {
        const mine = i === me, friend = told.includes(i), known = over || mine || friend;
        const word = over || mine ? t.role[r] : friend ? t.ally : seen.includes(i) ? t.empty : "";
        const top = Math.round((13 * Math.abs(2 * i - roles.length + 1)) / (roles.length - 1));
        const side = known ? (r === "loyalist" ? "frc-loyal" : "frc-shadow") : "";
        const inside = (
          <span className="frc-rise">
            <svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 100"><path d={`M0 100V46L50 ${top}L100 46V100Z`} /></svg>
            <i aria-hidden="true" />
            <span className="frc-word" key={word}>{word}</span>
            <span className="frc-no"><span className="vh">{t.seat} </span>{i + 1}</span>
          </span>
        );
        const look = { className: `frc-seat ${side} ${mine && !over ? "frc-mine" : ""}`, style: css({ "--i": i, "--top": top }) };
        return over ? <div key={i} {...look}>{inside}</div> : <button key={`${roles.length} ${i}`} {...look} onClick={() => press(i)} type="button">{inside}</button>;
      })}
    </div>
  );
  return (
    <>
      <div className="frc-gold" data-field="#dcb04a" data-ink="#1c1204">
        <div className="frc-why">{why}</div>
        <div aria-label={t.many} className="frc-many" role="group">
          <p aria-hidden="true">{t.many}</p>
          {sizes.map((n) => <button aria-pressed={n === roles.length} key={n} onClick={() => start(n)} type="button">{n}</button>)}
        </div>
        {crown(false)}
      </div>
      <div className="frc-black" data-field="#0e0d09" data-ink="#f4e6c4">
        <div className="frc-say">
          <p aria-live="polite">{state}</p>
          <button disabled={me === undefined} onClick={() => start(roles.length)} type="button">{t.again}</button>
        </div>
        {children}
        <p className="frc-every">{t.every}</p>
        {crown(true)}
      </div>
      <div className="frc-end" data-field="#dcb04a" data-ink="#1c1204">{end}</div>
    </>
  );
}
