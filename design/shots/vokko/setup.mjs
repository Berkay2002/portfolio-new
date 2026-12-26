// setup.mjs <copy of github.com/Berkay2002/vokko> <folder with soup.png, cabin.png, bike.png>: puts the made-up community into the copy's demo mode.
// Never run it on a working copy. Only example content changes, never the interface.
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const [repo, pictures] = process.argv.slice(2);
const app = path.join(repo, "apps/desktop"), demo = path.join(app, "public/demo"), here = import.meta.dirname;
mkdirSync(demo, { recursive: true });
cpSync(path.join(here, "seed.ts.txt"), path.join(app, "src/api/mock/seed.ts"));
const change = (file, ...pairs) => {
  let s = readFileSync(path.join(app, file), "utf8");
  for (const [from, to] of pairs) {
    if (s.includes(to)) continue;
    if (!s.includes(from)) throw new Error(`${file} no longer has: ${from}`);
    s = s.replace(from, to);
  }
  writeFileSync(path.join(app, file), s);
};
// Who is speaking is decided by the shot (window.__demo.speaking), not by chance. All cameras are off, so the call shows the app's own avatars.
change("src/voice/fakeTransport.ts", ["this.cb.speaking(this.on ? this.options.participants() : []);", "this.cb.speaking(((window as any).__demo?.speaking ?? []).map((n: string) => sessionStorage.getItem(`vokko.mock.userId.${n}`)));"]);

for (const f of ["cabin.png", "soup.png", "bike.png"]) cpSync(path.join(pictures, f), path.join(demo, f));
await sharp(path.join(pictures, "soup.png")).extract({ left: 0, top: 60, width: 1672, height: 720 }).png().toFile(path.join(demo, "soup-wide.png"));
const icon = (bg, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="${bg}"/>${body}</svg>`;
writeFileSync(path.join(demo, "server-table.svg"), icon("#ffc83d", '<g fill="#3a1d5c"><rect x="16" y="40" width="64" height="10" rx="5"/><rect x="24" y="48" width="8" height="28" rx="4"/><rect x="64" y="48" width="8" height="28" rx="4"/><rect x="38" y="18" width="20" height="20" rx="4"/></g><g fill="#ffc83d"><circle cx="43.500" cy="23.500" r="2.300"/><circle cx="52.500" cy="32.500" r="2.300"/><circle cx="48" cy="28" r="2.300"/></g>'));
writeFileSync(path.join(demo, "server-climb.svg"), icon("#1f8a70", '<path d="M8 80 38 26l14 22 10-14 28 46Z" fill="#f4f1de"/><path d="m38 26 9 14-9 6-9-4Z" fill="#e07a5f"/>'));
writeFileSync(path.join(demo, "server-film.svg"), icon("#e4572e", '<circle cx="48" cy="48" r="30" fill="#fff4e0"/><g fill="#e4572e"><circle cx="48" cy="31" r="7"/><circle cx="48" cy="65" r="7"/><circle cx="31" cy="48" r="7"/><circle cx="65" cy="48" r="7"/></g>'));
writeFileSync(path.join(demo, "server-leaf.svg"), icon("#35618f", '<path d="M20 74C16 38 42 18 78 20c2 36-18 60-52 54Z" fill="#a7d676"/><path d="M22 76c10-20 24-32 40-40" fill="none" stroke="#35618f" stroke-width="5" stroke-linecap="round"/>'));
console.log("ready:", app);
