// Upstage's own rule for who had an artist first, whoFirst in lib/stats/friends-time.ts of github.com/Berkay2002/statsforspotify, with weeks where the app has days.
export type List = { week: number; on: boolean };
type Answer = { first: "theirs" | "yours"; weeks: number } | { first: "together" } | { first: "before"; week: number } | null;
const PAUSE = 3;

export function who(theirs: List[], yours: List[]): Answer {
  if (!theirs.length || !yours.length) return null;
  const start = Math.max(theirs[0]!.week, yours[0]!.week);
  const look = (lists: List[]) => {
    const then = lists.findLastIndex(({ week }) => week <= start), at = lists[then]!.on ? then : lists.findIndex(({ on }, i) => on && i > then), found = lists[at];
    return {
      came: found && (at === then ? start : found.week),
      earlier: lists.some(({ week, on }) => on && week < start),
      gap: at > then ? found!.week - lists[at - 1]!.week : 0, // the weeks before it came, about which nobody knows
      hadNot: (week: number) => at > 0 && lists[at - 1]!.week >= week,
      knows: (from: number, to: number) => lists.every(({ week }, i) => !i || week <= from || lists[i - 1]!.week >= to || week - lists[i - 1]!.week <= PAUSE),
    };
  };
  const a = look(theirs), b = look(yours);
  if (a.came === undefined || b.came === undefined || !a.knows(start, start) || !b.knows(start, start)) return null;
  if (a.came === start && b.came === start) return { first: "before", week: start };
  const [first, second, name] = a.came <= b.came ? [a, b, "theirs" as const] : [b, a, "yours" as const], weeks = second.came! - first.came!;
  if (second.earlier) return null;
  const close = Math.min(PAUSE, Math.max(1, weeks / 4)), sure = first.gap <= close && second.gap <= close && first.knows(start, first.came!) && second.knows(start, second.came!);
  if (weeks < 1 && first.came !== start && !first.earlier && sure) return { first: "together" };
  if (weeks < Math.max(first.gap, second.gap)) return null;
  return second.knows(start, first.came!) && second.hadNot(first.came!) ? { first: name, weeks: sure ? weeks : 0 } : null;
}

// Without the rule: the first list each has it on, whatever is missing before.
export function plainly(theirs: List[], yours: List[]): Answer {
  const [a, b] = [theirs, yours].map((lists) => lists.find(({ on }) => on)?.week);
  if (a === undefined || b === undefined) return null;
  return a === b ? { first: "together" } : { first: a < b ? "theirs" : "yours", weeks: Math.abs(a - b) };
}
