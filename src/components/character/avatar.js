import * as THREE from "three";
import { buildHead } from "./face";

// A stylised 3D cartoon of Ghanashyam, built from primitives so it needs no asset files.
// Navy blazer, dark shirt with a red-trimmed collar, light trousers, white sneakers,
// dark swept-up hair and a short beard.
export const HEIGHT = 1.85; // standing height in model units (≈ metres)

const COLORS = {
  skin: "#d8a27f",
  blazer: "#22315f",
  lapel: "#2c3d74",
  shirt: "#131a31",
  collar: "#c8423f",
  pants: "#e7e0d3",
  shoe: "#f5f5f2",
  sole: "#cdcdcd",
  watch: "#c9ccd3",
};

const standard = (color, roughness = 0.8, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, ...extra });

const capsule = (radius, length, material) => new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 8, 18), material);
const ball = (radius, material, ...rest) => new THREE.Mesh(new THREE.SphereGeometry(radius, 28, 20, ...rest), material);
const box = (w, h, d, material) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);

function joint(parent, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

function place(mesh, parent, x = 0, y = 0, z = 0) {
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

export function buildAvatar() {
  const m = {
    skin: standard(COLORS.skin, 0.55),
    blazer: standard(COLORS.blazer, 0.72),
    lapel: standard(COLORS.lapel, 0.6),
    shirt: standard(COLORS.shirt, 0.8),
    collar: standard(COLORS.collar, 0.55),
    pants: standard(COLORS.pants, 0.85),
    shoe: standard(COLORS.shoe, 0.5),
    sole: standard(COLORS.sole, 0.7),
    eye: standard("#0e0d0d", 0.25),
    watch: standard(COLORS.watch, 0.3, { metalness: 0.85 }),
    alu: standard("#c9ced6", 0.45, { metalness: 0.1 }),
    keys: standard("#26272b", 0.6),
    screen: new THREE.MeshBasicMaterial({ color: "#9fd3ff" }),
    cloud: standard("#ffffff", 0.95),
  };

  const root = new THREE.Group();
  const body = joint(root); // whole-body tilt (camera-above feel, leaps)
  const J = {};

  /* ---------------- hips + torso ---------------- */
  const hips = (J.hips = joint(body, 0, 0.95, 0));
  const pelvis = capsule(0.135, 0.1, m.pants);
  pelvis.rotation.z = Math.PI / 2;
  pelvis.scale.set(1, 1, 0.8);
  hips.add(pelvis);

  const spine = (J.spine = joint(hips, 0, 0.04, 0));
  const torso = place(capsule(0.17, 0.24, m.blazer), spine, 0, 0.25, 0);
  torso.scale.set(1.04, 1, 0.76);

  // shirt "V" and lapels on the blazer front
  const vShape = new THREE.Shape();
  vShape.moveTo(-0.07, 0);
  vShape.lineTo(0.07, 0);
  vShape.lineTo(0, -0.2);
  vShape.closePath();
  place(new THREE.Mesh(new THREE.ShapeGeometry(vShape), m.shirt), spine, 0, 0.53, 0.128);
  for (const side of [1, -1]) {
    const lapel = place(box(0.022, 0.21, 0.012, m.lapel), spine, side * 0.042, 0.43, 0.13);
    lapel.rotation.z = side * 0.36;
  }
  for (const y of [0.24, 0.14]) place(ball(0.011, m.eye), spine, 0, y, 0.135);

  /* ---------------- neck + head ---------------- */
  const chest = (J.chest = joint(spine, 0, 0.42, 0));
  const collar = place(new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.02, 10, 24), m.shirt), chest, 0, 0.06, 0);
  collar.rotation.x = Math.PI / 2;
  const trim = place(new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.007, 8, 24), m.collar), chest, 0, 0.078, 0);
  trim.rotation.x = Math.PI / 2;

  const neck = (J.neck = joint(chest, 0, 0.06, 0));
  place(new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.05, 0.13, 14), m.skin), neck, 0, 0.05, 0);

  const head = (J.head = joint(neck, 0, 0.12, 0));
  head.scale.setScalar(1.12);
  const face = buildHead(COLORS.skin);
  head.add(face.head);

  /* ---------------- arms ---------------- */
  for (const side of [1, -1]) {
    const key = side === 1 ? "l" : "r";
    const shoulder = (J[`${key}Shoulder`] = joint(chest, side * 0.195, 0, 0));
    place(ball(0.066, m.blazer), shoulder, 0, -0.01, 0);
    place(capsule(0.052, 0.18, m.blazer), shoulder, 0, -0.14, 0);
    const elbow = (J[`${key}Elbow`] = joint(shoulder, 0, -0.28, 0));
    place(capsule(0.045, 0.17, m.blazer), elbow, 0, -0.12, 0);
    const wrist = (J[`${key}Wrist`] = joint(elbow, 0, -0.25, 0));
    const hand = place(ball(0.047, m.skin), wrist, 0, -0.05, 0);
    hand.scale.set(0.78, 1.15, 0.55);
    place(ball(0.019, m.skin), wrist, -side * 0.03, -0.03, 0.02);
    if (side === 1) {
      const watch = place(new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.011, 8, 20), m.watch), wrist, 0, 0.012, 0);
      watch.rotation.x = Math.PI / 2;
    }
  }

  /* ---------------- legs ---------------- */
  for (const side of [1, -1]) {
    const key = side === 1 ? "l" : "r";
    const hip = (J[`${key}Hip`] = joint(hips, side * 0.09, -0.03, 0));
    place(capsule(0.08, 0.27, m.pants), hip, 0, -0.2, 0);
    const knee = (J[`${key}Knee`] = joint(hip, 0, -0.42, 0));
    place(capsule(0.065, 0.29, m.pants), knee, 0, -0.2, 0);
    const ankle = (J[`${key}Ankle`] = joint(knee, 0, -0.42, 0));
    const shoe = place(capsule(0.052, 0.16, m.shoe), ankle, 0, -0.035, 0.045);
    shoe.rotation.x = Math.PI / 2;
    shoe.scale.set(1.12, 1, 0.78);
    place(box(0.115, 0.024, 0.27, m.sole), ankle, 0, -0.075, 0.045);
  }

  /* ---------------- props ---------------- */
  // Laptop on the lap (attached to the hips so it follows the thighs)
  const laptop = joint(hips, 0, 0.078, 0.27);
  place(box(0.36, 0.016, 0.24, m.alu), laptop);
  place(box(0.3, 0.004, 0.12, m.keys), laptop, 0, 0.009, 0.03);
  // the lid is hinged on the far side, so the screen faces the character
  const lid = joint(laptop, 0, 0.008, 0.12);
  lid.rotation.x = 0.32;
  place(box(0.36, 0.23, 0.01, m.alu), lid, 0, 0.115, 0);
  place(box(0.33, 0.2, 0.002, m.screen), lid, 0, 0.115, -0.006);

  return { root, body, J, face, props: { laptop } };
}

// A fluffy cloud to perch on in the sky (shared by every character mode).
export function buildCloud() {
  const material = standard("#ffffff", 0.95);
  const cloud = new THREE.Group();
  cloud.position.y = -0.05;
  for (const [x, y, z, r, sy] of [
    [0, -0.1, 0, 0.3, 0.62],
    [0.32, -0.13, 0.02, 0.22, 0.66],
    [-0.32, -0.12, -0.02, 0.24, 0.66],
    [0.55, -0.16, 0, 0.14, 0.7],
    [-0.56, -0.16, 0.03, 0.15, 0.7],
    [0.12, -0.02, -0.12, 0.2, 0.7],
  ]) {
    const puff = place(ball(r, material), cloud, x, y, z);
    puff.scale.set(1, sy, 0.8);
  }
  return cloud;
}
