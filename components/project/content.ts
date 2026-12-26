import { allowed } from "@/lib/site/permission";
import { to } from "@/lib/site/i18n";
import type { Locale, Media, Project } from "@/types";
import { old } from "./copy";
import { isDrawn } from "./sketch";

// Server only. What a project's page and its place in the list show.
const stem = (src: string) => src.replace(/^\/(images\/projects|videos)\//, "").replace(/\.\w+$/, "");

// `wide` is for computers and `tall` for phones on the first screen; `rest` is everything else.
export function pictures(p: Project) {
  const all = (p.media ?? []).filter(allowed);
  const films = new Set(all.filter((m) => m.kind === "film").map((m) => stem(m.src)));
  const media = all.filter((m) => m.kind === "film" || !films.has(stem(m.src))); // not the film and a frame of the same film
  const wide = media.find((m) => m.screen !== "phone");
  const tall = media.find((m) => m.screen === "phone");
  // A "-close" is one detail of the picture with the same name, for phones: never a picture more in the row.
  const names = new Set(media.map((m) => stem(m.src)));
  const again = (m: Media) => names.has(stem(m.src).replace(/-close$/, "")) && stem(m.src).endsWith("-close");
  const rest = media.filter((m) => m !== wide && m !== tall);
  return { wide, tall, close: rest.find(again), rest: rest.filter((m) => !again(m)) };
}

// How the first screen is composed (lead.tsx), and what is left for the rest of the page. `swap`: phones see `tall` first and
// computers `wide`, so each gets the other one further down.
export function stage(p: Project) {
  const found = pictures(p);
  const near = p.id === "stackkit" ? found.close : undefined; // whole parts of the page, where the wide picture cuts one
  // Where there is no phone screen, a phone sees the close version of the wide picture first.
  const same = !near && !found.tall && found.close && found.wide && stem(found.close.src) === `${stem(found.wide.src)}-close` ? found.close : undefined;
  if (same && !isDrawn(p.id)) return { lead: "screen" as const, wide: found.wide, tall: same, rest: found.rest, swap: false };
  const { wide, tall, rest } = near ? { ...found, wide: near } : found;
  const all = [wide, tall, ...rest].filter((m) => m !== undefined);
  if (p.id === "the-meridian" && wide) return { lead: "film" as const, wide, rest };
  // The engine on the first screen is made from the same model as the two renders.
  if (p.id === "ignition-lab") return { lead: "engine" as const, wide, rest: all.filter((m) => m.screen) };
  if (p.id === "genomlyst") return { lead: "figure" as const, rest: all }; // the reader from its own start page, cut out
  if (p.id === "voxel-project") return { lead: "world" as const, rest: all }; // drawn by the same script as in the list
  if (p.id === "albyradet") return { lead: "square" as const, rest: all }; // the same square as in the list
  if (isDrawn(p.id)) return { lead: "bare" as const, rest: all }; // the drawing comes first
  if (!wide && !tall) return { lead: "bare" as const, rest };
  const r = wide && !wide.screen && !near ? wide.width / wide.height : 0;
  if (wide && r) return { lead: r < 1.1 ? ("disc" as const) : ("scene" as const), wide, rest: tall ? [tall, ...rest] : rest };
  return { lead: "screen" as const, wide, tall, rest, swap: Boolean(wide && tall) };
}
export type Stage = ReturnType<typeof stage>;

// The first of these pictures, by file name, that may be shown and isn't on the first screen already. For the pages that place
// theirs by hand (own/).
export const finder = (p: Project, shown: Stage) => {
  const media = (p.media ?? []).filter(allowed);
  const used = "wide" in shown && shown.lead !== "engine" ? shown.wide : undefined; // the engine is a drawing of its own
  return (names: string, kind: Media["kind"] = "image") =>
    names.split(" ").map((n) => media.find((m) => m.kind === kind && stem(m.src).endsWith(`/${n}`))).find((m) => m && (!used || stem(m.src) !== stem(used.src)));
};

// Pages of this site open in the same window, in the same language.
export const links = (p: Project, lang: Locale) =>
  (p.links ?? []).map((l) => {
    const inside = /^\/(papers|playground|projects)/.test(l.href);
    return { href: inside ? to(lang, l.href) : l.href, label: l.label[lang], inside };
  });
export type Out = ReturnType<typeof links>[number];

// The first thing to read: why he built it, or the older ingress where that isn't written yet.
export const opening = (p: Project, lang: Locale) => p.why?.[lang] ?? old(p, "description", lang);
