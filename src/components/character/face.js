import * as THREE from "three";

// A sculpted cartoon head. The shape is a distance field (soft-blended volumes, in millimetres)
// that a sphere is pressed onto; skin, beard, lips and hair are painted per vertex.

const ORIGIN = new THREE.Vector3(0, 92, 4);
const mix = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, v) => {
  const k = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
const gauss = (x, y, cx, cy, sx, sy = sx) => Math.exp(-(((x - cx) / sx) ** 2) - ((y - cy) / sy) ** 2);
const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
const smax = (a, b, k) => -smin(-a, -b, k);
const sphere = (x, y, z, cx, cy, cz, r) => Math.hypot(x - cx, y - cy, z - cz) - r;
const ellipsoid = (x, y, z, cx, cy, cz, rx, ry, rz) => {
  const px = x - cx;
  const py = y - cy;
  const pz = z - cz;
  const k0 = Math.hypot(px / rx, py / ry, pz / rz);
  const k1 = Math.hypot(px / (rx * rx), py / (ry * ry), pz / (rz * rz));
  return k1 < 1e-6 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
};
const capsule = (x, y, z, ax, ay, az, bx, by, bz, ra, rb = ra) => {
  const dx = bx - ax;
  const dy = by - ay;
  const dz = bz - az;
  const h = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz)));
  return Math.hypot(x - ax - dx * h, y - ay - dy * h, z - az - dz * h) - mix(ra, rb, h);
};

/* ---------------- shape ---------------- */

function lips(x, y, z) {
  const ax = Math.abs(x);
  const upper = capsule(ax, y, z, 3.5, 40.5, 117, 27, 39.5, 101, 5, 2);
  const lower = capsule(ax, y, z, 0, 30.5, 117, 23, 36, 103, 6.4, 2.4);
  return Math.min(upper, lower);
}

function skull(px, y, z) {
  const x = Math.abs(px); // symmetrical
  let d = ellipsoid(x, y, z, 0, 124, -12, 99, 112, 118);
  d = smin(d, ellipsoid(x, y, z, 0, 72, 26, 75, 88, 84), 45);
  d = smin(d, sphere(x, y, z, 46, 34, 10, 34), 40); // jaw corner
  d = smin(d, ellipsoid(x, y, z, 0, 4, 74, 30, 25, 29), 38); // chin
  d = smin(d, sphere(x, y, z, 45, 74, 76, 26), 34); // cheek
  d = smin(d, capsule(x, y, z, 0, 128, 98, 46, 131, 86, 14, 12), 26); // brow ridge
  d = smax(d, -ellipsoid(x, y, z, 38, 105, 124, 27, 20, 26), 16); // eye socket
  d = smin(d, capsule(x, y, z, 0, 118, 104, 0, 84, 126, 7, 10), 15); // nose bridge
  d = smin(d, ellipsoid(x, y, z, 0, 78, 130, 12, 10.5, 13), 9); // nose tip
  d = smin(d, ellipsoid(x, y, z, 12, 74, 118, 8, 7.5, 11), 8); // nostril wing
  d = smin(d, ellipsoid(x, y, z, 0, 44, 98, 32, 20, 16), 18); // muzzle
  d = smin(d, lips(px, y, z), 5);
  d = smax(d, -capsule(x, y, z, 0, 35.8, 126, 27, 38.6, 106, 2.6, 1.2), 3); // line between the lips, corners up
  return d;
}

function surface(dir, field = skull) {
  let r = 190;
  for (let i = 0; i < 26; i++) {
    const d = field(ORIGIN.x + dir.x * r, ORIGIN.y + dir.y * r, ORIGIN.z + dir.z * r);
    if (Math.abs(d) < 0.08) break;
    r -= d * 0.75;
  }
  return r;
}

/** A sphere grid, dense around `pole`; `place(dir)` returns { r, color }. */
function shell(pole, rings, around, power, place) {
  const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), pole);
  const pos = [];
  const colors = [];
  const index = [];
  const dir = new THREE.Vector3();
  for (let i = 0; i <= rings; i++) {
    const a = Math.PI * Math.pow(i / rings, power);
    for (let j = 0; j <= around; j++) {
      const b = (j / around) * Math.PI * 2;
      dir.set(Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)).applyQuaternion(turn);
      const { r, color } = place(dir);
      pos.push(ORIGIN.x + dir.x * r, ORIGIN.y + dir.y * r, ORIGIN.z + dir.z * r);
      colors.push(color.r, color.g, color.b);
      if (i < rings && j < around) {
        const k = i * (around + 1) + j;
        index.push(k, k + around + 1, k + 1, k + 1, k + around + 1, k + around + 2);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  // close the seam's shading
  const n = g.attributes.normal;
  const v = new THREE.Vector3();
  for (let i = 0; i <= rings; i++) {
    const a = i * (around + 1);
    const b = a + around;
    v.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, v.x, v.y, v.z);
    n.setXYZ(b, v.x, v.y, v.z);
  }
  return g;
}

