"use client";

import { useEffect, useRef, useState } from "react";
import { height } from "./voxel-land";

// The walk: scrolling goes forward over the land, and what comes into sight has to be built first, in pieces of 16 by 16 blocks as in the game.
// "more": other threads have the pieces ready and at most four are put in place at a time, while the picture goes on moving.
// "one": nothing else happens until a piece is done, so the picture stands still and then jumps. Only this picture; the page itself never waits.
const N = 16, FROM = [352, 288] as const; // where the walk begins, in blocks
const TOPS = ["#64a042", "#6aa847", "#70ae4c", "#67a444"], LEFT = ["#86603a", "#5f8a3a", "#6b6f74"], RIGHT = ["#5d3f25", "#4a7230", "#4c4f53"];
type Piece = { at: number; art: HTMLCanvasElement; x: number; y: number };

// One finished piece: every block that can be seen, from the far corner to the near one. `a` is half a block's width on the screen, `v` a block's height.
function build(cx: number, cz: number, a: number, v: number): Omit<Piece, "at"> {
  const w = N + 1, x0 = cx * N + FROM[0], z0 = cz * N + FROM[1], h = Array.from({ length: w * w }, (_, i) => height(x0 + (i % w), z0 + Math.floor(i / w)));
  let top = Infinity, end = -Infinity;
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
    const i = z * w + x, y = ((x + z) * a) / 2 - h[i]! * v;
    top = Math.min(top, y); end = Math.max(end, y + a + Math.max(0, h[i]! - Math.min(h[i + 1]!, h[i + w]!)) * v);
  }
  const art = document.createElement("canvas");
  art.width = 2 * N * a + 2; art.height = Math.ceil(end - top) + 2;
  const g = art.getContext("2d")!;
  g.translate(N * a + 1, 1 - top);
  const face = (fill: string, ...p: number[]) => {
    g.fillStyle = g.strokeStyle = fill; g.beginPath(); g.moveTo(p[0]!, p[1]!);
    for (let i = 2; i < p.length; i += 2) g.lineTo(p[i]!, p[i + 1]!);
    g.closePath(); g.fill(); g.stroke();
  };
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
    const i = z * w + x, sx = (x - z) * a, sy = ((x + z) * a) / 2 - h[i]! * v, half = a / 2;
    const wall = (dx: number, down: number, [dirt, grass, stone]: string[]) => {
      if (down <= 0) return;
      const part = (fill: string, from: number, to: number) => face(fill, sx, sy + a + from, sx + dx, sy + half + from, sx + dx, sy + half + to, sx, sy + a + to);
      part(dirt!, 0, Math.min(down, 4) * v);
      if (down > 4) part(stone!, 4 * v, down * v);
      part(grass!, 0, v * 0.35);
    };
    wall(-a, h[i]! - h[i + w]!, LEFT); wall(a, h[i]! - h[i + 1]!, RIGHT);
    face(TOPS[(Math.imul(x0 + x, 73856093) ^ Math.imul(z0 + z, 19349663)) >>> 30]!, sx, sy, sx + a, sy + half, sx, sy + a, sx - a, sy + half);
  }
  return { art, x: (cx - cz) * N * a - N * a - 1, y: ((cx + cz) * N * a) / 2 + top - 1 };
}

