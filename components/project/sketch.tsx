import type { Locale } from "@/types";
import { css } from "./own/parts";

// Most short pages have no pictures. Each gets one large flat drawing that says what the thing is, in the page's own colours.
// A drawing is 1600 by 720 and is cut at the sides on a phone, so what matters stands in the middle 880. Everything moves with the scroll.
type Colours = { field: string; ink: string; deep: string; pale: string; word: string };
type Draw = (c: Colours, lang: Locale) => React.ReactNode;
const board = (name: string, inside: React.ReactNode, box = "0 0 1600 720", fit = "xMidYMid slice") => <svg aria-hidden="true" className={`sketch ${name}`} preserveAspectRatio={fit} viewBox={box}>{inside}</svg>;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

// Free TV: a test card. The bars move on, as when the next source takes over.
const bars = ["#f7f7fe", "#ffdf91", "#63d3e6", "#5fd08a", "#e06bd0", "#f0605a", "#3a55e6"];
const Card: Draw = (c) => board("card", (
  <>
    <rect fill={c.deep} height="720" width="1600" />
    <path d={range(17).map((i) => `M${i * 100} 0V720`).join("") + range(8).map((i) => `M0 ${i * 100 + 10}H1600`).join("")} stroke={c.field} strokeWidth="5" />
    {range(16).map((i) => <rect fill={i % 2 ? c.pale : c.field} height="46" key={i} width="100" x={i * 100} />)}
    {range(16).map((i) => <rect fill={i % 2 ? c.field : c.pale} height="46" key={i} width="100" x={i * 100} y="674" />)}
    <clipPath id="disc"><circle cx="800" cy="360" r="342" /></clipPath>
    <g clipPath="url(#disc)">
      <rect fill={c.pale} height="720" width="720" x="440" />
      <g className="bars">{range(17).map((i) => <rect fill={bars[i % 7]} height="250" key={i} width="99" x={450 + i * 98} y="130" />)}</g>
      <rect fill={c.deep} height="90" width="720" x="440" y="380" />
      <path d="M440 425H1160M800 380V470" stroke={c.pale} strokeWidth="8" />
      {["#f1f1fe", "#c6b9fb", "#9c80f6", "#7453ee", "#4a34a0", "#22184b"].map((f, i) => <rect fill={f} height="100" key={f} width="121" x={440 + i * 120} y="470" />)}
      <rect fill={c.word} height="150" width="720" x="440" y="570" />
    </g>
  </>
));

// Agent tooling: one knife, six tools.
export const tools = [
  "M0 -42H430C510 -42 560 -8 590 42H0Z",
  `M0 -42H570V${14}${range(9).map((i) => `L${540 - i * 58} 44L${512 - i * 58} 14`).join("")}L0 44Z`,
  "M0 -42H360L420 -20H560V20H420L360 42H0Z",
];
export const more = [
  "M0 -42H470C560 -42 590 -6 590 42H520A54 54 0 0 0 412 42H0Z",
  "M0 -40H520A40 40 0 0 1 520 40H0Z",
  "M0 -42H300L560 -10V10L300 42H0Z",
];
// On a wide screen it stands upright beside the name, with the blades towards it.
const Knife: Draw = (c) => <><div className="if-wide">{board("knife", <g transform="translate(0 1600) rotate(-90)">{knife(c)}</g>, "-30 -80 760 1760", "xMaxYMid meet")}</div><div className="if-narrow">{board("knife", knife(c), "-90 0 1780 720", "xMidYMid meet")}</div></>;
const knife = (c: Colours) => (
  <>
    {tools.map((d, i) => <g key={d} transform="translate(470 590)"><path className="blade" d={d} fill={["#feefea", "#f3b79f", "#ffdccd"][i]} style={css({ "--open": `${[-158, -122, -86][i]}deg`, "--n": i })} /></g>)}
    {more.map((d, i) => <g key={d} transform="translate(1130 590) scale(-1 1)"><path className="blade" d={d} fill={["#ffdccd", "#feefea", "#f3b79f"][i]} style={css({ "--open": `${[-156, -121, -87][i]}deg`, "--n": i + 0.5 })} /></g>)}
    <rect fill={c.word} height="190" rx="95" width="900" x="350" y="495" />
    <circle cx="470" cy="590" fill={c.field} r="26" /><circle cx="1130" cy="590" fill={c.field} r="26" />
  </>
);

