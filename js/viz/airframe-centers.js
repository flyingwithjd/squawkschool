// Fixed balance points for the drawings, in each model's own coordinate
// system (feet, +X forward). The Skyhawk uses its lesson pivot. The rest
// use the wing stations shared with Radio, measured aft from the nose.
// These are visual references, independent of any loading calculation.
export const centers = {
  c172: [-1.2, 4.6, 0],
  sf50: [-14.1, 0, 0],
  sr22: [-9, 0, 0],
  da42: [-10.72, 0, 0],
  pa28: [-9.2, 0, 0],
  s2c: [-5.35, 0, 0],
};
