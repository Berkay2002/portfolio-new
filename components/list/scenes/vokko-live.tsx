"use client";

import { useEffect, useRef } from "react";

// Everybody in the picture looks at the pointer. The channel it is on opens, and the one in the call it is on talks (vokko.css).
// The names lie over the picture, so what is under the pointer is found by measuring. Without a mouse it does nothing.
export function Live() {
  const here = useRef<SVGGElement>(null);
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const app = here.current!.closest("svg")!, cover = app.closest("[data-cover]");
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let x = 0, y = 0, frame = 0;
    const look = () => {
      frame = 0;
      const on = (what: string) => [...app.querySelectorAll<SVGElement>(`[data-${what}]`)].find((e) => { const b = e.getBoundingClientRect(); return x >= b.left && x <= b.right && y >= b.top && y <= b.bottom; })?.dataset[what];
      const channel = on("open"), talks = on("person");
      if (channel && channel !== (app.dataset.channel ?? "general")) {
        app.dataset.channel = channel;
        if (!calm.matches) app.querySelectorAll(".said").forEach((m, i) => m.animate({ transform: ["translateY(26px)", "none"], opacity: [0, 1] }, { duration: 260, delay: i * 45, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "backwards" }));
      }
      if (talks) app.dataset.talks = talks;
      else delete app.dataset.talks;
      if (calm.matches) return;
      const at = [...app.querySelectorAll<SVGElement>(".look")].map((e) => [e, e.parentElement!.getBoundingClientRect()] as const);
      for (const [e, b] of at) {
        const dx = x - b.left - b.width / 2, dy = y - b.top - b.height / 2, far = Math.max(b.width, Math.hypot(dx, dy));
        e.style.transform = `translate(${((dx / far) * 10).toFixed(1)}px, ${((dy / far) * 9).toFixed(1)}px)`;
      }
    };
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!frame && cover?.hasAttribute("data-on")) frame = requestAnimationFrame(look);
    };
    addEventListener("pointermove", move, { passive: true });
    return () => {
      removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, []);
  return <g ref={here} />;
}
