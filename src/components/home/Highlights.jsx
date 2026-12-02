import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useInView, useMotionValue, useMotionValueEvent, useTransform } from "framer-motion";
import projects from "../../data/projects";
import { BrowserFrame, GridLines, Meta } from "../ui/Primitives";
import { useStation } from "../../lib/stage";

const items = projects.filter((p) => p.highlight);
const pad = (n) => String(n).padStart(2, "0");
const EASE = [0.16, 1, 0.3, 1];

/** `reveal` is how far the page above has turned away: 0 = still covered, 1 = fully uncovered. */
export default function Highlights({ reveal }) {
  const ref = useRef(null);
  const frameRef = useRef(null);
  const uncovered = useMotionValue(1);
  const turn = reveal || uncovered;

  // Character sits on the top edge of the browser window, legs dangling.
  useStation(ref, ({ vw, vh }) => {
    if (turn.get() <= 0) return null;
    const r = frameRef.current?.getBoundingClientRect();
    if (!r) return { visible: false };
    const h = Math.min(vh * 0.36, 320) * (vw < 768 ? 0.7 : 1);
    return { x: r.left + r.width * 0.8, y: r.top + 6, h, pose: "sitEdge", rotY: -0.25, under: true };
  });

  // The copy fades in as the page passes over it, and the carousel waits until it can be seen.
  const textIn = useTransform(turn, [0.4, 0.7], [0, 1]);
  const textRise = useTransform(turn, [0.4, 0.7], [28, 0]);
  const [open, setOpen] = useState(() => turn.get() > 0.6);
  useMotionValueEvent(turn, "change", (v) => setOpen(v > 0.6));
  const inView = useInView(ref, { margin: "-20% 0px" });
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const item = items[index];
  const go = (dir) => setIndex((i) => (i + dir + items.length) % items.length);

  return (
    <section ref={ref} className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-white px-page pb-[12vh] pt-[16vh]">
      <GridLines />
      <div className="relative grid gap-14 lg:grid-cols-12 lg:items-center">
        <div ref={frameRef} className="lg:col-span-7" style={{ perspective: "1600px" }}>
          <motion.div
            initial={{ rotateY: -16, rotateX: 8, y: 80, opacity: 0 }}
            whileInView={{ rotateY: -7, rotateX: 3, y: 0, opacity: 1 }}
            viewport={{ once: true, margin: "-10% 0px" }}
            transition={{ duration: 1.3, ease: EASE }}
          >
            <Link to={`/work/${item.slug}`} aria-label={`${item.name} case study`}>
              <BrowserFrame url={item.url}>
                <AnimatePresence initial={false}>
                  <motion.img
                    key={item.slug}
                    src={item.image}
                    alt={`${item.name} website`}
                    initial={{ opacity: 0, scale: 1.05 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.9, ease: EASE }}
                    className="absolute inset-0 h-full w-full object-cover object-top"
                  />
                </AnimatePresence>
              </BrowserFrame>
            </Link>
          </motion.div>
        </div>

        <motion.div
          style={{ opacity: textIn, y: textRise }}
          className="lg:col-span-5 lg:pl-[3vw]"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          <Meta>What I&apos;ve shipped</Meta>
          <div className="mt-3 h-[3px] w-full overflow-hidden bg-ink/10">
            <div
              key={index}
              className="h-full origin-left bg-[#c3cd9c]"
              onAnimationEnd={() => go(1)}
              style={{ animation: "grow 6.5s linear forwards", animationPlayState: hovered || !inView || !open ? "paused" : "running" }}
            />
          </div>

          <div className="mt-6 flex items-center justify-between">
            <div className="flex gap-5 text-2xl">
              <button type="button" aria-label="Previous project" onClick={() => go(-1)} className="transition hover:-translate-x-1">
                ←
              </button>
              <button type="button" aria-label="Next project" onClick={() => go(1)} className="transition hover:translate-x-1">
                →
              </button>
            </div>
            <span className="font-mono text-sm text-ink/40">
              {pad(index + 1)}/{pad(items.length)}
            </span>
          </div>

          <div className="relative mt-8 min-h-[15rem]">
            <AnimatePresence mode="wait">
              <motion.figure
                key={item.slug}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.55, ease: EASE }}
              >
                <blockquote className="text-[clamp(1.35rem,1.8vw,2rem)] font-bold leading-[1.28] tracking-[-0.02em]">
                  “{item.highlight}”
                </blockquote>
                <figcaption className="mt-7 flex items-center gap-4">
                  <span className="font-serif text-[2.4rem] italic leading-none">{item.name}</span>
                  <span>
                    <Link to={`/work/${item.slug}`} className="link-u t-text">
                      View case study
                    </Link>
                    <span className="mt-1 block font-mono text-[0.7rem] font-bold uppercase tracking-[0.06em] text-ink/45">
                      ● Live · {item.category}
                    </span>
                  </span>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>

          <p className="mt-14 max-w-[30rem] t-text">
            An app should pull its weight, not just look good in a store listing. I build products people come back to:
            quick, dependable and easy to run.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
