"use client";

import { useEffect, useRef, useState } from "react";

export type WallWords = { label: string; all: string; none: string; left: string; gone: string; done: string; dead: string; sources: [string, string, string]; guide: string };
const say = (s: string, n: Record<string, number>, lang: string) => s.replace(/\{(\w+)\}/g, (_, k: string) => n[k]!.toLocaleString(lang === "sv" ? "sv-SE" : "en-GB"));

const LINE = 0.86; // how far down a wide screen the check stands: the page is scrolled through it. On a phone it is the upper edge of the count
const lit = ["#33246d", "#a18df5", "#d3c9ff", "#ffffff"]; // by the sources a channel kept: the more it has in reserve, the brighter
const waiting = "#6a53cf", fallen = "#5a45b4", chosen = "#ffdf91";

const columns = (el: Element) => Number(getComputedStyle(el).getPropertyValue("--cols"));

// Every channel of one day's check, a square each. The ones without a working stream go out where the check passes and end in a heap.
export function Wall({ wall, names, lang, t, children }: { wall: string; names: string; lang: string; t: WallWords; children: React.ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const count = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const pick = useRef<(i: number) => void>(() => {});
  const [spot, setSpot] = useState<{ i: number; x: number; y: number }>(); // the chosen square, and where it is in hundredths of the wall
  const [list, setList] = useState<string[]>();
  const [seen, setSeen] = useState([0, 0]); // checked, gone

  useEffect(() => {
    const el = canvas.current!, g = el.getContext("2d");
    if (!g) return;
    const kept = [...wall].map((c) => Number(c) % 4), n = kept.length;
    const dead = kept.flatMap((k, i) => (k ? [] : [i]));
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let W = 0, H = 0, cols = 34, pw = 0, ph = 0, line = -1, now = -1, frame = 0, last = 0, near = false;
    let lies: { x: number; y: number; turn: number }[] = [];
    const down = new Float32Array(dead.length); // 0 in its place, 1 in the heap

    // Where each one ends: on whatever lies lowest near the place under it.
    function heap() {
      const bin = pw / 2, tops = new Array<number>(Math.ceil(W / bin)).fill(0);
      let seed = 7;
      const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      lies = dead.map((i) => {
        let best = 0, low = Infinity;
        for (let k = 0; k < 6; k++) {
          const b = Math.max(0, Math.min(tops.length - 2, Math.round((i % cols) * 2 + (random() - 0.5) * cols * 0.5)));
          const top = Math.max(tops[b]!, tops[b + 1]!);
          if (top < low) [low, best] = [top, b];
        }
        tops[best] = tops[best + 1] = low + ph * 0.78;
        return { x: (best + 1) * bin, y: H - low - ph * 0.5, turn: (random() - 0.5) * 1.5 };
      });
    }
    function size() {
      const box = el.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio);
      if (!box.width || (box.width === W && box.height === H)) return;
      [W, H] = [box.width, box.height];
      cols = columns(el);
      pw = W / cols;
      ph = pw * 0.75;
      el.width = W * dpr;
      el.height = H * dpr;
      g!.setTransform(dpr, 0, 0, dpr, 0, 0);
      heap();
      wake();
    }
    const box = (x: number, y: number, k = 1) => g!.roundRect(x - pw * 0.41 * k, y - ph * 0.39 * k, pw * 0.82 * k, ph * 0.78 * k, pw * 0.16 * k);
    function draw() {
      g!.clearRect(0, 0, W, H);
      const row = Math.floor(line / ph + 0.5);
      const of = (i: number) => (Math.floor(i / cols) < row ? lit[kept[i]!]! : waiting);
      for (const c of [...lit, waiting]) {
        g!.fillStyle = c;
        g!.beginPath();
        for (let i = 0; i < n; i++) if (of(i) === c) box(((i % cols) + 0.5) * pw, (Math.floor(i / cols) + 0.5) * ph);
        g!.fill();
      }
      g!.fillStyle = fallen;
      g!.strokeStyle = "#22184b"; // so that it is seen in front of the others
      g!.lineWidth = pw * 0.3;
      dead.forEach((i, k) => {
        const p = down[k]!;
        if (!p) return;
        const to = lies[k]!, x = ((i % cols) + 0.5) * pw, y = (Math.floor(i / cols) + 0.5) * ph;
        g!.save();
        g!.translate(x + (to.x - x) * p, y + (to.y - y) * p * p);
        g!.rotate(to.turn * p);
        g!.beginPath();
        box(0, 0);
        if (p < 1) g!.stroke();
        g!.fill();
        g!.restore();
      });
      if (line > 0 && line < (n / cols) * ph) {
        g!.fillStyle = chosen;
        g!.fillRect(0, line - 1.5, W, 3);
      }
      if (now >= 0) {
        g!.fillStyle = chosen;
        g!.strokeStyle = "#22184b";
        g!.lineWidth = pw * 0.22;
        g!.beginPath();
        box(Math.min(W - pw * 1.1, Math.max(pw * 1.1, ((now % cols) + 0.5) * pw)), Math.max(ph * 1.1, (Math.floor(now / cols) + 0.5) * ph), 2.5);
        g!.stroke();
        g!.fill();
      }
    }
    function tick(time: number) {
      const dt = Math.min(48, last ? time - last : 16), high = (n / cols) * ph;
      last = time;
      const stands = getComputedStyle(count.current!).position === "sticky" ? count.current!.getBoundingClientRect().top : innerHeight * LINE;
      const to = Math.max(0, Math.min(high, stands - el.getBoundingClientRect().top));
      const step = calm.matches || line < 0 ? high : dt * 1.7;
      const next = line + Math.max(-step, Math.min(step, to - Math.max(line, 0)));
      let busy = next !== to;
      if (next !== line) {
        line = Math.max(0, next);
        const row = Math.floor(line / ph + 0.5), checked = Math.min(n, row * cols);
        setSeen((s) => (s[0] === checked ? s : [checked, dead.filter((i) => i < checked).length]));
      }
      const row = Math.floor(line / ph + 0.5);
      dead.forEach((i, k) => {
        const end = Math.floor(i / cols) < row ? 1 : 0;
        if (down[k] === end) return;
        const far = Math.sqrt(Math.max(1, lies[k]!.y - (Math.floor(i / cols) + 0.5) * ph)) * 34; // the time it takes to fall that far
        down[k] = calm.matches ? end : Math.max(0, Math.min(1, down[k]! + (end ? dt : -dt * 1.8) / far));
        if (down[k] !== end) busy = true;
      });
      draw();
      frame = near && busy ? requestAnimationFrame(tick) : 0;
      if (!frame) last = 0;
    }
    function wake() {
      if (near && W && !frame) frame = requestAnimationFrame(tick);
    }
    pick.current = (i) => {
      now = i;
      wake();
    };
    const sized = new ResizeObserver(size);
    sized.observe(el);
    const seen = new IntersectionObserver(
      ([e]) => {
        near = e!.isIntersecting;
        if (!near) return;
        fetch(names).then((r) => r.json()).then(setList, () => {});
        wake();
      },
      { rootMargin: "300px" },
    );
    seen.observe(el);
    addEventListener("scroll", wake, { passive: true });
    return () => {
      sized.disconnect();
      seen.disconnect();
      removeEventListener("scroll", wake);
      cancelAnimationFrame(frame);
    };
  }, [wall, names]);

  const show = (i: number) => {
    const el = canvas.current!, n = columns(el), w = el.clientWidth / n;
    setSpot(i < 0 ? undefined : { i, x: ((i % n) + 0.5) * (100 / n), y: ((Math.floor(i / n) * w * 0.75) / el.clientHeight) * 100 });
    pick.current(i);
    if (i >= 0) range.current!.value = String(i);
  };
  const place = (e: React.PointerEvent) => {
    const b = canvas.current!.getBoundingClientRect(), n = columns(canvas.current!), w = b.width / n;
    const x = Math.max(0, Math.min(n - 1, Math.floor((e.clientX - b.left) / w))), y = Math.floor((e.clientY - b.top) / (w * 0.75));
    return y >= 0 && y < wall.length / n ? y * n + x : -1;
  };
  const from = useRef<{ x: number; y: number; on: boolean } | null>(null);
  const about = (i: number) => {
    const c = Number(wall[i]);
    return c % 4 ? `${t.sources[(c % 4) - 1]}${c > 3 ? ` ${t.guide}` : ""}` : t.dead;
  };
  const [checked, gone] = seen, all = wall.length;

  return (
    <div className="ftv-wall">
      {children}
      <div className="ftv-run">
        <div className="ftv-set">
          {spot && list ? (
            <p aria-hidden="true" className="ftv-tag" style={{ left: `calc(10px + (100% - 20px) * ${spot.x / 100})`, top: `${spot.y}%`, transform: `translate(${-spot.x}%, calc(-100% - 22px))` }}>
              <b>{list[spot.i]}</b> {about(spot.i)}
            </p>
          ) : null}
          <canvas
            aria-hidden="true"
            onPointerCancel={() => (from.current = null)}
            onPointerDown={(e) => (from.current = { x: e.clientX, y: e.clientY, on: false })}
            onPointerLeave={(e) => e.pointerType === "mouse" && show(-1)}
            onPointerMove={(e) => {
              if (e.pointerType === "mouse") return show(place(e));
              const f = from.current; // a finger that goes sideways reads the wall. One that goes up or down scrolls the page.
              if (f && !f.on && Math.abs(e.clientX - f.x) > 8) {
                f.on = true;
                e.currentTarget.setPointerCapture(e.pointerId);
              }
              if (f?.on) show(place(e));
            }}
            onPointerUp={(e) => {
              if (from.current) show(place(e));
              from.current = null;
            }}
            ref={canvas}
          />
          <input
            aria-label={t.label}
            aria-valuetext={spot && list ? `${list[spot.i]}. ${about(spot.i)}` : undefined}
            defaultValue={0}
            max={all - 1}
            min={0}
            onBlur={() => show(-1)}
            onChange={(e) => show(Number(e.target.value))}
            onFocus={(e) => show(Number(e.target.value))}
            onKeyDown={(e) => {
              if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
              e.preventDefault();
              const to = Number(e.currentTarget.value) + (e.key === "ArrowUp" ? -columns(canvas.current!) : columns(canvas.current!));
              if (to >= 0 && to < all) show(to);
            }}
            ref={range}
            type="range"
          />
        </div>
        <div aria-hidden="true" className="ftv-says" ref={count}>
          <p className="ftv-name">{say(checked ? t.left : t.all, { left: all - gone }, lang)}</p>
          <p>{say(!checked ? t.none : checked < all ? t.gone : t.done, { gone, checked }, lang)}</p>
        </div>
      </div>
    </div>
  );
}
