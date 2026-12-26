"use client";

import { useEffect, useRef, useState } from "react";
import { along, CARS, onLine, onRoad, RATE, right, stepAt, STEPS } from "./formula-run";

const RED = "#e10600", ROAD = "#25282b", HALF = 7, YOU = 0;
const PIVOT = 0.4; // how far down the screen your car drives
// The pieces of road on the page, and how far along each begins. One that says "on" goes on where the one before it ended.
function parts(root: Element, k: number) {
  let end = 0;
  return [...root.querySelectorAll<HTMLElement>("[data-from]")].map((el) => { const from = el.dataset.from === "on" ? end : Number(el.dataset.from); end = from + el.offsetHeight / k; return { el, from }; });
}
// One metre of road in pixels, as the style sheet has it.
const metre = (canvas: Element) => parseFloat(getComputedStyle(canvas).scrollMarginTop);
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// An open-wheel car from above, in metres, driving to the right.
function shapes() {
  const wheels = new Path2D(), body = new Path2D(), wings = new Path2D(), seat = new Path2D();
  for (const y of [-0.82, 0.82]) { wheels.rect(1.58, y - 0.16, 0.72, 0.32); wheels.rect(-2.02, y - 0.2, 0.72, 0.4); }
  body.moveTo(2.62, -0.1); body.lineTo(1.3, -0.27); body.lineTo(0.75, -0.34); body.quadraticCurveTo(0.6, -0.74, 0.25, -0.74); body.lineTo(-0.7, -0.7); body.lineTo(-1.6, -0.26); body.lineTo(-2.4, -0.2);
  body.lineTo(-2.4, 0.2); body.lineTo(-1.6, 0.26); body.lineTo(-0.7, 0.7); body.lineTo(0.25, 0.74); body.quadraticCurveTo(0.6, 0.74, 0.75, 0.34); body.lineTo(1.3, 0.27); body.lineTo(2.62, 0.1); body.closePath();
  wings.rect(2.22, -0.96, 0.4, 1.92); wings.rect(-2.66, -0.6, 0.42, 1.2);
  seat.roundRect(0, -0.2, 0.74, 0.4, 0.2);
  return { wheels, body, wings, seat };
}

// The road lies still behind the words and is drawn where the page has come to: a pixel of the page is a pixel of the road, so the words stand on it.
export function Road({ children }: { children: React.ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = canvas.current!, g = c.getContext("2d")!, car = shapes(), still = calm(), place = still ? onLine : onRoad, root = c.parentElement!;
    let frame = 0, w = 0, h = 0, k = 1, all: ReturnType<typeof parts> = [];
    const quad = (path: Path2D, a: number, b: number, l: number, r: number) => [[a, l], [b, l], [b, r], [a, r]].forEach(([s, y], i) => { const p = place(s!, y!); if (i) path.lineTo(p.x, p.y); else path.moveTo(p.x, p.y); });
    const line = (path: Path2D, n: number, step: number, half: number) => { const s = along(n, step), y = right(n, step), a = place(s, y - half), b = place(s, y + half); path.moveTo(a.x, a.y); path.lineTo(b.x, b.y); };

    function part({ el, from: at }: (typeof all)[number], top: number, bottom: number) {
      const y = h * PIVOT, here = at + (y - top) / k, back = here - y / k - 3, ahead = here + (h - y) / k + 3, tall = (bottom - top) / k;
      const now = stepAt(YOU, still ? at + tall * 0.8 : here);
      // The screen is turned so that the road it shows comes in at the top and goes out at the bottom.
      const a = place(back), b = place(ahead), turn = Math.atan2(b.y - a.y, b.x - a.x), p = place(here), off = (s: number) => { const q = place(s); return -(q.x - p.x) * Math.sin(turn) + (q.y - p.y) * Math.cos(turn); };
      const sides = [0, 0.25, 0.5, 0.75, 1].map((t) => off(back + (ahead - back) * t)), side = (Math.min(...sides) + Math.max(...sides)) / 2;
      g.save();
      g.beginPath(); g.rect(0, Math.round(top), w, Math.round(bottom) - Math.round(top)); g.clip(); // whole pixels, so that no seam shows between two pieces
      g.fillStyle = RED; g.fillRect(0, 0, w, h);
      g.translate(w / 2 + side * k, y); g.scale(k, k); g.rotate(Math.PI / 2 - turn); g.translate(-p.x, -p.y);

      const road = new Path2D(), white = new Path2D(), thin = new Path2D(), wide = new Path2D(), start = Math.floor(back / 2) * 2;
      for (let s = start; s < ahead; s += 2) {
        quad(road, s, s + 2.05, -HALF, HALF);
        for (const e of [-1, 1]) { quad(white, s, s + 1, e * 7.05, e * 7.95); quad(white, s, s + 2.05, e * 6.65, e * 6.8); }
      }
      if (back < 1) {
        quad(white, 2.9, 3.5, -6.65, 6.65);
        for (let n = 0; n < CARS; n++) { const s = along(n, 0) + 3.1, y = right(n, 0); quad(white, s, s + 0.12, y - 1.3, y + 1.3); for (const e of [-1.3, 1.18]) quad(white, s - 0.8, s, y + e, y + e + 0.12); }
      }
      g.fillStyle = ROAD; g.fill(road);
      g.fillStyle = "#fff"; g.fill(white);
      if (back < -46) for (let n = 0; n < 5; n++) { const q = place(-47.5, (2 - n) * 1.9), lit = here < along(YOU, 0) - 0.4 && here > -57 + n * 2.6; g.fillStyle = lit ? RED : "#0f1113"; g.beginPath(); g.arc(q.x, q.y, 0.66, 0, 7); g.fill(); }

      const lines = el.dataset.lines; // whose calculations are drawn: yours, or everybody's
      if (lines) for (let n = 0; n < (lines === "all" ? CARS : 1); n++) for (let i = Math.ceil(stepAt(n, n === YOU ? back : Math.max(back, at + 6))); i <= Math.min(now, STEPS); i++) { if (along(n, i) > ahead) break; if (i % 8) line(thin, n, i, 0.62); else line(wide, n, i, 1.3); }
      g.strokeStyle = RED; g.lineWidth = Math.max(0.036, 1 / k); g.stroke(thin); g.lineWidth *= 2; g.stroke(wide);

      for (let n = CARS - 1; n >= 0; n--) {
        const s = along(n, now), y = right(n, now); if (s < back - 1 || s > ahead + 1) continue;
        const q = place(s, y), lean = Math.atan2(right(n, now + 6) - right(n, now - 6), Math.max(0.5, along(n, now + 6) - along(n, now - 6)));
        g.save(); g.translate(q.x, q.y); g.rotate(q.a + lean);
        g.fillStyle = "#0c0d0f"; g.fill(car.wheels);
        g.fillStyle = n === YOU ? "#8e0803" : "#4a4f54"; g.fill(car.wings);
        g.fillStyle = n === YOU ? RED : "#6a7076"; g.fill(car.body);
        g.fillStyle = "#0c0d0f"; g.fill(car.seat);
        g.restore();
      }
      g.restore();
    }
    const show = () => {
      frame = 0;
      const top = c.getBoundingClientRect().top;
      if (top > innerHeight || top < -h) return;
      const d = Math.min(2, devicePixelRatio);
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
      for (const p of all) { const r = p.el.getBoundingClientRect(); if (r.bottom > top && r.top < top + h) part(p, r.top - top, r.bottom - top); }
    };
    const ask = () => void (frame ||= requestAnimationFrame(show));
    const size = () => { w = c.clientWidth; h = c.clientHeight; k = metre(c); all = parts(root, k); const d = Math.min(2, devicePixelRatio); c.width = w * d; c.height = h * d; show(); };
    const seen = new ResizeObserver(size);
    seen.observe(c); seen.observe(root); // the words may need more room than they had
    addEventListener("scroll", ask, { passive: true });
    return () => { seen.disconnect(); cancelAnimationFrame(frame); removeEventListener("scroll", ask); };
  }, []);
  return <div className="own frm"><canvas aria-hidden="true" ref={canvas} />{children}</div>;
}

