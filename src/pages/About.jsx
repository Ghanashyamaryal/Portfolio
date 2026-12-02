import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { TbBolt, TbLayoutGrid, TbStack2 } from "react-icons/tb";
import Page from "../components/layout/Page";
import site from "../data/site";
import experience from "../data/experience";
import services from "../data/services";
import tech, { toolbox } from "../data/tech";
import { ArrowLink, FadeUp, GridLines, Logo, Meta, RevealText } from "../components/ui/Primitives";
import { useStation } from "../lib/stage";
import portrait from "../assets/Images/portrait.png";
import vscode from "../assets/Images/vscode.png";
import reactImg from "../assets/Images/react.png";
import nodeImg from "../assets/Images/node.png";
import mongoImg from "../assets/Images/mongodb.png";
import githubImg from "../assets/Images/github.png";
import tsImg from "../assets/Images/typescript.png";
import nextImg from "../assets/Images/next.png";
import linuxImg from "../assets/Images/linux.png";
import postmanImg from "../assets/Images/postman.png";

const EASE = [0.16, 1, 0.3, 1];

/* ---------- The workbench: things on the desk you can drag around ---------- */
const DESK = [
  { id: "me", kind: "polaroid", src: portrait, caption: "Me, between two deploys", w: 15 },
  { id: "shot", kind: "polaroid", src: "/projects/epiphra.jpg", caption: "Epiphra, shipped", w: 13, wide: true },
  { id: "note", kind: "note", text: "Ship small.\nShip often.\nWrite it down.", w: 10 },
  { id: "vscode", kind: "logo", src: vscode, w: 6.5 },
  { id: "react", kind: "logo", src: reactImg, w: 6 },
  { id: "node", kind: "logo", src: nodeImg, w: 6 },
  { id: "mongo", kind: "logo", src: mongoImg, w: 5.5 },
  { id: "github", kind: "logo", src: githubImg, w: 5.5 },
  { id: "ts", kind: "logo", src: tsImg, w: 5 },
  { id: "next", kind: "logo", src: nextImg, w: 5.5 },
  { id: "linux", kind: "logo", src: linuxImg, w: 6 },
  { id: "postman", kind: "logo", src: postmanImg, w: 5 },
];

// x / y are % of the board; r is rotation in degrees
const LAYOUTS = {
  mess: [
    [44, 6, -4], [12, 58, 7], [72, 60, -6], [8, 10, -12], [80, 8, 14], [26, 30, 10], [86, 40, -8],
    [64, 32, 18], [30, 76, -10], [56, 80, 8], [4, 38, 16], [90, 76, -14],
  ],
  tidy: [
    [8, 8, 0], [30, 8, 0], [54, 8, 0], [74, 10, 0], [86, 10, 0], [74, 44, 0], [86, 44, 0],
    [74, 74, 0], [86, 74, 0], [54, 50, 0], [54, 74, 0], [30, 62, 0],
  ],
  stack: DESK.map((_, i) => [42 + ((i * 7) % 9) - 4, 30 + ((i * 5) % 7) - 3, ((i * 37) % 24) - 12]),
};

function DeskItem({ item, place, board }) {
  const [x, y, r] = place;
  const width = `${item.w}vw`;
  return (
    <motion.div
      drag
      dragConstraints={board}
      dragMomentum={false}
      whileDrag={{ scale: 1.06, zIndex: 30 }}
      whileHover={{ scale: 1.03 }}
      className="absolute left-0 top-0 cursor-grab touch-none active:cursor-grabbing"
      style={{ width, minWidth: item.kind === "logo" ? 52 : 120 }}
      animate={{ left: `${x}%`, top: `${y}%`, rotate: r, x: 0, y: 0 }}
      transition={{ type: "spring", stiffness: 120, damping: 18 }}
    >
      {item.kind === "polaroid" && (
        <figure className="bg-white p-[6%] pb-3 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.45)]">
          <div className={`${item.wide ? "aspect-[4/3]" : "aspect-[4/5]"} overflow-hidden bg-sage`}>
            <img src={item.src} alt="" draggable="false" className="h-full w-full object-cover object-top" />
          </div>
          <figcaption className="mt-2 text-center t-text text-[0.8rem]">{item.caption}</figcaption>
        </figure>
      )}
      {item.kind === "note" && (
        <div className="aspect-square whitespace-pre-line bg-bone p-[12%] font-serif text-[clamp(1rem,1.4vw,1.5rem)] italic leading-tight shadow-[0_18px_40px_-20px_rgba(0,0,0,0.4)]">
          {item.text}
        </div>
      )}
      {item.kind === "logo" && (
        <div className="grid aspect-square place-items-center rounded-2xl bg-white p-[18%] shadow-[0_18px_40px_-18px_rgba(0,0,0,0.35)]">
          <img src={item.src} alt="" draggable="false" className="h-full w-full object-contain" />
        </div>
      )}
    </motion.div>
  );
}

