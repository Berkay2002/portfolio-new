import { Talk } from "@/components/list/scenes/fasttalk";
import { Terms } from "@/components/list/scenes/litheplan";
import { Tests } from "@/components/list/scenes/thesis";
import type { Locale } from "@/types";
import { css } from "./own/parts";

// Pages without a picture have one large flat drawing that says what the thing is, in the page's own colours.
// A drawing is 1600 by 720 and is cut at the sides on a phone, so what matters stands in the middle 880. Everything moves with the scroll.
type Colours = { field: string; ink: string; deep: string; pale: string; word: string };
type Draw = (c: Colours, lang: Locale) => React.ReactNode;
const board = (name: string, inside: React.ReactNode, box = "0 0 1600 720", fit = "xMidYMid slice") => <svg aria-hidden="true" className={`sketch ${name}`} preserveAspectRatio={fit} viewBox={box}>{inside}</svg>;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

// Rust pantry: four starting points on the upper shelf, nine parts on the lower. One is taken down.
const Jar = ({ x, y, w, h, full, of, lid }: { x: number; y: number; w: number; h: number; full: number; of: string; lid: string }) => (
  <>
    <rect fill="#e9917f" height={h - 30} rx={w * 0.16} width={w} x={x - w / 2} y={y - h + 30} />
    <path d={`M${x - w / 2} ${y - full * h}H${x + w / 2}V${y - w * 0.16}Q${x + w / 2} ${y} ${x + w * 0.34} ${y}H${x - w * 0.34}Q${x - w / 2} ${y} ${x - w / 2} ${y - w * 0.16}Z`} fill={of} />
    <rect fill={lid} height="46" rx="10" width={w * 0.84} x={x - w * 0.42} y={y - h} />
  </>
);
export const Shelves: Draw = (c) => {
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
export const Send: Draw = (c) => board("send", (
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

// The thesis: the card index, wide (components/list/scenes/thesis.tsx).
const Index: Draw = (_, lang) => <Tests lang={lang} page />;
const Line: Draw = (_, lang) => <Talk lang={lang} page />;
const Plan: Draw = (_, lang) => <Terms lang={lang} page />;

// These have theirs on the first screen (lead.tsx).
export const opens: Record<string, Draw | undefined> = { "municipality-chatbot": Hall, animatch: Alike, oversee: Board, alertz: Bell, thesis: Index, fasttalk: Line, litheplan: Plan };
// What the reader should know about such a drawing.
export const notes: Record<string, Record<Locale, string> | undefined> = {
  albyradet: { en: "The games are from Botkyrka Chill, free activities that Albyrådet's young people plan and lead. The page is the new design, not live yet.", sv: "Spelen är från Botkyrka Chill, kostnadsfria aktiviteter som Albyrådets unga planerar och leder. Sidan är den nya designen, inte publicerad än." },
  fasttalk: { en: "A made-up conversation. The wait is 0.49 seconds, and both voices come from a speech model that is part of FastTalk.", sv: "Ett påhittat samtal. Väntan är 0,49 sekunder, och båda rösterna kommer från en talmodell som ingår i FastTalk." },
  litheplan: { en: "The example plan on LiTHePlan’s start page. Press a term to move Software Testing there.", sv: "Exempelplanen på LiTHePlans startsida. Tryck på en termin för att flytta Programvarutestning dit." },
};
