import type { Locale } from "@/types";
import { type Cut, type Film, openFilm, type Picture, readable } from "@/components/site/flight";
import data from "./meridian-flight.json";
import { front } from "./meridian-front";
import { DIAL, EYE, FIRST, lines, LONG, placeOf, RING, ringAt, screenAt, secondOf } from "./meridian-map";
import { type Voice, voice } from "./meridian-sound";

// The Meridian's page while it moves. The scroll is the film's time: the same place always gives the same picture, both ways.
type V3 = [number, number, number];
type Pose = { at: V3; r: V3; u: V3; f: V3; fov: number; look: number };
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const step = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const FILES = "/videos/the-meridian/flight/", PICTURES = "/images/projects/the-meridian/flight/";
const LIGHT = "#f3f0fe", DARK = "#1b0d45", DUSK = "#35245f", DAWN = "#7b6583", NIGHT = "#07040f";
const SWING = 23; // half the way out: 46 places, which is less than the two groups of pictures the film keeps unpacked
const NEAR = 48; // the places the first screen has in 2560 too, for wide screens
const PLANET = 6e6; // metres, the planet's radius in the film's code
const EDGE = [240, RING - 272] as const; // the places that have a matte: before the first and after the second
const FIRST_S = 2, LAST_S = 166; // what the dial reaches

const words = {
  stop: { en: "Stop", sv: "Stoppa" }, fly: { en: "Fly with the music", sv: "Flyg med musiken" },
  pause: { en: "Pause", sv: "Pausa" }, go: { en: "Play", sv: "Spela" },
  listen: { en: "Listen", sv: "Lyssna" }, again: { en: "Listen again", sv: "Lyssna igen" },
  up: { en: "up", sv: "upp" }, down: { en: "below the street", sv: "under gatan" },
  yes: { en: "That’s right.", sv: "Det stämmer." }, no: { en: "No, this is", sv: "Nej, det här är" },
};

