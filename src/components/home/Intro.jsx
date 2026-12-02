import { useRef } from "react";
import { offerings } from "../../data/content";
import { FadeUp, GridLines, RevealText } from "../ui/Primitives";
import { useStation } from "../../lib/stage";

/** `reveal` is how far the hero's page has turned away: 0 = still covered, 1 = fully uncovered. */
export default function Intro({ reveal }) {
  const ref = useRef(null);
  const headingRef = useRef(null);
  // Character stands in front of the headline, waves as it arrives, then settles.
  useStation(ref, ({ vw, vh, v }) => {
    if (reveal && reveal.get() <= 0) return null;
    const r = headingRef.current?.getBoundingClientRect();
    if (!r) return { visible: false };
    const h = Math.min(vh * 0.62, 560) * (vw < 768 ? 0.7 : 1);
    return { x: vw / 2, y: r.top + r.height * 0.5 + h * 0.5, h, pose: v < 0.5 ? "wave" : "idle", rotY: 0, under: true };
  });

  return (
    <section ref={ref} className="relative overflow-hidden bg-white px-page">
      <GridLines />
      <div className="relative flex min-h-[115vh] flex-col pb-8 pt-[10vh]">
        <FadeUp className="max-w-[33rem] t-text md:ml-[6%]">
          Looking good is the starting line. What matters is what happens after launch: real users, real data and real
          payments moving through it without a hiccup, on day one and every day after.
        </FadeUp>

        <div className="relative flex flex-1 items-center justify-center py-[10vh]">
          <div ref={headingRef}>
            <RevealText
              as="h2"
              text="Full-Stack Developer."
              className="relative z-0 text-center text-[clamp(3rem,9.4vw,12rem)] font-medium leading-[0.9] tracking-[-0.05em]"
            />
          </div>
        </div>

        <ul className="relative z-20 flex flex-col items-end gap-4 self-end text-right t-text lg:absolute lg:bottom-[15vh] lg:right-0">
          {offerings.map((o, i) => (
            <FadeUp as="li" key={o.title} delay={i * 0.08}>
              {o.title}
              <br />
              <span className="font-medium text-ink/70">{o.sub}</span>
            </FadeUp>
          ))}
        </ul>
      </div>
    </section>
  );
}
