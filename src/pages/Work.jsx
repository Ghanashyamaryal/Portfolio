import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { TbRefresh } from "react-icons/tb";
import Page from "../components/layout/Page";
import projects, { archive } from "../data/projects";
import { GridLines, Meta, RevealText } from "../components/ui/Primitives";
import ProjectIndex from "../components/ui/ProjectIndex";
import { scrollTo } from "../lib/scroll";
import { useStation } from "../lib/stage";

const EASE = [0.16, 1, 0.3, 1];

// A small fanned stack of screenshots, tilted into the page.
function Deck({ items, className, tilt }) {
  return (
    <div className={`pointer-events-none absolute hidden md:block ${className}`} style={{ perspective: "900px" }}>
      {items.map((p, i) => (
        <img
          key={`${p.slug}-${i}`}
          src={p.image}
          alt=""
          className="absolute left-0 top-0 aspect-[1484/792] w-full object-cover object-top shadow-[0_24px_40px_-24px_rgba(0,0,0,0.55)]"
          style={{ transform: `translate(${i * 12}px, ${i * 20}px) rotateY(${tilt}deg) rotateX(${tilt / 2.5}deg) skewY(${-tilt / 4}deg)` }}
        />
      ))}
    </div>
  );
}

function MetaRow({ label, value }) {
  return (
    <div>
      <dt className="t-text text-ink/35">{label}</dt>
      <AnimatePresence mode="wait">
        <motion.dd
          key={value}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35, ease: EASE }}
          className="t-text"
        >
          {value}
        </motion.dd>
      </AnimatePresence>
    </div>
  );
}

export default function Work() {
  const ref = useRef(null);
  const workRef = useRef(null);
  const [index, setIndex] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => setIndex(Math.min(projects.length - 1, Math.floor(v * projects.length * 0.9999))));
  const project = projects[index];

  // Character perches on the giant WORK letters.
  useStation(ref, ({ vw, vh }) => {
    const r = workRef.current?.getBoundingClientRect();
    if (!r) return { visible: false };
    const h = Math.min(vh * 0.24, 210) * (vw < 768 ? 0.7 : 1);
    return { x: r.left + r.width * 0.36, y: r.top + r.height * 0.12, h, pose: "sitEdge", rotY: -0.15 };
  });

  const goTo = (i) => {
    const el = ref.current;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    scrollTo(top + span * ((i + 0.5) / projects.length));
  };
  const mix = () => {
    let next = index;
    while (next === index) next = Math.floor(Math.random() * projects.length);
    goTo(next);
  };

  const others = projects.filter((_, i) => i !== index);

  return (
    <Page>
      <section ref={ref} className="relative bg-white" style={{ height: `${projects.length * 75 + 100}vh` }}>
        <div className="sticky top-0 h-screen overflow-hidden px-page">
          <GridLines />
          <h1 className="sr-only">Selected work</h1>
          <div
            ref={workRef}
            aria-hidden="true"
            className="absolute right-page top-[20vh] origin-bottom scale-y-[1.18] text-[clamp(3.5rem,8vw,9.5rem)] font-normal uppercase leading-[0.8] tracking-[-0.06em]"
          >
            Work
          </div>
          <div
            aria-hidden="true"
            className="absolute bottom-[4vh] left-page origin-bottom scale-y-[1.18] text-[clamp(3.5rem,8vw,9.5rem)] font-normal uppercase leading-[0.8] tracking-[-0.06em]"
          >
            Selected
          </div>

          <Deck items={others.slice(0, 4)} className="left-[22vw] top-[-6vh] w-[13vw]" tilt={-30} />
          <Deck items={others.slice(0, 4).reverse()} className="bottom-[-4vh] right-[4vw] w-[15vw]" tilt={30} />

          {/* left: project facts */}
          <dl className="absolute left-page top-[30vh] hidden w-[19vw] space-y-4 lg:block">
            <MetaRow label="Role" value={project.role} />
            <MetaRow label="Client" value={project.client} />
            <MetaRow label="Services" value={project.services.join(", ")} />
            <MetaRow label="Year" value={project.year} />
          </dl>

          {/* centre: the featured screenshot */}
          <div className="absolute left-1/2 top-[50%] w-[min(88vw,30rem)] -translate-x-1/2 -translate-y-1/2 lg:w-[31vw]">
            <Link to={`/work/${project.slug}`} className="block" aria-label={`${project.name} case study`}>
              <div className="relative aspect-[1484/792] overflow-hidden bg-black/5">
                <AnimatePresence initial={false}>
                  <motion.img
                    key={project.slug}
                    src={project.image}
                    alt={`${project.name} website`}
                    className="absolute inset-0 h-full w-full object-cover object-top"
                    initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
                    animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8, ease: EASE }}
                  />
                </AnimatePresence>
              </div>
            </Link>
            <div className="mt-4 flex items-start justify-between gap-4 px-1">
              <AnimatePresence mode="wait">
                <motion.h2
                  key={project.slug}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4, ease: EASE }}
                  className="text-[clamp(1.5rem,2.2vw,2.3rem)] font-medium uppercase leading-none tracking-[-0.02em]"
                >
                  {project.name}
                </motion.h2>
              </AnimatePresence>
              <Link to={`/work/${project.slug}`} className="link-u shrink-0 t-text">
                View project
              </Link>
            </div>
          </div>

          {/* right: one-line description */}
          <div className="absolute right-page top-[44vh] hidden w-[22vw] text-right lg:block">
            <AnimatePresence mode="wait">
              <motion.p
                key={project.slug}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="t-text"
              >
                {project.description}
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="absolute bottom-[17vh] left-1/2 flex -translate-x-1/2 items-center gap-4 md:bottom-[5vh]">
            <span className="font-mono text-xs text-ink/45">
              {String(index + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
            </span>
            <button type="button" onClick={mix} className="inline-flex items-center gap-2 bg-sage px-4 py-2 t-text">
              <TbRefresh aria-hidden="true" /> Mix
            </button>
          </div>
        </div>
      </section>

      <section className="relative bg-white px-page pb-[16vh] pt-[10vh]">
        <GridLines />
        <div className="relative">
          <div className="mb-8 flex items-end justify-between">
            <RevealText as="h2" text="Every Project" className="t-title font-medium" />
            <Meta>{projects.length} live products</Meta>
          </div>
          <ProjectIndex items={projects} />

          <div className="mt-20">
            <Meta>Earlier experiments</Meta>
            <ul className="mt-4 border-b border-ink/15">
              {archive.map((a) => (
                <li key={a.name} className="flex flex-wrap items-baseline justify-between gap-4 border-t border-ink/15 py-4">
                  <span className="text-[clamp(1.2rem,1.8vw,1.8rem)] font-medium tracking-[-0.02em]">{a.name}</span>
                  <span className="t-text text-ink/55">{a.category}</span>
                  <span className="flex gap-5 t-text">
                    {a.url && (
                      <a href={a.url} target="_blank" rel="noreferrer" className="link-u">
                        Live ↗
                      </a>
                    )}
                    {a.github && (
                      <a href={a.github} target="_blank" rel="noreferrer" className="link-u">
                        Code ↗
                      </a>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </Page>
  );
}