// Rust pantry: four starting points on the upper shelf, nine parts on the lower. One is taken down.
const Jar = ({ x, y, w, h, full, of, lid }: { x: number; y: number; w: number; h: number; full: number; of: string; lid: string }) => (
  <>
    <rect fill="#e9917f" height={h - 30} rx={w * 0.16} width={w} x={x - w / 2} y={y - h + 30} />
    <path d={`M${x - w / 2} ${y - full * h}H${x + w / 2}V${y - w * 0.16}Q${x + w / 2} ${y} ${x + w * 0.34} ${y}H${x - w * 0.34}Q${x - w / 2} ${y} ${x - w / 2} ${y - w * 0.16}Z`} fill={of} />
    <rect fill={lid} height="46" rx="10" width={w * 0.84} x={x - w * 0.42} y={y - h} />
  </>
);
const Shelves: Draw = (c) => {
  const f = [c.pale, c.word, "#f8c9a0", c.deep];
  return board("shelves", (
    <>
      <path d="M0 322H1600V350H0ZM0 692H1600V720H0Z" fill={c.deep} />
      {([[205, 270, 268, 0.6], [600, 230, 292, 0.74], [985, 290, 250, 0.52], [1395, 240, 286, 0.7]] as const).map(([x, w, h, full], i) => <Jar full={full} h={h} key={x} lid={f[(i + 3) % 4]!} of={f[(i + 1) % 4]!} w={w} x={x} y={322} />)}
      {([[80, 128, 190], [258, 150, 244], [440, 120, 168], [618, 158, 226], [800, 134, 196], [978, 146, 252], [1156, 122, 176], [1336, 154, 232], [1520, 130, 200]] as const).map(([x, w, h], i) => <g className={i === 4 ? "taken" : undefined} key={x}><Jar full={0.44 + (i % 3) * 0.14} h={h} lid={i % 4 === 2 ? c.word : c.deep} of={f[(i * 2) % 3]!} w={w} x={x} y={692} /></g>)}
    </>
  ));
};

export const Jars = () => <svg aria-hidden="true" className="tail jars" preserveAspectRatio="xMidYMin slice" viewBox="0 0 1600 700">{([[190, 330, 560, 0.5, "#f8c9a0", "#3a0a05"], [575, 380, 640, 0.66, "#a8f5cf", "#fff1ec"], [990, 360, 590, 0.42, "#3a0a05", "#f8c9a0"], [1400, 340, 660, 0.72, "#fff1ec", "#a8f5cf"]] as const).map(([x, w, h, full, of, lid], i) => <g className="rolls" key={x} style={css({ "--n": i })}><Jar full={full} h={h} lid={lid} of={of} w={w} x={x} y={690} /></g>)}</svg>;

