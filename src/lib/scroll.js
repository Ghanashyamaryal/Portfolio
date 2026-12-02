import Lenis from "lenis";

let lenis = null;

export function initLenis() {
  if (lenis || typeof window === "undefined") return lenis;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 1 });
  const raf = (time) => {
    lenis.raf(time);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
  return lenis;
}

export const getLenis = () => lenis;

/** Scroll to a y position or an element. */
export function scrollTo(target, { immediate = false, offset = 0, duration } = {}) {
  if (lenis) {
    lenis.scrollTo(target, { immediate, offset, duration, force: true });
    return;
  }
  const top =
    typeof target === "number"
      ? target
      : target instanceof Element
        ? target.getBoundingClientRect().top + window.scrollY + offset
        : 0;
  window.scrollTo({ top, behavior: immediate ? "auto" : "smooth" });
}

export function lockScroll(locked) {
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
  }
  document.documentElement.style.overflow = locked ? "hidden" : "";
}
