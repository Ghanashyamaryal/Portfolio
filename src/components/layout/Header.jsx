import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import site from "../../data/site";
import { Logo } from "../ui/Primitives";
import { setSound } from "../../lib/sound";

function EqBars({ on }) {
  return (
    <svg viewBox="0 0 20 14" className="h-3.5 w-5" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={i * 5 + 0.5}
          y="0"
          width="2.6"
          height="14"
          rx="1"
          fill="currentColor"
          style={{
            transformBox: "fill-box",
            transformOrigin: "50% 100%",
            transform: on ? undefined : `scaleY(${[0.35, 0.7, 0.5, 0.25][i]})`,
            animation: on ? `eq ${0.5 + i * 0.13}s ease-in-out ${i * 0.07}s infinite alternate` : "none",
            transition: "transform .4s",
          }}
        />
      ))}
      <style>{"@keyframes eq{from{transform:scaleY(.15)}to{transform:scaleY(1)}}"}</style>
    </svg>
  );
}

function MenuPanel({ onClose }) {
  return (
    <>
      <motion.button
        aria-label="Close menu"
        className="fixed inset-0 z-[54] cursor-default bg-black/0"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />
      <motion.nav
        aria-label="Main"
        initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
        animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
        exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
        transition={{ duration: 0.75, ease: [0.65, 0, 0.2, 1] }}
        className="fixed right-[18px] top-[62px] z-[55] w-[calc(100vw-36px)] max-w-[24rem] bg-[#111] px-6 pb-6 pt-2 text-white shadow-[0_18px_50px_rgba(17,17,17,0.18)] md:right-[46px] md:top-[84px]"
      >
        <Link to="/" onClick={onClose} className="flex items-center gap-2.5 pt-3 text-base font-medium tracking-[-0.03em]">
          <Logo className="h-6 w-7" />
          {site.wordmark}
        </Link>
        <ul className="mt-6">
          {site.nav.map((item, i) => (
            <li key={item.to} className="border-t border-white/20">
              <NavLink to={item.to} end={item.to === "/"} onClick={onClose} className="group flex py-3">
                {({ isActive }) => (
                  <motion.span
                    initial={{ y: 18, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.18 + i * 0.05, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className={`t-head inline-block uppercase transition-transform duration-500 ease-[var(--ease-swift)] group-hover:translate-x-2 ${isActive ? "line-through decoration-2" : ""}`}
                  >
                    {item.label}
                  </motion.span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="border-t border-white/20 pt-5">
          <a href={`mailto:${site.email}`} className="link-u t-text">
            {site.email}
          </a>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 t-text">
            {site.socials.map((s) => (
              <a key={s.label} href={s.url} target="_blank" rel="noreferrer" className="hover:text-sage">
                {s.label}
              </a>
            ))}
            <Link to="/contact" onClick={onClose} className="ml-auto hover:text-sage">
              say hi
            </Link>
          </div>
        </div>
      </motion.nav>
    </>
  );
}

const isLightAt = (x) => {
  const stack = document.elementsFromPoint(x, 40);
  const under = stack.find((el) => !el.closest("header") && el.closest("[data-nav]"));
  return under ? under.closest("[data-nav]").dataset.nav === "light" : false;
};

// Sections on dark backgrounds carry data-nav="light". The header checks what's under its left,
// middle and right parts separately, since a turning page can be halfway across it.
function useHeaderTone() {
  const [tone, setTone] = useState({ left: false, center: false, right: false });
  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const w = window.innerWidth;
      const next = { left: isLightAt(44), center: isLightAt(w / 2), right: isLightAt(w - 60) };
      setTone((t) => (t.left === next.left && t.center === next.center && t.right === next.right ? t : next));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const id = setInterval(schedule, 600);
    schedule();
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      clearInterval(id);
      cancelAnimationFrame(frame);
    };
  }, []);
  return tone;
}

const inkFor = (light) => `transition-colors duration-500 ${light ? "text-white" : "text-ink"}`;

export default function Header() {
  const [open, setOpen] = useState(false);
  const [sound, setSoundOn] = useState(false);
  const location = useLocation();
  const tone = useHeaderTone();

  useEffect(() => setOpen(false), [location.pathname]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleSound = async () => {
    const next = !sound;
    const ok = await setSound(next);
    if (ok) setSoundOn(next);
  };

  return (
    <>
      <header
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex items-start justify-between px-[18px] pt-[16px] md:px-[22px] md:pt-[20px]"
      >
        <Link to="/" className={`pointer-events-auto ${inkFor(tone.left)}`} aria-label={`${site.name}, home`}>
          <Logo className="h-8 w-10 md:h-9 md:w-11" />
        </Link>
        <Link
          to="/"
          className={`pointer-events-auto absolute left-1/2 top-[20px] -translate-x-1/2 whitespace-nowrap text-[1.05rem] font-medium tracking-[-0.03em] md:top-[26px] md:text-[1.25rem] ${inkFor(tone.center)}`}
        >
          <span className="sm:hidden">{site.firstName}</span>
          <span className="hidden sm:inline">{site.wordmark}</span>
        </Link>
        <div className={`pointer-events-auto flex items-center gap-4 pt-1.5 md:gap-5 md:pt-2.5 ${inkFor(tone.right)}`}>
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={sound}
            aria-label={sound ? "Turn ambient sound off" : "Turn ambient sound on"}
            className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em]"
          >
            <span className="hidden sm:inline">Sound</span>
            <EqBars on={sound} />
          </button>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="text-[1.15rem] font-medium uppercase leading-none tracking-[-0.02em] md:text-[1.3rem]"
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </header>
      <AnimatePresence>{open && <MenuPanel onClose={() => setOpen(false)} />}</AnimatePresence>
    </>
  );
}