// The municipality chatbot: the town hall at night. Everyone has gone home and one window answers.
const asked = { en: ["When is the recycling", "centre open?"], sv: ["När har", "återvinningscentralen", "öppet?"] };
// On a wide screen the tower stands to the right, beside the name.
const hall = (c: Colours, lang: Locale, x: number, bare: number[], door: number[], box = "0 0 1600 720", fit = "xMidYMax slice") => board("hall", (
  <>
    <path d={`M0 330H${x - 210}V132H${x - 244}L${x} 8L${x + 244} 132H${x + 210}V330H1600V720H0Z`} fill={c.deep} />
    <path d="M0 330H1600V352H0ZM0 540H1600V552H0Z" fill="#0f3f6e" />
    {range(11).filter((i) => !bare.includes(i)).map((i) => <path d={`M${56 + i * 145} 510V430a36 36 0 0 1 72 0V510Z`} fill="#0f3f6e" key={i} />)}
    {range(11).filter((i) => !door.includes(i)).map((i) => <path d={`M${39 + i * 145} 694V630a36 36 0 0 1 72 0V694Z`} fill="#0f3f6e" key={i} />)}
    <path d={`M${x - 70} 694V640a70 70 0 0 1 140 0V694Z`} fill={c.field} />
    <circle cx={x} cy="228" fill={c.pale} r="88" />
    <g transform={`translate(${x} 228) scale(0.86)`}><path className="hour" d="M-8 14L-6 -56H6L8 14Z" fill={c.deep} /><path className="minute" d="M-6 18L-4 -86H4L6 18Z" fill={c.deep} /></g>
    {/* Somebody at the door asks. The question is a general one, not from the service. */}
    <g transform={`translate(${x} 566)`}><g className="answers">
      <path d={lang === "sv" ? "M-20 20L-62 -40H-206C-226 -40 -240 -54 -240 -74V-186C-240 -206 -226 -220 -206 -220H206C226 -220 240 -206 240 -186V-74C240 -54 226 -40 206 -40H22Z" : "M-20 20L-62 -40H-206C-226 -40 -240 -54 -240 -74V-150C-240 -170 -226 -184 -206 -184H206C226 -184 240 -170 240 -150V-74C240 -54 226 -40 206 -40H22Z"} fill={c.word} />
      <text fill={c.deep} fontSize={lang === "sv" ? 36 : 41} fontWeight="700" textAnchor="middle">{asked[lang].map((l, i) => <tspan key={l} x="0" y={(lang === "sv" ? -168 : -124) + i * 50}>{l}</tspan>)}</text>
    </g></g>
  </>
), box, fit);
// On a phone the whole question is always seen, and the sky is as high as the screen has room for.
const Hall: Draw = (c, lang) => <><div className="if-wide">{hall(c, lang, 1180, [6, 7, 8, 9], [7, 8])}</div><div className="if-narrow">{hall(c, lang, 800, [5, 6, 7], [5], "540 0 520 720", "xMidYMax meet")}</div></>;

// SynGraph: one agent sends out the others and gets them back.
const Send: Draw = (c) => board("send", (
  <>
    {([[-29, 520], [29, 520], [0, 760], [151, 520], [180, 760], [209, 520]] as const).map(([a, l], i) => (
      <g key={a} transform={`translate(800 360) rotate(${a})`}>
        <rect className="arm" fill="#3b6b6b" height="44" style={css({ "--n": i })} width={l} y="-22" />
        <circle className="sent" cx={l} fill={c.pale} r="100" style={css({ "--l": `${-l}px`, "--n": i })} />
      </g>
    ))}
    <circle cx="800" cy="360" fill={c.word} r="200" />
  </>
));

// Clairvoyant: a crystal ball with the whole web in it. The curtains open and the globe turns.
const fold = "M0 -10H330C300 120 352 240 306 380S330 600 290 740H0Z";
const Ball: Draw = (c) => board("ball", (
  <>
    <rect fill={c.deep} height="110" width="1600" y="610" />
    <path d="M610 560H990L1050 660H550Z" fill="#8f93d8" />
    <clipPath id="ball"><circle cx="800" cy="320" r="288" /></clipPath>
    <circle cx="800" cy="320" fill={c.pale} r="288" />
    <g clipPath="url(#ball)" fill="none" stroke={c.field} strokeWidth="12">
      <path d="M500 320H1100M536 180Q800 236 1064 180M536 460Q800 516 1064 460" />
      <g transform="translate(800 320)">{range(5).map((i) => <path className="meridian" d="M0 -288A288 288 0 0 1 0 288" key={i} style={css({ "--from": Math.sin(((i * 36 - 90) * Math.PI) / 180).toFixed(3), "--mid": Math.sin(((i * 36 - 72) * Math.PI) / 180).toFixed(3), "--to": Math.sin(((i * 36 - 54) * Math.PI) / 180).toFixed(3) })} vectorEffect="non-scaling-stroke" />)}</g>
    </g>
    {["", "translate(1600 0) scale(-1 1)"].map((t) => <g key={t} transform={t || undefined}><g className="curtain"><path d={fold} fill={c.word} /><path d="M-600 -10H92C70 160 122 300 84 460S108 640 78 740H-600Z" fill="#b3842f" /><path d="M176 -10H232C206 140 262 280 214 440S236 640 200 740H150C186 620 158 520 176 400S150 120 176 -10Z" fill="#b3842f" /></g></g>)}
  </>
));

