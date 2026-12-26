// Vokko, the whole of it: servers, channels, the conversation, the members and a call, joined like one building and larger than its frame.
// It is built from the left: first the servers, then the channels, then what is said, and last the people jump into the call (scenes.css).
// In a picture the pointer does what it does in the app (vokko-live.tsx).
// Measured in units: a screen shows about 860 of them across. An upright one ends some 500 down, so the call and the first message lie above that.
import "./vokko.css";
import { Live } from "./vokko-live";

const n = (i: number) => ({ "--n": i }) as React.CSSProperties;

type Who = "red" | "amber" | "mist" | "mint" | "pink";
const Face = ({ who, x, y, s, i = 0 }: { who: Who; x: number; y: number; s: number; i?: number }) => (
  <g className={who} transform={`translate(${x} ${y}) scale(${s / 100})`}>
    <path d="M50 4c30 0 44 16 44 43 0 31-16 49-44 49S6 78 6 47C6 20 20 4 50 4Z" />
    <g className="look"><g className="eyes" style={n(i)}><circle cx="35" cy="38" r="7.5" /><circle cx="65" cy="38" r="7.5" /></g></g>
  </g>
);
const Bar = ({ x, y, w, h = 18, className }: { x: number; y: number; w: number; h?: number; className?: string }) => <rect className={className} height={h} rx={h / 2} width={w} x={x} y={y} />;
// Each begins under the one before, so that no gap shows while they grow.
const Wall = ({ x, w, i, className }: { x: number; w: number; i: number; className: string }) => <rect className={`wall ${className}`} height="1500" style={n(i)} width={w + 41} x={x - 40} />;
const Speaker = ({ y }: { y: number }) => <g transform={`translate(128 ${y})`}><path className="speaker" d="M2 12H11L23 2V34L11 24H2Z" /><path className="line" d="M29 11Q34 18 29 25" /></g>;

// One made-up drawing for each server.
const servers: [string, React.ReactNode][] = [
  ["#ffc53d", <g fill="#3a1d5c" key="d"><rect height="36" rx="8" width="36" x="14" y="14" /><g fill="#ffc53d"><circle cx="24" cy="24" r="4" /><circle cx="40" cy="40" r="4" /><circle cx="32" cy="32" r="4" /></g></g>],
  ["#1f9a78", <path d="M4 56 25 18 36 36 43 27 60 56Z" fill="#fff" key="d" />],
  ["#ff7a5c", <g key="d"><circle cx="32" cy="32" fill="#fff" r="20" /><g fill="#ff7a5c">{[[32, 21], [32, 43], [21, 32], [43, 32]].map(([x, y]) => <circle cx={x} cy={y} key={`${x} ${y}`} r="5" />)}</g></g>],
  ["#8fd3ff", <path d="M13 50C10 26 28 12 52 14 54 40 40 54 18 50L36 32" fill="#17508a" key="d" />],
  ["#ff9ecb", <path d="M32 52C8 36 14 14 26 16 30 17 32 21 32 24 32 21 34 17 38 16 50 14 56 36 32 52Z" fill="#8a1650" key="d" />],
  ["#c6e94b", <path d="M37 9 16 36H29L25 55 48 27H34Z" fill="#33560a" key="d" />],
  ["#b79bff", <path d="M40 12A21 21 0 1 0 53 40 18 18 0 0 1 40 12Z" fill="#35157a" key="d" />],
  ["#2a2654", <path d="M32 18V46M18 32H46" key="d" stroke="#8f8bd0" strokeLinecap="round" strokeWidth="7" />],
];
const tiles: [Who, number, number, string][] = [["red", 14, 14, "#ffd685"], ["amber", 217, 14, "#0f8a72"], ["mist", 14, 178, "#3346c9"]];

