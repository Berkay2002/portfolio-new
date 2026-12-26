"use client";

import { useEffect, useRef } from "react";

// With a mouse one holds the pen: it follows the pointer over the page and leaves ink that dries away behind it, a line it touches is marked and a box is
// ticked (inkwell.css). The names lie over the picture, so what is under the pointer is found by measuring. Without a mouse it does nothing.
const DRIES = 1500; // ms
export function Live() {
  const here = useRef<SVGGElement>(null);
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const page = here.current!.closest("svg")!, cover = page.closest("[data-cover]"), ink = page.querySelector(".ink")!, hand = page.querySelector<SVGElement>(".hand")!;
    let frame = 0, trail: [number, number, number][] = [];
    const draw = (now: number) => {
      trail = trail.filter(([, , at]) => now - at < DRIES);
      ink.setAttribute("d", trail.length > 1 ? `M${trail.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}` : "");
      frame = trail.length ? requestAnimationFrame(draw) : 0;
      if (!frame) { delete page.dataset.held; hand.style.transform = ""; }
    };
    const move = (e: PointerEvent) => {
      if (!cover?.hasAttribute("data-on")) return;
      const to = page.getScreenCTM()!.inverse(), { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(to);
      if (x < 0 || y < 0 || x > 760 || y > 983) return;
      trail.push([x, y, performance.now()]);
      page.dataset.held = "";
      hand.style.transform = `translate(${x}px, ${y}px)`;
      for (const line of page.querySelectorAll<SVGGElement>("[data-line]")) { const b = line.getBBox(); if (y > b.y - 4 && y < b.y + b.height + 4 && x < b.x + b.width) line.dataset.lit = ""; }
      frame ||= requestAnimationFrame(draw);
    };
    addEventListener("pointermove", move, { passive: true });
    return () => { removeEventListener("pointermove", move); cancelAnimationFrame(frame); };
  }, []);
  return <g ref={here} />;
}
