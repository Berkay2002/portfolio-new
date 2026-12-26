// Made by design/tools/engine_files.py. `at`: left, top, width and height in the picture (`size` wide and high), and left and top on the sheet. `move`: how far it goes, in hundredths of the picture, when the engine is wholly open.
export const size = 2112, sheet = [2322, 3170] as const;
export const parts: { name: string; at: [number, number, number, number, number, number]; move: [number, number] }[] = [
  { name: 'pan', at: [586, 1186, 904, 542, 768, 846], move: [0.00, 15.67] },
  { name: 'bearings', at: [672, 1142, 724, 402, 678, 2430], move: [0.00, 6.19] },
  { name: 'flywheel', at: [578, 1002, 178, 266, 1290, 2854], move: [-9.23, -4.72] },
  { name: 'coverL', at: [958, 578, 760, 546, 0, 846], move: [11.43, -37.98] },
  { name: 'pipeL', at: [1078, 822, 548, 368, 1410, 2430], move: [13.35, -4.61] },
  { name: 'valvesL', at: [848, 718, 726, 526, 0, 1400], move: [8.45, -27.68] },
  { name: 'headL', at: [1088, 846, 548, 316, 0, 2854], move: [5.96, -21.43] },
  { name: 'core', at: [602, 1044, 800, 482, 420, 1934], move: [0.00, -0.00] },
  { name: 'block', at: [492, 766, 1092, 838, 0, 0], move: [0.00, -9.49] },
  { name: 'valvesR', at: [500, 968, 726, 288, 556, 2854], move: [-8.45, -21.85] },
  { name: 'intake', at: [644, 656, 788, 510, 1534, 1400], move: [0.00, -32.17] },
  { name: 'pipeR', at: [328, 1014, 670, 416, 0, 2430], move: [-13.35, 4.61] },
  { name: 'front', at: [604, 1004, 792, 522, 734, 1400], move: [0.00, -0.00] },
  { name: 'headR', at: [438, 928, 742, 430, 1228, 1934], move: [-5.96, -17.32] },
  { name: 'coverR', at: [358, 768, 760, 584, 1100, 0], move: [-11.43, -30.10] },
  { name: 'timing', at: [1260, 1112, 412, 488, 0, 1934], move: [9.23, 4.72] },
];
