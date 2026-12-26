import { texts, viewer } from "../story";
import { Animatch, last as anim } from "./animatch";
import { Albyradet, last as alby } from "./albyradet";
import { Alertz, last as alrt } from "./alertz";
import { Clairvoyant, last as clai } from "./clairvoyant";
import { Crown, last as crwn } from "./crown";
import * as drawn from "./drawn";
import { Eabygg, last as eab } from "./ea-bygg";
import { Fasttalk, last as ftlk } from "./fasttalk";
import { Finly, last as finl } from "./finly";
import { Formula, last as frm } from "./formula";
import { FreeTv, last as ftv } from "./free-tv-addon";
import { Genomlyst, last as geno } from "./genomlyst";
import { Ignition, last as iglb } from "./ignition-lab";
import { Inkwell, last as inkw } from "./inkwell";
import { Kliv, last as kliv } from "./kliv";
import { Litheplan, last as lithe } from "./litheplan";
import { last as mtk, Medieteknik } from "./medieteknik";
import { last as meri, MeridianEnd } from "./meridian";
import { Chatbot, last as kom } from "./municipality-chatbot";
import { last as ovs, Oversee } from "./oversee";
import type { Find } from "./parts";
import { last as pfs, PerfectSix } from "./perfect-six";
import { last as pmu, Primitive } from "./primitive-ui";
import { last as pan, Pantry } from "./rust-pantry";
import { last as snp, Snapgredient } from "./snapgredient";
import { last as spf, Spotifast } from "./spotifast";
import { last as stk, Stackkit } from "./stackkit";
import { last as syng, Syngraph } from "./syngraph";
import { last as thes, Thesis } from "./thesis";
import { last as knif, Tooling } from "./tooling";
import { last as ups, Upstage } from "./upstage";
import { last as vok, Vokko } from "./vokko";
import { last as vxlc, Voxel } from "./voxel-project";

type Said = Parameters<typeof texts>[0];
type Own = { page: (said: Said, find: Find) => React.ReactNode; last: string };
const own = (Page: typeof Kliv, last: string): Own => ({ last, page: (said, find) => <><Page find={find} lang={said.lang} t={texts(said)} />{viewer(said.lang)}</> });

// Pages that are composed by hand after the first screen, each from a shape of the project itself. `last` is the colour they end in.
export const owns: Record<string, Own | undefined> = {
  "the-meridian": { last: meri, page: (said) => <><MeridianEnd lang={said.lang} t={texts({ ...said, project: { ...said.project, role: undefined } })} />{viewer(said.lang)}</> }, // the role is told during the flight
  kliv: own(Kliv, kliv),
  albyradet: own(Albyradet, alby),
  genomlyst: own(Genomlyst, geno),
  litheplan: own(Litheplan, lithe),
  vokko: own(Vokko, vok),
  inkwell: own(Inkwell, inkw),
  statsforspotify: own(Upstage, ups),
  "ea-bygg-detalj": own(Eabygg, eab),
  finly: own(Finly, finl),
  stackkit: own(Stackkit, stk),
  spotifast: own(Spotifast, spf),
  "perfect-six": own(PerfectSix, pfs),
  fasttalk: own(Fasttalk, ftlk),
  "formula-racing": own(Formula, frm),
  "fractured-crown": own(Crown, crwn),
  "primitive-ui": own(Primitive, pmu),
  medieteknik: own(Medieteknik, mtk),
  snapgredient: own(Snapgredient, snp),
  "voxel-project": own(Voxel, vxlc),
  atom: own(drawn.Atom, "#f5c53b"),
  "solar-system": own(drawn.Solar, "#ffc94a"),
  "ignition-lab": own(Ignition, iglb),
  "rust-pantry": own(Pantry, pan),
  alertz: own(Alertz, alrt),
  oversee: own(Oversee, ovs),
  "municipality-chatbot": own(Chatbot, kom),
  "free-tv-addon": own(FreeTv, ftv),
  animatch: own(Animatch, anim),
  clairvoyant: own(Clairvoyant, clai),
  researcher: own(Syngraph, syng),
  "agent-tooling": own(Tooling, knif),
  thesis: own(Thesis, thes),
};