export async function start(el: HTMLElement, lang: Locale) {
  const one = <T extends Element>(s: string) => el.querySelector<T>(s)!;
  const view = one<HTMLElement>(".mfl-view"), canvas = one<HTMLCanvasElement>(".mfl-canvas"), name = one<HTMLElement>(".mfl-name"), air = one<HTMLElement>(".mfl-air");
  const say = one<HTMLElement>(".mfl-say"), moments = [...el.querySelectorAll<HTMLElement>(".mfl-moment")];
  const dusk = one<HTMLElement>(".mfl-dusk"), lids = one<SVGElement>(".mfl-lids");
  const ctx = canvas.getContext("2d", { alpha: false })!;
  const beforeCanvas = one<HTMLCanvasElement>(".mfl-before");
  let before: ReturnType<typeof front>;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const net = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  const light = Boolean(net?.saveData) || /2g|3g/.test(net?.effectiveType ?? "");
  const off: (() => void)[] = []; // what to undo in the end
  const on = <K extends keyof WindowEventMap>(k: K, f: (e: WindowEventMap[K]) => void, o?: AddEventListenerOptions) => { addEventListener(k, f, o); off.push(() => removeEventListener(k, f, o)); };
  let W = 0, H = 0, V = 0, unit = 1, tall = true, wide = false, dead = false, running = false;
  let box = { x: 0, y: 0, w: 1, h: 1 }; // where the whole picture lies on the screen, in its own points
  const kind = () => (tall ? "t" : "w");

  // ---- the film ----
  // `tower`: the first screen once more at 2560, eight pictures at a time, with its own mattes. Only where the screen shows more points than the film has.
  let film: Film | undefined, mattes: Film | undefined, tower: Film | undefined, edges: Film | undefined, sheet: ImageBitmap | undefined, dirty = true, stills = calm || light;
  const again = () => { dirty = true; };
  async function open() {
    for (const f of [film, mattes, tower, edges]) f?.stop();
    sheet?.close();
    film = mattes = tower = edges = sheet = undefined;
    const k = kind();
    // As a bitmap it is unpacked beside the page, not in the middle of the first scroll.
    fetch(`${FILES}small-${k}.webp`).then((r) => r.blob()).then(createImageBitmap).then((b) => { if (dead || k !== kind()) return b.close(); sheet = b; again(); }).catch(console.error);
    if (calm || light) return;
    const cuts = data.cuts as Record<string, Omit<Cut, "dir">>, all = (what: string) => ["av1", "hevc"].flatMap((c) => (cuts[`${what}${c}-${k}`] ? [{ ...cuts[`${what}${c}-${k}`]!, dir: `${FILES}${what}${c}-${k}/` }] : []));
    const [cut, matte, large, edge] = await Promise.all([readable(all("")), readable(all("matte-")), ...["tower-", "tower-matte-"].map((what) => (wide ? readable(all(what)) : undefined))]);
    if (dead || k !== kind()) return;
    if (!cut) { stills = true; return layout(); }
    film = openFilm(cut, RING, again);
    if (matte && (before ??= front(beforeCanvas))) mattes = openFilm(matte, RING, again, (p) => p < EDGE[0] || p >= EDGE[1]);
    if (large && edge && mattes) [tower, edges] = [large, edge].map((c) => openFilm(c, NEAR, again, undefined, { piece: 8, key: 8 })) as [Film, Film];
  }

  // ---- the film's own camera ----
  let camera: Float32Array | undefined;
  const pose = (k: number): Pose | undefined => {
    if (!camera) return undefined;
    const i = clamp(k / 2, 0, camera.length / 9 - 1.001), a = Math.floor(i) * 9, t = i - Math.floor(i), v = (n: number) => camera![a + n]! + (camera![a + 9 + n]! - camera![a + n]!) * t;
    let [w, x, y, z] = [v(3), v(4), v(5), v(6)];
    const n = Math.hypot(w, x, y, z);
    [w, x, y, z] = [w / n, x / n, y / n, z / n];
    return {
      at: [v(0), v(1), v(2)], fov: v(7), look: v(8),
      r: [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)],
      u: [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)],
      f: [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)],
    };
  };
  const lens = (p: Pose) => ({ f: box.h / 2 / Math.tan((p.fov * Math.PI) / 360), x: box.x + box.w / 2 + (tall ? (0.5 - p.look) * box.h * (16 / 9) : 0), y: box.y + box.h / 2 });
  // Something flat that stands in the air: at the place `at` its corner is at (x, y) on the screen, `far` metres away, in its own size.
  type Stood = { X: V3; Y: V3; at: V3 };
  function stand(at: number, x: number, y: number, far: number): Stood | undefined {
    const p = pose(at);
    if (!p) return undefined;
    const l = lens(p), s = far / l.f, a = (x - l.x) * s, b = -(y - l.y) * s;
    return { X: p.r.map((q) => q * s) as V3, Y: p.u.map((q) => -q * s) as V3, at: p.at.map((q, i) => q + p.f[i]! * far + p.r[i]! * a + p.u[i]! * b) as V3 };
  }
  // Its corners now, and the matrix that puts it there.
  function seen(o: Stood, p: Pose, w0 = 0, h0 = 0) {
    const l = lens(p), d = o.at.map((q, i) => q - p.at[i]!) as V3, w = dot(p.f, d);
    if (w <= 0) return undefined;
    const col = (v: V3) => { const z = dot(p.f, v); return [(l.f * dot(p.r, v) + l.x * z) / w, (-l.f * dot(p.u, v) + l.y * z) / w, z / w] as V3; };
    const [a, b, c] = [col(o.X), col(o.Y), col(d)];
    const at = (x: number, y: number) => { const q = a[2] * x + b[2] * y + 1; return [(a[0] * x + b[0] * y + c[0]) / q, (a[1] * x + b[1] * y + c[1]) / q] as const; };
    const all = [at(0, 0), at(w0, 0), at(0, h0), at(w0, h0)], xs = all.map((q) => q[0]), ys = all.map((q) => q[1]);
    return { css: `matrix3d(${a[0]},${a[1]},0,${a[2]},${b[0]},${b[1]},0,${b[2]},0,0,1,0,${c[0]},${c[1]},0,1)`, left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
  }

  // ---- the words ----
  // Behind the bar and the row at the foot: a veil of the other colour, as thick as the picture there asks for (design/tools/meridian_page.py ink).
  const veils = ["", "pale", "low", "low pale"].map((c) => { const v = Object.assign(document.createElement("i"), { className: `mfl-veil ${c}` }); air.append(v); return { v, o: 0 }; });
  const written = (where: "bar" | "hand", second: number) => { const c = data[`${where}-${kind()}` as const].charCodeAt(second); return { dark: c < 97, veil: (c < 97 ? c - 65 : c - 97) / 10 }; };
  const said = lines.map((l) => {
    const p = Object.assign(document.createElement("p"), { className: `mfl-line ${l.size ?? ""} ${l.ink ?? ""}`, textContent: l.text[lang] });
    air.append(p);
    return { l, p, at: placeOf(l.at, l.at < 143), from: placeOf(l.from, l.from < 143), to: placeOf(l.to, l.to < 143), stood: undefined as Stood | undefined, pace: 0.5, x: 0, y: 0, w: 0, h: 0, o: 0 };
  });
  let title: Stood | undefined, room = { x: 0, y: 0, w: 0, h: 0 }, placed = false;
  function place() { // first all that is written, then all that is measured: the page is laid out once
    const spot = (s: (typeof said)[number]) => (tall ? s.l.tall : s.l.wide);
    for (const s of said) s.p.style.maxWidth = `${spot(s)[2] * W}px`;
    for (const s of said) {
      const [x, y] = spot(s);
      Object.assign(s, { x: x * W, y: Math.max(y * V, 70), w: s.p.offsetWidth, h: s.p.offsetHeight });
      s.stood = stand(s.at, s.x, s.y, s.l.far);
      // The quickest pace at which it is whole on the screen for as long as it is there: on a phone the camera would soon have flown past it.
      s.pace = [0.5, 0.4, 0.3, 0.2, 0.12, 0.06].find((pace) => { for (let k = s.from + 12; k <= s.to - 12; k += 6) if (clear(s, k, pace).o < 0.99) return false; return true; }) ?? 0;
    }
    room = { x: name.offsetLeft, y: name.offsetTop, w: name.offsetWidth, h: name.offsetHeight };
    title = stand(0, room.x, room.y, 3300);
    placed = true;
  }
  const flat = () => calm || stills;
  // The line lies in the film's space, but its own time goes at `pace`, so one has time to read it. `o`: 1 when it is clear of every edge.
  function clear(s: (typeof said)[number], k: number, pace: number) {
    const p = s.stood && pose(s.at + (k - s.at) * pace), m = p && seen(s.stood!, p, s.w, s.h);
    return { m, o: m ? step(-4, 10, m.left) * step(-4, 10, W - m.right) * step(44, 62, m.top) * step(-10, 20, V - m.bottom) : 0 };
  }
  function speak(k: number) {
    for (const s of said) {
      let o = k > s.from && k < s.to ? step(s.from, s.from + 14, k) * (1 - step(s.to - 14, s.to, k)) : 0;
      if (o && !flat() && s.stood) {
        const { m, o: free } = clear(s, k, s.pace);
        o *= free;
        if (m) s.p.style.transform = m.css;
      } else if (o) s.p.style.transform = `translate(${s.x}px,${s.y}px)`;
      if (o !== s.o) { s.p.style.opacity = `${(s.o = o)}`; s.p.style.visibility = o ? "visible" : ""; }
    }
    const p = pose(k), here = k < 190 || k > RING - 90;
    const m = here && p && title && !flat() && k !== 0 ? seen(title, p, room.w, room.h) : undefined;
    name.style.transform = m ? `translate(${-room.x}px,${-room.y}px) ${m.css}` : "";
    name.style.visibility = here ? "" : "hidden";
    name.style.opacity = flat() ? `${Math.max(1 - step(0, 60, k), step(RING - 70, RING - 10, k))}` : k > RING - 90 && m ? `${step(-0.12 * W, 0, m.left)}` : "";
  }

  // ---- drawing ----
  const kept = new Map<number, HTMLImageElement>(); // the sharp pictures the calm version goes between
  function still(k: number) {
    const n = k % RING;
    if (!kept.has(n)) {
      const i = Object.assign(new Image(), { src: `${PICTURES}${String(n).padStart(4, "0")}-${kind()}${light ? "-sm.webp" : ".avif"}`, onload: again });
      kept.set(n, i);
      if (kept.size > 5) kept.delete(kept.keys().next().value!);
    }
    const i = kept.get(n)!;
    return i.complete && i.naturalWidth ? i : undefined;
  }
  const pictures = (k: number) => (edges?.get(k) && tower?.get(k)) ?? film?.get(k), cutouts = { get: (k: number) => (tower?.get(k) && edges?.get(k)) ?? mattes?.get(k) };
  let hung: Picture | undefined; // the picture that hangs on the canvas
  const fading = (k: number) => said.some((s) => (k > s.from && k < s.from + 14) || (k > s.to - 14 && k < s.to)); // no rest where a line is half there
  const rests = [...data.rests.filter((k) => !fading(k)), RING].map((k) => ({ k, u: screenAt(k) }));
  function paint(k: number, u: number) {
    const r = clamp(Math.round(k), 0, RING - 1), q = canvas.width / W;
    const put = (p: CanvasImageSource, grow = 1) => { const w = box.w * q * grow, h = box.h * q * grow; ctx.drawImage(p, box.x * q - (w - box.w * q) / 2, box.y * q - (h - box.h * q) / 2, w, h); };
    const small = () => {
      hung = undefined;
      if (!sheet || (u < 0.1 && !el.classList.contains("on"))) return false; // the first picture of the page is sharper
      const i = Math.round(r / 24), sw = sheet.width / 17, sh = sheet.height / 10;
      ctx.drawImage(sheet, (i % 17) * sw + 1, Math.floor(i / 17) * sh + 1, sw - 2, sh - 2, box.x * q, box.y * q, box.w * q, box.h * q);
      return true;
    };
    if (stills) { // from one sharp picture into the next, each still going a little forwards
      let i = 0;
      while (i < rests.length - 2 && rests[i + 1]!.u <= u) i++;
      const a = rests[i]!, b = rests[i + 1]!, t = clamp((u - a.u) / (b.u - a.u)), mix = step(0.3, 0.7, t), pa = still(a.k), pb = still(b.k);
      const grow = (x: number) => (calm ? 1 : 1 + 0.05 * x);
      if (!pa && !pb && !small()) return false;
      if (pa) put(pa, grow(t));
      if (pb && (mix || !pa)) { ctx.globalAlpha = pa ? mix : 1; put(pb, grow(t - 1 + 0.05)); ctx.globalAlpha = 1; }
      return true;
    }
    // The first screen moves so slowly that one would see it step from picture to picture beside the name, so there they flow into each other.
    const a = Math.floor(k), t = k - a, pa = k > 0 && k < FIRST ? pictures(a) : undefined, pb = pa && pictures(a + 1);
    if (pa && pb && before && mattes && before.draw(pa, cutouts, a, box, W, H, { p: pb, t })) {
      put(pa);
      ctx.globalAlpha = t;
      put(pb);
      ctx.globalAlpha = 1;
      hung = undefined;
      el.classList.add("stood");
      return true;
    }
    if (tower && !(tower.get(r) && edges?.get(r)) && u < 0.02 && !el.classList.contains("on")) return false; // the page's own first picture is as sharp as the large film, so it waits for that
    const p = pictures(r) ?? (film?.near(r) ?? tower?.near(r))?.[1];
    const edge = r < EDGE[0] || r >= EDGE[1];
    if (p && p === hung && (!edge || el.classList.contains("stood"))) return true;
    const cut = edge && p && before && mattes && p === pictures(r) ? before.draw(p, cutouts, r, box, W, H) : (before?.clear(), false);
    el.classList.toggle("stood", cut);
    if (p) { put(p); hung = p; return true; }
    return small();
  }

  // ---- sharp pictures, where one stops ----
  const sharp = [0, 1].map(() => Object.assign(document.createElement("img"), { className: "mfl-sharp", alt: "", decoding: "async" as const }));
  canvas.after(...sharp);
  off.push(() => sharp.forEach((s) => s.remove()));
  let shown = -1, turn = 0;
  function rest(k: number) {
    if (shown === k || stills) return;
    shown = k;
    for (const m of moments) m.classList.toggle("on", +m.dataset.place! === k && held === undefined);
    const img = sharp[(turn = 1 - turn)]!;
    img.src = `${PICTURES}${String(k % RING).padStart(4, "0")}-${kind()}.avif`;
    img.decode().then(() => { if (shown === k && !dead) img.classList.add("on"); }, () => {});
  }
  function leave() {
    if (shown < 0) return;
    shown = -1;
    for (const m of moments) m.classList.remove("on");
    for (const s of sharp) s.classList.remove("on");
  }

  function layout() {
    W = view.clientWidth; H = view.clientHeight; V = Math.min(H, innerHeight);
    const was = tall;
    tall = W / H < 0.8;
    unit = H;
    const r = tall ? 640 / 1120 : 16 / 9, h = Math.max(H, W / r);
    box = { x: (W - h * r) / 2, y: (H - h) / 2, w: h * r, h };
    // Not finer than the film itself, unless it is the sharp pictures that are drawn.
    const ratio = devicePixelRatio || 1, wasWide = wide;
    wide = !tall && !stills && box.w * ratio > 1700;
    const d = Math.min(ratio, tall || wide ? 2 : 1.5, stills ? 9 : (tall ? 1120 : wide ? 1440 : 900) / h);
    hung = undefined;
    for (const c of [canvas, beforeCanvas]) { c.width = Math.round(W * d); c.height = Math.round(H * d); }
    dirty = true;
    if (placed) place();
    if (was !== tall || wasWide !== wide) { leave(); kept.clear(); open(); }
  }

  // ---- the clock ----
  const height = (k: number) => { const p = pose(k); return p ? Math.hypot(p.at[0], p.at[1] + PLANET, p.at[2]) - PLANET : 0; };
  let far: Intl.NumberFormat | undefined;
  const high = (k: number) => {
    far ??= new Intl.NumberFormat(lang === "sv" ? "sv-SE" : "en-GB", { maximumFractionDigits: 0 });
    const m = height(k), a = Math.abs(m), n = a >= 1e4 ? `${far.format(a / 1000)}\u00a0km` : `${far.format(a)}\u00a0m`;
    return `${n} ${m < 0 ? words.down[lang] : words.up[lang]}`;
  };
  const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  // ---- the eye ----
  const ear = one<HTMLElement>(".mfl-ear"), listen = one<HTMLButtonElement>(".mfl-listen"), rows = [...ear.querySelectorAll<HTMLElement>("li")];
  const lid = [...lids.querySelectorAll("path")];
  let opened = 0, opens = false, shut = 0, playing = -1, heard: Voice | undefined, queue: number[] = [];
  function listenTo(list: number[]) {
    queue = list;
    const i = queue.shift();
    if (i === undefined) return;
    playing = i;
    rows[i]!.classList.add("heard");
    listen.textContent = words.stop[lang];
    heard = voice(`/sound/flight-${rows[i]!.dataset.place}.m4a`, 0, (cut) => {
      if (playing !== i) return;
      playing = -1;
      heard = undefined;
      listen.textContent = words.again[lang];
      if (!cut && queue.length) setTimeout(() => { if (playing < 0) listenTo(queue); }, 450);
    });
  }
  const hush = () => { queue = []; heard?.stop(0.15); };
  const tap = (b: HTMLElement, f: () => void) => { b.addEventListener("click", f); off.push(() => b.removeEventListener("click", f)); };
  tap(listen, () => (playing >= 0 || queue.length ? hush() : listenTo([0, 1, 2])));
  rows.forEach((li, i) => {
    tap(li.querySelector<HTMLElement>(".mfl-shape")!, () => { if (playing === i) return hush(); listenTo([i]); });
    tap(li.querySelector<HTMLElement>(".mfl-this")!, () => {
      const right = li.dataset.place === "lower";
      li.classList.add("named", right ? "right" : "wrong");
      if (!right) return;
      rows.forEach((r) => r.classList.add("named"));
      if (playing !== i) listenTo([i]);
      setTimeout(() => { opens = true; }, calm ? 600 : 1100);
    });
  });
  const lens2 = (c: number, more: number) => { const x = -14 - 90 * (1 - c), h = (1 - c) ** 1.5 * 250 + more; return `M-1-1H101V101H-1ZM${x} 50Q50 ${50 + h} ${100 - x} 50Q50 ${50 - h} ${x} 50Z`; };
  function eye(u: number, dt: number) {
    const [a, b] = EYE, inside = u > a && u < b && !flying;
    if (!inside) { opens = false; opened = 0; if (playing >= 0) hush(); }
    opened = clamp(opened + ((opens ? 1 : 0) * dt) / 1500);
    const c = inside ? step(a, a + 0.42, u) * (1 - step(b - 0.42, b, u)) * (1 - opened * opened * (3 - 2 * opened)) : 0;
    if (c !== shut) {
      shut = c;
      lids.style.display = c ? "block" : "none";
      lids.style.opacity = calm ? `${c}` : "";
      lid.forEach((p, i) => p.setAttribute("d", c > 0.995 || calm ? "M-1-1H101V101H-1Z" : lens2(c, i ? 0 : 5)));
      const see = step(0.82, 1, c);
      ear.style.opacity = `${see}`;
      ear.style.visibility = see ? "visible" : "";
    }
    if (c < 0.8) return;
    // A light goes through the three shapes with the scroll, or with the sound when one listens.
    const go = clamp((u - a - 0.35) / (b - a - 0.75)) * 3.3;
    rows.forEach((li, i) => li.style.setProperty("--at", `${((playing >= 0 ? (playing === i ? (heard?.at() ?? 0) / 7.2 : -1) : go - i) * 100).toFixed(1)}%`));
  }

  // ---- the time in one's hand ----
  const time = one<HTMLElement>(".mfl-time"), dial = one<HTMLElement>(".mfl-dial"), ticks = one<HTMLElement>(".mfl-ticks"), number = one<HTMLElement>(".mfl-clock"), up = one<HTMLElement>(".mfl-high");
  const TICK = 12; // points for a second
  let held = undefined as number | undefined, drag: { id: number; x: number; from: number; t: number; v: number } | null = null, back: { from: number; at: number } | null = null, settle: { from: number; to: number; at: number } | null = null;
  const soft = (s: number) => (s < FIRST_S ? FIRST_S - (FIRST_S - s) * 0.25 : s > LAST_S ? LAST_S + (s - LAST_S) * 0.25 : s);
  const restSeconds = data.rests.map(secondOf).sort((a, b) => a - b);
  const listenDial = (k: string, f: (e: PointerEvent) => void) => { dial.addEventListener(k, f as EventListener); off.push(() => dial.removeEventListener(k, f as EventListener)); };
  listenDial("pointerdown", (e) => {
    if (drag || (e.button && e.pointerType === "mouse")) return;
    dial.setPointerCapture(e.pointerId);
    held ??= secondOf(drawn % RING);
    back = settle = null;
    drag = { id: e.pointerId, x: e.clientX, from: held, t: e.timeStamp, v: 0 };
    dial.classList.add("held");
  });
  listenDial("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const s = soft(drag.from - (e.clientX - drag.x) / TICK), dt = Math.max(1, e.timeStamp - drag.t);
    drag.v = drag.v * 0.6 + ((s - held!) / dt) * 0.4;
    drag.t = e.timeStamp;
    if (s !== held) leave();
    held = s;
  });
  const drop = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const v = e.timeStamp - drag.t > 80 ? 0 : drag.v; // seconds of the film for each millisecond
    drag = null;
    dial.classList.remove("held");
    // It goes on as fast as the finger went, and lands on a moment that has a sharp picture.
    const end = clamp(held! + (calm ? 0 : v * 420), FIRST_S, LAST_S), near = restSeconds.reduce((a, b) => (Math.abs(b - end) < Math.abs(a - end) ? b : a));
    settle = { from: held!, to: clamp(near, FIRST_S, LAST_S), at: performance.now() };
  };
  for (const k of ["pointerup", "pointercancel"]) listenDial(k, drop);
  const keys = (e: KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 }[e.key], s = held ?? secondOf(drawn % RING);
    const to = e.key === "Home" ? FIRST_S : e.key === "End" ? LAST_S : by ? clamp(Math.round(s) + by, FIRST_S, LAST_S) : undefined;
    if (to === undefined) return;
    e.preventDefault();
    leave();
    settle = back = null;
    held = to;
  };
  dial.addEventListener("keydown", keys);
  off.push(() => dial.removeEventListener("keydown", keys));
  let told = "";
  function turnDial(u: number, now: number, moved: number) {
    const see = flying ? 0 : step(DIAL[0], DIAL[0] + 0.25, u) * (1 - step(DIAL[1] - 0.25, DIAL[1], u));
    time.style.opacity = `${see}`;
    time.style.visibility = see > 0.02 ? "visible" : "";
    if (held !== undefined && !drag) {
      if (settle) {
        const long = clamp(Math.abs(settle.to - settle.from) * 60, 320, 1100), t = clamp((now - settle.at) / long);
        held = settle.from + (settle.to - settle.from) * (1 - (1 - t) ** 3);
        if (t === 1) { settle = null; const r = data.rests.find((k) => Math.abs(secondOf(k) - held!) < 0.02); if (r !== undefined) rest(r); }
      }
      // Scrolling on: the time runs back to where the flight is.
      if (!back && Math.abs(moved) > 0.002) { back = { from: held, at: now }; settle = null; leave(); }
      if (back) {
        const t = calm ? 1 : clamp((now - back.at) / 900);
        held = back.from + (secondOf(ringAt(u)) - back.from) * step(0, 1, t);
        if (t === 1) held = back = undefined as never;
      }
    }
    if (!see) return;
    const s = held ?? secondOf(ringAt(u) % RING), k = held === undefined ? ringAt(u) : placeOf(s), t = `${clock(s)}|${high(k)}`;
    ticks.style.backgroundPositionX = `calc(50% + ${(-s * TICK).toFixed(1)}px)`;
    if (t !== told) {
      told = t;
      number.textContent = clock(s);
      up.textContent = high(k);
      dial.setAttribute("aria-valuenow", `${Math.round(s)}`);
      dial.setAttribute("aria-valuetext", `${clock(s)}, ${high(k)}`);
    }
  }

  // ---- flying by itself, to the film's own sound ----
  const fly = one<HTMLButtonElement>(".mfl-go"), pause = one<HTMLButtonElement>(".mfl-pause");
  let flying: Voice | undefined, soon = 0, put = 0;
  function land() {
    const v = flying;
    flying = undefined;
    v?.stop(0.2);
    fly.textContent = words.fly[lang];
    el.classList.remove("flies");
    goal = top();
  }
  function takeOff(second: number) {
    const v: Voice = voice("/sound/flight.m4a", second, () => { if (flying === v) land(); });
    flying = v;
  }
  tap(fly, () => {
    if (flying) return land();
    hush();
    leave();
    held = undefined;
    glide = null;
    away = 0;
    const k = drawn > RING - 60 ? 0 : drawn;
    takeOff(secondOf(Math.max(0, k)));
    put = scrollY;
    el.classList.add("flies");
  });
  const touched = (e: Event) => { if (flying && !(e.target as Element).closest?.(".mfl-hand")) land(); };
  for (const k of ["wheel", "touchstart", "pointerdown"] as const) on(k, touched, { passive: true });
  on("keydown", (e) => { if (/^(Arrow|Page|Home|End|Escape| )/.test(e.key) && !(e.key === " " && e.target === fly)) touched(e); });

  // ---- time ----
  const iphone = CSS.supports("-webkit-touch-callout", "none");
  let floor = "", says = 1, y = 0, away = 0, last = 0, goal = 0, quiet = 0, way = 1, touch = false, drawn = -1, ink = "", swing = 0, still0 = calm || light, amp = 0, ready = false;
  let glide: { from: number; to: number; at: number; ms: number } | null = null;
  const top = () => clamp((scrollY - el.offsetTop) / unit, 0, LONG);
  const stays = (u: number) => (u > EYE[0] && u < EYE[1]) || (u > DIAL[0] && u < DIAL[1]);
  tap(pause, () => { still0 = !still0; pause.textContent = (still0 ? words.go : words.pause)[lang]; if (!still0) leave(); });
  if (calm || light) pause.hidden = true;
  function tick(now: number) {
    if (!running) return;
    requestAnimationFrame(tick);
    const dt = Math.min(now - last, 100);
    last = now;
    let k: number;
    if (flying) {
      const s = flying.at();
      if (s > 166.4 && !soon) { soon = 1; takeOff(s - 166); } // the end of the film lies over its beginning
      if (s < 100) soon = 0;
      k = placeOf(s);
      if (k < drawn - 400 && drawn > RING - 200) { land(); k = RING - 1; }
      y = goal = screenAt(k);
      if (Math.abs(scrollY - put) > 60) land(); // someone else moved the page: the scroll bar, a search, a link
      else { scrollTo({ top: el.offsetTop + y * unit, behavior: "instant" }); put = scrollY; }
      way = 1;
      quiet = now;
      fly.textContent = `${words.stop[lang]}  ${clock(s)}`;
    } else {
      const to = top(), moved = to - goal;
      goal = to;
      if (Math.abs(moved) > 1e-5) { quiet = now; way = Math.sign(moved); glide = null; if (held === undefined) leave(); }
      turnDial(goal, now, moved);
      // When the scrolling stops, the flight goes on to the nearest sharp picture in front, and never turns back.
      if (away && Math.abs(moved) > 1e-5) away -= Math.sign(away) * Math.min(Math.abs(away), away * moved > 0 ? Math.abs(moved) / 2 : 0);
      if (!glide && !touch && !stills && now - quiet > 140 && shown < 0 && !stays(goal) && (goal > 0.2 || still0)) {
        const here = goal + away, ahead = rests.filter((r) => (r.u - here) * way > -0.03 && !stays(r.u)).sort((a, b) => Math.abs(a.u - here) - Math.abs(b.u - here))[0];
        if (ahead && Math.abs(ahead.u - here) < 0.6) glide = { from: away, to: ahead.u - goal, at: now, ms: 320 + 900 * Math.abs(ahead.u - here) };
      }
      if (glide) { const t = clamp((now - glide.at) / glide.ms); away = glide.from + (glide.to - glide.from) * (1 - (1 - t) ** 3); }
      else if (away && !touch && now - quiet > 140 && (goal <= 0.2 || stays(goal))) away *= Math.exp(-dt / 160); // the first screen, the eye and the dial have their own place
      const aim = clamp(goal + away, 0, LONG);
      y = calm ? aim : y + (aim - y) * (1 - Math.exp(-dt / 80));
      if (Math.abs(aim - y) < 0.0003) y = aim;
      // The first screen isn't quite still: the camera swings out from the tower and back.
      const wants = still0 || !film || (tower && !el.classList.contains("on")) ? 0 : 1 - step(0, 0.16, y);
      amp += (wants - amp) * (1 - Math.exp(-dt / 500));
      if (wants) swing += dt / 1000;
      k = clamp(ringAt(y) + (amp > 0.002 ? SWING * amp * (1 - Math.cos((swing * Math.PI) / 9)) : 0), 0, RING - 1);
      if (held !== undefined) k = clamp(placeOf(held), 0, RING - 1);
      else if (y > EYE[0] + 0.2 && y < EYE[1] - 0.2) k = clamp(ringAt(y), 0, RING - 1);
      if (y === aim && glide && now - glide.at > glide.ms) { const r = rests.find((r) => Math.abs(r.u - y) < 0.002); if (r) rest(r.k); }
      if (opens && opened === 1 && shown < 0) rest(2965);
    }
    const r = clamp(Math.round(k), 0, RING - 1);
    if (amp > 0.5 && r < 48 && now - quiet > 140) way = r < 24 ? 1 : -1; // the swing's two groups of pictures stay unpacked
    // While the large pictures of the first screen are there, the film only has to be ready for what comes after them.
    if (tower?.broken() || edges?.broken()) { tower!.stop(); edges!.stop(); tower = edges = undefined; }
    ready = Boolean(tower && r < NEAR && (ready || (tower.loaded() * 8 === NEAR && edges!.loaded() * 8 === NEAR && tower.has(r) && edges!.has(r))));
    for (const t of [tower, edges]) {
      if (r < NEAR + 24) t?.want(Math.min(Math.floor(k), NEAR - 1), r < 8 ? 1 : r >= NEAR - 8 || k < drawn ? -1 : 1, 5);
      else t?.sleep();
    }
    if (ready && now - quiet > 2000) film?.sleep();
    else film?.want(ready ? NEAR : r, ready ? 1 : way, held !== undefined ? 1 : 3);
    if (r < EDGE[0] + 24 || r >= EDGE[1] - 24) mattes?.want(r, way, 1);
    eye(y, dt);
    if (Math.abs(k - drawn) > 0.01 || dirty) {
      if (paint(k, y)) { el.classList.add("on"); dirty = false; }
      drawn = k;
      if (held === undefined) speak(k);
      else for (const s of said) if (s.o) { s.p.style.opacity = `${(s.o = 0)}`; s.p.style.visibility = ""; }
      name.style.display = held !== undefined ? "none" : "";
    }
    // The two ends of the page lie in the dusk.
    const low = Math.max(1 - step(0.1, 0.7, y), step(LONG - 0.7, LONG, y), flying ? 0 : 0.96 * step(DIAL[0], DIAL[0] + 0.25, y) * (1 - step(DIAL[1] - 0.25, DIAL[1], y)));
    dusk.style.opacity = `${low}`;
    const spoken = 1 - step(0.12, 0.34, y); // the sentence is gone before it reaches the name
    if (spoken !== says) { says = spoken; say.style.opacity = `${spoken}`; say.style.visibility = spoken ? "" : "hidden"; }
    const i = Math.round(k / 24) * 6, sky = shut > 0.6 ? NIGHT : `#${data.sky.slice(i, i + 6)}`, bar = written("bar", i / 6), hand = written("hand", i / 6);
    const tone = bar.dark && shut <= 0.6 ? DARK : LIGHT, deep = hand.dark && low < 0.5;
    [bar.dark ? 0 : bar.veil, bar.dark ? bar.veil : 0, deep ? 0 : hand.dark ? 0.5 : hand.veil, deep ? Math.max(hand.veil, low) : 0].forEach((want, j) => {
      const v = veils[j]!, o = shut > 0.6 ? 0 : v.o + (want - v.o) * (1 - Math.exp(-dt / 120));
      if (Math.abs(o - v.o) > 0.002) v.v.style.opacity = `${(v.o = o)}`;
    });
    const field = y > LONG - 0.05 ? DUSK : y < 0.1 ? DAWN : sky;
    if (tone + field !== ink) { ink = tone + field; el.dataset.ink = tone; el.dataset.field = field; dispatchEvent(new Event("ground")); }
    // An iPhone never draws the film under its address bar, but it does show what the section itself is painted in.
    const foot = shut > 0.6 ? NIGHT : low > 0.5 ? DUSK : `#${data.foot.slice(i, i + 6)}`;
    if (iphone && foot !== floor) el.style.backgroundColor = floor = foot;
    el.classList.toggle("away", y > 0.16);
    el.classList.toggle("ends", y > LONG - 0.12);
    el.classList.toggle("shut", shut > 0.5);
    el.classList.toggle("bright", deep);
    el.classList.toggle("timed", y > DIAL[0] - 0.1 && y < DIAL[1] + 0.1);
  }
  const run = (go: boolean) => { if (dead || go === running) return; running = go; if (go) { last = performance.now(); requestAnimationFrame(tick); } };
  let near = true;
  const io = new IntersectionObserver(([e]) => { near = e!.isIntersecting; if (!near && flying) land(); run(near && !document.hidden); });
  io.observe(el);
  const onHide = () => run(near && !document.hidden);
  document.addEventListener("visibilitychange", onHide);
  off.push(() => document.removeEventListener("visibilitychange", onHide));
  on("resize", () => { if (view.clientWidth !== W || view.clientHeight !== H) layout(); });
  for (const k of ["touchstart", "touchend", "touchcancel"] as const) on(k, (e) => { touch = e.touches.length > 0; }, { passive: true });

  await new Promise((r) => setTimeout(r)); // a breath for the page between the listening and the measuring
  layout();
  y = goal = top();
  await Promise.all([open(), fetch(`${FILES}camera.bin`).then((r) => r.arrayBuffer()).then((b) => { camera = new Float32Array(b); }), document.fonts.ready]).catch(console.error);
  if (!dead) place();
  again();
  run(!document.hidden && near);
  Object.assign(globalThis, { meridian: { at: () => ({ y, k: drawn, second: secondOf(drawn), film: film?.loaded(), stills, pace: said.map((s) => s.pace) }) } });
  return () => {
    flying?.stop();
    heard?.stop();
    run(false);
    dead = true;
    io.disconnect();
    for (const f of [film, mattes, tower, edges]) f?.stop();
    sheet?.close();
    for (const f of off) f();
    air.replaceChildren();
  };
}
