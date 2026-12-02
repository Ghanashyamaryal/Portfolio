import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { TbPlayerPlay, TbPlayerStop } from "react-icons/tb";
import Page from "../components/layout/Page";
import site from "../data/site";
import { FadeUp, GridLines, Meta } from "../components/ui/Primitives";
import { useStation } from "../lib/stage";
import { SONGS, play, stop } from "../lib/beats";

const LETTERS = `DANCE WITH ${site.firstName.toUpperCase()}`.split("");

export default function Playground() {
  const ref = useRef(null);
  const [current, setCurrent] = useState(null);
  const song = SONGS.find((s) => s.id === current);

  useStation(ref, ({ vw, vh }) => ({
    x: vw / 2,
    y: vh * 0.96,
    h: Math.min(vh * 0.5, 460) * (vw < 768 ? 0.75 : 1),
    pose: song ? "dance" : "idle",
    params: { style: song?.style },
    rotY: 0,
  }));

  useEffect(() => () => stop(), []);

  const choose = (id) => {
    if (current === id) {
      stop();
      setCurrent(null);
      return;
    }
    play(id);
    setCurrent(id);
  };

  return (
    <Page footer>
      <section ref={ref} className="relative h-screen min-h-[640px] overflow-hidden px-page">
        <GridLines />
        <div className="relative pt-[13vh] text-center">
          <Meta>Playground</Meta>
          <h1 className="mt-4 text-[clamp(2.6rem,7.4vw,8.5rem)] font-medium leading-none tracking-[-0.05em]" aria-label={`Dance with ${site.firstName}`}>
            {LETTERS.map((ch, i) => (
              <motion.span
                key={i}
                className="inline-block"
                animate={song ? { y: [0, -14, 0] } : { y: 0 }}
                transition={song ? { duration: 60 / song.bpm, repeat: Infinity, delay: (i % 4) * (15 / song.bpm), ease: "easeOut" } : { duration: 0.3 }}
              >
                {ch === " " ? " " : ch}
              </motion.span>
            ))}
          </h1>
          <FadeUp className="mx-auto mt-5 max-w-[26rem] t-text" delay={0.15}>
            Pick a beat and I&apos;ll dance to it. Stop the music and I stand still. Every sound is generated live in your
            browser.
          </FadeUp>
        </div>

        <div className="absolute bottom-[6vh] left-page right-page flex flex-wrap items-end justify-between gap-6">
          <ul className="flex flex-col gap-2">
            {SONGS.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => choose(s.id)}
                  aria-pressed={current === s.id}
                  className={`group flex items-center gap-3 rounded-md border px-3 py-2 text-left transition ${
                    current === s.id ? "border-sage bg-sage" : "border-ink/15 bg-white/70 backdrop-blur hover:border-ink/40"
                  }`}
                >
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-white">
                    {current === s.id ? <TbPlayerStop /> : <TbPlayerPlay />}
                  </span>
                  <span>
                    <span className="block t-text text-[0.95rem]">{s.title}</span>
                    <span className="block font-mono text-[0.68rem] uppercase tracking-wider text-ink/50">
                      {s.bpm} bpm · {s.style}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => {
              stop();
              setCurrent(null);
            }}
            className="t-text link-u"
            disabled={!current}
          >
            {current ? "Stop the music" : "Tap a beat"}
          </button>
        </div>
      </section>
    </Page>
  );
}
