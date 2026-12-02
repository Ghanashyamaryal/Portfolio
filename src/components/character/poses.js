// Procedural pose library. Each pose returns target joint rotations (radians, XYZ);
// the stage eases the skeleton toward them, so switching poses always blends.
//
// Conventions (character faces +z, toward the viewer):
//   limbs hanging down: negative x swings them forward, positive x backward
//   left arm/leg is on +x: positive z lifts it outward (mirror for the right side)
//   knees bend with positive x, elbows with negative x

export const JOINTS = [
  "body",
  "hips",
  "spine",
  "chest",
  "neck",
  "head",
  "lShoulder",
  "lElbow",
  "lWrist",
  "rShoulder",
  "rElbow",
  "rWrist",
  "lHip",
  "lKnee",
  "lAnkle",
  "rHip",
  "rKnee",
  "rAnkle",
];

const base = () => ({
  hipsY: 0.95,
  laptop: 0,
  cloud: 0,
  speed: 9,
  body: [0.1, 0, 0],
  hips: [0, 0, 0],
  spine: [0.02, 0, 0],
  chest: [0, 0, 0],
  neck: [0, 0, 0],
  head: [0.04, 0, 0],
  lShoulder: [0.03, 0, 0.11],
  lElbow: [-0.16, 0, 0],
  lWrist: [0, 0, 0],
  rShoulder: [0.03, 0, -0.11],
  rElbow: [-0.16, 0, 0],
  rWrist: [0, 0, 0],
  lHip: [0, 0, 0.03],
  lKnee: [0.03, 0, 0],
  lAnkle: [0, 0, 0],
  rHip: [0, 0, -0.03],
  rKnee: [0.03, 0, 0],
  rAnkle: [0, 0, 0],
});

const tap = (t, offset) => Math.max(0, Math.sin(t * 15 + offset)) * 0.07;

function idle(t) {
  const p = base();
  const breath = Math.sin(t * 1.7);
  const sway = Math.sin(t * 0.4);
  p.spine = [0.03 + breath * 0.012, 0, 0];
  p.chest = [0, Math.sin(t * 0.45) * 0.06, 0];
  p.head = [0.05 + Math.sin(t * 0.8) * 0.03, Math.sin(t * 0.35) * 0.3, Math.sin(t * 0.5) * 0.03];
  p.lShoulder = [0.04, 0, 0.11 + breath * 0.015];
  p.rShoulder = [0.04, 0, -0.11 - breath * 0.015];
  p.lElbow = [-0.2, 0, 0];
  p.rElbow = [-0.2, 0, 0];
  p.hips = [0, 0, sway * 0.03];
  p.lHip = [0, 0, 0.03 - sway * 0.03];
  p.rHip = [0, 0, -0.03 - sway * 0.03];
  return p;
}

function wave(t) {
  const p = idle(t);
  p.rShoulder = [-0.15, 0, -2.5];
  p.rElbow = [-0.25, 0, -0.35 + Math.sin(t * 7.5) * 0.38];
  p.rWrist = [0, 0, Math.sin(t * 7.5 + 0.6) * 0.2];
  p.head = [0.02, -0.14, 0.1];
  p.chest = [0, -0.1, 0.04];
  return p;
}

function walk(t, { phase = t * 6, amp = 1 } = {}) {
  const p = base();
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  p.speed = 14;
  p.hipsY = 0.93 + Math.abs(c) * 0.025 * amp;
  p.lHip = [-0.5 * amp * s, 0, 0.02];
  p.rHip = [0.5 * amp * s, 0, -0.02];
  p.lKnee = [0.06 + amp * Math.max(0, Math.cos(phase + 0.3)), 0, 0];
  p.rKnee = [0.06 + amp * Math.max(0, -Math.cos(phase + 0.3)), 0, 0];
  p.lAnkle = [-0.15 * Math.max(0, s), 0, 0];
  p.rAnkle = [-0.15 * Math.max(0, -s), 0, 0];
  p.lShoulder = [0.42 * amp * s, 0, 0.1];
  p.rShoulder = [-0.42 * amp * s, 0, -0.1];
  p.lElbow = [-0.35 - 0.3 * amp * Math.max(0, -s), 0, 0];
  p.rElbow = [-0.35 - 0.3 * amp * Math.max(0, s), 0, 0];
  p.spine = [0.05 + 0.08 * (amp - 1), 0, 0];
  p.chest = [0, -0.12 * s, 0];
  p.hips = [0, 0.1 * s, 0];
  p.head = [0.03, 0.12 * s, 0];
  return p;
}

