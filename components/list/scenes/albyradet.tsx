"use client";

import "./albyradet.css";
import { picture, useScene } from "./use-scene";

// Albyrådet: the organisation's own page laid down like the square they play on, with the real things from Botkyrka Chill standing on it (design/tools/alby_square.py).
// The ball bounces to where one points, and goes through the hoop. Pictures first; the ball's script is fetched when one is about to come to it.
const set = (w: number) => `/images/list/alby-square-${w}.avif ${w}w`;

export function Square({ eager, sizes = "(orientation: portrait) 47svh, min(48vw, 83svh)", alt = "", pause }: { eager?: boolean; sizes?: string; alt?: string; pause?: [string, string] } = {}) {
  const { canvas, stopped, toggle } = useScene(async (el) => {
    const [{ ball }, rim, round] = await Promise.all([import("./albyradet-ball"), picture("/images/list/alby-rim.webp"), picture("/images/list/alby-ball.avif")]);
    return () => ball(el, { rim, ball: round });
  });
  return (
    <div className="alsq">
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt={alt} decoding="async" fetchPriority={eager ? "high" : undefined} height={2120} loading={eager ? "eager" : "lazy"} sizes={sizes} src="/images/list/alby-square-1000.avif" srcSet={[480, 720, 1000, 1440, 2000].map(set).join(", ")} width={2000} />
        {/* The ball over the ring and the net, as the script draws them in its first moment. */}
        <span className="alsq-still">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="" decoding="async" height={428} loading={eager ? "eager" : "lazy"} src="/images/list/alby-still.avif" width={322} />
        </span>
        <canvas aria-hidden="true" ref={canvas} />
      </div>
      {pause ? <button className="alsq-pause" onClick={toggle} type="button">{pause[stopped ? 1 : 0]}</button> : null}
    </div>
  );
}
