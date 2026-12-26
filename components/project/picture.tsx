import { EMPTY, Film } from "@/components/site/film";
import type { Locale, Media } from "@/types";
import { words } from "./copy";

// For srcSet: every size there is of the picture, or of a film's poster.
export const set = (m: Media) => (m.posterSizes ?? m.sizes).map((f) => `${f.src} ${f.width}w`).join(", ");

// A picture or a film in the size it is shown.
export function Shot({ m, lang, sizes, eager, hidden }: { m: Media; lang: Locale; sizes: string; eager?: boolean; hidden?: string }) {
  if (m.kind === "film")
    return <Film eager={eager} height={m.height} hidden={hidden} label={m.alt[lang]} pause={words.pause[lang]} play={words.play[lang]} poster={m.poster} posterSet={set(m)} sizes={sizes} sources={m.sizes} width={m.width} />;
  // eslint-disable-next-line @next/next/no-img-element
  const img = <img alt={m.alt[lang]} decoding={eager ? "sync" : "async"} fetchPriority={eager ? "high" : undefined} height={m.height} loading={eager ? "eager" : "lazy"} sizes={sizes} src={m.src} srcSet={set(m)} width={m.width} />;
  return hidden ? <picture><source media={hidden} srcSet={EMPTY} />{img}</picture> : img;
}

// The same, and a press shows it as large as the screen allows. Without a script the link goes to the file.
export function Picture({ m, lang, sizes, caption, className = "" }: { m: Media; lang: Locale; sizes: string; caption?: string; className?: string }) {
  return (
    <figure className={`shot ${m.screen === "phone" ? "tall" : ""} ${className}`} style={{ "--r": (m.width / m.height).toFixed(4) } as React.CSSProperties}>
      {m.kind === "film" ? (
        <>
          <Shot lang={lang} m={m} sizes={sizes} />
          <a aria-label={`${words.enlarge[lang]}: ${m.alt[lang]}`} className="over" data-alt={m.alt[lang]} data-poster={m.poster} data-view="film" href={m.src} />
        </>
      ) : (
        <a data-alt={m.alt[lang]} data-view="image" href={m.src}>
          <Shot lang={lang} m={m} sizes={sizes} />
        </a>
      )}
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}
