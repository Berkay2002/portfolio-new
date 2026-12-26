"use client";

import { useEffect, useRef, useState } from "react";

type Size = { film: string; front: string; back?: string; sizes?: string; width: number; height: number }; // `front` may be a set of sizes

// A film where some of what moves stands in front of the word. The video holds the film and, under it, a matte: white is in front.
// The film itself is the bottom layer, the word (children) lies on it, and a canvas draws the front from the same frame. Until the
// film runs, and without a script, the first frame is there as two pictures. Without `back` there is only the front.
export function Cut({ wide, tall, label, play, pause, children }: { wide: Size; tall?: Size; label: string; play: string; pause: string; children?: React.ReactNode }) {
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stopped = useRef(false);
  const [running, setRunning] = useState(false);
  const [drawn, setDrawn] = useState(false);
  const [there, setThere] = useState(false); // the still: a button on an empty area says nothing (as in site/film.tsx)
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => setThere(box.current!.querySelector("img")!.complete), []);

  useEffect(() => {
    const v = video.current!;
    const c = canvas.current!;
    const size = tall && matchMedia("(max-width: 759px)").matches ? tall : wide;
    const gl = c.getContext("webgl", { premultipliedAlpha: true, antialias: false });
    if (!gl) return;
    c.width = size.width;
    c.height = size.height;
    gl.viewport(0, 0, size.width, size.height);
    const program = gl.createProgram()!;
    for (const [type, code] of [
      [gl.VERTEX_SHADER, "attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);}"],
      [gl.FRAGMENT_SHADER, `precision highp float;varying vec2 u;uniform sampler2D t;void main(){float e=${(0.7 / size.height).toFixed(6)};float m=texture2D(t,vec2(u.x*.5,max(u.y,e*2.)/3.+.666667)).r;gl_FragColor=vec4(texture2D(t,vec2(u.x,min(u.y,1.-e)*.666667)).rgb*m,m);}`],
    ] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, code);
      gl.compileShader(s);
      gl.attachShader(program, s);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); // the only one
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, k, x);

    let next = 0;
    const later = (f: () => void) => (next = v.requestVideoFrameCallback ? v.requestVideoFrameCallback(f) : requestAnimationFrame(f));
    const draw = () => {
      if (v.readyState > 1) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        setDrawn(true);
      }
      later(draw);
    };
    later(draw);

    const start = () => {
      if (!v.src) v.src = size.film;
      v.play().catch(() => {});
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) stopped.current = true;
    const io = new IntersectionObserver(([e]) => (e!.isIntersecting && !stopped.current ? start() : v.pause()));
    io.observe(c);
    return () => {
      io.disconnect();
      if (v.cancelVideoFrameCallback) v.cancelVideoFrameCallback(next);
      else cancelAnimationFrame(next);
    };
  }, [wide, tall]);

  const toggle = () => {
    const v = video.current!;
    stopped.current = !v.paused;
    if (!v.paused) return v.pause();
    if (!v.src) v.src = (tall && matchMedia("(max-width: 759px)").matches ? tall : wide).film;
    v.play().catch(() => {});
  };
  const still = (key: "front" | "back", alt: string) =>
    wide[key] ? (
      <picture className={key}>
        {tall?.[key] ? <source height={tall.height} media="(max-width: 759px)" sizes={tall.sizes} srcSet={tall[key]} width={tall.width} /> : null}
        <img alt={alt} decoding="sync" fetchPriority="high" height={wide.height} onLoad={() => setThere(true)} sizes={wide.sizes} src={wide[key].split(", ").at(-1)!.split(" ")[0]} srcSet={wide.sizes ? wide[key] : undefined} width={wide.width} />
      </picture>
    ) : null;

  return (
    <div className={`cut ${drawn ? "drawn" : ""} ${wide.back ? "" : "loose"} ${there || drawn ? "" : "waits"}`} ref={box}>
      {still("back", label)}
      <video aria-hidden="true" loop muted onPause={() => setRunning(false)} onPlaying={() => setRunning(true)} playsInline preload="none" ref={video} tabIndex={-1} />
      {children}
      {still("front", wide.back ? "" : label)}
      <canvas aria-hidden="true" ref={canvas} />
      <button onClick={toggle} type="button">{running ? pause : play}</button>
    </div>
  );
}