// AniMatch: two titles as two directions. The smaller the angle, the more alike they are.
export const arrow = (l: number) => `M0 -42H${l - 150}V-112L${l + 40} 0L${l - 150} 112V42H0Z`;
// Both heads stay whole through the whole turn, also in the part of the drawing a phone shows.
// On a phone they stand steeper, so they fill the page.
const Alike: Draw = (c) => <><div className="if-wide">{Wide(c, "en")}</div><div className="if-narrow">{board("alike", (
  <>
    <g transform="translate(110 690) rotate(-60)"><path d={`M0 0L520 0A520 520 0 0 1 ${(520 * Math.cos(0.6)).toFixed(0)} ${(520 * Math.sin(0.6)).toFixed(0)}Z`} fill={c.word} /></g>
    <g transform="translate(110 690)"><path className="steeper" d={arrow(610)} fill={c.pale} /></g>
    <path d={arrow(650)} fill={c.deep} transform="translate(110 690) rotate(-26)" />
    <circle cx="110" cy="690" fill={c.deep} r="78" />
  </>
), "0 0 800 800", "xMidYMax meet")}</div></>;
const Wide: Draw = (c) => board("alike", (
  <>
    <clipPath id="over"><path d="M200 636L1700 371.5V-900H-400V636Z" /></clipPath>
    <g clipPath="url(#over)"><g transform="translate(200 636)"><path className="closes" d={`M0 0L700 0A700 700 0 0 1 ${(700 * Math.cos(1.2)).toFixed(0)} ${(700 * Math.sin(1.2)).toFixed(0)}Z`} fill={c.word} /></g></g>
    <g transform="translate(200 636)"><path className="closes" d={arrow(900)} fill={c.pale} /></g>
    <path d={arrow(1110)} fill={c.deep} transform="translate(200 636) rotate(-10)" />
    <circle cx="200" cy="636" fill={c.deep} r="78" />
  </>
), "0 0 1600 720", "xMaxYMax meet");

// Oversee: a workshop's steps side by side, and a car that can be moved to any of them.
const Wheel = ({ x, c }: { x: number; c: Colours }) => <g transform={`translate(${x} 236)`}><g className="wheel"><circle fill={c.deep} r="66" /><circle fill={c.pale} r="34" /><path d="M-34 0H34M0 -34V34" stroke={c.deep} strokeWidth="9" /></g></g>;
const Car = ({ c, of }: { c: Colours; of: string }) => (
  <>
    <path d="M12 196C8 148 34 122 128 108L214 34C232 18 252 10 282 10H424C456 10 478 18 498 36L578 106C640 114 666 134 668 178V208C668 226 658 236 640 236H36C20 236 14 224 12 196Z" fill={of} />
    <path d="M176 106L238 52C248 44 260 40 276 40H338V106ZM364 106V40H420C442 40 456 44 470 56L528 106Z" fill={c.deep} />
    <path d="M12 168H64V190H12ZM620 160H668V186H624Z" fill={of === c.pale ? c.word : c.pale} />
    <Wheel c={c} x={158} /><Wheel c={c} x={528} />
  </>
);
const stripes = (h: number) => ["#1a45c2", "#2f62ec", "#1a45c2", "#2f62ec", "#1a45c2"].map((f, i) => <rect fill={f} height={h} key={i} width="321" x={i * 320} />);
const Steps: Draw = (c) => board("moves", (
  <>
    {stripes(720)}
    <rect fill={c.deep} height="56" width="1600" y="664" />
    <g transform="translate(330 226) scale(1.45)"><g className="car"><Car c={c} of={c.word} /></g></g>
  </>
));
// The board itself: every car stands in the column of the step it is at, and one is being dragged to another step.
const queue = [[1, 0, 2], [0, 2, 9, 1], [2, -1, 0, 1], [1, 2, 0, 0], [0, 1]]; // 9: the place it was taken from. The fourth row is for upright screens
const Board: Draw = (c) => board("board", (
  <>
    {stripes(900)}
    {queue.flatMap((column, x) => column.map((of, y) => of >= 0 && <g className={y > 2 ? "fourth" : undefined} key={`${x} ${y}`} transform={`translate(${x * 320 + 32} ${40 + y * 214}) scale(0.376)`}>{of === 9 ? <path d="M12 196C8 148 34 122 128 108L214 34C232 18 252 10 282 10H424C456 10 478 18 498 36L578 106C640 114 666 134 668 178V208C668 226 658 236 640 236H36C20 236 14 224 12 196Z" fill="none" stroke={c.pale} strokeDasharray="34 22" strokeWidth="9" /> : <Car c={c} of={[c.pale, "#8fb0ff", "#5c86f5"][of]!} />}</g>))}
    <g className="dragged"><g transform="translate(610 288) rotate(-7) scale(0.58)"><Car c={c} of={c.word} /></g></g>
  </>
), "0 0 1600 900", "xMidYMin slice");

