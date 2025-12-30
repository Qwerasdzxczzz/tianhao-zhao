import { LinkageType, LinkLengths, JointCoordinates } from '../types';

export const calculateGrashofCondition = (lengths: LinkLengths): LinkageType => {
  const { l1, l2, l3, l4 } = lengths;
  const links = [l1, l2, l3, l4];
  
  // Sort to find shortest (s) and longest (l)
  const sorted = [...links].sort((a, b) => a - b);
  const s = sorted[0];
  const l = sorted[3];
  const p = sorted[1];
  const q = sorted[2];

  const isGrashof = (s + l) <= (p + q);

  if (isGrashof) {
    if (l1 === s) return LinkageType.DOUBLE_CRANK; // Ground is shortest
    if (l2 === s) return LinkageType.CRANK_ROCKER; // Driver is shortest
    if (l4 === s) return LinkageType.CRANK_ROCKER; // Follower is shortest (Reverse Crank-Rocker)
    if (l3 === s) return LinkageType.DOUBLE_ROCKER; // Coupler is shortest
  }

  return LinkageType.TRIPLE_ROCKER; // Non-Grashof
};

export const solveFourBarPosition = (
  angle: number,
  lengths: LinkLengths,
  config: 'open' | 'crossed' = 'open'
): JointCoordinates => {
  const { l1, l2, l3, l4 } = lengths;

  const Ax = 0;
  const Ay = 0;
  const Dx = l1;
  const Dy = 0;

  const Bx = l2 * Math.cos(angle);
  const By = l2 * Math.sin(angle);

  const distBD = Math.sqrt((Dx - Bx) ** 2 + (Dy - By) ** 2);

  if (distBD > l3 + l4 || distBD < Math.abs(l3 - l4) || distBD === 0) {
    return { Ax, Ay, Bx, By, Cx: 0, Cy: 0, Dx, Dy, valid: false };
  }

  const a = (l3 * l3 - l4 * l4 + distBD * distBD) / (2 * distBD);
  const h = Math.sqrt(Math.max(0, l3 * l3 - a * a));

  const x2 = Bx + (a * (Dx - Bx)) / distBD;
  const y2 = By + (a * (Dy - By)) / distBD;

  const Cx1 = x2 + (h * (Dy - By)) / distBD;
  const Cy1 = y2 - (h * (Dx - Bx)) / distBD;

  const Cx2 = x2 - (h * (Dy - By)) / distBD;
  const Cy2 = y2 + (h * (Dx - Bx)) / distBD;

  let Cx = Cx2;
  let Cy = Cy2;
  
  if (config === 'crossed') {
      Cx = Cx1;
      Cy = Cy1;
  }

  return { Ax, Ay, Bx, By, Cx, Cy, Dx, Dy, valid: true };
};

export const solveSliderCrankPosition = (
  angle: number,
  lengths: LinkLengths
): JointCoordinates => {
  const { l2, l3, offset } = lengths;
  
  // A is crank center (0,0)
  const Ax = 0;
  const Ay = 0;

  // B is crank pivot
  const Bx = l2 * Math.cos(angle);
  const By = l2 * Math.sin(angle);

  // C is slider position.
  // It moves along line y = offset.
  // We need to find x coordinate of C (Cx) such that distance BC = l3.
  // (Cx - Bx)^2 + (Cy - By)^2 = l3^2
  // (Cx - Bx)^2 + (offset - By)^2 = l3^2
  
  const Cy = offset;
  const dy = offset - By;
  const term = l3 * l3 - dy * dy;

  if (term < 0) {
    // Cannot reach the slider line
    return { Ax, Ay, Bx, By, Cx: 0, Cy: 0, Dx: 0, Dy: 0, valid: false };
  }

  // Two solutions for Cx, usually the forward one (positive root) implies the slider is to the right
  // We'll calculate the one corresponding to the "standard" assembly
  const dx = Math.sqrt(term);
  const Cx = Bx + dx; 

  // D is just for visualization reference of the rail end/start
  const Dx = Cx + 50; 
  const Dy = offset;

  return { Ax, Ay, Bx, By, Cx, Cy, Dx, Dy, valid: true };
};