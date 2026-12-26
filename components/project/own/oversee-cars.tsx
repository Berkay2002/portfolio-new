// The drawn cars of the workshop: a car, a van and a small one. They are drawings and belong to nobody.
const DARK = "#0c1f4d", PALE = "#eef3fc";
type Shape = { body: string; glass: string; wheels: [number, number] };
export const shapes = {
  car: { body: "M12 196C8 148 34 122 128 108L214 34C232 18 252 10 282 10H424C456 10 478 18 498 36L578 106C640 114 666 134 668 178V208C668 226 658 236 640 236H36C20 236 14 224 12 196Z", glass: "M176 106L238 52C248 44 260 40 276 40H338V106ZM364 106V40H420C442 40 456 44 470 56L528 106Z", wheels: [158, 528] },
  van: { body: "M12 196V52C12 16 28 -4 62 -4H452C484 -4 502 6 518 28L586 116C644 126 668 146 668 186V208C668 226 658 236 640 236H36C20 236 12 224 12 196Z", glass: "M400 110V28H450C466 28 476 34 486 48L532 110Z", wheels: [150, 530] },
  small: { body: "M70 196C64 146 70 116 96 78L124 38C138 18 158 8 188 8H372C404 8 428 18 448 38L522 110C584 118 612 138 614 180V208C614 226 604 236 586 236H98C78 236 72 222 70 196Z", glass: "M134 104L164 58C174 44 184 38 202 38H288V104ZM314 104V38H368C390 38 404 44 416 56L464 104Z", wheels: [196, 480] },
} satisfies Record<string, Shape>;
export type Kind = keyof typeof shapes;

export const Car = ({ kind, of }: { kind: Kind; of: string }) => {
  const { body, glass, wheels } = shapes[kind], lamp = of === PALE ? "#edc05b" : PALE;
  return (
    <svg aria-hidden="true" viewBox="0 -10 680 316">
      <path d={body} fill={of} />
      <path d={glass} fill={DARK} />
      <path d={kind === "small" ? "M70 168H112V190H70ZM576 160H614V186H580Z" : "M12 168H64V190H12ZM620 160H668V186H624Z"} fill={lamp} />
      {wheels.map((x) => <g key={x} transform={`translate(${x} 236)`}><g className="ovs-wheel"><circle fill={DARK} r="66" /><circle fill={PALE} r="34" /><path d="M-34 0H34M0 -34V34" stroke={DARK} strokeWidth="9" /></g></g>)}
    </svg>
  );
};
