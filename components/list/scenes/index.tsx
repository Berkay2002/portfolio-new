import type { Project } from "@/types";
import { ACROSS, belt, brush, found, ribbons, steps, TESTS } from "./shapes";
import "./scenes.css";

// One large thing for each project, taken from its own work, standing free in the project's colour. Pictures for the eye only: the
// name and the sentence beside it say what it is. Each has one small movement of its own that goes on while it is the chosen one.
// `whole`: it has words or faces that must not be cut, so it fits inside its box and stands clear of the wave under it.
const Draw = ({ children, from = "xMinYMin", view = "0 0 840 900", whole }: { children: React.ReactNode; from?: string; view?: string; whole?: boolean }) => (
  <svg className={whole ? "whole" : undefined} preserveAspectRatio={`${from} ${whole ? "meet" : "slice"}`} viewBox={view}>{children}</svg>
);
const n = (i: number) => ({ "--n": i }) as React.CSSProperties;

// The club trains judo, and its colours are red, white and black: a jacket and the knot of its belt.
const Belt = ({ of: { d, seams }, className }: { of: { d: string; seams: string }; className: string }) => <g className={className}><path className="round" d={d} /><path d={d} /><path className="seam" d={seams} /></g>;
const Kliv = () => (
  <Draw from="xMinYMax" view="24 60 800 890">
    <path className="cloth" d="M250-60 84-14C44 40 40 130 58 220 76 340 74 440 66 560L10 1100H850L786 560C778 440 776 340 794 220 812 130 808 40 768-14L590-60Z" />
    <path className="gap" d="M318-60H522L419 236Z" />
    <path className="collar" d="M206-60H318L508 486 520 640 430 640Z" />
    <path className="collar" d="M634-60H522L262 566 250 640 356 640Z" />
    <path className="fold" d="M150 150C176 300 168 420 140 520M702 150C676 300 684 420 712 520M110 760C122 830 118 890 104 960M740 760C728 830 732 890 746 960" />
    <Belt className="belt" of={belt.round} />
    <Belt className="belt tied right" of={belt.right} />
    <Belt className="belt tied left" of={belt.left} />
    <Belt className="belt knot" of={belt.knot} />
  </Draw>
);
// Their own pictures wait for the client's yes, so this is a drawing of what they build. Somebody walks up it.
const Steps = () => (
  <Draw from="xMidYMax">
    {steps.map((s, i) => (
      <g className="climb" key={i}>
        <path className="side" d={s.side} /><path className="front" d={s.front} />
        <g className="trod" style={n(i)}>{s.boards.map((b) => <path className="tread" d={b} key={b} />)}</g>
      </g>
    ))}
  </Draw>
);
// What the association works against, in its new design: struck out with a brush.
const Alby = () => (
  <Draw from="xMidYMid" view="50 130 760 640" whole>
    <g transform="translate(420 450) rotate(-5) scale(0.84) translate(-420 -450)">
      {([["kriminalitet", 54, 200], ["mobbning", 70, 198], ["diskriminering", 50, 172]] as const).map(([w, wdth, size], i) => (
        <g key={w}><text style={{ fontStretch: `${wdth}%`, fontSize: size }} x="16" y={300 + i * 222}>{w}</text><path className="pull" d={brush(-20, 300 + i * 222 - size * 0.15, 880, 21, 91 + i * 37)} style={n(i)} /></g>
      ))}
    </g>
  </Draw>
);
const Reader = () => (
  // eslint-disable-next-line @next/next/no-img-element
  <img alt="" className="reader" decoding="async" height={1046} loading="lazy" sizes="(min-width: 760px) 66vw, 100vw" src="/images/own/reader.webp" srcSet="/images/own/reader-640.avif 640w, /images/own/reader-740.avif 740w, /images/own/reader-860.avif 860w, /images/own/reader-1147.avif 1147w" width={1147} />
);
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
const Engine = () => (
  // eslint-disable-next-line @next/next/no-img-element
  <img alt="" className="engine" decoding="async" height={1800} loading="lazy" sizes="(min-width: 760px) 53vw, 105vw" src="/images/own/engine-open.webp" srcSet="/images/own/engine-open-md.webp 860w, /images/own/engine-open.webp 1800w" width={1800} />
);
// The black course blocks of the plan, climbing away term by term. One of them is still free, and tries its place.
const Plan = () => {
  let y = 930;
  return (
    <Draw from="xMaxYMax" view="96 118 700 790" whole>
      <g transform="translate(50 900) scale(0.8) translate(0 -900)">
      {["TDDE01", "TDDD04", "TGTU99", "TDDE45", "TAOP88", "TSBK07"].map((c, i) => {
        const s = 0.8 ** i;
        y -= 252 * s + 14 * s;
        return (
          <g className="block" key={c}>
            <g className={i === 2 ? "free" : undefined}>
              <g transform={`translate(${(24 + 880 * (1 - s) * 0.86).toFixed(0)} ${y.toFixed(0)}) scale(${s.toFixed(3)}) skewX(-11)`}>
                <path d="M54 22Q56 0 78 0H852Q874 0 872 22L876 230Q876 252 854 252H76Q54 252 54 230Z" />
                <text x="92" y="196">{c}</text>
              </g>
            </g>
          </g>
        );
      })}
      </g>
    </Draw>
  );
};
// Its drawing game: one of the three draws a mountain, the same as in the pictures on its page, and the others look on.
const Faces = () => (
  <Draw from="xMidYMid" view="10 20 860 770" whole>
    <g transform="translate(70 40) rotate(-3 360 280) scale(2.4)">
      <rect className="paper" height="233" rx="9" width="310" />
      {[["ink-hill", "M31 186 78 67 116 133 153 46 213 186Z"], ["ink-sun", "M253 17 267 31 253 45 239 31Z"], ["ink-ground", "M12 209 103 197 213 213 298 202"]].map(([c, d], i) => <path className={`stroke ${c}`} d={d} key={c} pathLength="1" style={n(i)} />)}
    </g>
    {[["red", 40, 520, 240], ["amber", 316, 560, 210], ["mist", 566, 490, 280]].map(([c, x, y, s], i) => (
      <g className="face" key={c}>
        <g className={String(c)} transform={`translate(${x} ${y}) scale(${Number(s) / 100})`}>
          <path d="M50 4c30 0 44 16 44 43 0 31-16 49-44 49S6 78 6 47C6 20 20 4 50 4Z" />
          <g className="eyes" style={n(i)}><circle cx="35" cy="36" r="7" /><circle cx="65" cy="36" r="7" /></g>
        </g>
      </g>
    ))}
  </Draw>
);
// A paper of his with its title marked in the app's own yellow.
const Pages = () => (
  <div className="pages">
    {[2, 1].map((p) => (
      // eslint-disable-next-line @next/next/no-img-element
      <img alt="" decoding="async" height={983} key={p} loading="lazy" sizes="(min-width: 760px) 56vw, 112vw" src={`/images/list/page-${p}.webp`} srcSet={p === 1 ? "/images/list/page-1-md.webp 860w, /images/list/page-1.webp 1200w" : undefined} width={760} />
    ))}
    <svg viewBox="0 0 760 983"><path d="M66 106 690 103" pathLength="1" /></svg>
  </div>
);
// Every test is a dot. A round glass goes over them, and under it one sees the few that matter.
const Dots = () => {
  const step = 840 / ACROSS, rows = Math.floor(TESTS / ACROSS), near = step * 8;
  const dots = (id: string, size: number, r: number) => <pattern height={size} id={id} patternUnits="userSpaceOnUse" width={size}><circle cx={size / 2} cy={size / 2} r={r} /></pattern>;
  return (
    <Draw from="xMidYMin">
      <defs>{dots("tests", step, 1.9)}{dots("near", near, 15)}<linearGradient id="shade"><stop /><stop offset="0.4" /></linearGradient><mask id="fade"><rect fill="url(#shade)" height="1100" width="840" /></mask><clipPath id="glass"><circle cx="440" cy="450" r="262" /></clipPath></defs>
      <g mask="url(#fade)">
        <rect className="tests" fill="url(#tests)" height={rows * step} width="840" />
        <rect className="tests" fill="url(#tests)" height={step} width={(TESTS % ACROSS) * step} y={rows * step} />
      </g>
      <g className="held"><g className="glass">
        <circle className="hole" cx="440" cy="450" r="262" />
        <g clipPath="url(#glass)"><g className="under">
          <rect fill="url(#near)" height={near * 40} width={near * 40} x={near * -14} y={near * -14} />
          {found.map(([x, y]) => <circle className="hit" cx={(x! + 0.5) * near} cy={(y! + 0.5) * near} key={`${x} ${y}`} r="31" />)}
        </g></g>
      </g></g>
    </Draw>
  );
};
// It talks with you: a mouth.
const Mouth = () => (
  <Draw from="xMidYMid" view="10 210 820 530" whole>
    <path className="lips" d="M30 450C140 330 230 236 320 232 370 230 396 262 420 262S470 230 520 232C610 236 700 330 810 450 700 640 560 716 420 716S140 640 30 450Z" />
    <g className="inside">
      <path className="dark" d="M96 450C220 356 320 332 420 332S620 356 744 450C640 580 540 620 420 620S200 580 96 450Z" />
      <path className="teeth" d="M170 402C260 352 340 332 420 332S580 352 670 402C590 440 510 446 420 446S250 440 170 402Z" />
      <path className="tongue" d="M250 562C300 508 360 496 420 510 480 496 540 508 590 562 540 606 480 620 420 620S300 606 250 562Z" />
    </g>
  </Draw>
);

const scenes: Record<string, (() => React.ReactNode) | undefined> = {
  kliv: Kliv, "ea-bygg-detalj": Steps, albyradet: Alby, genomlyst: Reader, statsforspotify: Upstage, litheplan: Plan, vokko: Faces, inkwell: Pages, "ignition-lab": Engine, thesis: Dots, fasttalk: Mouth,
};
export const sceneOf = (p: Project) => scenes[p.id];
