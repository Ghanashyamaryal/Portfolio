import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { Aurora } from "../ui/Sky";
import { FadeUp, GridLines, Marquee, RevealText } from "../ui/Primitives";
import { companies } from "../../data/projects";
import services from "../../data/services";
import site from "../../data/site";
import { useStation } from "../../lib/stage";

// Each name gets its own typographic treatment so the rows read like a wall of logos.
const NAME_STYLES = {
  "Inska AI": "font-grotesk font-bold uppercase tracking-[-0.03em]",
  Epiphra: "font-serif text-[1.3em] leading-none",
  "Simple Tattooer": "font-grotesk font-bold uppercase tracking-[-0.04em] inline-block scale-y-[1.25]",
  NewTree: "font-serif italic text-[1.25em] leading-none",
  "Hamro Motors": "font-mono font-bold uppercase tracking-[0.04em] text-[0.78em]",
  "Inseed Tech": "font-grotesk font-medium tracking-[-0.05em]",
};

export function CompanyName({ name }) {
  return <span className={`whitespace-nowrap ${NAME_STYLES[name] || "font-medium"}`}>{name}</span>;
}

const rotate = (arr, n) => [...arr.slice(n), ...arr.slice(0, n)];

function BigLine() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["calc(60vw - 0%)", "calc(5vw - 100%)"]);
  // Character races the sentence across the screen.
  useStation(ref, ({ p, vw, vh }) => ({
    x: vw * (1.1 - p * 1.25),
    y: vh * 0.92,
    h: Math.min(vh * 0.36, 340) * (vw < 768 ? 0.75 : 1),
    pose: "run",
    rotY: -1.2,
    shadow: false,
  }));
  return (
    <div ref={ref} className="relative h-[240vh]">
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <motion.p
          style={{ x }}
          className="whitespace-nowrap text-[clamp(5rem,15vw,19rem)] font-medium leading-none tracking-[-0.05em] text-white"
        >
          Currently in {site.location}
        </motion.p>
      </div>
    </div>
  );
}

export default function GoodCompany() {
  return (
    <section data-nav="light" className="relative bg-[#030817] text-white">
      <div className="absolute inset-0">
        <div className="sticky top-0 h-screen">
          <Aurora />
        </div>
      </div>
      <GridLines dark />

      <div className="relative z-10 px-page pt-[14vh]">
        <RevealText as="h2" text="In Good Company." className="t-title font-medium" />
        <FadeUp className="mt-4 max-w-[26rem] t-text text-white/75" delay={0.15}>
          The products and teams I&apos;ve built with from Kathmandu.
        </FadeUp>
      </div>

      <div className="relative z-10 mt-[9vh] space-y-[6vh] text-[clamp(1.6rem,2.7vw,3rem)] text-white/90">
        <Marquee duration={40} gap="clamp(3rem,6vw,7rem)">
          {companies.map((c) => (
            <CompanyName key={c} name={c} />
          ))}
        </Marquee>
        <Marquee duration={48} reverse gap="clamp(3rem,6vw,7rem)">
          {rotate(companies, 3).map((c) => (
            <CompanyName key={c} name={c} />
          ))}
        </Marquee>
        <Marquee duration={44} gap="clamp(3rem,6vw,7rem)">
          {rotate(companies, 1).map((c) => (
            <CompanyName key={c} name={c} />
          ))}
        </Marquee>
      </div>

      <div className="relative z-10">
        <BigLine />
      </div>

      <div className="relative z-10 px-page pb-[30vh]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <RevealText as="h2" text="What I Can Build For You" className="t-title font-medium" />
          <Link to="/services" className="link-u t-text">
            All services
          </Link>
        </div>
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s, i) => (
            <FadeUp key={s.id} delay={i * 0.08}>
              <Link
                to={`/services#${s.id}`}
                className="group relative flex min-h-[19rem] flex-col justify-between border border-white/15 bg-white/[0.04] p-6 backdrop-blur-md transition-colors duration-500 hover:bg-white/[0.1]"
              >
                <span className="font-mono text-xs text-white/50">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="t-head">{s.title}</h3>
                  <p className="mt-2 t-text text-white/60">{s.short}</p>
                </div>
                <span className="flex items-center justify-between t-text text-white/70">
                  Learn more
                  <span className="transition-transform duration-500 group-hover:translate-x-1.5 group-hover:-translate-y-1.5">↗</span>
                </span>
              </Link>
            </FadeUp>
          ))}
        </div>
      </div>
      {/* night fades into the day sky of the next section */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[42vh] bg-gradient-to-b from-transparent via-[#28406f]/70 to-[#7593cc]" />
    </section>
  );
}
