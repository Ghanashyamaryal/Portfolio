import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { TbMoon, TbSun, TbSunset2 } from "react-icons/tb";
import { Sky } from "../ui/Sky";
import PageCurl from "../ui/PageCurl";
import site from "../../data/site";
import { useStation } from "../../lib/stage";

const MODES = [
  { id: "day", label: "Day sky", icon: TbSun },
  { id: "dusk", label: "Sunset sky", icon: TbSunset2 },
  { id: "night", label: "Night sky", icon: TbMoon },
];

const NAME = site.name.toUpperCase();

// The sky stays pinned for PIN_VH of scrolling. Between CURL_FROM and CURL_TO of that span it
// turns like a page, uncovering the section rendered underneath (which is pinned meanwhile).
const HERO_VH = 460;
const PIN_VH = HERO_VH - 100;
const CURL_FROM = 0.7;
const CURL_TO = 0.96;
const UNDER_VH = PIN_VH * CURL_FROM;
const HOLD_VH = PIN_VH - UNDER_VH;

function Letter({ char, index, total, progress }) {
  const start = 0.2 + (index / total) * 0.26;
  const opacity = useTransform(progress, [start, start + 0.035], [0, 1]);
  const y = useTransform(progress, [start, start + 0.05], ["35%", "0%"]);
  const blur = useTransform(progress, [start, start + 0.05], ["blur(10px)", "blur(0px)"]);
  if (char === " ") return <span className="inline-block w-[0.28em]" />;
  return (
    <motion.span className="inline-block" style={{ opacity, y, filter: blur }}>
      {char}
    </motion.span>
  );
}

function HandArrow({ className = "" }) {
  return (
    <svg viewBox="0 0 70 60" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <path d="M64 50C44 52 22 44 12 14" />
      <path d="M5 22l7-9 9 6" />
    </svg>
  );
}

