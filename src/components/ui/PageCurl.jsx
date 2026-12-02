import { useEffect, useRef } from "react";
import { useMotionValueEvent } from "framer-motion";

// Fold normal points toward the bottom-right corner; the page peels from there.
const ANGLE = (34 * Math.PI) / 180;
const NX = Math.cos(ANGLE);
const NY = Math.sin(ANGLE);
const FLAP_ANGLE = (Math.atan2(-NX, NY) * 180) / Math.PI + 360;
const SHADE_ANGLE = (Math.atan2(NX, -NY) * 180) / Math.PI;

// Keeps the part of a polygon on one side of the fold line (side 1 = the uncovered side).
function clipHalfPlane(points, c, side = 1) {
  const out = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const da = side * (NX * a[0] + NY * a[1] - c);
    const db = side * (NX * b[0] + NY * b[1] - c);
    if (da >= 0) out.push(a);
    if (da >= 0 !== db >= 0) {
      const t = da / (da - db);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}

const toPolygon = (pts) =>
  pts.length < 3 ? "polygon(0 0, 0 0, 0 0)" : `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`;

/**
 * Turns its children like a page, peeling from the bottom-right corner, so whatever
 * lies underneath shows through. `progress` is a MotionValue from 0 (flat) to 1 (gone).
 */
export default function PageCurl({ progress, children }) {
  const pageRef = useRef(null);
  const overlayRef = useRef(null);
  const shadeRef = useRef(null);
  const flapRef = useRef(null);
  const size = useRef({ w: 1, h: 1 });

  const update = (p) => {
    const { w, h } = size.current;
    const max = NX * w + NY * h;
    const c = (1 - p) * max;
    const screen = [
      [0, 0],
      [w, 0],
      [w, h],
      [0, h],
    ];
    const turning = p > 0.001 && p < 0.999;

    // what's left of the page, up to the fold
    if (pageRef.current) {
      pageRef.current.style.clipPath = p > 0.001 ? toPolygon(clipHalfPlane(screen, c, -1)) : "none";
      pageRef.current.style.visibility = p < 0.999 ? "visible" : "hidden";
    }

    const uncovered = clipHalfPlane(screen, c);
    const flap = uncovered.map(([x, y]) => {
      const d = NX * x + NY * y - c;
      return [x - 2 * d * NX, y - 2 * d * NY];
    });
    if (overlayRef.current) overlayRef.current.style.opacity = turning ? "1" : "0";
    if (flapRef.current) {
      const a = p * 100;
      flapRef.current.style.clipPath = toPolygon(flap);
      flapRef.current.style.background = `linear-gradient(${FLAP_ANGLE}deg,
        #bdbdbd ${a}%, #e6e6e6 ${a + a * 0.12}%, #ffffff ${a + a * 0.45}%, #f1f1f1 ${a + a * 0.8}%, #dcdcdc ${a * 2}%)`;
    }
    // shadow the lifted page drops on the one underneath, thinning out as it leaves
    if (shadeRef.current) {
      const fold = (1 - p) * 100;
      const strength = 0.3 * Math.min(1, (1 - p) / 0.2);
      shadeRef.current.style.clipPath = toPolygon(uncovered);
      shadeRef.current.style.background = `linear-gradient(${SHADE_ANGLE}deg, rgba(20,24,40,${strength}) ${fold}%, rgba(20,24,40,0) ${fold + 9}%)`;
    }
  };

  useEffect(() => {
    const onResize = () => {
      const r = pageRef.current?.getBoundingClientRect();
      size.current = { w: r?.width || window.innerWidth, h: r?.height || window.innerHeight };
      update(progress.get());
    };
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useMotionValueEvent(progress, "change", update);

  return (
    <>
      <div ref={pageRef} className="pointer-events-auto absolute inset-0 overflow-hidden">
        {children}
      </div>
      <div ref={overlayRef} className="pointer-events-none absolute inset-0 z-30 overflow-hidden" style={{ opacity: 0 }} aria-hidden="true">
        <div ref={shadeRef} className="absolute inset-0" style={{ clipPath: "polygon(0 0, 0 0, 0 0)" }} />
        <div className="absolute inset-0" style={{ filter: "drop-shadow(-14px -10px 28px rgba(20,24,40,0.28))" }}>
          <div ref={flapRef} data-nav="dark" className="pointer-events-auto absolute inset-0" style={{ clipPath: "polygon(0 0, 0 0, 0 0)" }} />
        </div>
      </div>
    </>
  );
}
