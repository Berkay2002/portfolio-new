"use client";

import { type ComponentProps, type ComponentType, lazy } from "react";
import type { Calendar } from "./kliv-calendar";
import type { Sew } from "./medieteknik-sew";
import type { Build } from "./perfect-six-build";
import type { Mix } from "./spotifast-mix";
import type { First } from "./upstage-first";
import type { Change } from "./vokko-change";

// The parts one can use, each in a file of its own: a page loads its own, and not those of all the others. A server page can't show a lazy part itself, so each has a function round it.
const own = <P extends object>(load: () => Promise<ComponentType<P>>) => lazy(() => load().then((c) => ({ default: c }))) as unknown as ComponentType<P>;
const Kliv = own(() => import("./kliv-calendar").then((m) => m.Calendar)), Spf = own(() => import("./spotifast-mix").then((m) => m.Mix)), Ups = own(() => import("./upstage-first").then((m) => m.First)), Vkk = own(() => import("./vokko-change").then((m) => m.Change));
const Mtk = own(() => import("./medieteknik-sew").then((m) => m.Sew)), Pfs = own(() => import("./perfect-six-build").then((m) => m.Build));

export const KlivCalendar = (p: ComponentProps<typeof Calendar>) => <Kliv {...p} />;
export const MtkSew = (p: ComponentProps<typeof Sew>) => <Mtk {...p} />;
export const PfsBuild = (p: ComponentProps<typeof Build>) => <Pfs {...p} />;
export const SpfMix = (p: ComponentProps<typeof Mix>) => <Spf {...p} />;
export const UpsFirst = (p: ComponentProps<typeof First>) => <Ups {...p} />;
export const VokkoChange = (p: ComponentProps<typeof Change>) => <Vkk {...p} />;
