import type { Text, ThesisBenchmarkData } from "@/types";

// Each model's average pass rate over its ways to be instructed: one agent alone, and the work split between several.
export function changes(results: ThesisBenchmarkData["mainResults"]) {
  const pass = (model: string, strategy: string) => {
    const all = results.filter((r) => r.model === model && r.strategy === strategy).map((r) => r.passRate);
    return all.reduce((a, b) => a + b, 0) / all.length;
  };
  return [...new Set(results.map((r) => r.model))].map((model) => ({ model, from: pass(model, "ReAct"), to: pass(model, "P&E") })).sort((a, b) => b.to - a.to);
}

// What the thesis found, as three lines: the share of tasks each model solved alone, and with the work split between agents.
export function Slope({ rows, left, right, label, note }: { rows: { model: string; from: number; to: number }[]; left: string; right: string; label: string; note: string }) {
  const [lo, hi] = [66, 90];
  const y = (v: number) => 100 - ((v - lo) / (hi - lo)) * 100;
  // Where the numbers on the left stand: beside their line, but never on top of each other.
  const starts = [...rows].sort((a, b) => b.from - a.from).map((r) => ({ ...r, at: y(r.from) }));
  for (let i = 1; i < starts.length; i++) starts[i]!.at = Math.max(starts[i]!.at, starts[i - 1]!.at + 11);
  // The same on the right, where a name stands under each number: two that are too close give way half each.
  const ends = rows.map((r) => ({ ...r, at: y(r.to) }));
  for (let i = 1; i < ends.length; i++) {
    const [a, b] = [ends[i - 1]!, ends[i]!];
    const more = Math.max(0, 23 - (b.at - a.at)) / 2;
    a.at -= more;
    b.at += more;
  }
  return (
    <figure className="slope">
      <div aria-label={label} className="slope-plot" role="img">
        <svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 100">
          {rows.map((r, i) => (
            <line key={r.model} strokeWidth={i ? 5 : 14} vectorEffect="non-scaling-stroke" x1="0" x2="100" y1={y(r.from)} y2={y(r.to)} />
          ))}
        </svg>
        {ends.map((r) => (
          <p key={r.model} style={{ "--y": `${r.at}%` } as React.CSSProperties}>
            <b>{Math.round(r.to)} %</b> {r.model}
          </p>
        ))}
        {starts.map((r) => (
          <b className="slope-from" key={r.model} style={{ "--y": `${r.at - 2}%` } as React.CSSProperties}>
            {Math.round(r.from)} %
          </b>
        ))}
      </div>
      <p aria-hidden="true" className="slope-ends">
        <span>{left}</span>
        <span>{right}</span>
      </p>
      <figcaption>{note}</figcaption>
    </figure>
  );
}

export const slopeCopy = {
  left: { en: "One agent", sv: "En agent" },
  right: { en: "Several agents", sv: "Flera agenter" },
} satisfies Record<string, Text>;
