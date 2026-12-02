import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Page from "../components/layout/Page";
import { faqs } from "../data/content";
import { ArrowLink, FadeUp, GridLines, Meta, RevealText } from "../components/ui/Primitives";
import { useStation } from "../lib/stage";

const EASE = [0.16, 1, 0.3, 1];

export default function Faq() {
  const [open, setOpen] = useState(0);
  const ref = useRef(null);
  const titleRef = useRef(null);

  useStation(ref, ({ vw, vh }) => {
    if (vw < 1024) return { visible: false };
    const r = titleRef.current?.getBoundingClientRect();
    if (!r) return { visible: false };
    const h = Math.min(vh * 0.46, 420);
    return { x: r.right + h * 0.3, y: r.bottom + h * 0.25, h, pose: "think", rotY: -0.35 };
  });

  return (
    <Page>
      <section ref={ref} className="relative px-page pb-[14vh] pt-[16vh]">
        <GridLines />
        <div className="relative grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Meta>FAQ</Meta>
            <div ref={titleRef} className="mt-6 inline-block">
              <RevealText as="h1" text={"Questions,\nAnswered."} className="text-[clamp(3rem,6vw,6.5rem)] font-normal leading-[0.92] tracking-[-0.045em]" />
            </div>
            <FadeUp className="mt-6 max-w-[22rem] t-text" delay={0.15}>
              The things people usually ask before we start. Anything else, just ask.
            </FadeUp>
          </div>

          <ul className="border-t border-ink lg:col-span-7 lg:col-start-6 lg:mt-[16vh]">
            {faqs.map((f, i) => {
              const isOpen = open === i;
              return (
                <li key={f.q} className="border-b border-ink/15">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    className="flex w-full items-baseline gap-5 py-5 text-left"
                  >
                    <span className="font-mono text-xs text-ink/40">{String(i + 1).padStart(2, "0")}</span>
                    <span className="flex-1 text-[clamp(1.15rem,1.6vw,1.6rem)] font-medium tracking-[-0.02em]">{f.q}</span>
                    <motion.span animate={{ rotate: isOpen ? 45 : 0 }} transition={{ duration: 0.4, ease: EASE }} className="text-2xl leading-none">
                      +
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.5, ease: EASE }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-[40rem] pb-6 pl-9 t-text text-ink/75">{f.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
            <li className="pt-8">
              <ArrowLink to="/contact">Ask me something else</ArrowLink>
            </li>
          </ul>
        </div>
      </section>
    </Page>
  );
}