function Workbench() {
  const board = useRef(null);
  const [layout, setLayout] = useState("mess");
  const modes = [
    { id: "mess", label: "Mess", icon: TbBolt },
    { id: "tidy", label: "Tidy", icon: TbLayoutGrid },
    { id: "stack", label: "Stack", icon: TbStack2 },
  ];
  return (
    <section className="relative overflow-hidden px-page py-[8vh]">
      <div ref={board} className="relative mx-auto h-[115vh] max-h-[1100px] min-h-[640px]">
        {DESK.map((item, i) => (
          <DeskItem key={item.id} item={item} place={LAYOUTS[layout][i]} board={board} />
        ))}
        <div className="pointer-events-none absolute left-1/2 top-[44%] z-20 w-[min(90%,28rem)] -translate-x-1/2 text-center">
          <RevealText as="h2" text={"The\nWorkbench"} className="text-[clamp(3rem,6.5vw,7rem)] font-normal leading-[0.92] tracking-[-0.04em]" />
          <FadeUp className="mt-5 t-text" delay={0.2}>
            What&apos;s around me while I work: an editor with too many tabs, a terminal that never closes, and the tools I
            reach for every day. Drag anything.
          </FadeUp>
          <div className="pointer-events-auto mt-6 inline-flex gap-2">
            {modes.map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={layout === m.id}
                  onClick={() => setLayout(m.id)}
                  className={`inline-flex items-center gap-2 rounded-md border px-3.5 py-2 t-text text-[0.85rem] transition ${
                    layout === m.id ? "border-sage bg-sage" : "border-ink/15 bg-white hover:border-ink/40"
                  }`}
                >
                  <Icon aria-hidden="true" /> {m.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function Crafts() {
  return (
    <section className="relative overflow-hidden px-page py-[14vh]">
      <GridLines />
      <div className="relative grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <Meta>Crafts</Meta>
          <RevealText as="h2" text={"Four Things,\nDone Properly"} className="mt-8 block text-[clamp(2.6rem,4.6vw,5rem)] font-normal leading-[0.95] tracking-[-0.04em]" />
          <p className="mt-6 t-text">
            By
            <br />
            {site.name}
          </p>
        </div>
        <div className="space-y-6 lg:col-span-3">
          <Meta className="text-ink/50">About the work</Meta>
          <FadeUp className="t-text">
            One person from the first sketch to launch day: product, frontend, backend, the AI pieces and the cloud they run
            on, so nothing gets lost between hand-offs.
          </FadeUp>
          <FadeUp className="t-text" delay={0.1}>
            Each product is built to do one job well: book the appointment, plan the house, find the event, or simply stay
            online when it matters.
          </FadeUp>
        </div>
        <div className="relative grid place-items-center lg:col-span-3">
          <motion.div
            initial={{ rotate: -20, scale: 0.8, opacity: 0 }}
            whileInView={{ rotate: 0, scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease: EASE }}
          >
            <Logo className="w-[min(60vw,18rem)] text-ink" />
          </motion.div>
        </div>
        <ol className="space-y-2 self-end text-right lg:col-span-3">
          {services.map((s, i) => (
            <li key={s.id}>
              <Link to={`/services#${s.id}`} className="t-text hover:underline">
                <span className="mr-2 font-mono text-xs text-ink/45">{String(i + 1).padStart(2, "0")}</span>
                {s.title}
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Toolbox() {
  return (
    <section className="relative px-page py-[12vh]">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <RevealText as="h2" text="The Toolbox" className="t-title font-medium" />
        <p className="max-w-[24rem] t-text text-ink/70">Everything below is something I&apos;ve shipped to production, not just tried once.</p>
      </div>
      <div className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        {toolbox.map((group, gi) => (
          <FadeUp key={group.group} delay={gi * 0.08}>
            <div className="flex items-baseline gap-3 border-b border-ink pb-3">
              <span className="font-mono text-xs text-ink/45">{String(gi + 1).padStart(2, "0")}</span>
              <h3 className="t-head">{group.group}</h3>
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-2">
              {group.items.map((name) => {
                const entry = tech[name];
                const Icon = entry?.icon;
                return (
                  <li key={name} className="flex items-center gap-2 rounded-md border border-ink/10 px-2.5 py-2 t-text text-[0.88rem]">
                    {Icon && <Icon aria-hidden="true" className="h-4 w-4 shrink-0" style={{ color: entry.color }} />}
                    <span className="truncate">{name}</span>
                  </li>
                );
              })}
            </ul>
          </FadeUp>
        ))}
      </div>
    </section>
  );
}

export default function About() {
  const closingRef = useRef(null);
  const closingTitleRef = useRef(null);
  useStation(closingRef, ({ vw, vh }) => {
    const r = closingTitleRef.current?.getBoundingClientRect();
    if (!r) return { visible: false };
    const h = Math.min(vh * 0.5, 440) * (vw < 768 ? 0.7 : 1);
    return { x: Math.min(vw * 0.88, r.right + h * 0.22), y: r.bottom + h * 0.55, h, pose: "wave", rotY: -0.3 };
  });

  const bio = useMemo(
    () => [
      "I'm a full-stack developer from Kathmandu. I build web apps with React, Next.js, Node.js and MongoDB, design REST and GraphQL APIs, and ship them on AWS, Google Cloud or Supabase with pipelines that keep releases uneventful.",
      "Lately that means AI products and mobile apps. I'm on the founding team of Inska AI, and I've shipped Epiphra, Simple Tattooer and NewTree to real users. At Inseed Tech I build CMS-driven products with Contentful and Sanity, deployed on AWS.",
    ],
    []
  );

  useEffect(() => {
    document.title = "About — Ghanashyam Aryal";
  }, []);

  return (
    <Page>
      <section className="relative px-page pb-[10vh] pt-[14vh]">
        <GridLines />
        <div className="relative grid grid-cols-2 gap-6 md:grid-cols-4">
          <p className="t-text">{site.wordmark}</p>
          <div>
            <Meta>Intro</Meta>
            <p className="mt-1 t-text text-[0.95rem]">Web apps, mobile apps, AI products and the cloud they run on. Based in Kathmandu, working worldwide.</p>
          </div>
          <div>
            <Meta>Contact</Meta>
            <p className="mt-1 t-text text-[0.95rem]">
              {site.name}
              <br />
              <a href={`mailto:${site.email}`} className="link-u">
                {site.email}
              </a>
            </p>
          </div>
          <p className="text-right t-text">©{site.year}</p>
        </div>

        <RevealText
          as="h1"
          text={site.name}
          className="relative mt-[7vh] block text-[clamp(3rem,10.6vw,14rem)] font-normal leading-[0.92] tracking-[-0.055em]"
        />

        <div className="relative mt-[6vh] grid gap-8 md:grid-cols-4">
          <Meta>Bio</Meta>
          <FadeUp className="t-text md:text-right">{bio[0]}</FadeUp>
          <FadeUp className="t-text md:text-right" delay={0.1}>
            {bio[1]}
          </FadeUp>
          <ul className="md:text-right">
            {experience.map((e) => (
              <li key={`${e.role}-${e.org}`} className="border-b border-ink/15 py-2.5 first:pt-0">
                <p className="t-text">
                  {e.role}, {e.org}
                </p>
                <p className="t-text text-ink/55">{e.period}</p>
              </li>
            ))}
            <li className="pt-3">
              <a href={site.resume} target="_blank" rel="noreferrer" className="link-u t-text">
                Download résumé ↓
              </a>
            </li>
          </ul>
        </div>
      </section>

      <Workbench />
      <Crafts />
      <Toolbox />

      <section ref={closingRef} className="relative px-page pb-[6vh] pt-[16vh] text-center">
        <h2 ref={closingTitleRef} className="inline-block text-[clamp(2.5rem,5.5vw,6rem)] font-normal capitalize leading-none tracking-[-0.04em]">
          That&apos;s the short version.
        </h2>
        <p className="mx-auto mt-4 max-w-[30rem] text-[clamp(1.2rem,1.8vw,1.8rem)] font-medium leading-tight tracking-[-0.02em]">
          The long one is better over a call. Tell me what you&apos;re building.
        </p>
        <div className="mt-8">
          <ArrowLink to="/contact">Start a conversation</ArrowLink>
        </div>
      </section>
    </Page>
  );
}
