import { contrast } from "@/lib/site/colour";
import { type Look, paint } from "@/lib/site/fields";

// The edge of a liquid: a few round swells, different for every project but always the same for one.
export function shore(seed: string) {
  let s = 7;
  for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  const rnd = () => ((s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0) / 4294967296);
  const n = 5;
  const first = rnd();
  const p = Array.from({ length: n + 1 }, (_, i) => [(i / n + (i && i < n ? (rnd() - 0.5) * 0.12 : 0)) * 1000, 100 * (0.08 + 0.8 * ((i % 2 ? 0.55 : 0.05) + rnd() * 0.42 + (first - 0.5) * 0.1))]);
  let d = `M0 101V${p[0]![1]!.toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const [a, b] = [p[i]!, p[i + 1]!];
    const h = (b[0]! - a[0]!) * 0.46; // level at the top and bottom of every swell
    d += `C${(a[0]! + h).toFixed(1)} ${a[1]!.toFixed(1)} ${(b[0]! - h).toFixed(1)} ${b[1]!.toFixed(1)} ${b[0]!.toFixed(1)} ${b[1]!.toFixed(1)}`;
  }
  return `${d}V101Z`;
}

// A part of a page whose colour rises over the one before it. `look.word` should be readable on both sides of the edge.
export function Pour({ look, before, seed, className = "", children, as: Tag = "section", id }: { look: Omit<Look, "next">; before: string; seed: string; className?: string; children: React.ReactNode; as?: "section" | "footer" | "div"; id?: string }) {
  // A word that can't be read on the colour before waits for its own. The same colour as before is fine: it is uncovered, letter by letter.
  const late = look.word !== before && contrast(look.word, before) < 3;
  return (
    <Tag className={`pour${late ? " late" : ""} ${className}`} data-field={look.field} data-ink={look.ink} id={id} style={{ ...paint(look), "--before": before } as React.CSSProperties}>
      <div aria-hidden="true" className="liquid">
        <svg preserveAspectRatio="none" viewBox="0 0 1000 100"><path d={shore(seed)} /></svg>
      </div>
      {children}
    </Tag>
  );
}
