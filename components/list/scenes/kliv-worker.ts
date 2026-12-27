import { swing } from "./kliv-swing";

// Draws KLIV IF's bars outside the page's own thread, so that the page answers at once also where the processor has to do the drawing. kliv.tsx sends what use-scene.ts asks for.
export type Ask = { canvas: OffscreenCanvas; sheet: string; size: [number, number] } | { size: [number, number] } | { point: [number, number] } | { steps: number } | "start" | "release";
let made: ReturnType<typeof swing> = null, frame = 0;
const draw = () => { frame ||= requestAnimationFrame(() => { frame = 0; made!.draw(); }); }; // one picture at a time, however many were asked for

onmessage = async ({ data }: MessageEvent<Ask>) => {
  if (typeof data === "object" && "canvas" in data) {
    made = swing(data.canvas, await createImageBitmap(await (await fetch(data.sheet)).blob()));
    if (!made) return;
    made.size(...data.size); made.draw(); postMessage("ready");
  } else if (!made) return;
  else if (data === "start") { made.start(); draw(); }
  else if (data === "release") made.release();
  else if ("point" in data) made.point(...data.point);
  else if ("size" in data) { made.size(...data.size); made.draw(); }
  else { for (let k = 0; k < data.steps; k++) made.step(1 / 240); draw(); }
};
