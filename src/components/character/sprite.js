import * as THREE from "three";

// A character made from your own picture(s): a transparent PNG of the full body.
// The standing image is trimmed to its visible pixels and, if a `rig` is set, cut
// into an upper body and two legs so it can take steps. Extra pose images
// (sitting, waving, walk frames…) are swapped in when provided.

const loadImage = (url) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${url}`));
    img.src = url;
  });

/** Bounding box of the non-transparent pixels, in 0..1 image coordinates (y down). */
function visibleBox(img) {
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      if (data[(y * width + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return { x0: 0, y0: 0, x1: 1, y1: 1, w: width, h: height };
  return {
    x0: minX / width,
    y0: minY / height,
    x1: Math.min(1, (maxX + 2) / width),
    y1: Math.min(1, (maxY + 2) / height),
    w: width,
    h: height,
  };
}

async function makeLayer(url, rig) {
  const img = await loadImage(url);
  const box = visibleBox(img);
  const texture = new THREE.Texture(img);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false });
  const aspect = ((box.x1 - box.x0) * box.w) / ((box.y1 - box.y0) * box.h);

  const group = new THREE.Group();
  // u/v in the trimmed box: x 0..1 left→right, y 0..1 bottom→top
  const part = (x0, y0, x1, y1, px, py, order) => {
    const geometry = new THREE.PlaneGeometry((x1 - x0) * aspect, y1 - y0);
    const uv = geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      const u = x0 + uv.getX(i) * (x1 - x0);
      const v = y0 + uv.getY(i) * (y1 - y0);
      uv.setXY(i, box.x0 + u * (box.x1 - box.x0), 1 - (box.y1 - v * (box.y1 - box.y0)));
    }
    geometry.translate(((x0 + x1) / 2 - px) * aspect, (y0 + y1) / 2 - py, 0);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.renderOrder = order;
    const pivot = new THREE.Group();
    pivot.position.set((px - 0.5) * aspect, py, order * 0.001);
    pivot.add(mesh);
    group.add(pivot);
    return pivot;
  };

  let parts;
  if (rig) {
    parts = {
      legL: part(0, 0, rig.crotchX, rig.legsTop, rig.hipLX, rig.hipY, 1),
      legR: part(rig.crotchX, 0, 1, rig.legsTop, rig.hipRX, rig.hipY, 1),
      upper: part(0, rig.waist, 1, 1, 0.5, rig.waist, 2),
    };
  } else {
    parts = { whole: part(0, 0, 1, 1, 0.5, 0, 1) };
  }
  return { group, parts, aspect };
}

/** Loads every configured image. Rejects if the standing image is missing. */
export async function buildSprite(config, height) {
  const root = new THREE.Group();
  const stand = await makeLayer(config.images.stand, config.rig);
  root.add(stand.group);
  const layers = { stand };

  const optional = Object.entries(config.images).filter(([key, url]) => key !== "stand" && url && (!Array.isArray(url) || url.length));
  await Promise.all(
    optional.map(async ([key, url]) => {
      try {
        const urls = Array.isArray(url) ? url : [url];
        const frames = await Promise.all(urls.map((u) => makeLayer(u, null)));
        frames.forEach((f) => {
          f.group.visible = false;
          root.add(f.group);
        });
        layers[key] = frames;
      } catch (err) {
        console.warn(err.message);
      }
    })
  );

  const state = { bob: 0, rot: 0, sx: 1, sy: 1, swing: 0 };
  root.scale.setScalar(height);

  const pick = (pose) => {
    if ((pose === "walk" || pose === "run") && layers.walk) return { frames: layers.walk, walking: true };
    if ((pose === "wave" || pose === "sitWave") && layers.wave) return { frames: layers.wave };
    if ((pose === "sitEdge" || pose === "sitWave" || pose === "sitChair") && layers.sit) return { frames: layers.sit };
    if ((pose === "type" || pose === "lap") && (layers.type || layers.sit)) return { frames: layers.type || layers.sit };
    if (pose === "dance" && layers.dance) return { frames: layers.dance };
    return null;
  };

  /** Called every frame by the stage. */
  const update = ({ pose, t, phase, beat, k, flip }) => {
    let bob = 0;
    let rot = 0;
    let sx = 1;
    let sy = 1;
    let swing = 0;
    const breath = Math.sin(t * 1.7);
    if (pose === "walk" || pose === "run") {
      const amp = pose === "run" ? 1.4 : 1;
      bob = 0.014 * amp * Math.abs(Math.cos(phase));
      rot = 0.018 * amp * Math.sin(phase);
      swing = 0.14 * amp * Math.sin(phase);
    } else if (pose === "wave" || pose === "sitWave") {
      rot = 0.03 * Math.sin(t * 4.5);
      bob = 0.005 * Math.abs(Math.sin(t * 4.5));
    } else if (pose === "leap") {
      sy = 1.05;
      sx = 0.96;
      swing = 0.2;
      rot = 0.05;
    } else if (pose === "dance") {
      const b = beat ?? t * 1.87;
      const dip = 1 - Math.abs(Math.sin(b * Math.PI));
      bob = 0.012 - 0.022 * dip;
      rot = 0.05 * Math.sin(b * Math.PI);
      swing = 0.16 * Math.sin(b * Math.PI);
      sy = 1 - 0.02 * dip;
    } else {
      sy = 1 + 0.006 * breath;
      sx = 1 - 0.003 * breath;
      rot = 0.01 * Math.sin(t * 0.5);
    }
    state.bob += (bob - state.bob) * k;
    state.rot += (rot - state.rot) * k;
    state.sx += (sx - state.sx) * k;
    state.sy += (sy - state.sy) * k;
    state.swing += (swing - state.swing) * k;

    // which picture is showing
    const choice = pick(pose);
    let active = stand.group;
    if (choice) {
      const frames = choice.frames;
      const index = choice.walking ? Math.floor((phase / Math.PI) % frames.length) : Math.floor(t * 4) % frames.length;
      active = frames[Math.max(0, index)].group;
    }
    for (const child of root.children) child.visible = child === active;

    root.position.y = state.bob;
    root.rotation.z = state.rot;
    root.scale.set(height * state.sx * flip, height * state.sy, 1);
    if (active === stand.group && stand.parts.legL) {
      stand.parts.legL.rotation.z = state.swing;
      stand.parts.legR.rotation.z = -state.swing;
    }
  };

  return { root, update };
}
