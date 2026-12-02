import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import projects from "../../data/projects";
import { GridLines } from "../ui/Primitives";
import ProjectIndex from "../ui/ProjectIndex";
import { useStation } from "../../lib/stage";

const featured = projects.slice(0, 4);
const ring = [...featured, ...featured];
const STEP = 360 / ring.length;

export default function SelectedWork() {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const headingY = useTransform(p, [0, 0.22], ["30vh", "0vh"]);
  // One pass: each project comes to the front once, ending on the last two side by side.
  const ringRotate = useTransform(p, [0, 1], [24, -2.5 * STEP]);
  const ringOpacity = useTransform(p, [0.04, 0.18], [0, 1]);
  const ringScale = useTransform(p, [0.04, 0.3], [0.6, 1]);
  const ringY = useTransform(p, [0.04, 0.3], ["12vh", "0vh"]);
  const textOpacity = useTransform(p, [0.3, 0.42], [0, 1]);

  // Character walks in from the left and presents the ring of projects.
  useStation(ref, ({ p: q, vw, vh }) => {
    const h = Math.min(vh * 0.5, 470) * (vw < 768 ? 0.75 : 1);
    const floor = vh * (vw < 768 ? 0.84 : 0.95); // on phones, stand above the caption
    if (q < 0.03) return { visible: false };
    if (q < 0.24) {
      const k = (q - 0.03) / 0.21;
      return { x: vw * (-0.08 + k * 0.58), y: floor, h, pose: "walk", rotY: 1.2 };
    }
    return { x: vw * 0.5, y: floor, h, pose: "present", rotY: Math.sin(q * 9) * 0.25 };
  });

  return (
    <>
      <section ref={ref} className="relative h-[330vh] bg-white">
        <div className="sticky top-0 h-screen overflow-hidden" style={{ "--cw": "min(clamp(15rem, 25vw, 27rem), 44vh)", "--r": "calc(var(--cw) * 1.5)" }}>
          <GridLines />
          <motion.h2
            style={{ y: headingY }}
            className="relative z-20 pt-[9vh] text-center text-[clamp(3.2rem,9.6vw,12.5rem)] font-medium leading-[0.9] tracking-[-0.05em]"
          >
            Selected Work.
          </motion.h2>

          <motion.div
            style={{ opacity: ringOpacity, scale: ringScale, y: ringY, top: "max(5vh, min(9.6vw, 12.5rem) - 11vh)" }}
            className="absolute inset-x-0 h-[60vh]"
          >
            <div className="absolute inset-0" style={{ perspective: "1500px", perspectiveOrigin: "50% 30%" }}>
              <motion.div
                className="absolute left-1/2 top-1/2 h-0 w-0"
                style={{ rotateY: ringRotate, rotateX: -7, transformStyle: "preserve-3d" }}
              >
                {ring.map((proj, i) => (
                  <div
                    key={`${proj.slug}-${i}`}
                    className="absolute"
                    style={{
                      width: "var(--cw)",
                      left: "calc(var(--cw) / -2)",
                      top: "calc(var(--cw) * -0.267)",
                      transform: `rotateY(${i * STEP}deg) translateZ(var(--r))`,
                      backfaceVisibility: "hidden",
                    }}
                  >
                    <Link to={`/work/${proj.slug}`} className="group block" aria-label={proj.name}>
                      <div className="overflow-hidden bg-black/5 shadow-[0_30px_60px_-25px_rgba(0,0,0,0.5)] transition-transform duration-500 group-hover:scale-[1.04]">
                        <img src={proj.image} alt="" className="aspect-[1484/792] w-full object-cover object-top" loading="lazy" />
                      </div>
                      <span className="mt-2 block font-mono text-[0.7rem] font-bold uppercase tracking-[0.06em] text-ink/60">
                        {proj.name} — {proj.category}
                      </span>
                    </Link>
                  </div>
                ))}
              </motion.div>
            </div>
          </motion.div>

          <motion.p style={{ opacity: textOpacity }} className="absolute bottom-[6vh] left-page right-page z-20 t-text md:right-auto md:max-w-[min(25rem,30vw)]">
            Four products live right now, in app stores and browsers. Open any of them to see how it was built.
          </motion.p>
          <motion.p
            style={{ opacity: textOpacity }}
            className="absolute bottom-[6vh] right-page z-20 hidden max-w-[min(24rem,30vw)] text-right t-text md:block"
          >
            Each one is quick on an average phone, steady when traffic spikes, and still looked after since launch.
          </motion.p>
        </div>
      </section>

      <section className="relative bg-white px-page pb-[14vh] pt-[6vh]">
        <GridLines />
        <div className="relative">
          <ProjectIndex items={featured} />
          <div className="mt-8 flex justify-end">
            <Link to="/work" className="link-u t-text">
              See all work →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
