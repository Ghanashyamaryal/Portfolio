import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { process } from "../../data/content";
import { GridLines } from "../ui/Primitives";
import { scrollTo } from "../../lib/scroll";
import { useStation } from "../../lib/stage";

const EASE = [0.16, 1, 0.3, 1];
const list = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};
const row = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

function ListenScreen() {
  const lines = [
    "# Brief — booking app",
    "- Who uses it every day?",
    "- What must work on launch day?",
    "- What does success look like in 90 days?",
    "- Budget, timeline, must-have integrations",
  ];
  return (
    <motion.div variants={list} initial="hidden" animate="show" className="space-y-3 p-[5%] font-mono text-[clamp(0.7rem,1vw,0.95rem)] text-white/85">
      {lines.map((l, i) => (
        <motion.p key={l} variants={row} className={i === 0 ? "text-sage" : ""}>
          {l}
        </motion.p>
      ))}
      <motion.p variants={row} className="pt-2 text-white/45">
        → plan.pdf · timeline.pdf · quote.pdf
      </motion.p>
    </motion.div>
  );
}

function ShapeScreen() {
  const boxes = [
    "col-span-6 h-[16%]",
    "col-span-4 h-[38%]",
    "col-span-2 h-[38%]",
    "col-span-2 h-[26%]",
    "col-span-2 h-[26%]",
    "col-span-2 h-[26%]",
  ];
  return (
    <motion.div variants={list} initial="hidden" animate="show" className="grid h-full grid-cols-6 content-start gap-3 p-[5%]">
      {boxes.map((b, i) => (
        <motion.div
          key={i}
          variants={row}
          className={`${b} rounded-md border border-dashed border-white/35 bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.05)_0_8px,transparent_8px_16px)]`}
        />
      ))}
    </motion.div>
  );
}

function BuildScreen() {
  const code = [
    ["text-[#c792ea]", "export default function", "text-[#82aaff]", " Booking() {"],
    ["text-white/50", "  const", "text-white", " { slots } = useSlots();"],
    ["text-white/50", "  return", "text-white", " ("],
    ["text-[#f28b54]", "    <Calendar", "text-[#dde4c3]", " slots={slots} />"],
    ["text-white", "  );", "", ""],
    ["text-white", "}", "", ""],
  ];
  return (
    <motion.div variants={list} initial="hidden" animate="show" className="space-y-2 p-[5%] font-mono text-[clamp(0.7rem,1vw,0.95rem)]">
      {code.map(([c1, t1, c2, t2], i) => (
        <motion.p key={i} variants={row} className="flex gap-4">
          <span className="w-4 text-right text-white/25">{i + 1}</span>
          <span>
            <span className={c1}>{t1}</span>
            <span className={c2}>{t2}</span>
          </span>
        </motion.p>
      ))}
      <motion.span variants={row} className="ml-8 inline-block h-4 w-2 animate-pulse bg-sage" />
    </motion.div>
  );
}

function LaunchScreen() {
  const log = [
    ["$ git push origin main", "text-white"],
    ["✓ tests passed", "text-[#7ee2a8]"],
    ["✓ build finished", "text-[#7ee2a8]"],
    ["✓ deployed to production", "text-[#7ee2a8]"],
    ["→ monitoring on · alerts on", "text-white/60"],
  ];
  return (
    <motion.div variants={list} initial="hidden" animate="show" className="relative h-full space-y-3 p-[5%] font-mono text-[clamp(0.7rem,1vw,0.95rem)]">
      {log.map(([t, c]) => (
        <motion.p key={t} variants={row} className={c}>
          {t}
        </motion.p>
      ))}
      <motion.span
        variants={row}
        className="absolute bottom-[8%] right-[5%] flex items-center gap-2 rounded-full bg-sage px-3 py-1 text-xs font-bold text-ink"
      >
        <span className="h-2 w-2 rounded-full bg-[#2bb673]" /> LIVE
      </motion.span>
    </motion.div>
  );
}

const SCREENS = [ListenScreen, ShapeScreen, BuildScreen, LaunchScreen];
const FILES = ["brief.md", "wireframe.fig", "Booking.jsx", "deploy.log"];

export default function Process() {
  const ref = useRef(null);
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => setStep(Math.min(process.length - 1, Math.floor(v * process.length * 0.999))));

  // Character stands beside the screen, thinking through each step.
  useStation(ref, ({ vw, vh, p }) => {
    if (vw < 1024) return { visible: false };
    const pose = ["think", "point", "think", "wave"][Math.min(3, Math.floor(p * 4 * 0.999))];
    return { x: vw * 0.095, y: vh * 0.8, h: Math.min(vh * 0.44, 400), pose, rotY: 0.55 };
  });

  const jump = (i) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    scrollTo(top + span * ((i + 0.5) / process.length));
  };

  const Screen = SCREENS[step];

  return (
    <section ref={ref} className="relative h-[340vh] bg-white">
      <div className="sticky top-0 flex h-screen flex-col overflow-hidden px-page pb-8 pt-[11vh]">
        <GridLines />
        <h2 className="relative t-title font-medium">How We&apos;ll Work Together</h2>

        <div className="relative mt-[4vh] grid flex-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7 lg:col-start-3">
            <div data-nav="light" className="grain relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#121318] shadow-[0_40px_80px_-40px_rgba(0,0,0,0.6)]">
              <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <span className="ml-3 font-mono text-[11px] text-white/45">{FILES[step]}</span>
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  className="absolute inset-x-0 bottom-0 top-10"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                >
                  <Screen />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <ol className="space-y-4 lg:col-span-3 lg:text-right">
            {process.map((s, i) => (
              <li key={s.title}>
                <button
                  type="button"
                  onClick={() => jump(i)}
                  className={`t-text transition-colors duration-300 ${i === step ? "text-ink" : "text-ink/35 hover:text-ink/70"}`}
                >
                  <span className="mr-2 font-mono text-xs">{String(i + 1).padStart(2, "0")}</span>
                  {s.title}
                </button>
                <AnimatePresence initial={false}>
                  {i === step && (
                    <motion.p
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.45, ease: EASE }}
                      className="overflow-hidden t-text"
                    >
                      <span className="block pt-2">{s.text}</span>
                    </motion.p>
                  )}
                </AnimatePresence>
              </li>
            ))}
          </ol>
        </div>

        <p className="relative mt-6 max-w-[64rem] t-text">
          Four steps, one person. You deal with me directly from the first call to launch day, and there&apos;s always a
          next step on the calendar. Progress lands on a live link every week, so feedback happens while changes are still
          cheap. After launch I don&apos;t disappear: fixes, tuning and new features keep the product moving.
        </p>
      </div>
    </section>
  );
}
