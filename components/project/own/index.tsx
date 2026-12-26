import { texts, viewer } from "../story";
import { Animatch, last as anim } from "./animatch";
import { Albyradet, last as alby } from "./albyradet";
import { Alertz, last as alrt } from "./alertz";
import { Crown, last as crwn } from "./crown";
import { Eabygg, last as eab } from "./ea-bygg";
import { Fasttalk, last as ftlk } from "./fasttalk";
import { Finly, last as finl } from "./finly";
import { Formula, last as frm } from "./formula";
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
import { last as pan, Pantry } from "./rust-pantry";
import { last as rfy, Retrofy } from "./retrofy";
import { last as sly, Solar } from "./solar-system";
import { last as stk, Stackkit } from "./stackkit";
import { last as syng, Syngraph } from "./syngraph";
import { last as thes, Thesis } from "./thesis";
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
  fasttalk: own(Fasttalk, ftlk),
  "formula-racing": own(Formula, frm),
  "fractured-crown": own(Crown, crwn),
  medieteknik: own(Medieteknik, mtk),
  "voxel-project": own(Voxel, vxlc),
  retrofy: own(Retrofy, rfy),
  "solar-system": own(Solar, sly),
  "ignition-lab": own(Ignition, iglb),
  "rust-pantry": own(Pantry, pan),
  alertz: own(Alertz, alrt),
  oversee: own(Oversee, ovs),
  "municipality-chatbot": own(Chatbot, kom),
  animatch: own(Animatch, anim),
  researcher: own(Syngraph, syng),
  thesis: own(Thesis, thes),
};
