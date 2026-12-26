import type { Media, Text } from "@/types";
import files from "./media-files.json";

// Pictures lie in public/images/projects/<project>/<name>.avif (or .webp), films in public/videos/<project>/<name>.mp4 with the picture
// <name>-poster. That file is the largest; the smaller copies are <name>-<width> beside it (older ones: <name>-sm). design/shots/make.mjs
// makes them all from one master. media-files.json holds their sizes: run `bun scripts/media-files.mjs` after adding or changing a file.
type File = { width: number; height: number; bytes: number; seconds?: number };
const known = files as Record<string, File>;
type More = Pick<Media, "screen" | "caption" | "needsPermission">;

function file(src: string) {
  const f = known[src];
  if (!f && process.env.NODE_ENV === "development") { copies.set(src, [{ src, width: 1600 }]); return { width: 1600, height: 1000, bytes: 0 }; } // a picture that is being made leaves a gap, not a broken site
  if (!f) throw new Error(`${src} is not in lib/data/media-files.json: run bun scripts/media-files.mjs`);
  return f;
}

const copy = /-(sm|\d{3,4})(\.\w+)$/;
const copies = new Map<string, { src: string; width: number }[]>();
for (const [src, { width }] of Object.entries(known)) {
  const whole = src.replace(copy, "$2");
  const of = known[whole] ? whole : src; // a name that only happens to end in a number
  copies.set(of, [...(copies.get(of) ?? []), { src, width }].sort((a, b) => a.width - b.width));
}

const still = (path: string) => [`${path}.avif`, `${path}.webp`].find((f) => known[f]) ?? `${path}.avif`;
// The copy for a place that takes only one file.
function small(src: string) {
  const c = copies.get(src)!.find((x) => x.src !== src && x.width > 400);
  return c && { src: c.src, ...known[c.src]! };
}

export function image(path: string, alt: Text, more: More = {}): Media {
  const src = still(`/images/projects/${path}`);
  return { kind: "image", src, ...file(src), small: small(src), sizes: copies.get(src)!, alt, ...more };
}

export function film(path: string, alt: Text, more: More = {}): Media {
  const src = `/videos/${path}.mp4`;
  const poster = still(`/images/projects/${path}-poster`);
  file(poster);
  return { kind: "film", src, ...file(src), small: small(src), sizes: copies.get(src)!, poster, posterSmall: small(poster)?.src, posterSizes: copies.get(poster)!, alt, ...more };
}