// Alertz: a price that falls hour by hour, a level, and the bell that rings when it gets there.
const hours = [120, 90, 170, 140, 230, 200, 290, 330, 300, 400, 440, 520, 560, 530, 590, 620];
const Bell: Draw = (c) => <><div className="if-wide">{bell(c, 0.74, 560, "translate(900 88) scale(0.72)", "xMidYMax slice")}</div><div className="if-narrow">{bell(c, 1, 590, "translate(840 0) scale(0.82)")}</div></>;
const bell = (c: Colours, k: number, h: number, at: string, fit?: string) => board("bell", (
  <>
    <path d={`M0 ${h}${hours.map((y, i) => `V${Math.round(y * k)}H${(i + 1) * 100}`).join("")}V${h}Z`} fill={c.word} />
    <rect fill={c.pale} height="14" width="1600" y={Math.round(486 * k)} />
    {/* The rope goes up behind the name and out of the page. */}
    <g transform={at}><rect fill={c.ink} height="2710" width="22" x="-11" y="-2600" /><g className="rings">
      <circle className="clapper" cy="394" fill={c.ink} r="44" />
      <path d="M0 80C96 80 142 150 142 236C142 306 160 330 192 356V384H-192V356C-160 330 -142 306 -142 236C-142 150 -96 80 0 80Z" fill="#ffd23e" />
    </g></g>
  </>
), `0 0 1600 ${h}`, fit);

// The thesis: a question parts in three, each part goes through a tool of its own, and the three dots meet as one.
const Ways: Draw = (c) => {
  const draw = (name: string, box: string, fit: string, start: string, [x, x1, x2, x3]: number[], end: string) => {
    const ways = [130, 400, 670].map((y) => `${start}C${x! + 150} 400 ${x! + 150} ${y} ${x1} ${y}H${x2}C${x2! + 150} ${y} ${x2! + 150} 400 ${x3} 400`);
    return <div className={name}>{board("paths", (
      <>
        <g fill="none" stroke={c.word} strokeLinecap="round" strokeWidth="120">{name === "if-narrow" ? <path d="M-1400 400H130M730 400H2300" /> : null}{ways.map((d) => <path d={d + end} key={d} />)}</g>
        {[130, 400, 670].map((y) => <circle cx={(x1! + x2!) / 2} cy={y} fill={c.pale} key={y} r="104" />)}
        {ways.map((d, i) => <circle className="asked" fill={c.deep} key={d} r="38" style={css({ "offsetPath": `path("${d}")`, "--n": i })} />)}
      </>
    ), box, fit)}</div>;
  };
  return <>{draw("if-wide", "0 0 1600 800", "xMaxYMid meet", "M130 400H260", [260, 620, 960, 1300], "H1700")}{draw("if-narrow", "-60 0 980 800", "xMidYMid meet", "M-140 400H130", [130, 330, 530, 730], "H1000")}</>;
};

