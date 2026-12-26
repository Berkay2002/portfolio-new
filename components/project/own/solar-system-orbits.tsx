"use client";

import { useEffect, useRef, useState } from "react";

export type OrbitWords = Record<"own" | "mine" | "play" | "pause" | "clear" | "view" | "set" | "lap" | "seconds" | "minutes" | "first", string> & { names: string[] };
export type StepWords = Record<"view" | "play" | "pause" | "set", string> & { names: string[]; says: string[] };

// Everything here is the add-on's (Solar_System.py): the constants, the eight planets' greatest distances and sizes, the speed they start with,
// the step of 300 seconds, speed first and position after, and every hundredth position kept. One second in the page is 60 such positions.
const GM = 6.6743e-11 * 1.9889e30, STEP = 300, KEEP = 100, PACE = 60 * STEP * KEEP, DAY = 86400;
const presets: [number, number, string][] = [[69.8, 2, "#cfc9bf"], [108.9, 3, "#efbd72"], [152.1, 5, "#5fa8e8"], [249.3, 4, "#ea6443"], [816.4, 15, "#dcae74"], [1506.5, 10, "#ecd391"], [3001.4, 6, "#9fe0e0"], [4558.9, 6, "#6d8dff"]];
const lap = (far: number) => 2 * Math.PI * Math.sqrt((far * 1e9) ** 3 / GM);
type Body = { id: string; far: number; size: number; colour: string; x: number; y: number; vx: number; vy: number; path: number[]; next: [number, number]; since: number };

function body(id: string, far: number, size: number, colour: string, turn = 0): Body {
  const v = Math.sqrt(GM / (far * 1e9)), x = far * 1e9 * Math.cos(turn), y = far * 1e9 * Math.sin(turn);
  return { id, far, size, colour, x, y, vx: -v * Math.sin(turn), vy: v * Math.cos(turn), path: [x, y], next: [x, y], since: 0 };
}
// One step of h seconds: gravity changes the speed, and the speed changes the position.
function step(b: Body, h: number) {
  const r = Math.hypot(b.x, b.y), pull = -GM / r ** 3;
  b.vx += h * pull * b.x;
  b.vy += h * pull * b.y;
  b.x += h * b.vx;
  b.y += h * b.vy;
}
// Lets `time` seconds of the solar system pass. The path gets a point for every hundredth step, or for each step when they are long; between two points one goes straight.
function pass(b: Body, time: number, h: number, laps: number) {
  const each = h === STEP ? KEEP : 1, long = h * each, most = 2 * Math.ceil((laps * lap(b.far)) / long);
  b.since += time;
  while (b.since >= long) {
    b.since -= long;
    b.path.push(...b.next);
    if (b.path.length > most + 400) b.path.splice(0, b.path.length - most);
    for (let i = 0; i < each; i++) step(b, h);
    b.next = [b.x, b.y];
  }
}
const start = (b: Body, h: number) => { for (let i = 0; i < (h === STEP ? KEEP : 1); i++) step(b, h); b.next = [b.x, b.y]; return b; };

