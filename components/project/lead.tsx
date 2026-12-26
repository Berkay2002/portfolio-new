import { Square } from "@/components/list/scenes/albyradet";
import { VoxelWorld } from "@/components/list/scenes/voxel-project";
import { Word } from "@/components/site/word";
import { look, nameOf, wordOf } from "@/lib/site/fields";
import { fit } from "@/lib/site/type";
import type { Locale, Project } from "@/types";
import type { Stage } from "./content";
import { words } from "./copy";
import { Cut } from "./own/lazy";
import { Meridian } from "./own/meridian";
import { Shot } from "./picture";
import { notes, opens } from "./sketch";

// Ignition Lab: his own model, opening in front of the word, drawn as on the start page. Made by design/tools/engine_files.py.
const still = "/images/projects/ignition-lab/v8-open";
const engine = {
  wide: { film: "/videos/ignition-lab/v8-open.mp4", front: `${still}-front-1200.avif 1200w, ${still}-front.avif 2400w`, sizes: "(max-width: 1023px) 93vw, 68vw", width: 2400, height: 2400 },
  tall: { film: "/videos/ignition-lab/v8-open-phone.mp4", front: `${still}-phone-front-860.avif 860w, ${still}-phone-front.avif 1440w`, sizes: "117vw", width: 1440, height: 1440 },
};

// Genomlyst: the woman who reads the report, from its own start page (design/tools/own_shapes.py), or the report itself (design/tools/genomlyst_report.mjs).
// Which of them stands on its first screen is chosen here, and nothing else on the page depends on it.
const GENOMLYST: "reader" | "genomlyst-report" = "reader";
const genomlystSizes = { reader: [640, 740, 860, 1147].map((w) => `/images/own/reader-${w}.avif ${w}w`).join(", "), "genomlyst-report": "/images/own/genomlyst-report-sm.webp 640w, /images/own/genomlyst-report-md.webp 860w, /images/own/genomlyst-report.webp 1147w" };

// Phones: the whole first screen, down to under the button, is never taller than what is seen when the visit begins. The picture takes
// what the word and the text leave (.fit in project.css). This is the height it stops at, in hundredths of the width.
const most: Record<string, number> = { albyradet: 208, atom: 194, "fractured-crown": 225, genomlyst: 185, "ignition-lab": 201, inkwell: 194, kliv: 212, medieteknik: 194, "perfect-six": 214, "primitive-ui": 190, "solar-system": 196, spotifast: 199, statsforspotify: 210, vokko: 176, "voxel-project": 193 };

// A short name would fill a wide screen by itself. These are lower there, so the drawing after them (story.tsx) is on the first screen too.
const lower = new Set(["free-tv-addon", "researcher"]);