// Retrofy: a picture that changes where the text has passed.
const Land = ({ sky, sun, hills }: { sky: string; sun: string; hills: string[] }) => (
  <>
    <rect fill={sky} height="720" width="1600" /><circle cx="800" cy="300" fill={sun} r="190" />
    <path d="M0 420C240 280 420 300 640 400S1120 470 1600 270V720H0Z" fill={hills[0]} />
    <path d="M0 520C300 440 520 560 820 500S1300 400 1600 500V720H0Z" fill={hills[1]} />
    <path d="M0 640C260 560 620 660 900 610S1400 580 1600 640V720H0Z" fill={hills[2]} />
  </>
);
const Change: Draw = (c) => board("change", (
  <>
    <Land hills={["#d99a1e", "#a8660f", c.deep]} sky={c.pale} sun="#e2571e" />
    <clipPath id="passed"><rect className="passes" height="720" width="1600" x="-800" /></clipPath>
    <g clipPath="url(#passed)"><Land hills={["#4a76ee", "#12338f", "#081a4f"]} sky={c.word} sun={c.pale} /></g>
    <path className="passes" d="M730 0H786L800 16L814 0H870V34H826L817 46V674L826 686H870V720H814L800 704L786 720H730V686H774L783 674V46L774 34H730Z" fill="#fff" stroke={c.deep} strokeWidth="6" />
  </>
));

// Snapgredient: the six things in the example photo (snapgredient/ingredients), large and flat.
const Tomato = () => <><circle fill="#d92d20" r="104" /><circle fill="#f4685a" r="84" />{[0, 120, 240].map((a) => <path d="M0 -14C34 -22 46 -56 24 -70Q0 -80 -24 -70C-46 -56 -34 -22 0 -14Z" fill="#ffd9a0" key={a} transform={`rotate(${a})`} />)}</>;
const Bow = () => <><path d="M-112 -66L-96 -48L-112 -30L-96 -10L-112 8L-96 28L-112 46L-98 66L-20 24H20L98 66L112 46L96 28L112 8L96 -10L112 -30L96 -48L112 -66L20 -24H-20Z" fill="#ffdf85" /><path d="M-22 -26Q0 -8 22 -26V26Q0 8 -22 26Z" fill="#e9b64a" /></>;
const Onion = () => <><path d="M0 -128C10 -96 104 -76 104 14C104 78 58 108 0 108S-104 78 -104 14C-104 -76 -10 -96 0 -128Z" fill="#c9862a" /><path d="M0 -92C10 -72 82 -56 82 14C82 64 46 88 0 88S-82 64 -82 14C-82 -56 -10 -72 0 -92Z" fill="#fff6df" /><g fill="none" stroke="#e3bd7c" strokeWidth="8"><path d="M0 -58C8 -44 54 -34 54 14C54 46 32 62 0 62S-54 46 -54 14C-54 -34 -8 -44 0 -58Z" /><path d="M0 -20C4 -14 26 -8 26 14C26 28 16 36 0 36S-26 28 -26 14C-26 -8 -4 -14 0 -20Z" /></g></>;
const Feta = () => <><path d="M-78 -30L10 -66L84 -30L-4 10Z" fill="#fffdf5" /><path d="M-78 -30L-4 10V88L-78 46Z" fill="#e9e2cf" /><path d="M84 -30L-4 10V88L84 46Z" fill="#f7f1e1" /><path d="M-50 10h16v14h-16zM30 26h18v14h-18zM10 -40h20v10h-20z" fill="#d8cfb6" /></>;
const Pepper = () => <><path d="M-8 -84C-34 -112 -108 -96 -106 -26C-104 44 -70 118 -34 116C-18 116 -12 108 0 108S18 116 34 116C70 118 104 44 106 -26C108 -96 34 -112 8 -84Z" fill="#b5121b" /><path d="M-64 -62C-86 -40 -78 24 -58 62" fill="none" stroke="#f0605a" strokeLinecap="round" strokeWidth="15" /><path d="M-14 -78C-10 -108 -22 -126 -34 -138L-8 -150C10 -130 14 -104 14 -78Q0 -66 -14 -78Z" fill="#3f8a3c" /></>;
const Leaf = () => <><path d="M0 118C-10 84 -84 70 -84 -8C-84 -70 -34 -98 0 -128C34 -98 84 -70 84 -8C84 70 10 84 0 118Z" fill="#3f9a45" /><path d="M0 150V-84M0 34L-44 0M0 34L44 0M0 -18L-34 -46M0 -18L34 -46" fill="none" stroke="#a9d98a" strokeLinecap="round" strokeWidth="9" /></>;
const food = [Tomato, Bow, Onion, Feta, Pepper, Leaf];
export const Food = ({ of, x, y, a = 0, s = 1 }: { of: number; x: number; y: number; a?: number; s?: number }) => { const F = food[of]!; return <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}><F /></g>; };
const Pan: Draw = () => board("pan", (
  <>
    <rect fill="#3d1500" height="124" rx="40" width="900" x="1130" y="388" />
    <circle cx="800" cy="450" fill="#3d1500" r="436" /><circle cx="800" cy="450" fill="#5c2508" r="392" />
    <g transform="translate(800 450)"><g className="stirred">
      <Food of={0} s={1.2} x={-150} y={-200} /><Food a={24} of={4} s={1.1} x={150} y={-190} /><Food a={-18} of={2} s={1.2} x={-245} y={70} />
      <Food a={70} of={5} s={1.1} x={262} y={56} /><Food a={12} of={3} s={1.25} x={0} y={6} /><Food a={34} of={1} s={1.15} x={-70} y={255} /><Food a={-30} of={1} s={1.05} x={170} y={232} />
    </g></g>
  </>
), "0 0 1600 900");
// And the same six on the table at the end.
export const Larder = () => <svg aria-hidden="true" className="tail larder" preserveAspectRatio="xMidYMin slice" viewBox="0 0 1600 560">{[[5, 120, 250, -14, 1.7], [0, 420, 260, 0, 1.75], [1, 700, 230, -16, 1.5], [4, 960, 290, 8, 1.75], [3, 1240, 230, 0, 1.7], [2, 1500, 280, 10, 1.75]].map(([of, x, y, a, s], i) => <g className="rolls" key={x} style={css({ "--n": i })}><Food a={a} of={of!} s={s} x={x!} y={y!} /></g>)}</svg>;