type Sky = { bodies: Body[]; fit: number; h: number; dots: boolean; rings?: boolean; laps: number; pace: number };
// The canvas and its clock. It stands still when it can't be seen, and with reduced motion until one presses Play.
function useSky(sky: React.RefObject<Sky>) {
  const canvas = useRef<HTMLCanvasElement>(null), view = useRef({ scale: 0, flat: 1, w: 0, h: 0 }), again = useRef<() => void>(undefined), play = useRef<(on: boolean) => void>(undefined);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const c = canvas.current!, g = c.getContext("2d")!, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0, was = 0, seen = false, wants = !calm;
    const draw = () => {
      const w = c.clientWidth, h = c.clientHeight, dpr = Math.min(2, devicePixelRatio), v = view.current, s = sky.current, big = w > 700 ? 1.7 : 1;
      if (!w) return;
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); v.scale = 0; }
      const pad = 20 * big, rx = w / 2 - pad, ry = Math.min(rx, h / 2 - pad), want = rx / (Math.max(s.fit, ...s.bodies.map((b) => b.far * 1.03)) * 1e9);
      v.scale = v.scale && frame ? v.scale + (want - v.scale) * 0.06 : want;
      Object.assign(v, { flat: ry / rx, w, h });
      const near = Math.sqrt(Math.min(1, v.scale / (rx / (s.fit * 1e9)))), at = (x: number, y: number) => [w / 2 + x * v.scale, h / 2 - y * v.scale * v.flat] as const;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      g.fillStyle = "#fff";
      for (let i = 1; i < 110; i++) { const any = (k: number) => Math.abs(Math.sin(i * k) * 43758.5453) % 1; g.globalAlpha = 0.25 + any(3.7) * 0.6; g.beginPath(); g.arc(any(12.9898) * w, any(78.233) * h, i % 9 ? 0.9 : 1.7, 0, 7); g.fill(); }
      g.lineJoin = g.lineCap = "round";
      const now = s.bodies.map((b) => {
        const u = b.since / (s.h * (s.h === STEP ? KEEP : 1)), [ax, ay] = b.path.slice(-2) as [number, number];
        return at(ax + (b.next[0] - ax) * u, ay + (b.next[1] - ay) * u);
      });
      if (!s.dots && s.rings) s.bodies.forEach((b) => { const r = b.far * 1e9 * v.scale; g.strokeStyle = "#fff"; g.globalAlpha = 0.2; g.lineWidth = 1; g.beginPath(); g.ellipse(w / 2, h / 2, r, r * v.flat, 0, 0, 7); g.stroke(); });
      s.bodies.forEach((b, i) => {
        g.strokeStyle = b.colour; g.globalAlpha = 0.8; g.lineWidth = s.dots ? 3 * big : 2.2 * big; g.beginPath();
        for (let k = 0; k < b.path.length; k += 2) g.lineTo(...at(b.path[k]!, b.path[k + 1]!));
        g.lineTo(...now[i]!); g.stroke();
        if (!s.dots) return;
        g.globalAlpha = 1; g.fillStyle = "#fff";
        for (let k = 0; k < b.path.length; k += 2) { g.beginPath(); g.arc(...at(b.path[k]!, b.path[k + 1]!), 3.4 * big, 0, 7); g.fill(); }
      });
      g.globalAlpha = 1;
      const sun = () => {
        const r = 31 * big * near, glow = g.createRadialGradient(w / 2, h / 2, r * 0.9, w / 2, h / 2, r * 2.6);
        glow.addColorStop(0, "rgba(255,201,74,.55)"); glow.addColorStop(1, "rgba(255,201,74,0)");
        g.fillStyle = glow; g.beginPath(); g.arc(w / 2, h / 2, r * 2.6, 0, 7); g.fill();
        g.fillStyle = "#ffc94a"; g.beginPath(); g.arc(w / 2, h / 2, r, 0, 7); g.fill();
      };
      const planet = (i: number) => {
        const b = s.bodies[i]!, [x, y] = now[i]!, r = (5 + b.size * 0.85) * big * Math.max(0.6, near), away = Math.atan2(y - h / 2, x - w / 2);
        if (b.id === "5") { g.strokeStyle = "#cbb06a"; g.lineWidth = r * 0.3; g.beginPath(); g.ellipse(x, y, r * 2, r * 0.7, -0.3, 0, 7); g.stroke(); }
        g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip();
        g.fillStyle = b.colour; g.fillRect(x - r, y - r, 2 * r, 2 * r);
        if (b.id === "4") { g.fillStyle = "#a9743f"; g.fillRect(x - r, y - r * 0.45, 2 * r, r * 0.26); g.fillRect(x - r, y + r * 0.2, 2 * r, r * 0.3); }
        g.fillStyle = "rgba(8,12,40,.62)"; g.beginPath(); g.arc(x + Math.cos(away) * r * 1.15, y + Math.sin(away) * r * 1.15, r * 1.25, 0, 7); g.fill(); g.restore();
      };
      const back = now.map(([, y]) => y < h / 2);
      back.forEach((b, i) => b && planet(i)); sun(); back.forEach((b, i) => !b && planet(i));
    };
    const tick = (t: number) => {
      const s = sky.current, time = Math.min(0.05, (t - was) / 1000) * s.pace;
      was = t;
      s.bodies.forEach((b) => pass(b, time, s.h, s.laps));
      draw();
      frame = requestAnimationFrame(tick);
    };
    const go = () => {
      cancelAnimationFrame(frame); frame = 0;
      if (seen && wants) { was = performance.now(); frame = requestAnimationFrame(tick); }
      setOn(wants);
    };
    again.current = () => { if (!frame) draw(); };
    play.current = (v) => { wants = v; go(); };
    if (calm) sky.current.bodies.forEach((b) => pass(b, lap(b.far) * 0.8, sky.current.h, sky.current.laps));
    draw();
    const io = new IntersectionObserver(([e]) => { seen = e!.isIntersecting; go(); }, { threshold: 0.35 }), ro = new ResizeObserver(() => { if (!frame) draw(); });
    io.observe(c); ro.observe(c);
    return () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(frame); };
  }, [sky]);
  return { canvas, view, on, again: () => again.current?.(), play: (v: boolean) => play.current?.(v) };
}
const preset = (i: number) => start(body(String(i), ...presets[i]!), STEP);

