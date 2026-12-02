import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import Header from "./components/layout/Header";
import Preloader from "./components/layout/Preloader";
import Home from "./pages/Home";
import { initLenis, scrollTo } from "./lib/scroll";

const Work = lazy(() => import("./pages/Work"));
const WorkDetail = lazy(() => import("./pages/WorkDetail"));
const Services = lazy(() => import("./pages/Services"));
const About = lazy(() => import("./pages/About"));
const Playground = lazy(() => import("./pages/Playground"));
const Faq = lazy(() => import("./pages/Faq"));
const Contact = lazy(() => import("./pages/Contact"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Stage = lazy(() => import("./components/character/Stage"));

const TITLES = {
  "/": "Ghanashyam Aryal — Full-Stack Developer",
  "/work": "Work — Ghanashyam Aryal",
  "/services": "Services — Ghanashyam Aryal",
  "/about": "About — Ghanashyam Aryal",
  "/playground": "Playground — Ghanashyam Aryal",
  "/faq": "FAQ — Ghanashyam Aryal",
  "/contact": "Contact — Ghanashyam Aryal",
};

export default function App() {
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const finishLoading = useCallback(() => setLoading(false), []);

  useEffect(() => {
    initLenis();
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
  }, []);

  useEffect(() => {
    if (TITLES[location.pathname]) document.title = TITLES[location.pathname];
  }, [location.pathname]);

  // Jump to #anchors once the new page has rendered.
  useEffect(() => {
    if (!location.hash) return undefined;
    const id = decodeURIComponent(location.hash.slice(1));
    const timer = setTimeout(() => {
      const el = document.getElementById(id);
      if (el) scrollTo(el, { offset: -10 });
    }, 700);
    return () => clearTimeout(timer);
  }, [location.pathname, location.hash]);

  return (
    <>
      {loading && <Preloader onDone={finishLoading} />}
      <Header />
      <Suspense fallback={null}>
        <Stage />
      </Suspense>
      <Suspense fallback={<div className="h-screen" />}>
        <AnimatePresence mode="wait" onExitComplete={() => scrollTo(0, { immediate: true })}>
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Home />} />
            <Route path="/work" element={<Work />} />
            <Route path="/work/:slug" element={<WorkDetail />} />
            <Route path="/services" element={<Services />} />
            <Route path="/about" element={<About />} />
            <Route path="/playground" element={<Playground />} />
            <Route path="/faq" element={<Faq />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AnimatePresence>
      </Suspense>
    </>
  );
}