function sitEdge(t) {
  const p = base();
  p.hipsY = 0.085;
  p.body = [0.08, 0, 0];
  p.spine = [-0.04 + Math.sin(t * 1.6) * 0.01, 0, 0];
  p.lHip = [-1.5, 0, 0.1];
  p.rHip = [-1.5, 0, -0.1];
  p.lKnee = [1.35 + Math.sin(t * 2.1) * 0.18, 0, 0];
  p.rKnee = [1.35 + Math.sin(t * 2.1 + 2.2) * 0.18, 0, 0];
  p.lShoulder = [0.28, 0, 0.32];
  p.rShoulder = [0.28, 0, -0.32];
  p.lElbow = [-0.1, 0, 0];
  p.rElbow = [-0.1, 0, 0];
  p.head = [0.06 + Math.sin(t * 0.8) * 0.04, Math.sin(t * 0.3) * 0.35, 0];
  return p;
}

function sitWave(t) {
  const p = sitEdge(t);
  p.rShoulder = [-0.2, 0, -2.4];
  p.rElbow = [-0.25, 0, -0.35 + Math.sin(t * 7.5) * 0.38];
  p.head = [0.02, -0.15, 0.1];
  return p;
}

function sitChair(t) {
  const p = base();
  p.hipsY = 0.5;
  p.lHip = [-1.52, 0, 0.07];
  p.rHip = [-1.52, 0, -0.07];
  p.lKnee = [1.5, 0, 0];
  p.rKnee = [1.5, 0, 0];
  p.spine = [-0.06 + Math.sin(t * 1.6) * 0.01, 0, 0];
  p.lShoulder = [-0.5, 0, 0.12];
  p.rShoulder = [-0.5, 0, -0.12];
  p.lElbow = [-0.75, 0, 0];
  p.rElbow = [-0.75, 0, 0];
  p.head = [0.05, Math.sin(t * 0.35) * 0.25, 0];
  return p;
}

function type(t) {
  const p = sitChair(t);
  p.spine = [0.16, 0, 0];
  p.head = [0.12 + Math.sin(t * 0.6) * 0.03, Math.sin(t * 0.4) * 0.08, 0];
  p.lShoulder = [-0.62, 0, 0.16];
  p.rShoulder = [-0.62, 0, -0.16];
  p.lElbow = [-1.05 + tap(t, 0), 0, 0.12];
  p.rElbow = [-1.05 + tap(t, 1.9), 0, -0.12];
  p.lWrist = [0.25, 0, 0];
  p.rWrist = [0.25, 0, 0];
  return p;
}

function lap(t) {
  const p = sitEdge(t);
  p.laptop = 1;
  p.lKnee = [1.3 + Math.sin(t * 1.4) * 0.08, 0, 0];
  p.rKnee = [1.3 + Math.sin(t * 1.4 + 2) * 0.08, 0, 0];
  p.spine = [0.14, 0, 0];
  p.head = [0.16 + Math.sin(t * 0.7) * 0.03, Math.sin(t * 0.3) * 0.08, 0];
  // both hands over the keyboard, palms down
  p.lShoulder = [0.33, -0.72, 0.31];
  p.rShoulder = [0.33, 0.72, -0.31];
  p.lElbow = [-1.81 + tap(t, 0), 0, 0];
  p.rElbow = [-1.81 + tap(t, 2.1), 0, 0];
  p.lWrist = [1.4, -0.93, 1.1];
  p.rWrist = [1.4, 0.93, -1.1];
  return p;
}

function present(t) {
  const p = idle(t);
  const open = Math.sin(t * 1.2) * 0.06;
  p.lShoulder = [-0.4, 0, 0.95 + open];
  p.rShoulder = [-0.4, 0, -0.95 - open];
  p.lElbow = [-0.55, 0, 0];
  p.rElbow = [-0.55, 0, 0];
  p.lWrist = [0, 0, 0.2];
  p.rWrist = [0, 0, -0.2];
  p.spine = [-0.03, 0, 0];
  p.head = [-0.02, Math.sin(t * 0.5) * 0.25, 0];
  return p;
}

function think(t) {
  const p = idle(t);
  p.rShoulder = [-0.55, 0, -0.22];
  p.rElbow = [-2.3, 0, 0.15];
  p.rWrist = [0.3, 0, 0];
  p.lShoulder = [-0.35, 0, 0.32];
  p.lElbow = [-1.55, 0, -0.25];
  p.head = [0.08 + Math.sin(t * 0.9) * 0.03, -0.15, 0.14];
  return p;
}