// A system of one's own: the add-on's eight planets, and one's own anywhere around the sun.
export function Orbits({ t, children }: { t: OrbitWords; children: React.ReactNode }) {
  const sky = useRef<Sky>(null as unknown as Sky), mine = useRef(0);
  sky.current ??= { bodies: [0, 1, 2, 3].map(preset), fit: 262, h: STEP, dots: false, rings: true, laps: 1, pace: PACE };
  const { canvas, view, on, again, play } = useSky(sky), [ids, setIds] = useState(["0", "1", "2", "3"]), [said, setSaid] = useState("");
  const change = (bodies: Body[], added?: [string, number]) => {
    sky.current.bodies = bodies;
    setIds(bodies.map((b) => b.id));
    if (added) { const s = lap(added[1]) / PACE; setSaid(t.lap.replace("{name}", added[0]).replace("{time}", s < 100 ? t.seconds.replace("{n}", String(Math.round(s))) : t.minutes.replace("{n}", String(Math.round(s / 60))))); } else setSaid("");
    again();
  };
  const own = (far: number, turn: number) => {
    const n = mine.current++, all = sky.current.bodies, old = all.filter((b) => b.id.startsWith("own")), kept = old.length > 11 ? all.filter((b) => b !== old[0]) : all;
    change([...kept, start(body(`own${n}`, far, 3 + ((n * 3) % 5), `hsl(${(n * 137 + 320) % 360} 80% 72%)`, turn), STEP)], [t.mine, far]);
  };
  return (
    <div className="sly-sky">
      <canvas aria-label={t.view} onClick={(e) => {
        const { scale, flat, w, h } = view.current, b = e.currentTarget.getBoundingClientRect(), x = (e.clientX - b.left - w / 2) / scale, y = (b.top + h / 2 - e.clientY) / scale / flat;
        own(Math.max(46, Math.hypot(x, y) / 1e9), Math.atan2(y, x));
      }} ref={canvas} role="img" />
      <div className="sly-panel">
        <div>{children}<p className="sly-lap" role="status">{said || t.first}</p></div>
        <div className="sly-buttons">
          <button className="sly-play" onClick={() => play(!on)} type="button">{on ? t.pause : t.play}</button>
          <div aria-label={t.set} role="group">
            {t.names.map((name, i) => {
              const there = ids.includes(String(i)), [far, , colour] = presets[i]!;
              return <button aria-pressed={there} key={name} onClick={() => change(there ? sky.current.bodies.filter((b) => b.id !== String(i)) : [...sky.current.bodies, preset(i)], there ? undefined : [name, far])} type="button"><i style={{ background: colour }} />{name}</button>;
            })}
          </div>
          <button onClick={() => own(60 + ((mine.current * 83) % 190), mine.current * 2.4)} type="button">{t.own}</button>
          <button disabled={!ids.length} onClick={() => change([])} type="button">{t.clear}</button>
        </div>
      </div>
    </div>
  );
}

// The same planet with steps of four lengths. The last is the add-on's own.
export function Steps({ t, children }: { t: StepWords; children: React.ReactNode }) {
  const lengths = [30 * DAY, 10 * DAY, DAY, STEP], earth = (h: number) => start(body("2", 152.1, 5, "#5fa8e8"), h);
  const sky = useRef<Sky>(null as unknown as Sky), [at, setAt] = useState(0);
  sky.current ??= { bodies: [earth(lengths[0]!)], fit: 216, h: lengths[0]!, dots: true, laps: 2.2, pace: 4.2e6 };
  const { canvas, on, again, play } = useSky(sky);
  return (
    <div className="sly-steps">
      <div className="sly-told">{children}</div>
      <canvas aria-label={t.view} ref={canvas} role="img" />
      <div className="sly-lengths">
        <div aria-label={t.set} className="sly-buttons" role="group">
          {t.names.map((name, i) => <button aria-pressed={i === at} key={name} onClick={() => { const h = lengths[i]!; Object.assign(sky.current, { h, dots: i < 2, bodies: [earth(h)] }); if (!on) pass(sky.current.bodies[0]!, lap(152.1) * 1.4, h, 2.2); setAt(i); again(); }} type="button">{name}</button>)}
        </div>
        <p role="status">{t.says[at]}</p>
        <div className="sly-buttons"><button className="sly-play" onClick={() => play(!on)} type="button">{on ? t.pause : t.play}</button></div>
      </div>
    </div>
  );
}
