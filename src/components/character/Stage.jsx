import { useEffect, useRef } from "react";
import * as THREE from "three";
import { buildAvatar, buildCloud, HEIGHT } from "./avatar";
import { buildSprite } from "./sprite";
import { JOINTS, samplePose, STANDING } from "./poses";
import { beat, getStations } from "../../lib/stage";
import site from "../../data/site";

const EDGE_POSES = new Set(["sitEdge", "sitWave", "lap"]);
const damp = (a, b, k) => a + (b - a) * k;
const ease = (rate, dt) => 1 - Math.exp(-dt * rate);

function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(10,14,30,0.6)");
  grd.addColorStop(0.55, "rgba(10,14,30,0.22)");
  grd.addColorStop(1, "rgba(10,14,30,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Picks the station under the middle of the viewport and returns its choreography. */
function readStation(vw, vh, t, mode) {
  const mid = vh * 0.5;
  for (const station of getStations()) {
    const rect = station.el.getBoundingClientRect();
    if (rect.top > mid || rect.bottom < mid) continue;
    const span = rect.height - vh;
    const p = span > 0 ? Math.min(1, Math.max(0, -rect.top / span)) : 0;
    const v = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
    const target = station.choreo({ rect, vw, vh, p, v, t, mode });
    if (target) return target; // null: another section shares this spot
  }
  return null;
}

export default function Stage() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -6000, 6000);
    camera.position.set(0, 0, 3000);
    let vw = 1;
    let vh = 1;
    const resize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      renderer.setSize(vw, vh, false);
      camera.left = -vw / 2;
      camera.right = vw / 2;
      camera.top = vh / 2;
      camera.bottom = -vh / 2;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener("resize", resize);

    scene.add(new THREE.HemisphereLight("#f2f5ff", "#6b5a4c", 1.6));
    const key = new THREE.DirectionalLight("#ffffff", 2.3);
    key.position.set(0.6, 1, 1.2);
    scene.add(key);
    const rim = new THREE.DirectionalLight("#b9ccff", 1.4);
    rim.position.set(-1, 0.6, -0.8);
    scene.add(rim);
    const fill = new THREE.DirectionalLight("#ffe4d2", 0.55);
    fill.position.set(-1, 0.2, 1);
    scene.add(fill);

    // holder: position + scale (px per model unit); turner: facing (3D characters only)
    const holder = new THREE.Group();
    scene.add(holder);
    const turner = new THREE.Group();
    holder.add(turner);
    const avatar = buildAvatar();
    turner.add(avatar.root);
    const cloud = buildCloud();
    holder.add(cloud);

    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, opacity: 0 })
    );
    shadow.position.z = -2000;
    scene.add(shadow);

    const config = site.character || {};
    let mode = "builtin";

    /* ----- your picture as the character ----- */
    let sprite = null;
    if (config.mode === "image" && config.images?.stand) {
      buildSprite(config, HEIGHT)
        .then((s) => {
          sprite = s;
          holder.add(s.root);
          avatar.root.visible = false;
          mode = "image";
        })
        .catch(() =>
          console.info(`Character image not found at ${config.images.stand}; showing the built-in 3D character instead.`)
        );
    }

    /* ----- optional rigged 3D model ----- */
    let glb = null;
    if (config.mode === "model" && config.model) {
      import("three/examples/jsm/loaders/GLTFLoader.js").then(({ GLTFLoader }) => {
        new GLTFLoader().load(
          config.model,
          (gltf) => {
            const model = gltf.scene;
            const box = new THREE.Box3().setFromObject(model);
            const size = box.getSize(new THREE.Vector3());
            const s = HEIGHT / size.y;
            model.scale.setScalar(s);
            model.position.y = -box.min.y * s;
            const pivot = new THREE.Group();
            pivot.add(model);
            turner.add(pivot);
            avatar.root.visible = false;
            const mixer = new THREE.AnimationMixer(model);
            const actions = {};
            for (const clip of gltf.animations) actions[clip.name] = mixer.clipAction(clip);
            glb = { pivot, mixer, actions, current: null };
            mode = "model";
          },
          undefined,
          (err) => console.warn("Character model could not be loaded; using the built-in character.", err)
        );
      });
    }

    const cur = samplePose("idle", 0);
    let shadowOpacity = 0;
    let cloudAmount = 0;
    const pos = { x: 0, y: 0 };
    let scale = 0;
    let rotY = 0;
    let phase = 0;
    let lastPose = "idle";
    let lastRotY = 0;
    let layer = "";
    let flip = 1;
    let rendered = false;
    let last = performance.now();
    let frame = 0;

    const loop = (now) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;

      const target = readStation(vw, vh, t, mode);
      const visible = !!target && target.visible !== false;
      // beneath the hero's turning page (z 5) or above everything (z 45); keep the layer while shrinking away
      if (visible && layer !== (target.under ? "5" : "45")) {
        layer = target.under ? "5" : "45";
        canvas.style.zIndex = layer;
      }
      let poseName = visible ? target.pose || "idle" : lastPose;
      // a flat picture can't sit, so it stands a little smaller on ledges instead
      const sizeFactor = mode === "image" && EDGE_POSES.has(poseName) ? 0.82 : 1;
      const targetScale = visible ? ((target.h || vh * 0.4) / HEIGHT) * sizeFactor : 0;

      let traveling = false;
      let dx = 0;
      if (visible) {
        const tx = target.x - vw / 2;
        const ty = vh / 2 - target.y;
        if (scale < targetScale * 0.1) {
          pos.x = tx;
          pos.y = ty;
        }
        traveling = Math.hypot(tx - pos.x, ty - pos.y) > Math.max(160, vh * 0.22);
        const k = ease(traveling ? 4.5 : 11, dt);
        const ox = pos.x;
        pos.x = damp(pos.x, tx, k);
        pos.y = damp(pos.y, ty, k);
        dx = pos.x - ox;
        // stride-locked walk cycle: the legs move as far as the body does
        if (scale > 0.0001) phase += (Math.abs(dx) / (scale * 0.62)) * Math.PI;
      }
      scale = damp(scale, targetScale, ease(visible ? 9 : 14, dt));

      if (visible && traveling && poseName !== "walk" && poseName !== "run") poseName = "leap";
      lastPose = poseName;

      const params = { ...(visible ? target.params : null), phase };
      if (poseName === "dance" && beat.playing) params.beat = ((performance.now() - beat.start) / 1000) * (beat.bpm / 60);

      const wantRot = visible && typeof target.rotY === "number" ? target.rotY : lastRotY;
      lastRotY = wantRot;
      rotY = damp(rotY, wantRot, ease(6, dt));

      if (mode === "image") {
        // pictures face the camera; when walking they flip toward the direction of travel
        if ((poseName === "walk" || poseName === "run") && Math.abs(dx) > 0.05 && config.flipToWalk) flip = dx < 0 ? -1 : 1;
        sprite.update({ pose: poseName, t, phase, beat: params.beat, k: ease(10, dt), flip });
        turner.rotation.y = 0;
      } else {
        const pose = samplePose(poseName, t, params);
        const k = ease(pose.speed, dt);
        for (const j of JOINTS) {
          const c = cur[j];
          const g = pose[j];
          c[0] = damp(c[0], g[0], k);
          c[1] = damp(c[1], g[1], k);
          c[2] = damp(c[2], g[2], k);
        }
        cur.hipsY = damp(cur.hipsY, pose.hipsY, k);
        cur.laptop = damp(cur.laptop, pose.laptop, ease(8, dt));
        avatar.body.rotation.set(cur.body[0], cur.body[1], cur.body[2]);
        for (const j of JOINTS) if (j !== "body") avatar.J[j].rotation.set(cur[j][0], cur[j][1], cur[j][2]);
        avatar.J.hips.position.y = cur.hipsY;
        avatar.face.update(t, cur.laptop);
        avatar.props.laptop.visible = cur.laptop > 0.02;
        avatar.props.laptop.scale.setScalar(Math.max(0.001, cur.laptop));
        turner.rotation.y = rotY;
      }

      if (glb) {
        const clips = config.clips || {};
        const action = glb.actions[clips[poseName]] || glb.actions[clips.idle];
        if (action && glb.current !== action) {
          action.reset().fadeIn(0.35).play();
          glb.current?.fadeOut(0.35);
          glb.current = action;
        }
        if (action) {
          const speed = Math.abs(dx) / Math.max(scale, 0.0001) / Math.max(dt, 0.001);
          action.timeScale = poseName === "walk" || poseName === "run" ? Math.min(2.5, speed / 1.4) : 1;
        }
        glb.pivot.position.y = EDGE_POSES.has(poseName) ? -(config.seatHeight || 0.5) : 0;
        glb.mixer.update(dt);
      }

      cloudAmount = damp(cloudAmount, visible && target.prop === "cloud" ? 1 : 0, ease(6, dt));
      cloud.visible = cloudAmount > 0.02;
      cloud.scale.setScalar(Math.max(0.001, cloudAmount));

      holder.position.set(pos.x, pos.y, 0);
      holder.scale.setScalar(Math.max(scale, 0.0001));

      const standing = visible && STANDING.has(poseName) && target.shadow !== false;
      shadowOpacity = damp(shadowOpacity, standing ? 0.6 : 0, ease(8, dt));
      shadow.material.opacity = shadowOpacity;
      shadow.position.set(pos.x, pos.y + scale * 0.01, -2000);
      shadow.scale.set(Math.max(scale, 0.0001) * 0.8, Math.max(scale, 0.0001) * 0.13, 1);

      if (scale < 0.001 && !visible) {
        if (rendered) {
          renderer.clear();
          rendered = false;
        }
        return;
      }
      renderer.render(scene, camera);
      rendered = true;
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      renderer.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[45]"
      style={{ width: "100vw", height: "100vh" }}
    />
  );
}
