import { useRef } from "react";

// Pull a full-screen picture down to close it. The picture is under the finger while it is held, and a short quick flick is
// enough. Sideways stays the browser's own scrolling: the picture has `touch-action: pan-x pinch-zoom`.
export function usePull(close: () => void) {
  const held = useRef<{ el: HTMLElement; id: number; from: number; last: number; at: number; speed: number } | null>(null);
  const end = (e: React.PointerEvent, cancelled: boolean) => {
    const h = held.current;
    if (!h || h.id !== e.pointerId) return;
    held.current = null;
    const dy = e.clientY - h.from;
    const speed = performance.now() - h.at > 80 ? 0 : h.speed; // held still before it was let go
    if (!cancelled && dy > 8 && (dy > innerHeight * 0.18 || speed > 0.5)) return close();
    h.el.style.transition = "transform 260ms var(--ease-out)";
    h.el.style.transform = "";
  };
  return {
    onPointerDown(e: React.PointerEvent) {
      const el = e.target as HTMLElement;
      if (held.current || e.pointerType !== "touch" || el.tagName !== "IMG") return;
      const y = new DOMMatrix(getComputedStyle(el).transform).f; // caught on its way back: go on from where it is
      held.current = { el, id: e.pointerId, from: e.clientY - y, last: e.clientY, at: performance.now(), speed: 0 };
      el.style.transition = "none";
      el.style.transform = y ? `translateY(${y}px)` : "";
    },
    onPointerMove(e: React.PointerEvent) {
      const h = held.current;
      if (!h || h.id !== e.pointerId) return;
      const now = performance.now();
      h.speed = (e.clientY - h.last) / Math.max(1, now - h.at);
      [h.last, h.at] = [e.clientY, now];
      const dy = e.clientY - h.from;
      h.el.style.transform = `translateY(${dy > 0 ? dy : dy * 0.2}px)`;
    },
    onPointerUp: (e: React.PointerEvent) => end(e, false),
    onPointerCancel: (e: React.PointerEvent) => end(e, true),
  };
}