/* ---------------- paint ---------------- */

const C = (hex) => new THREE.Color(hex);
const SKIN_WARM = C("#c97f62");
const LIP = C("#b5655a");
const BEARD = C("#2b1d16");
const HAIR_DARK = C("#120d0a");
const HAIR_LIGHT = C("#3a271b");

/** 0..1: how much beard grows at a point of the face. */
function beardAt(x, y, z) {
  const ax = Math.abs(x);
  if (z < -24) return 0;
  // cheek line: from the sideburn down to the corner of the mouth
  const line = mix(30, 70, smooth(30, 82, ax) ** 1.2);
  const cheeks = smooth(line + 10, line - 10, y) * smooth(-24, 0, z);
  const moustache = Math.min(1, gauss(ax, y, 13, 53, 19, 7.5) * 1.5);
  const corner = Math.min(1, gauss(ax, y, 37, 40, 10, 17) * 1.25); // moustache down to the beard
  const bare = gauss(ax, y, 0, 36, 27, 9);
  const soul = gauss(ax, y, 14, 21, 8, 6) * 0.4; // thinner beside the soul patch
  const sideburn = smooth(70, 80, ax) * smooth(132, 92, y) * smooth(-18, 2, z) * smooth(42, 22, z) * 0.95;
  const under = smooth(-24, -4, y);
  return Math.min(1, Math.max(Math.max(cheeks, sideburn) * (1 - soul), moustache, corner)) * (1 - Math.min(1, bare * 1.2)) * under;
}

/** 0..1: where hair grows on the skull. */
function hairAt(x, y, z) {
  const ax = Math.abs(x);
  const line = 171 - 9 * smooth(22, 64, ax) + 9 * gauss(ax, 0, 54, 0, 15); // a little recessed at the temples
  const front = smooth(line - 10, line + 22, y + 2.2 * Math.sin(x * 0.13 + 1));
  const side = smooth(58, 26, z) * smooth(96, 128, y - 0.1 * z); // over the ears
  const behind = smooth(6, -26, z) * smooth(70, 104, y);
  const nape = smooth(-24, -62, z) * smooth(18, 56, y);
  return Math.max(front, side, behind, nape);
}

const speck = (x, y, z) => {
  const v = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return v - Math.floor(v);
};

/* ---------------- build ---------------- */

