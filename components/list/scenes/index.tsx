import type { Locale, Project } from "@/types";
import { Square } from "./albyradet";
import { Site } from "./ea-bygg";
import { Talk } from "./fasttalk";
import { Engine } from "./engine";
import { House } from "./genomlyst";
import { Paper } from "./inkwell";
import { Bars } from "./kliv";
import { ribbons } from "./shapes";
import { Terms } from "./litheplan";
import "./scenes.css";
import { Tests } from "./thesis";
import { App } from "./vokko";
import { VoxelWorld } from "./voxel-project";

// One large thing for each project, taken from its own work, standing free in the project's colour. Pictures for the eye only: the
// name and the sentence beside it say what it is. Each has one small movement of its own that goes on while it is the chosen one.
// `whole`: it has words or faces that must not be cut, so it fits inside its box and stands clear of the wave under it.
const Draw = ({ children, from = "xMinYMin", view = "0 0 840 900", whole }: { children: React.ReactNode; from?: string; view?: string; whole?: boolean }) => (
  <svg className={whole ? "whole" : undefined} preserveAspectRatio={`${from} ${whole ? "meet" : "slice"}`} viewBox={view}>{children}</svg>
);
const n = (i: number) => ({ "--n": i }) as React.CSSProperties;

const Upstage = () => (
  <Draw from="xMaxYMin" view="0 0 800 968" whole>
    {/* On an upright screen the ribbons come in from its left edge. */}
    {ribbons.toReversed().map((d, i) => <path className={`ribbon back r${i}`} d={d.replace(/^M-40 (\d+)H.*/, "M-900 $1H0")} key={d} />)}
    {ribbons.toReversed().map((d, i) => <path className={`ribbon r${i}`} d={d} key={d} />)}
    {ribbons.map((d, i) => <path className="runs back" d={d.replace("M-40", "M-900")} key={d} style={n(i)} />)}
    {ribbons.map((d, i) => <path className="runs side" d={d} key={d} style={n(i)} />)}
    <text className="last" x="24" y="926">9</text>
    <text className="first" x="640" y="174">1</text>
  </Draw>
);
const scenes: Record<string, ((p: { lang: Locale }) => React.ReactNode) | undefined> = {
  kliv: ({ lang }) => <Bars lang={lang} />, "ea-bygg-detalj": Site, albyradet: () => <Square />, genomlyst: House, statsforspotify: Upstage, litheplan: Terms, vokko: App, inkwell: Paper, "ignition-lab": Engine, thesis: Tests, fasttalk: Talk, "voxel-project": () => <VoxelWorld />,
};
export const sceneOf = (p: Project) => scenes[p.id];
