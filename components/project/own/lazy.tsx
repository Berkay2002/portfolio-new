"use client";

import { type ComponentType, lazy } from "react";

// The parts one can use, each in a file of its own, so that a page loads its own and not those of all the others: all projects are one route, and what a page
// here imports directly ends up in one file that every project page loads. A new part gets a line here. (A server page can't show a lazy part itself, so it gets a function round it.)
function part<P extends object>(load: () => Promise<ComponentType<P>>) {
  const Part = lazy(() => load().then((c) => ({ default: c }))) as unknown as ComponentType<P>;
  return function Loaded(p: P) { return <Part {...p} />; };
}

export const Levels = part(() => import("./alertz-levels").then((m) => m.Levels));
export const Fan = part(() => import("./animatch-fan").then((m) => m.Fan));
export const Hall = part(() => import("./chatbot-hall").then((m) => m.Hall));
export const Marks = part(() => import("./clairvoyant-marks").then((m) => m.Marks));
export const Bridge = part(() => import("./ea-bygg-bridge").then((m) => m.Bridge));
export const Took = part(() => import("./fasttalk-took").then((m) => m.Took));
export const Level = part(() => import("./finly-level").then((m) => m.Level));
export const Phrase = part(() => import("./finly-phrase").then((m) => m.Phrase));
export const Road = part(() => import("./formula-road").then((m) => m.Road));
export const Drive = part(() => import("./formula-road").then((m) => m.Drive));
export const Wall = part(() => import("./free-tv-wall").then((m) => m.Wall));
export const Again = part(() => import("./genomlyst-again").then((m) => m.Again));
export const Back = part(() => import("./genomlyst-again").then((m) => m.Back));
export const Bench = part(() => import("./ignition-bench").then((m) => m.Bench));
export const Ask = part(() => import("./inkwell-ask").then((m) => m.Ask));
export const Tiles = part(() => import("./inkwell-tiles").then((m) => m.Tiles));
export const Calendar = part(() => import("./kliv-calendar").then((m) => m.Calendar));
export const Board = part(() => import("./litheplan-board").then((m) => m.Board));
export const Sew = part(() => import("./medieteknik-sew").then((m) => m.Sew));
export const Flight = part(() => import("./meridian-flight").then((m) => m.Flight));
export const Floor = part(() => import("./oversee-floor").then((m) => m.Floor));
export const Pick = part(() => import("./pantry-pick").then((m) => m.Pick));
export const Build = part(() => import("./perfect-six-build").then((m) => m.Build));
export const Draw = part(() => import("./primitive-ui-draw").then((m) => m.Draw));
export const Snap = part(() => import("./snapgredient-snap").then((m) => m.Snap));
export const Mix = part(() => import("./spotifast-mix").then((m) => m.Mix));
export const Tower = part(() => import("./stackkit-tower").then((m) => m.Tower));
export const First = part(() => import("./upstage-first").then((m) => m.First));
export const Change = part(() => import("./vokko-change").then((m) => m.Change));
export const Walk = part(() => import("./voxel-walk").then((m) => m.Walk));
export const Cut = part(() => import("../cut").then((m) => m.Cut));
export const SayNo = part(() => import("./thesis-no").then((m) => m.SayNo));
