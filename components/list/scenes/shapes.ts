// Drawn once on the server. Everything is measured in the box 840 x 900 of a scene.
// Two weeks of a chart: from what place to what place. The first one climbs from nine to one.
export const ribbons = ([[9, 1], [1, 3], [2, 5], [4, 2], [3, 7]] as const).map(([a, b]) => {
  const y = (p: number) => 40 + p * 94;
  return `M-40 ${y(a)}H120C380 ${y(a)} 380 ${y(b)} 640 ${y(b)}H900`;
});
