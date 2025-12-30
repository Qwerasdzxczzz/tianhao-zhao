export enum MechanismCategory {
  FOUR_BAR = "铰链四杆机构",
  SLIDER_CRANK = "曲柄滑块机构"
}

export enum LinkageType {
  CRANK_ROCKER = "曲柄摇杆机构",
  DOUBLE_CRANK = "双曲柄机构",
  DOUBLE_ROCKER = "双摇杆机构",
  TRIPLE_ROCKER = "三摇杆机构 (非格拉晓夫)",
  SLIDER_CRANK = "曲柄滑块",
  INVALID = "无效/无法闭合"
}

export interface LinkLengths {
  l1: number; // Ground (Frame) for Four-Bar
  l2: number; // Driver (Crank)
  l3: number; // Coupler (Connecting Rod)
  l4: number; // Follower (Rocker) for Four-Bar
  offset: number; // Eccentricity for Slider-Crank
}

export interface JointCoordinates {
  Ax: number; Ay: number; // Fixed ground start (0,0)
  Bx: number; By: number; // Moving joint (Input)
  Cx: number; Cy: number; // Moving joint (Coupler-Follower / Slider)
  Dx: number; Dy: number; // Fixed ground end (l1, 0)
  valid: boolean;
}

export interface SimulationState {
  angle: number; // Input angle in radians
  speed: number;
  isPlaying: boolean;
  direction: 1 | -1;
}