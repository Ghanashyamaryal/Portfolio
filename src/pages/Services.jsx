import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimationFrame, useMotionValue, useTransform } from "framer-motion";
import Page from "../components/layout/Page";
import services from "../data/services";
import tech from "../data/tech";
import Mockup from "../components/ui/Mockups";
import { FadeUp, GridLines, Marquee, Meta, RevealText, TechTag } from "../components/ui/Primitives";
import { scrollTo } from "../lib/scroll";
import { useStation } from "../lib/stage";

const EASE = [0.16, 1, 0.3, 1];
const pad = (n) => String(n).padStart(2, "0");

function ServiceBlock({ service, index }) {
  return (
    <section id={service.id} data-service={index} className="relative">
      <div className="bg-sage py-2.5 text-ink">
        <Marquee duration={28} gap="2.2rem">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className="flex items-center gap-[2.2rem] t-text uppercase">
              {service.title}
              <span aria-hidden="true">—</span>
              {service.short}
            </span>
          ))}
        </Marquee>
      </div>

      <div className="relative grid gap-12 px-page py-[14vh] lg:grid-cols-2">
        <GridLines />
        <div className="relative lg:sticky lg:top-[34vh] lg:self-start">
          <RevealText as="h2" text={service.title} className="text-[clamp(3rem,6vw,6.5rem)] font-normal leading-[0.95] tracking-[-0.04em]" />
        </div>
        <div className="relative">
          <FadeUp className="t-text">{service.intro}</FadeUp>
          <dl className="mt-14">
            {service.capabilities.map((c, i) => (
              <FadeUp key={c.label} delay={i * 0.05} className="flex items-baseline justify-between gap-6 border-b border-ink/80 py-3.5 last:border-ink/15">
                <dt className="t-text">{c.label}</dt>
                <dd className="text-right t-text">{c.value}</dd>
              </FadeUp>
            ))}
          </dl>
          <div className="mt-14 border-t border-ink/80 pt-4">
            <Meta>Built with</Meta>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2.5 t-text">
              {service.builtWith.map((name) => (
                <TechTag key={name} name={name} />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="px-page">
        <div className="grain relative overflow-hidden bg-[#111] px-[clamp(1.25rem,4vw,4rem)] py-[6vh] text-cream" data-nav="light">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-6">
            <Meta className="text-white/80">01—03 / Built in</Meta>
            <h3 className="order-first w-full text-[clamp(2.2rem,5vw,5.5rem)] font-normal uppercase leading-none tracking-[-0.04em] md:order-none md:w-auto">
              What you get, every time
            </h3>
            <Meta className="text-white/50">No fine print</Meta>
          </div>
          {service.countOn.map((text, i) => (
            <FadeUp key={text} delay={i * 0.08} className="grid grid-cols-[3.5rem_5rem_1fr] items-baseline gap-4 border-b border-white/15 py-5 md:grid-cols-[5rem_7rem_1fr]">
              <span className="text-[clamp(1.6rem,2.4vw,2.4rem)] font-light">{pad(i + 1)}</span>
              <span className="t-meta text-white/45">Step {i + 1}</span>
              <span className="t-text">{text}</span>
            </FadeUp>
          ))}
        </div>
      </div>

      <div className="relative px-page pb-[16vh] pt-[12vh]">
        <div className="flex items-baseline justify-between">
          <Meta>What&apos;s included</Meta>
          <span className="t-text text-ink/60">{service.included.length} things covered</span>
        </div>
        <div className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {service.included.map((item, i) => (
            <FadeUp key={item.title} delay={(i % 3) * 0.08}>
              <article className="group relative flex h-full flex-col bg-[#111] p-5 text-white" data-nav="light">
                <span className="font-mono text-xs text-white/45">{pad(i + 1)}</span>
                <h4 className="mt-1 t-text uppercase">{item.title}</h4>
                <div className="mt-5">
                  <Mockup kind={item.mock} />
                </div>
                <p className="mt-5 t-text text-white/75">{item.text}</p>
                <span className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-sage transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-x-100" />
              </article>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- "What it's built with": a ring of tools you can drag to spin ---------- */
function ToolOrbit() {
  const [tab, setTab] = useState(0);
  const [selected, setSelected] = useState(0);
  const rotation = useMotionValue(0);
  const counter = useTransform(rotation, (v) => `${-v}deg`);
  const drag = useRef(null);
  const items = services[tab].builtWith;
  const step = 360 / items.length;

  useAnimationFrame((_, delta) => {
    if (!drag.current) rotation.set(rotation.get() - delta * 0.01);
  });

  const focus = (i) => {
    setSelected(i);
    const current = rotation.get();
    const target = -i * step;
    const turns = Math.round((current - target) / 360);
    rotation.set(target + turns * 360);
  };

  return (
    <section className="relative overflow-hidden px-page py-[14vh]">
      <GridLines />
      <div className="relative flex flex-wrap items-end justify-between gap-6">
        <RevealText as="h2" text="What It's Built With" className="t-title font-medium" />
        <div className="flex flex-wrap gap-1 rounded-md bg-[#151515] p-1">
          {services.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setTab(i);
                setSelected(0);
              }}
              className={`rounded px-3 py-1.5 t-text text-[0.9rem] transition ${i === tab ? "bg-sage text-ink" : "text-white/80 hover:text-white"}`}
            >
              {s.title}
            </button>
          ))}
        </div>
      </div>

      <div className="relative mt-12 grid items-center gap-10 lg:grid-cols-12">
        <div
          className="relative h-[46vh] min-h-[300px] cursor-grab touch-none select-none active:cursor-grabbing lg:col-span-7"
          style={{ perspective: "1200px" }}
          onPointerDown={(e) => {
            drag.current = { x: e.clientX, start: rotation.get() };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (drag.current) rotation.set(drag.current.start + (e.clientX - drag.current.x) * 0.35);
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
        >
          <p className="absolute left-0 top-0 t-meta text-ink/50">Drag to spin them</p>
          <motion.div
            className="absolute left-1/2 top-1/2 h-0 w-0"
            style={{ rotateY: rotation, rotateX: -12, transformStyle: "preserve-3d", "--counter": counter }}
          >
            {items.map((name, i) => {
              const entry = tech[name];
              const Icon = entry?.icon;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => focus(i)}
                  className={`absolute -ml-12 -mt-12 grid h-24 w-24 place-items-center rounded-2xl border bg-white shadow-[0_20px_40px_-20px_rgba(0,0,0,0.35)] transition-colors ${
                    i === selected ? "border-ink" : "border-ink/10"
                  }`}
                  // each tile turns back toward the viewer so its logo never reads mirrored
                  style={{ transform: `rotateY(${i * step}deg) translateZ(clamp(160px, 22vw, 300px)) rotateY(calc(${-i * step}deg + var(--counter)))` }}
                  aria-label={name}
                >
                  {Icon ? <Icon className="h-10 w-10" style={{ color: entry.color }} /> : <span className="t-text">{name}</span>}
                </button>
              );
            })}
          </motion.div>
        </div>

        <div className="lg:col-span-5">
          <ol className="border-t border-ink/15">
            {items.map((name, i) => (
              <li key={name} className="border-b border-ink/15">
                <button type="button" onClick={() => focus(i)} className="flex w-full items-baseline gap-4 py-2.5 text-left">
                  <span className="font-mono text-xs text-ink/40">{pad(i + 1)}</span>
                  <span className={`t-text transition-colors ${i === selected ? "text-ink" : "text-ink/45 hover:text-ink/80"}`}>{name}</span>
                </button>
                <AnimatePresence initial={false}>
                  {i === selected && (
                    <motion.p
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4, ease: EASE }}
                      className="overflow-hidden pl-10 t-text text-ink/70"
                    >
                      <span className="block pb-3">{tech[name]?.note}</span>
                    </motion.p>
                  )}
                </AnimatePresence>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function TabBar({ active, visible }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          aria-label="Services"
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="fixed bottom-5 left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 gap-1 overflow-x-auto rounded-md bg-[#151515] p-1"
        >
          {services.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => scrollTo(document.getElementById(s.id), { offset: -10 })}
              className={`whitespace-nowrap rounded px-3 py-2 t-text text-[0.9rem] transition md:px-4 ${
                i === active ? "bg-sage text-ink" : "text-white/85 hover:text-white"
              }`}
            >
              {s.title}
            </button>
          ))}
        </motion.nav>
      )}
    </AnimatePresence>
  );
}

