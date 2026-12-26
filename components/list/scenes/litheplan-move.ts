import type { Player } from "./nearby";

const START = 6, EACH = 70; // courses that stand in the plan when it is uncovered, and milliseconds between those that come after them
// Where the last course goes by itself (0 to 2: the three terms) and how long it stays. In the list the later ones go round.
const STORY = [[0, 2100], [2, 4200], [1, 1900]] as const;
// How it lies in each term, in parts of its own width and height: crooked over the one that is there, crooked where it isn't given, and straight in its own place.
const LIES = [[0.07, 0.62, 5], [0.02, 0.1, -5], [0, 0, 0]] as const;

// Moves the plan: the courses drop into their places, and the last one is tried in the terms. A pointer over the plan, or a finger drawn sideways, takes hold of it.
export function move(root: HTMLElement, list: boolean, says: string[]): Player & { put: (term: number) => void } {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, $ = (q: string) => [...root.querySelectorAll<HTMLElement>(q)];
  const board = $(".ltl-board")[0]!, one = $(".ltl-last")[0]!, tag = one.querySelector("em")!, holes = $(".ltl-hole"), number = $(".ltl-sum b")[0]!, pieces = $(".ltl-sum i i");
  const rest = $(".ltl-course:not(.ltl-last)").sort((a, b) => a.offsetTop - b.offsetTop || a.offsetLeft - b.offsetLeft);
  let seen = false, frame = 0, last = 0, clock = 0, waits = 0, chapter = 0, term = 0, at = 0, hand: [number, number] | undefined, held = 0, x = 0, y = 0, vx = 0, vy = 0, turn = 0, ready = false;

  const step = () => holes[1]!.offsetLeft - holes[0]!.offsetLeft;
  const lie = (k: number) => [k * step() + LIES[k]![0] * one.offsetWidth, LIES[k]![1] * one.offsetHeight, LIES[k]![2]] as const;
  const show = () => { one.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${turn.toFixed(2)}deg)`; };
  const count = () => {
    const there = list && !still ? Math.min(rest.length, START + Math.floor(clock / EACH)) : rest.length, n = there + (at === 0 || at === 2 ? 1 : 0); // a course that isn't given then can't be put there
    if (number.textContent === String(n * 6)) return;
    number.textContent = String(n * 6);
    pieces.forEach((p, i) => p.toggleAttribute("data-full", i < n));
  };
  const say = (k: number) => { if (k === at) return; at = k; root.dataset.at = k < 0 ? "" : String(k); if (k >= 0) tag.textContent = says[k]!; count(); };
  // As it is just before it is uncovered: some courses have their places, and the last one is on its way.
  const ready_ = () => {
    ready = true; clock = waits = chapter = term = 0; hand = undefined; vx = vy = 0;
    x = step() * 1.25; y = one.offsetHeight * 1.5; turn = 8;
    say(-1); count(); show();
    rest.forEach((c, i) => { c.style.opacity = i < START ? "" : "0"; });
  };
  const drop = () => {
    ready = false;
    rest.slice(START).forEach((c, i) => {
      c.style.opacity = "";
      c.animate([{ transform: `translateY(-90%) rotate(${i % 2 ? 7 : -7}deg)`, opacity: 0 }, { opacity: 1, offset: 0.4 }, { transform: "none", opacity: 1 }], { duration: 300, delay: i * EACH, easing: "cubic-bezier(0.3, 0, 0.2, 1.25)", fill: "backwards" });
    });
  };
  const tick = (now: number) => {
    frame = 0;
    if (!seen || document.hidden) return;
    const gone = Math.min(40, now - last), dt = gone / 1000; last = now; clock += gone;
    if (hand && now - held > 1100) { term = Math.max(0, Math.min(2, Math.round(x / step()))); hand = undefined; waits = 0; chapter = term === 2 ? 1 : term === 0 ? 0 : 2; } // it is let go where it is
    const [tx, ty, tr] = hand ? [hand[0], hand[1], Math.max(-9, Math.min(9, vx / 90))] : list && clock < 260 ? [x, y, turn] : lie(term);
    for (let i = 0; i < 2; i++) { vx += ((tx - x) * 210 - vx * 25) * (dt / 2); vy += ((ty - y) * 210 - vy * 25) * (dt / 2); x += vx * (dt / 2); y += vy * (dt / 2); }
    turn += (tr - turn) * (1 - Math.exp(-dt * 14));
    const k = Math.round(x / step());
    say(k >= 0 && k <= 2 && Math.abs(x - k * step()) < step() * 0.3 && (hand || k === term) ? k : -1);
    count(); show();
    const calm = !hand && Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(vx) < 1;
    if (calm) waits += gone;
    if (calm && waits > STORY[chapter]![1]) {
      if (!list && chapter === 1) return; // on its own page it rests when it fits
      waits = 0; chapter = (chapter + 1) % 3; term = STORY[chapter]![0];
    }
    frame = requestAnimationFrame(tick);
  };
  const wake = () => { if (!frame && seen && !still) { last = performance.now(); frame = requestAnimationFrame(tick); } };
  const put = (k: number) => {
    term = k; hand = undefined; waits = 0; chapter = k === 2 ? 1 : k === 0 ? 0 : 2;
    if (still) { [x, y, turn] = lie(k); say(k); show(); } else wake();
  };
  const over = (e: PointerEvent) => {
    if (!seen || (list && clock < 900 && !still)) return;
    // The board leans, so the place under the pointer is found through its own transform.
    const b = root.getBoundingClientRect(), lean = getComputedStyle(board).transform, mx = board.offsetLeft + board.offsetWidth / 2, my = board.offsetTop + board.offsetHeight / 2;
    const p = new DOMPoint(e.clientX - b.left - mx, e.clientY - b.top - my).matrixTransform(new DOMMatrix(lean === "none" ? "" : lean).inverse()), px = p.x + board.offsetWidth / 2, py = p.y + board.offsetHeight / 2;
    if (px < 0 || px > board.offsetWidth || py < 0 || py > board.offsetHeight) return;
    if (still) { put(Math.max(0, Math.min(2, Math.floor((px / board.offsetWidth) * 3)))); return; }
    hand = [Math.max(-0.1 * step(), Math.min(2.1 * step(), px - one.offsetWidth / 2)), (py - one.offsetTop - one.offsetHeight / 2) * 0.4]; // along its own row, for a course has its time
    held = performance.now(); wake();
  };
  const off = () => { held = 0; };
  const sizes = new ResizeObserver(() => { if (!frame && !ready) { [x, y, turn] = lie(term); show(); } });
  addEventListener("pointermove", over, { passive: true }); addEventListener("pointercancel", off); document.addEventListener("visibilitychange", wake);
  if (list && !still) ready_(); else [x, y, turn] = lie(0);
  sizes.observe(board);
  return {
    put,
    see(on) {
      seen = on;
      if (on) { if (ready) drop(); wake(); }
      else { cancelAnimationFrame(frame); frame = 0; if (list && !still) ready_(); }
    },
    end() { cancelAnimationFrame(frame); sizes.disconnect(); removeEventListener("pointermove", over); removeEventListener("pointercancel", off); document.removeEventListener("visibilitychange", wake); },
  };
}
