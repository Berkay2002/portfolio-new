// Writes lib/data/media-files.json: the size of every project picture and film. Needs ffprobe.
// Run `bun scripts/media-files.mjs` after adding or changing a file.
import { execFile } from "node:child_process";
import { readdirSync, writeFileSync } from "node:fs";
import { promisify } from "node:util";

const run = promisify(execFile);
const paths = ["images/projects", "videos"]
  .flatMap((dir) => readdirSync(`public/${dir}`, { recursive: true }).map((f) => `${dir}/${f}`))
  .filter((f) => /\.(webp|jpg|png|avif|mp4)$/.test(f))
  .sort();
const out = {};
for (let i = 0; i < paths.length; i += 8) {
  const probed = await Promise.all(paths.slice(i, i + 8).map((f) => run("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:format=duration,size", "-of", "json", `public/${f}`])));
  probed.forEach(({ stdout }, n) => {
    const f = paths[i + n];
    const { streams, format } = JSON.parse(stdout);
    out[`/${f}`] = { width: streams[0].width, height: streams[0].height, bytes: +format.size, ...(f.endsWith(".mp4") && { seconds: Math.round(+format.duration * 10) / 10 }) };
  });
}
writeFileSync("lib/data/media-files.json", `${JSON.stringify(out, null, 1)}\n`);
console.log(paths.length, "files");
