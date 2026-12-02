import { useRef } from "react";
import { Link } from "react-router-dom";
import { useStation } from "../../lib/stage";
import site from "../../data/site";
import { Sky } from "../ui/Sky";
import { LocalTime, Logo, Meta } from "../ui/Primitives";
import { scrollTo } from "../../lib/scroll";

export default function Footer() {
  const ref = useRef(null);
  const cardRef = useRef(null);
  // Character sits on the top edge of the black card and waves goodbye.
  useStation(ref, ({ vw, vh }) => {
    const r = cardRef.current?.getBoundingClientRect();
    if (!r) return { visible: false };
    return { x: r.left + r.width * 0.8, y: r.top + 3, h: Math.min(vh * 0.36, 320) * (vw < 768 ? 0.7 : 1), pose: "sitWave", rotY: -0.2 };
  });
  return (
    <footer ref={ref} className="relative overflow-hidden px-3 pb-3 pt-[24vh] md:px-[2vw] md:pb-[2vw]">
      <Sky mode="day" />
      <div ref={cardRef} data-nav="light" className="grain relative z-10 overflow-hidden bg-black px-6 pb-8 pt-10 text-white md:px-[5vw] md:pb-[3vw] md:pt-[4.5vw]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[52%] -translate-y-1/2 select-none text-center font-mono text-[34vw] font-bold leading-none tracking-[-0.06em] text-[#151515]"
        >
          Hello
        </div>

        <div className="relative grid gap-10 md:grid-cols-[1.1fr_1fr] md:items-end">
          <div>
            <p className="t-text text-white/70">Still here? Let's talk.</p>
            <h2 className="mt-5 text-[clamp(2.8rem,6vw,6.5rem)] font-normal capitalize leading-[0.95] tracking-[-0.035em]">
              Got a project
              <br />
              in mind?
            </h2>
          </div>
          <div className="md:text-right">
            <p className="t-text text-white/70">Email me</p>
            <a
              href={`mailto:${site.email}`}
              className="mt-2 block break-all text-[clamp(1.2rem,2.7vw,3.1rem)] font-medium tracking-[-0.03em] transition-colors hover:text-sage sm:break-normal"
            >
              {site.email}
            </a>
            <p className="mt-3 t-text text-white/60">Replies within a day, usually sooner.</p>
          </div>
        </div>

        <div className="relative mt-12 grid grid-cols-2 gap-x-6 gap-y-10 border-t border-white/15 pt-6 md:mt-16 md:grid-cols-4">
          <div>
            <Meta className="text-white/55">Pages</Meta>
            <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 t-text">
              {site.footerPages.map((p) => (
                <li key={p.label}>
                  {p.href ? (
                    <a href={p.href} target="_blank" rel="noreferrer" className="hover:text-sage">
                      {p.label}
                    </a>
                  ) : (
                    <Link to={p.to} className="hover:text-sage">
                      {p.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <Meta className="text-white/55">Social</Meta>
            <ul className="mt-3 space-y-1.5 t-text">
              {site.socials.map((s) => (
                <li key={s.label}>
                  <a href={s.url} target="_blank" rel="noreferrer" className="hover:text-sage">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <Meta className="text-white/55">Local time</Meta>
            <p className="mt-3 t-text">
              <LocalTime /> in {site.country}
            </p>
            <p className="mt-1 t-text text-white/45">{site.gmtLabel}</p>
          </div>
          <div>
            <Meta className="text-white/55">Status</Meta>
            <p className="mt-3 flex items-center gap-2 t-text">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sage opacity-60" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-sage" />
              </span>
              {site.status}
            </p>
          </div>
        </div>

        <div className="relative mt-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Logo className="h-7 w-9" />
            <span className="t-text text-white/70">
              © {site.year} {site.name}
            </span>
          </div>
          <button type="button" onClick={() => scrollTo(0)} className="t-text hover:text-sage">
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
