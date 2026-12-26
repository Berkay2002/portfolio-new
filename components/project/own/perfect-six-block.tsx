import { css } from "./parts";
import type { One } from "./perfect-six-teams";

// A block for each Pokémon, in the colours of its types, with a pattern worked out from its name: the same name always gives the same block.
const colours: Record<string, string> = {
  Normal: "#d9cfb4", Fire: "#ee6a35", Water: "#4f8fdc", Electric: "#f6cc3c", Grass: "#6dbb55", Ice: "#a5e0e4", Fighting: "#c64c3e", Poison: "#a467c4", Ground: "#d09a55",
  Flying: "#a9bff2", Psychic: "#f27a9c", Bug: "#a9bf33", Rock: "#a58a5a", Ghost: "#7863b0", Dragon: "#5a62d8", Dark: "#5d4d45", Steel: "#a3b1bf", Fairy: "#f3a9cf",
};
const pattern = (name: string) => {
  let h = 7;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  let d = "";
  for (let y = 0; y < 6; y++) for (let x = 0; x < 3; x++) {
    h = (Math.imul(h, 1103515245) + 12345) >>> 0;
    if ((h >>> 16) % 100 < 52) d += `M${x} ${y}h1v1h-1zM${5 - x} ${y}h1v1h-1z`;
  }
  return d;
};

export const Block = ({ of, n, className = "" }: { of: One; n: number; className?: string }) => {
  const [a, b] = of.types;
  return (
    <div className={`pfs-block ${className}`} style={css({ "--a": colours[a!]!, "--b": b ? colours[b]! : `color-mix(in srgb, ${colours[a!]} 62%, #151812)`, "--n": n })}>
      <svg aria-hidden="true" viewBox="0 0 6 6"><path d={pattern(of.name)} /></svg>
      <p><b>{of.name}</b> <span lang="en">{of.types.join(", ")}</span></p>
    </div>
  );
};
// The same block as it stands on paper: only its lines.
export const Drawn = ({ of }: { of: One }) => <svg aria-hidden="true" className="pfs-drawn" viewBox="0 0 6 6"><path d={pattern(of.name)} /></svg>;