export const App = () => (
  <svg className="whole vk" viewBox="0 0 860 1500">
    <defs>
      <clipPath id="vk-sent"><rect height="190" rx="20" width="296" /></clipPath>
      {tiles.map(([who, x, y]) => <clipPath id={`vk-${who}`} key={who}><rect height="150" rx="24" width="189" x={x} y={y} /></clipPath>)}
    </defs>
    <Wall className="w1" i={3} w={360} x={764} />
    <Wall className="w2" i={2} w={420} x={344} />
    <Wall className="w1" i={1} w={240} x={104} />
    <path className="w0" d="M38 0H104V1500H0V38A38 38 0 0 1 38 0Z" />

    {servers.map(([fill, sign], i) => <g key={fill} transform={`translate(20 ${26 + i * 82})`}><g className="pop" style={n(i)}><rect fill={fill} height="64" rx="19" width="64" />{sign}</g></g>)}
    <path className="light" d="M0 36A6 6 0 0 1 6 42V74A6 6 0 0 1 0 80Z" />

    <g className="come" style={n(0)}><Bar className="light" h={24} w={136} x={128} y={40} /></g>
    <g className="come" style={n(1)}><rect className="w3 picked" height="56" rx="14" width="220" x="114" y="90" /></g>
    {["general", "games", "photos"].map((c, i) => <g className="come" data-open={c} key={c} style={n(i + 1)}><rect fill="none" height="58" width="240" x="104" y={89 + i * 58} /><text className={c} x="128" y={132 + i * 58}><tspan className="hash">#</tspan> {c}</text></g>)}
    <g className="come here" style={n(4)}><Speaker y={296} /><text x="172" y="328">talk</text></g>
    {(["red", "amber", "mist"] as const).map((who, i) => <g className="come" key={who} style={n(i + 5)}><Face s={42} who={who} x={150} y={350 + i * 52} /><Bar className="soft" w={[84, 62, 98][i]!} x={206} y={362 + i * 52} /></g>)}
    <g className="come" style={n(8)}><Speaker y={530} /><text x="172" y="562">music</text></g>
    <g className="come" style={n(9)}><text x="128" y="624"><tspan className="hash">#</tspan> food</text></g>
    <g className="come" style={n(10)}><text x="128" y="682"><tspan className="hash">#</tspan> films</text></g>
    <g className="come" style={n(11)}><Speaker y={722} /><text x="172" y="754">quiet</text></g>
    <g className="come" style={n(12)}><Face s={42} who="mint" x={150} y={776} /><Bar className="soft" w={72} x={206} y={788} /></g>
    <g className="come" style={n(13)}><text x="128" y="876"><tspan className="hash">#</tspan> trips</text></g>

    {/* The conversation starts at the top, and goes down when the call opens over it. */}
    <g className="chat">
      <g className="said" style={n(0)}><Face i={1} s={66} who="mint" x={362} y={428} /><Bar className="mint" h={20} w={92} x={444} y={436} /><Bar className="soft" h={20} w={276} x={444} y={468} /></g>
      <g className="said" style={n(1)}>
        <Face i={2} s={66} who="red" x={362} y={522} /><Bar className="red" h={20} w={70} x={444} y={530} />
        <g clipPath="url(#vk-sent)" transform="translate(444 564)">
          <g className="shown general"><path d="M0 0H296V190H0Z" fill="#ffd685" /><circle cx="226" cy="58" fill="#ff7a5c" r="30" /><path d="M0 152 78 54 122 108 160 72 236 152V190H0Z" fill="#1f9a78" /><path d="M96 190 200 112 296 172V190Z" fill="#0c5f55" /></g>
          <g className="shown games"><path d="M0 0H296V190H0Z" fill="#3f57d6" />{["RYYR", "YRRY", "  YR"].flatMap((row, y) => [...row].concat(" ").map((c, x) => <circle cx={30 + x * 59} cy={156 - y * 61} fill={c === "R" ? "#ff5f57" : c === "Y" ? "#ffc53d" : "#1a1737"} key={`${x} ${y}`} r="23" />))}</g>
          <g className="shown photos"><path d="M0 0H296V190H0Z" fill="#ff9ecb" /><circle cx="86" cy="112" fill="#fff3c4" r="44" /><path d="M0 112H296V190H0Z" fill="#7a3fc0" /><path d="M172 104V22L236 104Z" fill="#fff" /><path d="M164 104V44L122 104Z" fill="#ffd685" /><path d="M112 114H246L226 142H134Z" fill="#1c1449" /></g>
        </g>
        <g transform="translate(444 768)"><rect className="w3" height="42" rx="21" width="86" /><path d="M25 32C9 21 13 8 20 9 23 9 25 12 25 14 25 12 27 9 30 9 37 8 41 21 25 32Z" fill="#ff6b6b" /><Bar className="light" h={16} w={24} x={48} y={13} /></g>
      </g>
      <g className="said" style={n(2)}><Face i={3} s={66} who="amber" x={362} y={838} /><Bar className="amber" h={20} w={112} x={444} y={846} /><Bar className="soft" h={20} w={240} x={444} y={878} /><Bar className="soft" h={20} w={168} x={444} y={908} /></g>
      <g className="said" style={n(3)}><Face s={66} who="pink" x={362} y={960} /><Bar className="pink" h={20} w={78} x={444} y={968} /><Bar className="soft" h={20} w={284} x={444} y={1000} /></g>
    </g>

    {["mint", "red", "amber", "mist", "pink"].map((who, i) => (
      <g className="come" key={who} style={n(i + 6)}><Face i={i} s={60} who={who as Who} x={784} y={26 + i * 82 + (i > 1 ? 34 : 0)} /><circle className="on" cx="836" cy={78 + i * 82 + (i > 1 ? 34 : 0)} r="10" /><Bar className={who} h={20} w={[110, 84, 120, 96, 70][i]!} x={862} y={46 + i * 82 + (i > 1 ? 34 : 0)} /></g>
    ))}

    {["amber", "mint", "mist", "red"].map((who, i) => <g className="come" key={who} style={n(i + 11)}><g opacity="0.34"><Face i={i} s={60} who={who as Who} x={784} y={520 + i * 82} /><Bar className={who} h={20} w={[88, 104, 76, 118][i]!} x={862} y={540 + i * 82} /></g></g>)}

    <g className="call">
      <rect className="w0 floor" height="408" width="421" x="344" />
      <g transform="translate(344 0)">
        {tiles.map(([who, x, y, back], i) => (
          <g className="join" data-person={who} key={who} style={n(i)}>
            <g clipPath={`url(#vk-${who})`}><rect fill={back} height="150" width="189" x={x} y={y} /><g className="jump" style={n(i)}><g className={`hop ${who}`}><Face i={i} s={138} who={who} x={x + 26} y={y + 30} /></g></g></g>
            <rect className={`talks ${who}`} height="143" rx="21" width="182" x={x + 3.5} y={y + 3.5} />
          </g>
        ))}
        <g className="join" style={n(3)}><g transform="translate(217 178)"><rect fill="#fff" height="150" rx="24" width="189" /><path className="hill" d="M26 118 68 40 96 84 122 30 164 118Z" pathLength="1"/></g></g>
        {[["#2a2654", 138], ["#2a2654", 210], ["#f0414f", 282]].map(([fill, x], i) => <g className="join" key={x} style={n(i + 2)}><g transform={`translate(${x} 368)`}><circle fill={String(fill)} r="26" />{[<g className="light" key="m"><rect height="22" rx="6" width="12" x="-6" y="-15" /><path className="line" d="M-11 0Q-10 11 0 11T11 0M0 11V16" /></g>, <path className="light" d="M-13-9H5V9H-13ZM8-3 15-8V8L8 3Z" key="c" />, <path d="M-14 5C-12-7 12-7 14 5L6 7 5 1H-5L-6 7Z" fill="#fff" key="h" />][i]}</g></g>)}
      </g>
    </g>
    <Live />
  </svg>
);
