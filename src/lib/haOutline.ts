export type Point = readonly [x: number, y: number];

/**
 * The HA mark, drawn once and shared by the 3D identity and the flat logo.
 * The two uprights and their bar make the H; the second upright, the falling
 * blade and its short bar make the A. Both uprights are cut in parallel,
 * rising to the A's apex. A single fine gap separates the two halves.
 */
export const HA_BLADES: Point[][] = [
  [[-2.1, -1.8], [-1.35, -1.8], [-1.35, 1.6], [-2.1, 0.95]],
  [[-0.5, -1.8], [0.25, -1.8], [0.25, 1.95], [-0.5, 1.3]],
  [[0.37, 1.95], [2.25, -1.8], [1.42, -1.8], [0.37, 0.295]],
];

export const HA_BARS: Point[][] = [
  [[-1.4, -0.56], [-0.45, -0.56], [-0.45, -0.12], [-1.4, -0.12]],
  [[0.37, -0.56], [0.85, -0.56], [0.63, -0.12], [0.37, -0.12]],
];
