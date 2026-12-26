"use client";

import { useEffect, useRef, useState } from "react";

// The smallest file with a pixel for every pixel of the screen the film covers, cropped or not. It may be a tenth short: that can't be seen.
// Someone who saves data, or has a slow line, gets the lightest.
type Source = { src: string; width: number };
export function pick(v: HTMLVideoElement, sources: Source[], ratio: number) {
  const line = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (line?.saveData || /2g|3g/.test(line?.effectiveType ?? "")) return sources[0]!.src;
  const width = Math.max(v.offsetWidth, v.offsetHeight * ratio) * devicePixelRatio * 0.9;
  return (sources.find((s) => s.width >= width) ?? sources.at(-1)!).src;
}

// Where the styles hide a picture it would still be fetched, as it can't be known when the page is written; there it gets this instead.
export const EMPTY = "data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22/%3E";

// A silent film that is fetched when it is about to be seen, runs while it is on the screen, and can always be stopped.
export function Film({ sources, poster, posterSet, sizes, width, height, label, play, pause, eager = false, hidden, className = "" }: { sources: Source[]; poster?: string; posterSet?: string; sizes?: string; width: number; height: number; label: string; play: string; pause: string; eager?: boolean; hidden?: string; className?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false);
  const [running, setRunning] = useState(false);
  // Once it has run, the film stays in front of its poster, so a pause keeps the frame it was stopped on.
  const [shown, setShown] = useState(false);
  const [there, setThere] = useState(false); // the poster: a button on an empty area says nothing
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => setThere(img.current!.complete), []);
  useEffect(() => {
    const v = video.current!;
    const load = () => {
      if (!v.src) v.src = pick(v, sources, width / height);
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) stopped.current = true;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e!.isIntersecting && !stopped.current) {
          load();
          v.play().catch(() => {});
        } else v.pause();
      },
      { rootMargin: "10% 0px" },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [sources, width, height]);
  const toggle = () => {
    const v = video.current!;
    stopped.current = !v.paused;
    if (!v.paused) return v.pause();
    if (!v.src) v.src = pick(v, sources, width / height);
    v.play().catch(() => {});
  };
  const start = () => {
    setRunning(true);
    setShown(true);
  };
  return (
    <div className={`film ${there || shown ? "" : "bare"} ${className}`}>
      <picture>
        {hidden ? <source media={hidden} srcSet={EMPTY} /> : null}
        <img alt={label} decoding={eager ? "sync" : "async"} fetchPriority={eager ? "high" : undefined} height={height} loading={eager ? "eager" : "lazy"} onLoad={() => setThere(true)} ref={img} sizes={sizes} src={poster} srcSet={posterSet} width={width} />
      </picture>
      <video aria-hidden="true" loop muted onPause={() => setRunning(false)} onPlaying={start} playsInline preload="none" ref={video} style={{ opacity: shown ? 1 : undefined }} tabIndex={-1} />
      <button onClick={toggle} type="button">
        {running ? pause : play}
      </button>
    </div>
  );
}