export default function Services() {
  const heroRef = useRef(null);
  const titleRef = useRef(null);
  const [active, setActive] = useState(0);
  const [barVisible, setBarVisible] = useState(false);

  useStation(heroRef, ({ vw, vh }) => {
    const r = titleRef.current?.getBoundingClientRect();
    if (!r) return { visible: false };
    const h = Math.min(vh * 0.46, 420) * (vw < 768 ? 0.7 : 1);
    return { x: r.left + r.width * 0.84, y: r.bottom + h * 0.42, h, pose: "wave", rotY: -0.2 };
  });

  useEffect(() => {
    const sections = services.map((s) => document.getElementById(s.id)).filter(Boolean);
    const onScroll = () => {
      const mid = window.innerHeight * 0.5;
      let current = -1;
      sections.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom >= mid) current = i;
      });
      if (current >= 0) setActive(current);
      setBarVisible(current >= 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <Page>
      <section ref={heroRef} className="relative grid h-screen place-items-center overflow-hidden px-page">
        <GridLines />
        <div className="relative text-center">
          <h1 ref={titleRef} className="inline-block origin-bottom scale-y-[1.18] text-[clamp(4rem,15vw,17rem)] font-normal uppercase leading-[0.8] tracking-[-0.06em]">
            Services
          </h1>
          <FadeUp delay={0.3} className="mx-auto mt-10 max-w-[30rem] t-text">
            Web apps, mobile apps, AI products and the cloud they run on. Pick one, or hand me the whole thing.
          </FadeUp>
        </div>
      </section>

      {services.map((s, i) => (
        <ServiceBlock key={s.id} service={s} index={i} />
      ))}

      <ToolOrbit />
      <TabBar active={active} visible={barVisible} />
    </Page>
  );
}
