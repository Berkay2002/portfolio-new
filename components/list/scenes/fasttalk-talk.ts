import { ANSWER, ASKED, draw, parts, SPAN, waited } from "./fasttalk-line";
import { turns } from "./fasttalk-voice";

export type Player = { see: (on: boolean) => void; listen: () => void; end: () => void };
const REST = 1300, GLIDE = 780, CALM = 0.12; // milliseconds: a whole turn stays to be read, then the next one comes along the same line, and is asked before it has stopped
const sv = () => document.documentElement.lang === "sv";

// Draws the turns at the pace they happen. In the list one follows the other; on the project's page the first is drawn once, and a press on the button lets one hear it, then the next.
// The pointer, or a finger drawn sideways, takes hold of time: the line is drawn as far as to it.
export function play(root: HTMLElement, list: boolean, tell: (loud: boolean) => void): Player {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, track = root.querySelector<HTMLElement>(".ftk-track")!;
  const rows = [...track.children].map((el) => ({ el: el as HTMLElement, lines: parts.map((p) => el.querySelector(`.ftk-${p}`)!), clock: el.querySelector(".ftk-long span")!, words: [...el.querySelectorAll<HTMLElement>("[data-at]")] }));
  let turn = 0, place = 0, pen = SPAN, frame = 0, last = 0, seen = false, rest = 0, hand = -1, held = 0, heard = -1, sound: HTMLAudioElement | undefined, glide: Animation | undefined;
  const from = (i: number) => ASKED - turns[i]!.asks; // where the question begins

  const calm = (i: number) => from(i) - CALM;
  const show = (i: number, to: number) => {
    const { el, lines, clock, words } = rows[i]!, d = draw(turns[i]!, to);
    parts.forEach((p, n) => lines[n]!.setAttribute("d", d[p]));
    const s = waited(to).toFixed(2); // it counts while it is quiet, and what it came to stays
    clock.textContent = sv() ? s.replace(".", ",") : s;
    el.toggleAttribute("data-quiet", to < ASKED);
    el.toggleAttribute("data-counting", to < ANSWER); // "or less" is true of 0.49 seconds only
    for (const w of words) w.toggleAttribute("data-wait", Number(w.dataset.at) > to);
  };
  const next = () => {
    const was = place, i = (turn + 1) % rows.length;
    rows[turn]!.lines.at(-1)!.setAttribute("d", ""); // there is one pen, and it goes on into the next turn
    turn = i; place++; rest = 0; pen = still ? calm(i) : 0;
    rows[i]!.el.style.left = `${place * 100}%`;
    show(i, pen);
    track.style.transform = `translateX(${-place * 100}%)`;
    if (!still) { glide = track.animate({ transform: [`translateX(${-was * 100}%)`, `translateX(${-place * 100}%)`] }, { duration: GLIDE, easing: "cubic-bezier(0.65, 0, 0.2, 1)" }); glide.onfinish = () => { glide = undefined; }; }
  };
  const hush = () => { if (!sound) return; sound.pause(); sound = undefined; tell(false); };
  const step = (now: number) => {
    frame = 0;
    if (!seen || document.hidden) return;
    const gone = Math.min(60, now - last); last = now;
    if (hand >= 0 && now - held > 900) hand = -1; // it was let go, or lies still: time goes on by itself
    if (hand >= 0) { pen += (hand - pen) * (1 - Math.exp(-gone / 55)); rest = 0; }
    else if (sound) { pen = Math.min(SPAN, from(turn) + sound.currentTime); if (sound.ended) { heard = turn; hush(); } }
    else if (glide && pen < calm(turn)) pen = Math.min(calm(turn), pen + (gone / (GLIDE * 0.42)) * calm(turn));
    else pen = Math.min(SPAN, pen + gone / 1000);
    show(turn, pen);
    if (pen >= SPAN && hand < 0 && !sound) { rest += gone; if (!list) return; if (rest > REST) next(); }
    frame = requestAnimationFrame(step);
  };
  const wake = () => { if (!frame && seen && !still) { last = performance.now(); frame = requestAnimationFrame(step); } };

  const move = (e: PointerEvent) => {
    if (!seen || still || sound || glide) return;
    const b = root.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    if (x < 0 || x > 1 || y < 0.1 || y > 0.95) return;
    hand = x * SPAN; held = performance.now(); wake();
  };
  const off = () => { hand = -1; };
  addEventListener("pointermove", move, { passive: true }); addEventListener("pointercancel", off); document.addEventListener("visibilitychange", wake);
  // It is quiet already when it is uncovered, so the answer is what one sees happen first.
  if (!still) show(0, (pen = ASKED + 0.04));
  return {
    see(on) { seen = on; if (on) wake(); else { hush(); cancelAnimationFrame(frame); frame = 0; if (list && !still) { glide?.cancel(); glide = undefined; rest = 0; hand = -1; show(turn, (pen = ASKED + 0.04)); } } },
    listen() {
      if (sound) { hush(); wake(); return; }
      if (heard === turn) next(); // first the one that is seen, then the ones after it
      pen = from(turn);
      const a = new Audio(`/sound/fasttalk-${turn + 1}.m4a`);
      sound = a; hand = -1; tell(true);
      a.play().then(wake, () => { if (sound === a) hush(); });
      if (still) { show(turn, SPAN); a.onended = () => { heard = turn; hush(); }; }
    },
    end() { hush(); cancelAnimationFrame(frame); glide?.cancel(); removeEventListener("pointermove", move); removeEventListener("pointercancel", off); document.removeEventListener("visibilitychange", wake); },
  };
}
