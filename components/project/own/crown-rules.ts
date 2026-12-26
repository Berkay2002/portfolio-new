// The deal, as the game's own server does it (start-game in the repo): how many of each role, and who is told about whom.
export type Role = "loyalist" | "traitor" | "usurper";
const loyal: Record<number, number> = { 5: 3, 6: 4, 7: 4, 8: 5, 9: 5, 10: 6 };
export const sizes = Object.keys(loyal).map(Number);

export function deal(n: number, random = Math.random): Role[] {
  const roles = Array.from({ length: n }, (_, i): Role => (i < loyal[n]! ? "loyalist" : i < n - 1 ? "traitor" : "usurper"));
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [roles[i], roles[j]] = [roles[j]!, roles[i]!];
  }
  return roles;
}

// The seats that are sent to seat `me` as allies: traitors always get theirs, the usurper only when there are five or six players.
export const allies = (roles: Role[], me: number) =>
  roles[me] === "loyalist" || (roles[me] === "usurper" && roles.length > 6) ? [] : roles.flatMap((r, i) => (i !== me && r !== "loyalist" ? [i] : []));
