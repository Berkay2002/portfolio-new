// The Meridian as pictures one can ask for by their place in the film, in any order: its own page (own/meridian-stage.ts, a ring) and the start page
// (start/scene/scene.ts). A file holds `piece` pictures (design/tools/meridian_page.py, film4k.py); the files are fetched around the place one is at,
// and unpacked a group of `key` pictures at a time by the browser's own video decoder. Two groups are kept: a picture of 2560 takes 15 to 22 MB.
export type Cut = { dir: string; codec: string; w: number; h: number; desc?: string };
// In Safari a bitmap made of a film's picture takes 13 to 30 ms to hand to the graphics chip, and the decoder's own frame 1 ms, when it is HEVC. The others
// have few frames to lend out, and there a bitmap costs nothing.
const apple = () => navigator.vendor.startsWith("Apple");
export type Picture = ImageBitmap | VideoFrame;
type Packet = { at: number; key: boolean; data: Uint8Array<ArrayBuffer> };

export const best = (cuts: Cut[]) => (apple() ? [...cuts].sort((a, b) => Number(b.codec.startsWith("hvc1")) - Number(a.codec.startsWith("hvc1"))) : cuts);
export async function readable(cuts: Cut[]) {
  if (!("VideoDecoder" in globalThis)) return undefined;
  for (const c of best(cuts)) {
    try {
      if ((await VideoDecoder.isConfigSupported(config(c))).supported) return c;
    } catch {}
  }
  return undefined;
}
const config = (c: Cut): VideoDecoderConfig => ({ codec: c.codec, codedWidth: c.w, codedHeight: c.h, optimizeForLatency: true, ...(c.desc ? { description: Uint8Array.from(atob(c.desc), (x) => x.charCodeAt(0)) } : {}) });

// `only`: the film has pictures for these places and no others.
export function openFilm(cut: Cut, total: number, changed: () => void, only: (k: number) => boolean = () => true, { piece: PIECE, key: KEY } = { piece: 48, key: 24 }) {
  const packets = new Map<number, Packet[]>(); // by piece
  const asked = new Set<number>();
  const pictures = new Map<number, Picture>(); // by place in the ring
  const count = Math.ceil(total / KEY);
  let wanted: number[] = [], busy = false, dead = false, loading = 0, decoder: VideoDecoder | undefined, now = 0, misses = 0;
  const done = new Set<number>(); // groups that are whole in `pictures`

  const drop = () => {
    // The first picture of the group one has just left backwards stays: the last of this group flows into it.
    for (const [k, p] of pictures) if (!wanted.includes(Math.floor(k / KEY)) && k !== (wanted[0] ?? -2) * KEY + KEY) { p.close(); pictures.delete(k); }
    for (const g of done) if (!wanted.includes(g)) done.delete(g);
  };
  function make() {
    decoder = new VideoDecoder({
      output: (frame) => {
        const k = Math.round(frame.timestamp / 1000), g = Math.floor(k / KEY);
        if (dead || !wanted.includes(g) || pictures.has(k)) return frame.close();
        if (apple()) { pictures.set(k, frame); if (Math.abs(k - now) < KEY) changed(); return; }
        createImageBitmap(frame).then((p) => {
          frame.close();
          if (dead || !wanted.includes(g) || pictures.has(k)) return p.close();
          pictures.set(k, p);
          if (Math.abs(k - now) < KEY) changed();
        }, () => frame.close());
      },
      error: () => (decoder = undefined),
    });
    decoder.configure(config(cut));
    return decoder;
  }
  async function load(n: number) {
    asked.add(n);
    loading++;
    try {
      const r = await fetch(`${cut.dir}${String(n).padStart(2, "0")}.bin`);
      if (!r.ok) throw new Error(`${r.status}`);
      const b = await r.arrayBuffer(), v = new DataView(b), many = v.getUint32(0, true), out: Packet[] = [];
      for (let i = 0, at = 4 + many * 8; i < many; i++) {
        const size = v.getUint32(4 + i * 8, true);
        out.push({ at: n * PIECE + v.getUint16(8 + i * 8, true), key: v.getUint16(10 + i * 8, true) === 1, data: new Uint8Array(b, at, size) });
        at += size;
      }
      packets.set(n, out);
    } catch {
      setTimeout(() => asked.delete(n), 3000); // the net was away: ask again
    }
    loading--;
    next();
  }
  async function unpack() {
    if (busy || dead) return;
    const g = wanted.find((x) => !done.has(x) && packets.has(Math.floor((x * KEY) / PIECE)));
    if (g === undefined) return;
    busy = true;
    try {
      const d = decoder?.state === "configured" ? decoder : make();
      const mine = packets.get(Math.floor((g * KEY) / PIECE))!.filter((p) => Math.floor(p.at / KEY) === g);
      for (const p of mine) d.decode(new EncodedVideoChunk({ type: p.key ? "key" : "delta", timestamp: p.at * 1000, data: p.data }));
      await d.flush();
      done.add(g);
      misses = 0;
    } catch {
      misses++;
      decoder = undefined; // the decoder was taken away, on a phone that slept for example. A new one is made for the next group.
      await new Promise((r) => setTimeout(r, 200));
    }
    busy = false;
    unpack();
  }
  const mod = (g: number) => ((g % count) + count) % count;
  let line: number[] = []; // pieces in the order they are needed
  const next = () => {
    for (const n of line) {
      if (loading > 2) break;
      if (!asked.has(n) && only(n * PIECE)) load(n);
    }
    unpack();
  };
  return {
    // `k`: the place, `way`: 1 onwards or -1 back, `ahead`: how many pieces to fetch in front
    want(k: number, way: number, ahead: number) {
      now = k;
      const g = Math.floor(k / KEY), near = [g, mod(only(mod(g + way) * KEY) ? g + way : g - way)];
      if (near.some((x, i) => x !== wanted[i])) {
        wanted = near;
        drop();
      }
      const p = Math.floor(k / PIECE), pieces = Math.ceil(total / PIECE), all = [p];
      for (let i = 1; i <= ahead; i++) all.push((p + i * way + pieces) % pieces);
      all.push((p - way + pieces) % pieces);
      line = all;
      next();
    },
    // The nearest picture there is, not further away than `reach`.
    near(k: number, reach = 6): [number, Picture] | undefined {
      let best: [number, Picture] | undefined;
      for (const [at, p] of pictures) if (Math.abs(at - k) <= reach && (!best || Math.abs(at - k) < Math.abs(best[0] - k))) best = [at, p];
      return best;
    },
    // Lets go of the pictures, a few hundred MB, until one asks again. What was fetched is kept.
    sleep() {
      wanted = [];
      drop();
    },
    get: (k: number) => pictures.get(k),
    has: (k: number) => done.has(Math.floor(k / KEY)),
    loaded: () => packets.size,
    broken: () => misses > 3,
    stop() {
      dead = true;
      for (const p of pictures.values()) p.close();
      pictures.clear();
      if (decoder?.state !== "closed") decoder?.close();
    },
  };
}
export type Film = ReturnType<typeof openFilm>;
