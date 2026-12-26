// make.mjs <master> <project>/<name> [quality]: every size of a picture or a film from one master, into public/. Never larger than the master.
//   node design/shots/make.mjs shot.png vokko/call          a picture: <name>.avif and <name>-860.avif, -1290, -1720, -2560
//   node design/shots/make.mjs frames/ vokko/draw 60        a film: a folder of numbered pictures and its frame rate, or a nearly lossless film and its quality (18; higher is smaller, for grass and other noise)
//   node design/shots/make.mjs frames/ vokko/draw 60 860,1290,2080,2880    the same in just these sizes, for a picture too. The last is the master's own. When there is a folder frames-2080/, the film
//                                                           recorded at that size is taken instead of a smaller copy: a page that scrolls then moves by whole pixels, and the file is a third as heavy
// Afterwards: bun scripts/media-files.mjs. Old files of the same name (.webp, -sm) are removed.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";

const [master, name, given, widths] = process.argv.slice(2), own = widths?.split(",").map(Number);
if (!master || !name) throw new Error("make.mjs <master> <project>/<name> [quality or frames per second]");
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { encoding: "utf8" });
  if (r.status) throw new Error(`${cmd} ${args.join(" ")}\n${r.stderr.slice(-1500)}`);
  return r.stdout;
};
// Everything an earlier run or the old pipeline left under this name.
function clean(dir, base) {
  mkdirSync(dir, { recursive: true });
  for (const f of readdirSync(dir)) if (new RegExp(`^${base}(-(sm|\\d{3,4}))?\\.(avif|webp|mp4)$`).test(f)) rmSync(path.join(dir, f));
}
if (master === "--clean") {
  for (const [dir, n] of [["public/videos", name], ["public/images/projects", name], ["public/images/projects", `${name}-poster`]]) clean(path.join(dir, path.dirname(n)), path.basename(n));
  process.exit();
}
const steps = (width, list) => own ?? [...list.filter((w) => w < width * 0.9), width];

async function still(from, to, quality = 62) {
  const { width: full } = await sharp(from).metadata();
  const width = own?.at(-1) ?? Math.min(full, 3024), dir = path.join("public/images/projects", path.dirname(to)), base = path.basename(to);
  clean(dir, base);
  for (const w of steps(width, [860, 1290, 1720, 2560])) {
    const out = path.join(dir, w === width ? `${base}.avif` : `${base}-${w}.avif`);
    // 4:4:4, or coloured text and thin lines smear. The effort is worth its seconds: it is a fifth of the bytes.
    const { size } = await sharp(from).resize(w, null, { kernel: "lanczos3" }).removeAlpha().avif({ quality, effort: 6, chromaSubsampling: "4:4:4" }).toFile(out);
    console.log(out, w, `${Math.round(size / 1024)} kB`);
  }
}

if (/\.(png|jpe?g|webp|avif|tiff?)$/i.test(master)) await still(master, name, given && +given);
else {
  const frames = statSync(master).isDirectory(), fps = frames ? given || "60" : undefined;
  const first = frames && readdirSync(master).filter((f) => /\.(png|jpg)$/.test(f)).sort()[0];
  const digits = first && first.match(/(\d+)\.\w+$/);
  const input = frames ? ["-framerate", fps, "-start_number", String(+digits[1]), "-i", path.join(master, first.replace(digits[1], `%0${digits[1].length}d`))] : ["-i", master];
  const probe = run("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,color_range,color_space", "-of", "csv=p=0", frames ? path.join(master, first) : master]).trim().split(",");
  const full = +probe[0], width = own?.at(-1) ?? Math.min(full, 2560);
  const dir = path.join("public/videos", path.dirname(name)), base = path.basename(name);
  clean(dir, base);
  const tmp = mkdtempSync(path.join(tmpdir(), "make-"));
  // The poster is the first frame of the film itself, so nothing jumps when it starts.
  run("ffmpeg", ["-v", "error", ...input, "-frames:v", "1", "-vf", frames ? "null" : "scale=in_color_matrix=bt709:out_range=full,format=rgb24", path.join(tmp, "p.png")]);
  await still(path.join(tmp, "p.png"), `${name}-poster`);
  rmSync(tmp, { recursive: true });
  for (const w of steps(width, [860, 1290, 1720])) {
    const out = path.join(dir, w === width ? `${base}.mp4` : `${base}-${w}.mp4`);
    // RGB frames have to be told which matrix to use. The transfer is sRGB, like the frames: with bt709 there, Chrome on a Mac shows the film paler than its poster.
    const vf = `scale=${w}:-2:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p`;
    const same = `${master.replace(/\/$/, "")}-${w}`;
    run("ffmpeg", ["-y", "-v", "error", ...(frames && existsSync(same) ? input.map((x) => x.replace(master, same)) : input), "-an", "-vf", vf, "-c:v", "libx264", "-preset", "slow", "-crf", String((frames || !given ? 18 : +given) + (w === 860 && w !== width ? 4 : 0)), "-tune", "animation", "-g", "120", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "iec61966-2-1", "-movflags", "+faststart", "-map_metadata", "-1", out]);
    console.log(out, w, `${(statSync(out).size / 1048576).toFixed(1)} MB`);
  }
}