// Primitive UI: a switch, a ring, a slider and a button, as large as the page.
export const Primitives = () => board("prims", (
  <>
    <g fill="none" strokeWidth="76"><circle cx="1180" cy="246" r="188" stroke="#ecd3f1" /><circle className="fills" cx="1180" cy="246" pathLength="100" r="188" stroke="#8a1fa3" strokeDasharray="72 100" strokeLinecap="round" transform="rotate(-90 1180 246)" /></g>
    <rect fill="#3e9f42" height="376" rx="188" width="760" x="60" y="58" /><circle className="slides" cx="632" cy="246" fill="#fff" r="146" />
    <rect fill="#bcdcf6" height="44" width="1600" y="578" /><rect className="pulled" fill="#1f86dd" height="44" width="1600" x="-820" y="578" /><circle className="pulled" cx="780" cy="600" fill="#1f86dd" r="104" />
  </>
));

// `first`: the drawing stands before the text. `floor`: a drawing that ends its page stands on this colour, and the next project rises over it.
const drawings: Record<string, { draw: Draw; first?: boolean; floor?: (c: Colours) => string } | undefined> = {
  "free-tv-addon": { draw: Card, first: true },
  "rust-pantry": { draw: Shelves, first: true },
  researcher: { draw: Send, first: true },
  clairvoyant: { draw: Ball, first: true },
  oversee: { draw: Steps, floor: (c) => c.deep },
  retrofy: { draw: Change, first: true },
  snapgredient: { draw: Pan },
};
// The pages without any picture have theirs on the first screen (lead.tsx).
export const opens: Record<string, Draw | undefined> = { "agent-tooling": Knife, "municipality-chatbot": Hall, animatch: Alike, oversee: Board, alertz: Bell, thesis: Ways };
export const isDrawn = (id: string) => id in drawings || id in opens;
export const sketch = (id: string, c: Colours, lang: Locale) => { const d = drawings[id]; return d ? { first: d.first, floor: d.floor?.(c) ?? c.field, picture: d.draw(c, lang) } : undefined; };