function point(t) {
  const p = idle(t);
  p.lShoulder = [-0.15, 0, 1.45];
  p.lElbow = [-0.08, 0, 0];
  p.lWrist = [0, 0, 0.1];
  p.head = [0, 0.45, 0];
  p.chest = [0, 0.12, 0];
  return p;
}

function leap() {
  const p = base();
  p.speed = 12;
  p.body = [0.25, 0, 0];
  p.lHip = [-1.1, 0, 0.1];
  p.rHip = [-0.35, 0, -0.1];
  p.lKnee = [1.7, 0, 0];
  p.rKnee = [1.0, 0, 0];
  p.lShoulder = [-0.4, 0, 2.5];
  p.rShoulder = [-0.4, 0, -2.5];
  p.lElbow = [-0.3, 0, 0];
  p.rElbow = [-0.3, 0, 0];
  p.head = [-0.15, 0, 0];
  return p;
}

const ROBOT = [
  { l: [-1.55, 0, 0.1], le: [-1.57, 0, 0], r: [0, 0, -0.2], re: [-0.1, 0, 0], head: [0, 0.6, 0] },
  { l: [0, 0, 0.2], le: [-0.1, 0, 0], r: [-1.55, 0, -0.1], re: [-1.57, 0, 0], head: [0, -0.6, 0] },
  { l: [-0.2, 0, 1.57], le: [0, 0, 1.57], r: [-0.2, 0, -1.57], re: [0, 0, -1.57], head: [0.2, 0, 0] },
  { l: [-1.55, 0, 0.1], le: [0, 0, 0], r: [-1.55, 0, -0.1], re: [0, 0, 0], head: [-0.1, 0, 0] },
];

function dance(t, { style = "bounce", beat = t * 1.87 } = {}) {
  const p = base();
  const dip = 1 - Math.abs(Math.sin(beat * Math.PI));
  p.hipsY = 0.95 - 0.06 * dip;
  p.lHip = [-0.15 - 0.2 * dip, 0, 0.12];
  p.rHip = [-0.15 - 0.2 * dip, 0, -0.12];
  p.lKnee = [0.3 + 0.4 * dip, 0, 0];
  p.rKnee = [0.3 + 0.4 * dip, 0, 0];
  p.lAnkle = [-0.12, 0, 0];
  p.rAnkle = [-0.12, 0, 0];

  if (style === "robot") {
    const k = ROBOT[Math.floor(beat) % ROBOT.length];
    p.speed = 24;
    p.lShoulder = k.l;
    p.lElbow = k.le;
    p.rShoulder = k.r;
    p.rElbow = k.re;
    p.head = k.head;
    p.hipsY = 0.95 - 0.03 * dip;
    return p;
  }

  if (style === "disco") {
    const up = Math.floor(beat / 2) % 2 === 0;
    p.speed = 11;
    p.rShoulder = up ? [-0.2, 0, -2.6] : [-0.95, 0, 0.35];
    p.rElbow = [-0.05, 0, 0];
    p.lShoulder = [0.2, 0, 0.55];
    p.lElbow = [-1.6, 0, 0];
    p.hips = [0, 0, 0.12 * Math.sin(beat * Math.PI)];
    p.lHip = [-0.1, 0, 0.12 - 0.12 * Math.sin(beat * Math.PI)];
    p.rHip = [-0.1, 0, -0.12 - 0.12 * Math.sin(beat * Math.PI)];
    p.head = [0.05, up ? -0.35 : 0.35, 0];
    p.chest = [0, up ? -0.15 : 0.15, 0];
    return p;
  }

  // bounce: alternate arm pumps on the beat
  const left = Math.floor(beat) % 2 === 0;
  p.speed = 12;
  p.lShoulder = left ? [-0.3, 0, 2.6] : [0.1, 0, 0.4];
  p.rShoulder = left ? [0.1, 0, -0.4] : [-0.3, 0, -2.6];
  p.lElbow = [-0.45, 0, 0];
  p.rElbow = [-0.45, 0, 0];
  p.head = [0.15 * dip, 0, left ? 0.08 : -0.08];
  p.chest = [0, 0.25 * Math.sin(beat * Math.PI * 0.5), 0];
  return p;
}

const POSES = {
  idle,
  wave,
  walk,
  run: (t, params = {}) => walk(t, { ...params, amp: 1.35 }),
  sitEdge,
  sitWave,
  sitChair,
  type,
  lap,
  present,
  think,
  point,
  leap,
  dance,
};

export const STANDING = new Set(["idle", "wave", "walk", "run", "present", "think", "point", "dance"]);

export function samplePose(name, t, params) {
  return (POSES[name] || idle)(t, params);
}
