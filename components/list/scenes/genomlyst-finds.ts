// What the light finds in the house, and where it lies in the picture (places.json from design/tools/genomlyst_house.py), in the order it goes there by itself.
export const FINDS = [
  { key: "cash", at: [0.42, 0.24] },
  { key: "energy", at: [0.745, 0.49] },
  { key: "debt", at: [0.656, 0.805] },
  { key: "saving", at: [0.335, 0.785] },
] as const;
// One more after the grade, where its tab has room: the homes, which pay the fees.
export const HOMES = { key: "fees", at: [0.25, 0.45] } as const;
