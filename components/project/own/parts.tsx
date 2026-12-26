import type { Locale, Media } from "@/types";
import { Picture } from "../picture";

// A part of a page in one flat colour, edge to edge. The header reads data-field and data-ink and takes the same colours.
export function Band({ field, ink, className = "", children }: { field: string; ink: string; className?: string; children: React.ReactNode }) {
  return <section className={`band ${className}`} data-field={field} data-ink={ink} style={{ "--field": field, "--ink": ink } as React.CSSProperties}>{children}</section>;
}

// A screenshot on a band of its own background colour, so that its edges can't be seen. Nothing when it may not be shown.
export function Pic({ m, lang, className = "", sizes = "(max-width: 759px) 168vw, 100vw", say }: { m?: Media; lang: Locale; className?: string; sizes?: string; say?: boolean }) {
  return m ? <Picture caption={say ? m.caption?.[lang] : undefined} className={className} lang={lang} m={m} sizes={sizes} /> : null;
}

// The same place in the page: the wide picture on a wide screen, and its close version, which can be read, on a phone.
export function Near({ find, name, kind, lang, className = "", say }: { find: Find; name: string; kind?: Media["kind"]; lang: Locale; className?: string; say?: boolean }) {
  const wide = find(name, kind), close = find(`${name}-close`, kind);
  if (!wide || !close) return <Pic className={`melt ${className}`} lang={lang} m={wide ?? close} say={say} />;
  return (
    <>
      <Pic className={`melt if-wide ${className}`} lang={lang} m={wide} say={say} sizes="100vw" />
      <Pic className="near if-narrow" lang={lang} m={close} say={say} sizes="100vw" />
    </>
  );
}

export type Find = (name: string, kind?: Media["kind"]) => Media | undefined;
export const css = (vars: Record<string, string | number>) => vars as React.CSSProperties;