export default function Hero({ children }) {
  const ref = useRef(null);
  const [mode, setMode] = useState("day");
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const introOpacity = useTransform(p, [0, 0.09, 0.16], [1, 1, 0]);
  const introY = useTransform(p, [0, 0.16], ["0vh", "-8vh"]);
  const noteOpacity = useTransform(p, [0, 0.06, 0.12], [1, 1, 0]);

  // The 3D character: on a cloud with a laptop, hops down, then walks across under the name.
  useStation(ref, ({ p: q, vw, vh }) => {
    const small = vw < 768;
    const h = Math.min(vh * 0.42, 420) * (small ? 0.75 : 1);
    const floor = vh * 0.9;
    if (q < 0.12) return { x: vw * (small ? 0.5 : 0.29), y: vh * (small ? 0.62 : 0.7), h, pose: "lap", prop: "cloud", rotY: 0.35 };
    if (q < 0.19) {
      const k = (q - 0.12) / 0.07;
      return { x: vw * (0.29 - k * 0.19), y: vh * 0.7 + (floor - vh * 0.7) * k * k, h, pose: "leap", rotY: -0.5 };
    }
    if (q < 0.6) {
      const k = (q - 0.19) / 0.41;
      return { x: vw * (0.1 + k * 0.82), y: floor, h, pose: "walk", rotY: 1.15 };
    }
    if (q < 0.68) {
      const k = (q - 0.6) / 0.08;
      return { x: vw * (0.92 + k * 0.3), y: floor, h, pose: "run", rotY: 1.15 };
    }
    // once the page starts turning, the section underneath takes over the character
    return q < CURL_FROM ? { visible: false } : null;
  });

  const nameOpacity = useTransform(p, [0.18, 0.2, 0.62, 0.7], [0, 1, 1, 0]);
  const nameScale = useTransform(p, [0.46, 0.7], [1, 1.08]);
  const dusk = useTransform(p, [0.42, 0.72], [0, 1]);
  const curl = useTransform(p, [CURL_FROM, CURL_TO], [0, 1]);

  const dark = mode === "night";
  const ink = dark ? "text-white" : "text-ink";

  return (
    <>
      <section
        ref={ref}
        data-nav={mode === "night" ? "light" : "dark"}
        className="pointer-events-none relative z-10"
        style={{ height: `${HERO_VH}vh` }}
        aria-label="Introduction"
      >
        <div className="sticky top-0 h-screen overflow-hidden">
          <PageCurl progress={curl}>
            <Sky mode={mode} dusk={dusk} />

            {/* Headline */}
            <motion.h1
              style={{ opacity: introOpacity, y: introY }}
              className={`absolute inset-x-0 top-[13vh] z-10 px-page text-center text-[clamp(2.6rem,6vw,6.6rem)] font-normal capitalize leading-[0.98] tracking-[-0.04em] ${ink}`}
            >
              Apps that ship.
              <br />
              AI that actually works.
            </motion.h1>

            {/* "That's me" note, pointing at the character on the cloud */}
            <motion.div
              style={{ opacity: noteOpacity }}
              className={`absolute left-[41vw] top-[60vh] z-20 hidden items-start gap-2 md:flex ${ink}`}
            >
              <HandArrow className="-mt-6 h-12 w-14 opacity-80" />
              <p className="t-text text-[0.95rem] leading-tight">
                That&apos;s me,
                <br />
                shipping from Kathmandu.
              </p>
            </motion.div>

            {/* Intro paragraph */}
            <motion.p
              style={{ opacity: introOpacity }}
              className={`absolute bottom-[7vh] right-page z-20 max-w-[29rem] text-right t-text ${ink} max-md:left-page max-md:bottom-[16vh] max-md:text-left`}
            >
              I&apos;m {site.firstName}, a full-stack developer. I design and build web apps, mobile apps and AI products, and
              the cloud they run on, so an idea goes from one sentence to something people use every day.
            </motion.p>

            {/* Sky switch */}
            <motion.div
              style={{ opacity: introOpacity }}
              className={`absolute bottom-[4.5vh] left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2 ${ink}`}
            >
              <div className="flex items-center gap-2">
                {MODES.map((m) => {
                  const Icon = m.icon;
                  const active = m.id === mode;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      aria-label={m.label}
                      aria-pressed={active}
                      onClick={() => setMode(m.id)}
                      className={`grid h-9 w-9 place-items-center rounded-full transition duration-300 ${
                        active ? "border border-current bg-white/15" : "opacity-45 hover:opacity-90"
                      }`}
                    >
                      <Icon className="h-[18px] w-[18px]" />
                    </button>
                  );
                })}
              </div>
              <div className="relative h-px w-[7.5rem] bg-current/40">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="absolute -top-[3px] h-[7px] w-px bg-current/50" style={{ left: `${i * 50}%` }} />
                ))}
                <motion.span
                  className="absolute -top-[4px] h-[9px] w-[9px] -translate-x-1/2 rounded-full bg-current"
                  animate={{ left: `${MODES.findIndex((m) => m.id === mode) * 50}%` }}
                  transition={{ type: "spring", stiffness: 260, damping: 26 }}
                />
              </div>
            </motion.div>

            {/* Name, revealed letter by letter */}
            <motion.div
              style={{ opacity: nameOpacity, scale: nameScale }}
              className={`pointer-events-none absolute inset-x-0 top-1/2 z-10 -translate-y-1/2 px-page text-center ${ink}`}
              aria-hidden="true"
            >
              <p className="text-[13vw] font-normal leading-[0.92] tracking-[-0.03em] md:whitespace-nowrap md:text-[8.2vw]">
                {NAME.split("").map((char, i) => (
                  <Letter key={i} char={char} index={i} total={NAME.length} progress={p} />
                ))}
              </p>
            </motion.div>
          </PageCurl>
        </div>
      </section>

      {/* The next section waits underneath the sky, pinned, until the page turn uncovers it. */}
      <div className="relative z-0" style={{ marginTop: `${-(HERO_VH - UNDER_VH)}vh` }}>
        <div className="sticky top-0">{children?.(curl)}</div>
        <div aria-hidden="true" style={{ height: `${HOLD_VH}vh` }} />
      </div>
    </>
  );
}
