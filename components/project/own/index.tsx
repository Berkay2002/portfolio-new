import { texts, viewer } from "../story";
import { Animatch, last as anim } from "./animatch";
import { Albyradet, last as alby } from "./albyradet";
import { Alertz, last as alrt } from "./alertz";
import { Clairvoyant, last as clai } from "./clairvoyant";
import * as drawn from "./drawn";
import { Eabygg, last as eab } from "./ea-bygg";
import { FreeTv, last as ftv } from "./free-tv-addon";
import { Genomlyst, last as geno } from "./genomlyst";
import { Inkwell, last as inkw } from "./inkwell";
import { Kliv, last as kliv } from "./kliv";
import { Litheplan, last as lithe } from "./litheplan";
import { last as meri, MeridianEnd } from "./meridian";
import { Chatbot, last as kom } from "./municipality-chatbot";
import { last as ovs, Oversee } from "./oversee";
import type { Find } from "./parts";
import { last as pan, Pantry } from "./rust-pantry";
import { last as syng, Syngraph } from "./syngraph";
import { last as knif, Tooling } from "./tooling";
import { last as vok, Vokko } from "./vokko";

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
  statsforspotify: own(drawn.Upstage, "#3a0a18"),
  "ea-bygg-detalj": own(Eabygg, eab),
  finly: own(drawn.Finly, "#f5c53b"),
  stackkit: own(drawn.Stackkit, "#f5c53b"),
  spotifast: own(drawn.Spotifast, "#0f1014"),
  "perfect-six": own(drawn.Perfectsix, "#151812"),
  fasttalk: own(drawn.Fasttalk, "#bfe9cb"),
  "formula-racing": own(drawn.Formula, "#25282b"),
  "fractured-crown": own(drawn.Crown, "#0e0d09"),
  "primitive-ui": own(drawn.Primitive, "#111111"),
  medieteknik: own(drawn.Medieteknik, "#465a66"),
  "voxel-project": own(drawn.Voxel, "#0b0c0e"),
  atom: own(drawn.Atom, "#f5c53b"),
  "solar-system": own(drawn.Solar, "#ffc94a"),
  "ignition-lab": own(drawn.Ignition, "#f58a1f"),
  "rust-pantry": own(Pantry, pan),
  alertz: own(Alertz, alrt),
  oversee: own(Oversee, ovs),
  "municipality-chatbot": own(Chatbot, kom),
  "free-tv-addon": own(FreeTv, ftv),
  animatch: own(Animatch, anim),
  clairvoyant: own(Clairvoyant, clai),
  researcher: own(Syngraph, syng),
  "agent-tooling": own(Tooling, knif),
  thesis: own(drawn.Thesis, "#f58a1f"),
};