// The first screen: the word and the picture stand in each other, in the way that suits the picture (stage() in content.ts).
// The sentence and the links come in as children.
export function Lead({ project, lang, stage, children }: { project: Project; lang: Locale; stage: Stage; children: React.ReactNode }) {
  const lines = wordOf(project, lang);
  const two = lines.length > 1;
  const ratio = (tall: number, wide: number) => (two ? ([3.4, 9.5] as const) : ([tall, wide] as const));
  // A picture never covers a letter: the word stands on its upper edge, and a tail (g j p q y) has room to end above it. The line
  // has 0.185 em under the baseline, and the longest tail is 0.237 em.
  const over = /[gjpqy]/.test(lines[lines.length - 1]!) ? -0.25 : project.id === "kliv" ? -0.045 : 0; // Kliv IF: a white word over a white page
  const lap = (tall: number, wide: number) => {
    const [t, w] = ratio(tall, wide).map((r) => fit(lines[lines.length - 1]!, r).size);
    return { "--lap": `${(t! * (0.185 + over) * 0.908).toFixed(2)}vw`, "--lap-wide": `${(w! * (0.185 + over) * 0.946).toFixed(2)}vw` } as React.CSSProperties;
  };
  const word = (tall: number, wide: number) => <div className={/[ÅÄÖåäö]/.test(lines[0]!) ? "stand ringed" : "stand"}><Word lines={lines} tall={ratio(tall, wide)[0]} wide={ratio(tall, wide)[1]} /></div>;
  const made = stage.wide?.caption?.[lang] ?? notes[project.id]?.[lang]; // what the reader should know about the picture: made up content, a design that isn't live
  const say = <div className="spoken"><div>{children}{made ? <p className="made">{made}</p> : null}</div></div>;
  const said = { play: words.play[lang], pause: words.pause[lang], label: stage.wide?.alt[lang] ?? nameOf(project, lang) };

  const root = most[project.id] ? "lead fit" : "lead", here = { "data-project": project.id };
  const room = (style?: React.CSSProperties) => ({ ...style, "--most": `${most[project.id]}vw` }) as React.CSSProperties;

  switch (stage.lead) {
    // The Meridian: the first screen is the beginning of the whole page's flight.
    case "film":
      return <Meridian lang={lang}>{children}</Meridian>;
    case "engine":
      return (
        <section {...here} className={`${root} thing`} style={room()}>
          {word(2, 5.4)}
          <div className="view"><Cut {...said} {...engine} /></div>
          {say}
        </section>
      );
    case "figure":
      return (
        <section {...here} className={`${root} thing figure`} style={room()}>
          {word(2, 5.4)}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <div className="view"><img alt={words[GENOMLYST][lang]} fetchPriority="high" height={1046} sizes="(min-width: 900px) 62vw, 100vw" src={`/images/own/${GENOMLYST}.webp`} srcSet={genomlystSizes[GENOMLYST]} width={1147} /></div>
          {say}
        </section>
      );
    // Edge to edge, and its upper edge melts over the foot of the word.
    case "scene":
      return (
        <section {...here} className={`${root} vista`} style={room(lap(2, 5.4))}>
          {word(2, 5.4)}
          <div className="view"><Shot eager lang={lang} m={stage.wide} sizes="(max-width: 899px) 210vw, 100vw" /></div>
          {say}
        </section>
      );
    // VoxelCraft: the piece of its world from the list, larger. The word stands in the same sky, in front of the clouds.
    case "world":
      return (
        <section {...here} className={`${root} thing world`} style={room()}>
          {word(2, 5.4)}
          <div className="view"><VoxelWorld alt={words.world[lang]} eager pause={[words.pause[lang], words.play[lang]]} sizes="(max-width: 599px) 84vw, 80svh" /></div>
          {say}
        </section>
      );
    // Albyrådet: the square from the list, larger. The hoop stands up beside the word.
    case "square":
      return (
        <section {...here} className={`${root} thing court`} style={room()}>
          {word(2, 5.4)}
          <div className="view"><Square alt={words.square[lang]} eager pause={[words.pause[lang], words.play[lang]]} sizes="(max-width: 599px) 92vw, min(56vw, 86svh)" /></div>
          {say}
        </section>
      );
    // A square film is a round window under the word.
    case "disc":
      return (
        <section {...here} className={`${root} thing disc`} style={room(lap(1.8, 5.4))}>
          {word(1.8, 5.4)}
          <div className="view"><Shot eager lang={lang} m={stage.wide} sizes="(min-width: 900px) 56vw, 100vw" /></div>
          {say}
        </section>
      );
    // As large as the screen allows, out to the edge of the page. Phones get the phone's own screen when there is one.
    case "screen":
      return (
        <section {...here} className={`${root} screen ${stage.tall ? "has-tall" : ""} ${stage.tall?.screen === "phone" ? "" : "has-near"} ${stage.wide ? "" : "no-wide"}`} style={room(lap(stage.tall ? 2 : 1.7, 5.8))}>
          {word(stage.tall ? 2 : 1.7, 5.8)}
          {stage.wide ? <div className="view wide"><Shot eager hidden={stage.tall ? "(max-width: 599px)" : undefined} lang={lang} m={stage.wide} sizes="(min-width: 900px) 72vw, 100vw" /></div> : null}
          {stage.tall ? <div className="view tall"><Shot eager hidden={stage.wide ? "(min-width: 600px)" : undefined} lang={lang} m={stage.tall} sizes="(min-width: 900px) 24vw, 100vw" /></div> : null}
          {say}
        </section>
      );
    // No picture: a drawing of what it is, placed differently on each page (project.css), or the word alone.
    default: {
      const colours = look(project.id), drawn = opens[project.id]?.(colours, lang);
      if (drawn) return (
        <section {...here} className="lead opens">
          {word(1.7, 5.4)}
          <div className="view">{drawn}</div>
          {say}
        </section>
      );
      return (
        <section {...here} className={`lead bare ${lower.has(project.id) ? "lower" : ""}`}>
          {lower.has(project.id) ? word(1.3, 5.4) : word(1.3, 3)}
          {say}
        </section>
      );
    }
  }
}
