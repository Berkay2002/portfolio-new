"use client";

import { useRef, useState } from "react";

// The lines grow at the speed they were measured, so the difference between the models is what you see and not a number.
export function Race({ usual, slow, children }: { usual: string; slow: string; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState<"usual" | "slow">("usual");
  function play(which: typeof show) {
    setShow(which);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (const bar of box.current!.querySelectorAll<HTMLElement>(`.ft-${which}`)) {
      for (const a of bar.getAnimations()) a.cancel();
      bar.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: Number(bar.dataset.ms), easing: calm ? "steps(1, end)" : "linear" });
    }
  }
  return (
    <div className="ft-race" data-show={show} ref={box}>
      {children}
      <p className="ft-play">
        <button className="go" onClick={() => play("usual")} type="button">{usual}</button>
        <button className="link" onClick={() => play("slow")} type="button">{slow}</button>
      </p>
    </div>
  );
}
