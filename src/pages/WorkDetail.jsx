import { useEffect, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import Page from "../components/layout/Page";
import projects from "../data/projects";
import { BrowserFrame, FadeUp, GridLines, Meta, RevealText, TechTag } from "../components/ui/Primitives";
import { useStation } from "../lib/stage";
import NotFound from "./NotFound";

function Fact({ label, children }) {
  return (
    <div className="border-t border-ink/15 pt-3">
      <dt className="t-meta text-ink/45">{label}</dt>
      <dd className="mt-1 t-text">{children}</dd>
    </div>
  );
}

export default function WorkDetail() {
  const { slug } = useParams();
  const index = projects.findIndex((p) => p.slug === slug);
  const shotRef = useRef(null);
  const frameRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: shotRef, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["6vh", "-6vh"]);
  const rotateX = useTransform(scrollYProgress, [0, 0.5], [14, 0]);

  useStation(shotRef, ({ vw, vh }) => {
    const r = frameRef.current?.getBoundingClientRect();
    if (!r) return { visible: false };
    const h = Math.min(vh * 0.34, 300) * (vw < 768 ? 0.7 : 1);
    return { x: r.left + r.width * 0.86, y: r.top + 4, h, pose: "sitEdge", rotY: -0.25 };
  });

  useEffect(() => {
    if (index >= 0) document.title = `${projects[index].name} — Ghanashyam Aryal`;
  }, [index]);

  if (index < 0) return <NotFound />;
  const p = projects[index];
  const next = projects[(index + 1) % projects.length];

  return (
    <Page>
      <section className="relative px-page pb-[8vh] pt-[16vh]">
        <GridLines />
        <div className="relative">
          <Link to="/work" className="link-u t-text">
            ← All work
          </Link>
          <div className="mt-10 flex justify-between">
            <Meta>{p.category}</Meta>
            <Meta>{p.year}</Meta>
          </div>
          <RevealText as="h1" text={p.name} className="mt-3 block text-[clamp(3.5rem,11vw,13rem)] font-medium leading-[0.88] tracking-[-0.055em]" />
          <div className="mt-12 grid gap-10 lg:grid-cols-12">
            <FadeUp className="text-[clamp(1.3rem,2vw,2.1rem)] font-medium leading-[1.2] tracking-[-0.02em] lg:col-span-6">{p.summary}</FadeUp>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 lg:col-span-5 lg:col-start-8">
              <Fact label="Role">{p.role}</Fact>
              <Fact label="Client">{p.client}</Fact>
              <Fact label="Services">{p.services.join(", ")}</Fact>
              <Fact label="Platforms">{p.platforms.join(" · ")}</Fact>
              <Fact label="Year">{p.year}</Fact>
              <Fact label="Live">
                <a href={p.url} target="_blank" rel="noreferrer" className="link-u">
                  {p.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")} ↗
                </a>
              </Fact>
            </dl>
          </div>
        </div>
      </section>

      <section ref={shotRef} className="relative px-page py-[6vh]" style={{ perspective: "1600px" }}>
        <motion.div ref={frameRef} style={{ y, rotateX }}>
          <BrowserFrame src={p.image} alt={`${p.name} website`} url={p.url} />
        </motion.div>
      </section>

      <section className="relative px-page py-[14vh]">
        <GridLines />
        <div className="relative grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Meta>The product</Meta>
            <p className="mt-4 font-serif text-[clamp(2rem,3vw,3.2rem)] italic leading-none">{p.tagline}</p>
          </div>
          <div className="space-y-6 lg:col-span-7 lg:col-start-6">
            {p.overview.map((para, i) => (
              <FadeUp key={i} delay={i * 0.1} className="text-[clamp(1.1rem,1.4vw,1.4rem)] font-medium leading-[1.4] tracking-[-0.01em]">
                {para}
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      <section className="relative px-page pb-[14vh]">
        <div className="flex items-baseline justify-between border-b border-ink pb-4">
          <RevealText as="h2" text="What It Does" className="t-title font-medium" />
          <Meta>{p.features.length} highlights</Meta>
        </div>
        <div className="grid md:grid-cols-2">
          {p.features.map((f, i) => (
            <FadeUp key={f.title} delay={(i % 2) * 0.08} className="border-b border-ink/15 py-8 md:odd:pr-10 md:even:border-l md:even:pl-10">
              <span className="font-mono text-xs text-ink/40">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-2 t-head">{f.title}</h3>
              <p className="mt-3 max-w-[32rem] t-text text-ink/70">{f.text}</p>
            </FadeUp>
          ))}
        </div>
        <div className="mt-14 flex flex-wrap items-center justify-between gap-8">
          <div>
            <Meta>Under the hood</Meta>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 t-text">
              {p.stack.map((s) => (
                <TechTag key={s} name={s} />
              ))}
            </div>
          </div>
          <a href={p.url} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-3 bg-sage py-2 pl-5 pr-2 t-text">
            Visit {p.name}
            <span className="grid h-8 w-8 place-items-center bg-ink text-white transition-transform duration-500 group-hover:rotate-45">↗</span>
          </a>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#0f0f0f] px-page py-[12vh] text-white" data-nav="light">
        <Meta className="text-white/50">Next project</Meta>
        <Link to={`/work/${next.slug}`} className="group mt-4 grid items-center gap-8 md:grid-cols-2">
          <span className="text-[clamp(3rem,8vw,9rem)] font-medium leading-[0.9] tracking-[-0.05em] transition-transform duration-700 ease-[var(--ease-expo)] group-hover:translate-x-4">
            {next.name} →
          </span>
          <span className="block overflow-hidden">
            <img
              src={next.image}
              alt=""
              className="aspect-[1484/792] w-full object-cover object-top transition-transform duration-[1.2s] ease-[var(--ease-expo)] group-hover:scale-105"
            />
          </span>
        </Link>
      </section>
    </Page>
  );
}
