import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";

/** Rows of projects with a floating screenshot that follows the cursor. */
export default function ProjectIndex({ items, numbered = true }) {
  const [hover, setHover] = useState(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 26, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 220, damping: 26, mass: 0.6 });

  return (
    <div
      className="relative"
      onMouseMove={(e) => {
        x.set(e.clientX);
        y.set(e.clientY);
      }}
    >
      <ul className="border-b border-ink/15">
        {items.map((p, i) => (
          <li key={p.slug} className="border-t border-ink/15">
            <Link
              to={`/work/${p.slug}`}
              onMouseEnter={() => setHover(p)}
              onMouseLeave={() => setHover(null)}
              className="group grid grid-cols-[auto_1fr_auto] items-baseline gap-x-4 py-5 md:grid-cols-[4rem_1fr_16rem_6rem_2rem] md:py-6"
            >
              <span className="font-mono text-xs text-ink/40">{numbered ? String(i + 1).padStart(2, "0") : ""}</span>
              <span className="text-[clamp(1.8rem,3.6vw,3.6rem)] font-medium leading-none tracking-[-0.035em] transition-transform duration-500 ease-[var(--ease-expo)] group-hover:translate-x-3">
                {p.name}
              </span>
              <span className="hidden t-text text-ink/60 md:block">{p.category}</span>
              <span className="font-mono text-sm text-ink/50">{p.year}</span>
              <span className="hidden text-xl transition-transform duration-500 group-hover:rotate-45 md:block">↗</span>
            </Link>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {hover && (
          <motion.div
            key="preview"
            className="pointer-events-none fixed left-0 top-0 z-40 hidden md:block"
            style={{ x: sx, y: sy }}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="w-[22rem] -translate-x-1/2 -translate-y-[115%] overflow-hidden shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)]">
              <AnimatePresence initial={false}>
                <motion.img
                  key={hover.slug}
                  src={hover.image}
                  alt=""
                  className="aspect-[1484/792] w-full object-cover object-top"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                />
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
