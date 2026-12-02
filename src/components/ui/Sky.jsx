import { useCallback, useEffect, useRef } from "react";
import ShaderCanvas from "./ShaderCanvas";
import { SKY_FRAG, AURORA_FRAG, SKY_PALETTES, SKY_CSS } from "../../lib/shaders";

const KEYS = ["uTop", "uBottom", "uCloud", "uShade", "uHaze", "uStars", "uDensity"];
const lerp = (a, b, t) => a + (b - a) * t;
const mixValue = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], t)) : lerp(a, b, t));

/**
 * Animated cloud sky.
 * mode: "day" | "dusk" | "night"
 * dusk: optional MotionValue (0..1) that warms a day sky toward sunset (the hero drives it on scroll)
 */
export function Sky({ mode = "day", dusk, className = "", scale = 0.45 }) {
  const current = useRef(null);
  const pointer = useRef([0, 0]);
  const eased = useRef([0, 0]);

  useEffect(() => {
    const onMove = (e) => {
      pointer.current = [(e.clientX / window.innerWidth - 0.5) * 0.08, (e.clientY / window.innerHeight - 0.5) * -0.05];
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const uniforms = useCallback(() => {
    let target = SKY_PALETTES[mode] || SKY_PALETTES.day;
    const amount = mode === "day" && dusk ? dusk.get() : 0;
    if (amount > 0) {
      const blended = {};
      for (const k of KEYS) blended[k] = mixValue(target[k], SKY_PALETTES.dusk[k], amount);
      target = blended;
    }
    if (!current.current) current.current = { ...target };
    const state = current.current;
    for (const k of KEYS) state[k] = mixValue(state[k], target[k], 0.06);
    eased.current = mixValue(eased.current, pointer.current, 0.04);
    return { ...state, uOffset: eased.current };
  }, [mode, dusk]);

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`} style={{ background: SKY_CSS[mode] || SKY_CSS.day }}>
      <ShaderCanvas frag={SKY_FRAG} uniforms={uniforms} scale={scale} />
    </div>
  );
}

export function Aurora({ className = "", scale = 0.45 }) {
  return (
    <div
      className={`absolute inset-0 overflow-hidden ${className}`}
      style={{ background: "radial-gradient(120% 80% at 50% 30%, #0b3b4a 0%, #06122b 55%, #030817 100%)" }}
    >
      <ShaderCanvas frag={AURORA_FRAG} scale={scale} />
    </div>
  );
}
