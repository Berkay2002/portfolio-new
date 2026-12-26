"use client";

import { useEffect, useRef, useState } from "react";
import { Car, type Kind } from "./oversee-cars";

export type FloorWords = { steps: readonly string[]; cars: readonly string[]; drag: string; next: string; past: string; back: string; one: string; many: string };
const parked: { kind: Kind; of: string; at: number }[] = [
  { kind: "van", of: "#eef3fc", at: 1 },
  { kind: "car", of: "#edc05b", at: 2 },
  { kind: "small", of: "#8fb0ff", at: 0 },
  { kind: "car", of: "#eef3fc", at: 2 },
  { kind: "van", of: "#5c86f5", at: 4 },
];

// The workshop's floor: a lane for each step, and cars that can be put in any of them.
export function Floor({ t, children }: { t: FloorWords; children: React.ReactNode }) {
  const [at, setAt] = useState(parked.map((c) => c.at));
  const [move, setMove] = useState<{ from: number; to: number }>();
  const put = (n: number, to: number) => {
    if (to === at[n]) return;
    setMove({ from: at[n]!, to });
    setAt(at.map((s, i) => (i === n ? to : s)));
  };
  const tell = () => {
    if (!move) return t.drag;
    const { from, to } = move, skipped = to - from - 1;
    return (to < from ? t.back : skipped ? t.past : t.next).replace("{a}", t.steps[from]!).replace("{b}", t.steps[to]!).replace("{n}", skipped === 1 ? t.one : t.many.replace("{n}", String(skipped)));
  };
  return (
    <div className="ovs-floor">
      <div aria-hidden="true" className="ovs-steps">{t.steps.map((s) => <b key={s}>{s}</b>)}</div>
      <div className="ovs-rows">{parked.map((c, n) => <Row at={at[n]!} car={c} key={n} name={t.cars[n]!} put={(to) => put(n, to)} steps={t.steps} />)}</div>
      <div aria-hidden="true" className="ovs-counts">{t.steps.map((s, i) => { const n = at.filter((a) => a === i).length; return <b key={s}><span key={n}>{n}</span></b>; })}</div>
      <div className="ovs-told"><p className="ovs-says">{tell()}</p>{children}</div>
    </div>
  );
}

// One car in its row. It follows the finger, and when it is let go it rolls on into the lane it was heading for.
function Row({ car, at, name, steps, put }: { car: (typeof parked)[number]; at: number; name: string; steps: readonly string[]; put: (to: number) => void }) {
  const row = useRef<HTMLDivElement>(null), body = useRef<HTMLLabelElement>(null);
  const m = useRef({ x: car.at / 4, v: 0, to: car.at / 4, frame: 0, last: 0, held: null as null | { from: number; x: number; t: number }, moved: false });

  // Where the car stands, from 0 (the first lane) to 1 (the last), and its wheels as far round as it has rolled.
  const show = () => {
    const el = body.current!, way = row.current!.clientWidth - el.offsetWidth;
    el.style.transform = `translateX(${m.current.x * way}px)`;
    el.querySelectorAll<SVGGElement>(".ovs-wheel").forEach((w) => (w.style.transform = `rotate(${(m.current.x * way) / (el.offsetWidth * 0.097)}rad)`));
  };
  const roll = (time: number) => {
    const s = m.current, dt = Math.min(0.032, s.last ? (time - s.last) / 1000 : 0.016);
    s.last = time;
    s.v += ((s.to - s.x) * 190 - s.v * 24) * dt;
    s.x += s.v * dt;
    if (Math.abs(s.v) < 0.004 && Math.abs(s.to - s.x) < 0.0008) [s.x, s.v, s.frame] = [s.to, 0, 0];
    else s.frame = requestAnimationFrame(roll);
    show();
  };
  const go = (to: number, still = false) => {
    const s = m.current;
    s.to = to / 4;
    cancelAnimationFrame(s.frame);
    if (still || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      [s.x, s.v, s.frame] = [s.to, 0, 0];
      show();
    } else [s.last, s.frame] = [0, requestAnimationFrame(roll)];
  };
  useEffect(() => {
    const s = m.current, sized = new ResizeObserver(show);
    sized.observe(row.current!);
    return () => {
      sized.disconnect();
      cancelAnimationFrame(s.frame);
    };
  }, []);
  const let_go = () => {
    const s = m.current;
    if (!s.held) return;
    s.held = null;
    body.current!.classList.remove("held");
    const to = Math.max(0, Math.min(4, Math.round((s.x + s.v * 0.16) * 4)));
    go(to);
    put(to);
  };

  return (
    <div
      className="ovs-row"
      onClick={(e) => {
        if (body.current!.contains(e.target as Node)) return;
        const b = row.current!.getBoundingClientRect(), to = Math.min(4, Math.floor(((e.clientX - b.left) / b.width) * 5)); // a press in a lane sends the car there
        go(to);
        put(to);
      }}
      ref={row}
    >
      <label
        className="ovs-car"
        onClick={(e) => m.current.moved && e.preventDefault()}
        onLostPointerCapture={let_go}
        onPointerCancel={let_go}
        onPointerDown={(e) => {
          const s = m.current;
          if (e.button || s.held) return;
          cancelAnimationFrame(s.frame);
          e.currentTarget.setPointerCapture(e.pointerId);
          [s.v, s.frame, s.moved, s.held] = [0, 0, false, { from: s.x, x: e.clientX, t: e.timeStamp }];
          s.last = e.clientX;
          e.currentTarget.classList.add("held");
        }}
        onPointerMove={(e) => {
          const s = m.current, h = s.held;
          if (!h || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const way = row.current!.clientWidth - e.currentTarget.offsetWidth, x = h.from + (e.clientX - h.x) / way;
          const next = x < 0 ? x * 0.25 : x > 1 ? 1 + (x - 1) * 0.25 : x, dt = Math.max(1, e.timeStamp - h.t) / 1000; // past the wall it only gives a little
          if (Math.abs(e.clientX - h.x) > 4) s.moved = true;
          s.v = s.v * 0.4 + ((next - s.x) / dt) * 0.6;
          s.x = next;
          h.t = e.timeStamp;
          show();
        }}
        onPointerUp={let_go}
        ref={body}
        style={{ left: 0 }}
      >
        <span className="vh">{name}</span>
        <input
          aria-valuetext={steps[at]}
          max={4}
          min={0}
          onChange={(e) => {
            const to = Number(e.target.value);
            go(to, true);
            put(to);
          }}
          type="range"
          value={at}
        />
        <Car kind={car.kind} of={car.of} />
      </label>
    </div>
  );
}