export function buildHead(skinColor) {
  const head = new THREE.Group();
  head.scale.setScalar(0.001);
  head.position.set(0, -0.014, 0.004);
  const skinC = C(skinColor);
  const painted = (roughness) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness, metalness: 0 });
  const plain = (color, roughness = 0.7) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 });
  const skin = plain(skinColor, 0.62);
  const hairMat = plain("#1d1410", 0.85);
  const add = (geometry, material, parent = head) => {
    const mesh = new THREE.Mesh(geometry, material);
    parent.add(mesh);
    return mesh;
  };

  /* face */
  add(
    shell(new THREE.Vector3(0, -0.16, 1).normalize(), 120, 150, 1.45, (dir) => {
      let r = surface(dir);
      const at = (k) => ORIGIN.getComponent(k) + dir.getComponent(k) * r;
      const [x, y, z] = [at(0), at(1), at(2)];
      const ax = Math.abs(x);
      const color = skinC.clone();
      color.lerp(SKIN_WARM, 0.32 * gauss(ax, y, 46, 72, 22, 16) * smooth(40, 80, z));
      color.lerp(SKIN_WARM, 0.35 * gauss(ax, y, 0, 78, 15, 12) * smooth(100, 124, z));
      color.lerp(SKIN_WARM, 0.28 * gauss(ax, y, 38, 88, 18, 7) * smooth(70, 95, z)); // under the eyes
      const beard = beardAt(x, y, z);
      color.lerp(BEARD, beard * (0.82 + 0.1 * speck(x, y, z)));
      if (z > 90) color.lerp(LIP, smooth(2.2, 0, lips(x, y, z)) * 0.85);
      color.lerp(HAIR_DARK, hairAt(x, y, z) * 0.9);
      r += beard * 1.6;
      return { r, color };
    }),
    painted(0.62)
  );

  /* hair: a shell that rises out of the skull where hair grows */
  add(
    shell(new THREE.Vector3(0, 1, 0.12).normalize(), 110, 150, 1.05, (dir) => {
      const base = surface(dir);
      const at = (k) => ORIGIN.getComponent(k) + dir.getComponent(k) * base;
      const [x, y, z] = [at(0), at(1), at(2)];
      const grow = hairAt(x, y, z);
      const top = smooth(146, 196, y);
      const quiff = gauss(x, z, 14, 62, 58, 40) * smooth(150, 186, y);
      const thick = mix(5.5, 15, top) + 22 * quiff;
      // locks swept up from the forehead and over to one side
      const sweep = x * 0.085 + z * 0.028 + Math.sin(z * 0.035 + x * 0.02) * 1.4;
      const lock = Math.sin(sweep * 3.1) * 0.6 + Math.sin(sweep * 6.7 + y * 0.03) * 0.4;
      const short = Math.sin(x * 0.45 + y * 0.6) * Math.sin(z * 0.5 - y * 0.3);
      const relief = mix(short * 0.7, lock * 3.6, top);
      const color = HAIR_DARK.clone().lerp(HAIR_LIGHT, 0.32 + 0.3 * mix(short * 0.4, lock, top));
      return { r: base + (grow > 0.02 ? mix(-5, thick + relief, Math.pow(grow, z > 40 ? 1.5 : 0.8)) : -7), color };
    }),
    painted(0.78)
  );

  /* ears */
  for (const side of [1, -1]) {
    const ear = new THREE.Group();
    ear.position.set(side * 91, 90, -8);
    ear.rotation.set(0, side * -0.42, side * -0.1);
    head.add(ear);
    add(new THREE.SphereGeometry(1, 24, 18).scale(8, 29, 18), skin, ear);
    const rim = add(new THREE.TorusGeometry(19, 4.6, 12, 30, Math.PI * 1.45), skin, ear);
    rim.rotation.set(0, side * (Math.PI / 2), 0);
    rim.scale.set(0.82, 1.22, 1);
    rim.rotation.z = side > 0 ? -0.5 : 0.5;
    rim.position.x = side * 5;
    add(new THREE.SphereGeometry(1, 16, 12).scale(4, 11, 7), plain("#b97a5d", 0.7), ear).position.set(side * 6, -2, 2);
  }

  /* eyes */
  const gaze = [];
  const lids = [];
  const white = plain("#f3eee8", 0.35);
  const iris = plain("#4b2d1b", 0.3);
  const pupil = plain("#0b0807", 0.2);
  const glint = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  const lidMat = plain(skinC.clone().lerp(SKIN_WARM, 0.18), 0.62);
  const cap = (radius, angle) => new THREE.SphereGeometry(radius, 28, 14, 0, Math.PI * 2, 0, angle).rotateX(Math.PI / 2);
  for (const side of [1, -1]) {
    const eye = new THREE.Group();
    eye.position.set(side * 38, 104, 82);
    eye.scale.set(1.14, 0.94, 1);
    head.add(eye);
    add(new THREE.SphereGeometry(20.5, 30, 22), white, eye);
    const look = new THREE.Group();
    eye.add(look);
    add(cap(20.8, 0.5), iris, look);
    add(cap(21, 0.25), pupil, look);
    add(new THREE.SphereGeometry(1.7, 10, 8), glint, look).position.set(4.5, 5.5, 18.9);
    gaze.push(look);
    // lids are part-spheres hinged through the eye
    const upper = add(new THREE.SphereGeometry(22, 34, 18, 0, Math.PI * 2, 0, Math.PI / 2), lidMat, eye);
    const lower = add(new THREE.SphereGeometry(21.6, 34, 18, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), lidMat, eye);
    lower.rotation.x = 0.52;
    const lash = add(new THREE.TorusGeometry(21.9, 1.2, 8, 34, Math.PI), hairMat, upper);
    lash.rotation.x = Math.PI / 2;
    lids.push(upper);
  }

  /* brows: tapering, following the brow ridge */
  for (const side of [1, -1]) {
    const beads = 34;
    for (let i = 0; i <= beads; i++) {
      const k = i / beads;
      const x = mix(15, 63, k);
      const y = 133.5 + 5 * Math.sin(k * 2.6) - 5 * k;
      const dir = new THREE.Vector3(side * x, y, 100 - 30 * k).sub(ORIGIN).normalize();
      const p = dir.clone().multiplyScalar(surface(dir) + 0.6).add(ORIGIN);
      const size = Math.sin(Math.PI * Math.min(1, 0.22 + k * 0.78)) ** 0.6;
      const bead = add(new THREE.SphereGeometry(1, 10, 8).scale(3.2, 0.8 + 3.1 * size, 2), hairMat);
      bead.position.copy(p);
      bead.rotation.set(-0.25, side * k * 0.75, side * mix(0.16, -0.42, k));
    }
  }

  /** Blinks now and then and lets the eyes wander; `down` (0..1) lowers the gaze, e.g. to a screen. */
  const update = (t, down = 0) => {
    const beat = (t % 3.7) / 0.16;
    const blink = beat < 1 ? Math.sin(beat * Math.PI) : 0;
    for (const lid of lids) lid.rotation.x = mix(-0.56 + down * 0.42, 0.5, blink);
    const x = 0.1 * Math.sin(t * 0.53) + 0.06 * Math.sin(t * 1.31);
    for (const look of gaze) look.rotation.set(0.03 * Math.sin(t * 0.7) + down * 0.32, x * (1 - down * 0.6), 0);
  };
  update(1);

  return { head, update };
}
