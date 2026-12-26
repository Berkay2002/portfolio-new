// The patches one can sew on. The names, the months and what each one is are from the section's own site; the patches are drawn for this page.
type Two = { en: string; sv: string };
export type Patch = { name: string; what: Two; shape: keyof typeof shapes; cloth: string; thread: string; on?: boolean; art: React.ReactNode };
export const shapes = {
  round: <circle cx="50" cy="50" r="47" />,
  square: <rect height="86" rx="9" width="86" x="7" y="7" />,
  wide: <rect height="72" rx="8" width="96" x="2" y="14" />,
  shield: <path d="M8 6H92V48C92 74 72 90 50 97C28 90 8 74 8 48Z" />,
  three: <path d="M43 9Q50 -3 57 9L97 80Q102 93 88 94H12Q-2 93 3 80Z" />,
};
const NAVY = "#1f2c35", SUN = "#f7b733", RED = "#c22b1f", SKY = "#c9e7f1", GREEN = "#1f7a4d";
const big = { fontFamily: "var(--font-display)", fontWeight: 900, textAnchor: "middle" } as const;

export const patches: Patch[] = [
  { name: "Kreativitet", what: { en: "Creativity: design and video", sv: "Design och video" }, shape: "round", cloth: "#fff", thread: NAVY, on: true, art: <><path d="M20 60C32 26 42 28 50 50S70 72 80 36" fill="none" stroke="#ec6610" strokeLinecap="round" strokeWidth="12" /><circle cx="28" cy="32" fill={RED} r="6" /><circle cx="66" cy="76" fill={GREEN} r="6" /></> },
  { name: "Teknik", what: { en: "Technology: mostly programming", sv: "Mest programmering" }, shape: "square", cloth: NAVY, thread: SUN, art: <path d="M42 26Q30 26 32 38T22 50Q34 50 32 62T42 74M58 26Q70 26 68 38T78 50Q66 50 68 62T58 74" fill="none" stroke={SUN} strokeLinecap="round" strokeWidth="7" /> },
  { name: "Problem\u00adlösning", what: { en: "Problem solving, in almost every part", sv: "I nästan alla delar" }, shape: "square", cloth: SUN, thread: NAVY, art: <><path d="M50 20a22 22 0 0 1 13 40q-3 3-3 8H40q0-5-3-8a22 22 0 0 1 13-40Z" fill="#fff" stroke={NAVY} strokeWidth="5" /><path d="M41 76H59M44 83H56" stroke={NAVY} strokeLinecap="round" strokeWidth="5" /></> },
  { name: "Nolle-P", what: { en: "The first two weeks", sv: "De två första veckorna" }, shape: "round", cloth: SKY, thread: NAVY, art: <text {...big} fill={RED} fontSize="74" x="50" y="75">0</text> },
  { name: "Julaphton", what: { en: "Christmas, in August", sv: "Jul, i augusti" }, shape: "wide", cloth: SKY, thread: GREEN, on: true, art: <><circle cx="76" cy="36" fill={SUN} r="12" /><path d="M42 22L58 44H50L64 62H46V76H38V62H20L34 44H26Z" fill={GREEN} /><g fill={RED}><circle cx="42" cy="42" r="3" /><circle cx="36" cy="56" r="3" /><circle cx="50" cy="56" r="3" /></g></> },
  { name: "Midsommar\u00adphesten", what: { en: "Midsummer, in December", sv: "Midsommar, i december" }, shape: "round", cloth: NAVY, thread: "#fff", art: <><path d="M50 18V84M26 38H74" stroke="#58b368" strokeLinecap="round" strokeWidth="7" /><g fill="none" stroke="#58b368" strokeWidth="6"><circle cx="30" cy="54" r="9" /><circle cx="70" cy="54" r="9" /></g><g fill="#fff">{[[24, 24], [70, 22], [82, 42], [18, 70], [40, 68], [62, 74], [78, 72], [38, 28]].map(([x, y]) => <circle cx={x} cy={y} key={`${x}`} r="2.6" />)}</g><path d="M50 88H22Q50 76 78 88Z" fill="#fff" /></> },
  { name: "Kräftskivan", what: { en: "Crayfish, in September", sv: "Kräftor, i september" }, shape: "wide", cloth: "#fff", thread: RED, art: <g fill={RED}><path d="M34 42Q50 34 60 42L84 38 78 50 84 62 60 58Q50 66 34 58Q28 50 34 42Z" /><path d="M36 42Q24 40 22 32Q12 32 12 22L20 28 24 20Q32 24 28 32Q32 36 40 38ZM36 58Q24 60 22 68Q12 68 12 78L20 72 24 80Q32 76 28 68Q32 64 40 62Z" /><path d="M46 40V28M54 40L58 29M46 60V72M54 60L58 71" fill="none" stroke={RED} strokeLinecap="round" strokeWidth="3" /><circle cx="36" cy="47" fill="#fff" r="2" /><circle cx="36" cy="53" fill="#fff" r="2" /></g> },
  { name: "Styrelsen", what: { en: "The board", sv: "De som leder sektionen" }, shape: "shield", cloth: "#465a66", thread: "#fff", on: true, art: <><path d="M20 34H46V60H20Z" fill="#ec6610" /><path d="M54 34H80V60H54Z" fill="#fff" /></> },
  { name: "Mette", what: { en: "The women’s association", sv: "Tjejföreningen" }, shape: "round", cloth: RED, thread: "#fff", art: <text {...big} fill="#fff" fontSize="62" x="50" y="72">M</text> },
  { name: "3Cant", what: { en: "They throw the parties", sv: "De ordnar festerna" }, shape: "three", cloth: SUN, thread: RED, art: <text {...big} fill={RED} fontSize="54" x="50" y="82">3</text> },
];