type Props = { title: React.ReactNode; problem: React.ReactNode; choice: React.ReactNode; one: string; more: string; from: string; slow: string };
export function Walk({ title, problem, choice, one, more, from, slow }: Props) {
  const [way, setWay] = useState<"one" | "more">("more");
  const stage = useRef<HTMLDivElement>(null), land = useRef<HTMLCanvasElement>(null), hand = useRef({ way, go: 0 }); // go: rows walked by a press
  useEffect(() => { hand.current.way = way; }, [way]);

  useEffect(() => {
    const el = land.current!, g = el.getContext("2d")!, still = matchMedia("(prefers-reduced-motion: reduce)");
    let W = 0, H = 0, a = 0, v = 0, far = 0, walked = 0, steps = 0, next = 0, frame = 0, wait = 0, seen = false, whole = false, stuck = 0, dirty = true;
    const pieces = new Map<string, Piece>(), tops = new Map<number, number>();
    const size = () => {
      const dpr = Math.min(2, devicePixelRatio || 1), box = el.getBoundingClientRect(), w = Math.round(el.clientWidth * dpr), h = Math.round(el.clientHeight * dpr);
      if (!box.width || (w === W && h === H)) return;
      const wide = w !== W;
      el.width = W = w; el.height = H = h; dirty = true;
      if (wide) { a = 2 * Math.round((Math.max(5.2, Math.min(8, el.clientWidth / 190)) * dpr) / 2); v = Math.round(a * 1.1); pieces.clear(); tops.clear(); whole = false; }
      far = Math.round(parseFloat(getComputedStyle(el).getPropertyValue("--far")) * dpr);
      if (seen) draw(performance.now());
    };
    const row = () => N * (a / 2); // a row of pieces is this far from the next, in dots
    // Rows count down as one walks: the row at the far edge of the land right now.
    const edge = () => -Math.floor(walked), across = () => Math.ceil(W / 2 / (N * a)) + 1;
    // One's eyes rise with the land, so that no hill at the far edge comes up into the words: the highest block of the rows there, evened out.
    const top = (r: number) => {
      if (!tops.has(r)) { let m = 0; for (let c = -across(); c <= across(); c++) if (((r + c) & 1) === 0) for (let i = 0; i < 16; i++) m = Math.max(m, height(((r + c) / 2) * N + FROM[0] + (i % 4) * 5, ((r - c) / 2) * N + FROM[1] + (i >> 2) * 5)); tops.set(r, m); }
      return tops.get(r)!;
    };
    const over = (r: number) => { let sum = 0; for (let i = -1; i < 2; i++) sum += Math.max(...[-2, -1, 0, 1, 2].map((j) => top(r + i + j))); return sum / 3; };
    const y0 = () => { const r = edge(), part = walked - Math.floor(walked); return far + (over(r) * (1 - part) + over(r - 1) * part) * v + walked * row(); };
    const wanted = () => {
      const out: [number, number][] = [], first = edge(), end = first + Math.ceil((H - far) / row()) + 4, wide = across();
      for (let r = first; r <= end; r++) for (let c = -wide; c <= wide; c++) if (((r + c) & 1) === 0 && !pieces.has(`${(r + c) / 2},${(r - c) / 2}`)) out.push([(r + c) / 2, (r - c) / 2]);
      return out;
    };
    const put = ([x, z]: [number, number], at: number) => { pieces.set(`${x},${z}`, { at, ...build(x, z, a, v) }); dirty = true; };
    const draw = (now: number) => {
      const list = wanted();
      if (still.matches || !whole) for (const p of list) put(p, -1e9); // what is there when one arrives
      whole = true;
      g.clearRect(0, 0, W, H);
      const near = edge() + Math.ceil((H - far) / row()) + 9, up = y0();
      const all = [...pieces.entries()].map(([k, p]) => { const [x, z] = k.split(",").map(Number); return { k, p, r: x! + z! }; }).sort((m, n) => m.r - n.r);
      dirty = false;
      for (const { k, p, r } of all) {
        if (r > near) { pieces.delete(k); continue; }
        const t = Math.min(1, (now - p.at) / 460), rise = 1 - (1 - t) ** 4;
        if (t < 1) dirty = true;
        g.globalAlpha = Math.min(1, t * 3);
        g.drawImage(p.art, W / 2 + p.x, Math.round(up + p.y + (1 - rise) * 9 * v));
      }
      g.globalAlpha = 1;
    };
    const target = () => {
      const box = stage.current!.getBoundingClientRect(), room = Math.max(1, box.height - innerHeight);
      return still.matches ? 0 : Math.max(0, Math.min(1.25, -box.top / room + 0.25)) * 13 + steps;
    };
    const tick = (now: number) => {
      frame = seen ? requestAnimationFrame(tick) : 0;
      if (hand.current.go > 0) { const d = Math.min(hand.current.go, 0.03); hand.current.go -= d; steps += d; }
      const to = target(), missing = () => wanted();
      if (hand.current.way === "one") {
        if (now < next) return;
        const list = missing();
        if (list.length) { put(list[0]!, -1e9); next = now + 90; stuck = 1; return draw(now); } // building: nothing moves
        if (stuck || Math.abs(to - walked) > 0.004) { stuck = 0; walked = stepped(walked, to); draw(now); }
        return;
      }
      if (Math.abs(to - walked) > 0.004) { walked += (to - walked) * 0.1; dirty = true; }
      if (now > next) {
        const list = missing();
        if (list.length) { list.slice(0, 4 * Math.max(1, el.clientWidth / 2560)).forEach((p, i) => put(p, now + i * 45)); next = now + Math.max(70, 260 - list.length * 5); }
      }
      if (dirty) draw(now);
    };
    // With one thread one moves freely until a new row comes into sight, and has to wait there.
    const stepped = (from: number, to: number) => (to > from ? Math.min(to, Math.floor(from) + 1.001) : to);
    // The first land is some hundred pieces. It is built while one is still a screen away, one piece at a time, so the page never waits for it.
    const ahead = () => {
      wait = 0;
      const piece = seen || !W ? undefined : wanted()[0];
      if (piece) { put(piece, -1e9); wait = window.setTimeout(ahead, 8); }
    };
    const near = new IntersectionObserver(([x]) => { if (x!.isIntersecting && !wait) ahead(); }, { rootMargin: "100% 0px" });
    const io = new IntersectionObserver(([x]) => { seen = x!.isIntersecting; if (seen && !frame) { size(); draw(performance.now()); frame = requestAnimationFrame(tick); } }), ro = new ResizeObserver(size);
    ro.observe(el); io.observe(el); near.observe(el);
    return () => { io.disconnect(); near.disconnect(); ro.disconnect(); cancelAnimationFrame(frame); clearTimeout(wait); };
  }, []);

  const pick = (w: "one" | "more") => { setWay(w); hand.current.go = 5; };
  const choose = (w: "one" | "more", name: string, text: React.ReactNode) => (
    <div className="vxlc-way"><label><input checked={way === w} name="vxlc" onChange={() => pick(w)} type="radio" /><b>{name}</b></label>{text}</div>
  );
  return (
    <div className="vxlc-stage" ref={stage}>
      <div className="vxlc-pin">
        <div className="vxlc-said">{title}<fieldset>{choose("one", one, problem)}{choose("more", more, choice)}</fieldset><p className="vxlc-slow">{from} <span>{slow}</span></p></div>
        <canvas aria-hidden="true" ref={land} />
      </div>
    </div>
  );
}
