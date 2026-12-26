import { fit } from "@/lib/site/type";

// A word, or a few lines of them, each stretched to fill the line. `tall` and `wide` are line length divided by capital height
// on a phone and on a wide screen. The lines are for the eye; the real heading is read as one text.
export function Word({ lines, tall = 3.3, wide = 5.6, max, as: Tag = "h1", id }: { lines: string[]; tall?: number; wide?: number; max?: number; as?: "h1" | "h2" | "h3" | "p"; id?: string }) {
  return (
    <Tag className="word" id={id}>
      {lines.map((line, i) => {
        const t = fit(line, tall, max);
        const w = fit(line, wide, max);
        return (
          <span className={i < lines.length - 1 && /[gjpqy]/.test(line) ? "deep" : undefined} key={i} style={{ "--tw": t.wdth, "--ts": t.size, "--ww": w.wdth, "--ws": w.size } as React.CSSProperties}>
            {line}
            {i < lines.length - 1 ? " " : ""}
          </span>
        );
      })}
    </Tag>
  );
}
