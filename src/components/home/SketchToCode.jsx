import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Sky } from "../ui/Sky";
import { useStation } from "../../lib/stage";

// Pencil lines first, then colour: the same desk, sketched and then "built".
const LINES = [
  // desk
  "M140 300H660V318H140Z",
  "M158 318h14v150h-14z",
  "M628 318h14v150h-14z",
  "M172 430H628",
  // monitor
  "M312 118H528Q540 118 540 130V262Q540 274 528 274H312Q300 274 300 262V130Q300 118 312 118Z",
  "M410 274V294M430 274V294",
  "M382 300Q420 286 458 300",
  // keyboard
  "M326 292H474L482 300H318Z",
  // mug
  "M236 262H268V296Q268 300 264 300H240Q236 300 236 296Z",
  "M236 270Q222 270 222 280Q222 290 236 290",
  "M246 250Q240 240 248 230M258 250Q252 240 260 230",
  // plant
  "M156 262H204L197 300H163Z",
  "M180 262Q156 232 166 206Q184 232 180 262",
  "M180 262Q198 226 220 218Q210 248 180 262",
  "M180 262Q172 232 184 200",
  // chair
  "M60 236Q54 320 66 384",
  "M60 236Q86 228 112 236Q104 300 112 384",
  "M52 384H128L134 398H58Z",
  "M64 398V470M124 398V470",
];

const CODE = [
  { d: "M318 142H372", c: "#f28b54" },
  { d: "M330 158H418", c: "#9fd3ff" },
  { d: "M342 174H468", c: "#dde4c3" },
  { d: "M342 190H404", c: "#c792ea" },
  { d: "M354 206H458", c: "#9fd3ff" },
  { d: "M342 222H396", c: "#dde4c3" },
  { d: "M330 238H372", c: "#f28b54" },
  { d: "M318 254H350", c: "#c792ea" },
];

function Drawing({ draw, fill }) {
  const settled = useTransform(fill, [0, 1], [0.9, 0.35]);
  // hide the round caps that show up as dots before a line starts drawing
  const strokeOpacity = useTransform([draw, settled], ([d, s]) => (d < 0.015 ? 0 : s));
  return (
    <svg viewBox="0 0 720 500" className="h-auto w-full overflow-visible" aria-hidden="true">
      <motion.ellipse cx="380" cy="474" rx="320" ry="18" fill="rgba(30,40,70,0.18)" style={{ opacity: fill }} />
      <motion.g style={{ opacity: fill }}>
        <path d="M140 300H660V318H140Z" fill="#c8955c" />
        <path d="M158 318h14v150h-14zM628 318h14v150h-14z" fill="#9f6f3d" />
        <path d="M172 427H628v6H172z" fill="#9f6f3d" />
        <path d="M312 118H528Q540 118 540 130V262Q540 274 528 274H312Q300 274 300 262V130Q300 118 312 118Z" fill="#171a24" />
        <path d="M410 274h20v20h-20z" fill="#2a2e3a" />
        <path d="M382 300Q420 286 458 300Z" fill="#2a2e3a" />
        <path d="M326 292H474L482 300H318Z" fill="#30343f" />
        <path d="M236 262H268V296Q268 300 264 300H240Q236 300 236 296Z" fill="#f3efe7" />
        <path d="M156 262H204L197 300H163Z" fill="#ddd3c4" />
        <path d="M180 262Q156 232 166 206Q184 232 180 262M180 262Q198 226 220 218Q210 248 180 262" fill="#6c9a67" />
        <path d="M52 384H128L134 398H58Z" fill="#6b4a32" />
        <path d="M60 236Q86 228 112 236Q104 300 112 384H66Q54 320 60 236Z" fill="#7b5a3f" opacity="0.9" />
        <path d="M64 398h6v72h-6zM120 398h6v72h-6z" fill="#5a3d28" />
        {CODE.map((l) => (
          <path key={l.d} d={l.d} stroke={l.c} strokeWidth="5" strokeLinecap="round" />
        ))}
      </motion.g>
      <motion.g
        fill="none"
        stroke="#27304a"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ opacity: strokeOpacity }}
      >
        {LINES.map((d) => (
          <motion.path key={d} d={d} style={{ pathLength: draw }} />
        ))}
        {CODE.map((l) => (
          <motion.path key={`s-${l.d}`} d={l.d} style={{ pathLength: draw }} />
        ))}
      </motion.g>
    </svg>
  );
}

export default function SketchToCode() {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const draw = useTransform(p, [0.05, 0.55], [0, 1]);
  const fill = useTransform(p, [0.55, 0.78], [0, 1]);
  const leftX = useTransform(p, [0, 0.7], ["-8vw", "0vw"]);
  const rightX = useTransform(p, [0, 0.7], ["8vw", "0vw"]);
  const scale = useTransform(p, [0, 0.6], [0.92, 1.04]);
  const drawRef = useRef(null);

  // Character perches on the right end of the desk: idle while the sketch draws,
  // then opens a laptop once the drawing is "built".
  useStation(ref, ({ p: q, mode }) => {
    if (q < 0.18) return { visible: false };
    const r = drawRef.current?.getBoundingClientRect();
    if (!r) return { visible: false };
    // the desk is 170 units tall in a 500-unit drawing; treat it as 0.75 m
    const h = (1.85 / 0.75) * (170 / 500) * r.height;
    // a flat picture can't perch on the desk, so it stands beside it
    if (mode === "image") return { x: r.left + (700 / 720) * r.width, y: r.top + (470 / 500) * r.height, h, pose: "idle" };
    return {
      x: r.left + (606 / 720) * r.width,
      y: r.top + (300 / 500) * r.height,
      h,
      pose: q < 0.56 ? "sitEdge" : "lap",
      rotY: -0.3,
    };
  });

  return (
    <section ref={ref} className="relative h-[280vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        <Sky mode="day" />
                <motion.h2
          style={{ x: leftX }}
          className="absolute left-page top-[12vh] z-10 text-[clamp(3rem,8.6vw,11rem)] font-medium leading-[0.9] tracking-[-0.05em] text-[#28324f]/45"
        >
          Sketched By Hand.
        </motion.h2>
        <motion.h2
          style={{ x: rightX }}
          className="absolute bottom-[6vh] right-page z-10 text-right text-[clamp(3rem,8.6vw,11rem)] font-medium leading-[0.9] tracking-[-0.05em] text-[#28324f]/45"
        >
          Shipped In Code.
        </motion.h2>
        <p className="absolute bottom-[24vh] left-page z-10 max-w-[21rem] t-text text-ink/75 md:bottom-[9vh]">
          Every product starts on paper: flows, screens and edge cases. Once you&apos;ve signed off on the sketch, I build
          exactly that, in code, myself.
        </p>
        <motion.div
          ref={drawRef}
          style={{ scale }}
          className="absolute left-1/2 top-1/2 z-[5] w-[min(84vw,760px)] -translate-x-1/2 -translate-y-1/2"
        >
          <Drawing draw={draw} fill={fill} />
        </motion.div>
      </div>
    </section>
  );
}
