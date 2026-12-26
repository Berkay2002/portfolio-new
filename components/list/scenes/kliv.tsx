"use client";

import "./kliv.css";
import { picture, useScene } from "./use-scene";

// KLIV IF: the seven bars of the club's mark, hung up over judo mats like punch bags (design/tools/kliv_bars.py). Each carries one of the seven things that the club's
// page says children have tried in the holidays (klivif.se/lovaktiviteter, 2026-12-26). The still picture is the swinging script's own first moment.
export function Bars({ lang, eager, sizes = "(orientation: portrait) min(92vw, 50svh), min(49vw, 107svh)", alt = "", pause }: { lang: "en" | "sv"; eager?: boolean; sizes?: string; alt?: string; pause?: [string, string] }) {
  const { canvas, stopped, toggle } = useScene(async (el) => {
    const need = el.clientWidth * Math.min(devicePixelRatio || 1, 2.5), wide = need > 1300 ? 2000 : need > 800 ? 1200 : 760;
    const [{ swing }, sheet] = await Promise.all([import("./kliv-swing"), picture(`/images/list/kliv-${lang}-parts-${wide}.avif`)]);
    return swing(el, sheet);
  });
  return (
    <div className="klbar">
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <span><img alt={alt} decoding="async" fetchPriority={eager ? "high" : undefined} height={3600} loading={eager ? "eager" : "lazy"} sizes={sizes} src={`/images/list/kliv-${lang}-1000.avif`} srcSet={[440, 580, 760, 1000, 1440, 2000].map((w) => `/images/list/kliv-${lang}-${w}.avif ${w}w`).join(", ")} width={2000} /></span>
        <canvas aria-hidden="true" ref={canvas} />
      </div>
      {pause ? <button className="klbar-pause" onClick={toggle} type="button">{pause[stopped ? 1 : 0]}</button> : null}
    </div>
  );
}
