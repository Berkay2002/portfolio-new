import type { Text, ThesisBenchmarkData } from "@/types";

// Each model's average pass rate over its ways to be instructed: one agent alone, and the work split between several.
export function changes(results: ThesisBenchmarkData["mainResults"]) {
  const pass = (model: string, strategy: string) => {
    const all = results.filter((r) => r.model === model && r.strategy === strategy).map((r) => r.passRate);
    return all.reduce((a, b) => a + b, 0) / all.length;
  };
  return [...new Set(results.map((r) => r.model))].map((model) => ({ model, from: pass(model, "ReAct"), to: pass(model, "P&E") })).sort((a, b) => b.to - a.to);
}

// What the thesis found, as a broad band for each model: the share of tasks it solved alone, and with the work split between agents.
// The middle of a band is true to one scale from edge to edge. All three have equally long slopes, so the steepness can be compared too.
const [LO, HI] = [63.6, 91.4];
const y = (v: number) => (((HI - v) / (HI - LO)) * 100).toFixed(2);

export function Slope({ rows, left, right, label, note }: { rows: { model: string; from: number; to: number }[]; left: string; right: string; label: string; note: string }) {
  return (
    <figure className="slope">
      <p aria-hidden="true" className="slope-ends">
        <span>{left}</span>
        <span>{right}</span>
      </p>
      <div aria-label={label} className="slope-plot" role="img">
        {rows.map((r) => (
          <div className="slope-row" key={r.model} style={{ "--a": y(r.from), "--b": y(r.to) } as React.CSSProperties}>
            <div className="slope-band">
              <b className="slope-from">{Math.round(r.from)} <i>%</i></b>
              <b className="slope-to">{Math.round(r.to)} <i>%</i></b>
            </div>
            <p>{r.model}</p>
          </div>
        ))}
      </div>
      <figcaption>{note}</figcaption>
    </figure>
  );
}

export const slopeCopy = {
  left: { en: "One agent", sv: "En agent" },
  right: { en: "Several agents", sv: "Flera agenter" },
} satisfies Record<string, Text>;