// How long the car needs for the road on this page, and the page at that speed.
export function Drive({ say, go, lang }: { say: string; go: string; lang: "en" | "sv" }) {
  const [time, setTime] = useState<number>(), here = useRef<HTMLDivElement>(null), stop = useRef<() => void>(undefined);
  const road = () => { const c = here.current!.closest(".frm")!.querySelector("canvas")!; const k = metre(c); return { k, high: c.clientHeight * PIVOT, all: parts(c.parentElement!, k) }; };
  useEffect(() => {
    const count = () => { const { k, all } = road(); setTime(all.reduce((n, { el, from }) => n + stepAt(YOU, from + el.offsetHeight / k) - stepAt(YOU, from), 0) / RATE); };
    count();
    addEventListener("resize", count);
    return () => { removeEventListener("resize", count); stop.current?.(); };
  }, []);

  function drive() {
    const { k, high, all } = road(), end = scrollY, tops = all.map(({ el }) => el.getBoundingClientRect().top + scrollY - high), given = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    let y = tops[0]! + (along(YOU, 0) - all[0]!.from) * k, speed = 0, last = 0, frame = 0, wait = 0.9;
    const done = () => { cancelAnimationFrame(frame); given.forEach((e) => removeEventListener(e, done)); };
    const next = (t: number) => {
      const s = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
      if (wait > 0) wait -= s;
      else {
        const n = tops.findIndex((top, i) => y >= top && y < top + all[i]!.el.offsetHeight), before = y;
        if (n < 0) y += speed * s; // over the pictures at the speed it had
        else { const at = all[n]!.from; y = tops[n]! + (along(YOU, stepAt(YOU, at + (y - tops[n]!) / k) + s * RATE) - at) * k; if (s) speed = (y - before) / s; }
      }
      scrollTo({ top: Math.min(y, end), behavior: "instant" });
      if (y < end) frame = requestAnimationFrame(next); else done();
    };
    stop.current?.(); stop.current = done;
    given.forEach((e) => addEventListener(e, done, { passive: true }));
    frame = requestAnimationFrame(next);
  }
  return (
    <div className="frm-drive" ref={here} style={time ? undefined : { visibility: "hidden" }}>
      <p>{say.replace("{s}", String(Math.round(time ?? 10))).replace("{n}", Math.round((time ?? 10) * RATE).toLocaleString(lang === "sv" ? "sv-SE" : "en-GB"))}</p>
      <button onClick={drive} type="button">{go}</button>
    </div>
  );
}
