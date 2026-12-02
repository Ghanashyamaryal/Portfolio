import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import useViewport from "../../lib/useViewport";
import { companies } from "../../data/projects";
import { GridLines, Logo } from "../ui/Primitives";
import { CompanyName } from "./GoodCompany";

const SCREEN_BG =
  "radial-gradient(70% 55% at 28% 38%, rgba(32,220,150,0.5), transparent 62%), radial-gradient(60% 45% at 74% 30%, rgba(40,140,240,0.38), transparent 62%), linear-gradient(180deg, #082048 0%, #030a1c 100%)";

// Deep blue aluminium, sampled from a reference photo of a blue MacBook Air.
const ALU = {
  deck: "#1a6a93",
  deckShade: "#115573",
  edge: "#021823",
  logo: "#090b17",
};

// Soft glow near the front edge, falling off to the far corners. The lid's back
// face is seen rotated 180deg when closed, so "62% 14%" lands lower left on screen.
const LID_BG =
  "radial-gradient(85% 100% at 62% 14%, #368bb4 0%, #277dac 26%, #1a6a93 50%, #0e6086 72%, #115573 96%, #0f4157 116%)";

export default function Laptop() {
  const ref = useRef(null);
  const { w, h } = useViewport();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const LW = Math.min(640, w * 0.82); // lid / base width
  const LH = LW * 0.64; // lid height
  const BH = LW * 0.66; // base depth
  const bezel = { side: LW * 0.03, top: LW * 0.03, bottom: LW * 0.05 };
  const SW = LW - bezel.side * 2;
  const SH = LH - bezel.top - bezel.bottom;
  const finalScale = Math.max(w / SW, h / SH) * 1.08;

  const lid = useTransform(p, [0.08, 0.4, 0.86], [-90, 8, 0]);
  const tilt = useTransform(p, [0.04, 0.5, 0.86], [-62, -10, 0]);
  const scale = useTransform(p, [0, 0.5, 0.88], [0.92, 1, finalScale]);
  const y = useTransform(p, [0, 0.5, 0.88], [-0.42 * LW + 0.08 * h, 0.04 * h, (bezel.bottom - bezel.top) * 0.5 * finalScale]);
  const headingOpacity = useTransform(p, [0, 0.3, 0.42], [1, 1, 0]);
  const namesOpacity = useTransform(p, [0.3, 0.45, 0.62, 0.74], [0, 1, 1, 0]);
  const [zoomed, setZoomed] = useState(false);
  useMotionValueEvent(p, "change", (v) => setZoomed(v > 0.72));

  return (
    <section ref={ref} data-nav={zoomed ? "light" : "dark"} className="relative h-[360vh] bg-white">
      <div className="sticky top-0 h-screen overflow-hidden">
        <GridLines />
        <motion.div
          style={{ opacity: headingOpacity }}
          className="relative z-10 px-page pt-[12vh] text-center text-[clamp(1.5rem,2.6vw,2.9rem)] font-medium leading-[1.12] tracking-[-0.03em]"
        >
          From one sentence to a shipped product.
          <br />
          Lift the lid to see who&apos;s already building with me.
        </motion.div>

        <div className="absolute inset-0" style={{ perspective: "1800px", perspectiveOrigin: "50% 40%" }}>
          <motion.div
            className="absolute left-1/2 top-1/2"
            style={{
              width: LW,
              height: LH,
              marginLeft: -LW / 2,
              marginTop: -LH / 2,
              transformStyle: "preserve-3d",
              rotateX: tilt,
              scale,
              y,
            }}
          >
            {/* Base / keyboard deck */}
            <div
              className="absolute left-0 top-full"
              style={{
                width: LW,
                height: BH,
                transformOrigin: "50% 0%",
                transform: "rotateX(90deg)",
                borderRadius: `${LW * 0.02}px ${LW * 0.02}px ${LW * 0.04}px ${LW * 0.04}px`,
                background: `linear-gradient(180deg, ${ALU.deck} 0%, ${ALU.deckShade} 95%, ${ALU.edge} 97%)`,
                boxShadow: "0 0 0 1px rgba(0,0,0,0.06), 0 40px 80px -20px rgba(0,0,0,0.35)",
              }}
            >
              <div
                className="absolute"
                style={{
                  left: "7%",
                  right: "7%",
                  top: "9%",
                  height: "44%",
                  borderRadius: LW * 0.008,
                  background:
                    "repeating-linear-gradient(180deg, transparent 0 calc(100%/6 - 3px), #0d0d0f calc(100%/6 - 3px) calc(100%/6)), repeating-linear-gradient(90deg, #2b2c30 0 calc(100%/15 - 3px), #0d0d0f calc(100%/15 - 3px) calc(100%/15))",
                  boxShadow: "inset 0 0 0 3px #0d0d0f",
                }}
              />
              {/* Trackpad: same metal as the deck, marked out only by a thin groove */}
              <div
                className="absolute"
                style={{
                  left: "28.8%",
                  right: "28.8%",
                  top: "55.5%",
                  bottom: "5.1%",
                  borderRadius: LW * 0.0135,
                  background: "linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.01))",
                  boxShadow: `inset 0 0 0 ${LW * 0.0023}px rgba(0,0,0,0.42), 0 0 0 ${LW * 0.0012}px rgba(255,255,255,0.08)`,
                }}
              />
            </div>

            {/* Lid */}
            <motion.div
              className="absolute inset-0"
              style={{ transformOrigin: "50% 100%", transformStyle: "preserve-3d", rotateX: lid, translateY: -2 }}
            >
              {/* Screen side */}
              <div
                className="absolute inset-0 overflow-hidden bg-[#0b0b0c]"
                style={{ backfaceVisibility: "hidden", borderRadius: `${LW * 0.028}px ${LW * 0.028}px ${LW * 0.01}px ${LW * 0.01}px` }}
              >
                <div
                  className="absolute overflow-hidden [container-type:inline-size]"
                  style={{ left: bezel.side, right: bezel.side, top: bezel.top, bottom: bezel.bottom, background: SCREEN_BG }}
                >
                  <motion.div style={{ opacity: namesOpacity }} className="absolute inset-0 flex flex-col justify-center gap-[6cqw] px-[6cqw]">
                    <p className="text-[5.2cqw] font-medium tracking-[-0.03em] text-white">In Good Company.</p>
                    <div className="grid grid-cols-3 items-center gap-x-[5cqw] gap-y-[4cqw] text-[3.6cqw] text-white/90">
                      {companies.map((c) => (
                        <CompanyName key={c} name={c} />
                      ))}
                    </div>
                  </motion.div>
                </div>
                <span
                  className="absolute left-1/2 rounded-full bg-[#1d1d20]"
                  style={{ top: bezel.top * 0.35, width: LW * 0.012, height: LW * 0.012, marginLeft: -LW * 0.006 }}
                />
              </div>
              {/* Back of the lid */}
              <div
                className="absolute inset-0 grid place-items-center"
                style={{
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                  borderRadius: `${LW * 0.028}px ${LW * 0.028}px ${LW * 0.01}px ${LW * 0.01}px`,
                  background: LID_BG,
                  boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.1)",
                }}
              >
                <Logo mono className="rotate-180" style={{ width: LW * 0.12, color: ALU.logo }} />
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
