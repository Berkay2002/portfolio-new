import { fit } from "@/lib/site/type";

// A question as a huge line of its own: whole on a wide screen, and broken at "|" on a phone, where each half fills the line.
// `tight`: the parts are one word, so nothing stands between them.
export function Line({ text, tight = false, wide = 12.5 }: { text: string; tight?: boolean; wide?: number }) {
  const between = tight ? "" : " ";
  const parts = text.split("|");
  const w = fit(parts.join(between), wide);
  return (
    <span className="as-huge" style={{ "--ww": w.wdth, "--ws": w.size } as React.CSSProperties}>
      {parts.map((part, i) => {
        const t = fit(part, 5.6);
        return <span key={part} style={{ "--tw": t.wdth, "--ts": t.size } as React.CSSProperties}>{part}{i < parts.length - 1 ? between : ""}</span>;
      })}
    </span>
  );
}
