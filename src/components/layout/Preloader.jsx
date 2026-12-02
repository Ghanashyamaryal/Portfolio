import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import site from "../../data/site";
import { Sky } from "../ui/Sky";
import { lockScroll } from "../../lib/scroll";

const DURATION = 1900;

export default function Preloader({ onDone }) {
  const [count, setCount] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    lockScroll(true);
    let ready = false;
    let frame = 0;
    let doneTimer = 0;
    const loaded = new Promise((resolve) => {
      if (document.readyState === "complete") resolve();
      else window.addEventListener("load", resolve, { once: true });
    });
    Promise.race([
      Promise.all([document.fonts ? document.fonts.ready : null, loaded]),
      new Promise((r) => setTimeout(r, 4500)),
    ]).then(() => {
      ready = true;
    });

    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / DURATION);
      let value = Math.round((1 - Math.pow(1 - t, 3)) * 100);
      if (!ready) value = Math.min(value, 94);
      setCount(value);
      if (value >= 100) {
        setLeaving(true);
        doneTimer = setTimeout(() => {
          lockScroll(false);
          onDone();
        }, 950);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(doneTimer);
      lockScroll(false);
    };
  }, [onDone]);

  return (
    <motion.div
      role="status"
      aria-label="Loading"
      className="fixed inset-0 z-[100] overflow-hidden"
      animate={{ opacity: leaving ? 0 : 1, scale: leaving ? 1.04 : 1 }}
      transition={{ duration: 0.95, ease: [0.65, 0, 0.2, 1] }}
      style={{ pointerEvents: leaving ? "none" : "auto" }}
    >
      <Sky mode="day" />
      <div className="absolute inset-0 bg-white/30" />
      <div className="absolute bottom-5 left-5 t-meta text-ink/80 md:bottom-8 md:left-8">
        {site.name} · {site.role}
      </div>
      <div className="absolute bottom-4 right-5 font-mono text-[clamp(1.6rem,2.3vw,2.5rem)] font-bold tabular-nums leading-none text-ink md:bottom-7 md:right-8">
        {String(count).padStart(3, "0")}
      </div>
    </motion.div>
  );
}
