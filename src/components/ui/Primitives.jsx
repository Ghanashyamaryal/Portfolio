import { useEffect, useId, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import tech from "../../data/tech";
import site from "../../data/site";

/* ---------- Logo: a "GA" monogram cut along one slope ----------
   The G and the A's front leg (a code slash) take the text colour; the A's back leg
   carries the aurora gradient. `mono` draws everything in the text colour. */
export function Logo({ className = "", title = site.name, style, mono = false }) {
  const gradient = useId();
  return (
    <svg viewBox="0 0 50.4 40" className={className} style={style} role="img" aria-label={title}>
      {!mono && (
        <defs>
          <linearGradient id={gradient} gradientUnits="userSpaceOnUse" x1="38" y1="7" x2="48" y2="37">
            <stop offset="0" stopColor="#4a4dff" />
            <stop offset="0.5" stopColor="#1f9bff" />
            <stop offset="1" stopColor="#10d9ae" />
          </linearGradient>
        </defs>
      )}
      <g fill="currentColor">
        <path d="M30.23 9.32A17 17 0 1 0 21.17 36.48L23.9 28.31A10.8 10.8 0 1 1 23.53 11.4H29.53Z" />
        <path d="M17 18.6H27.13L25.2 24.4H17Z" />
        <path d="M22.6 37L33.93 3H40.33L29 37Z" />
      </g>
      <path d="M40.4 7L50.4 37H44L37.2 16.6Z" fill={mono ? "currentColor" : `url(#${gradient})`} />
    </svg>
  );
}

/* ---------- The faint vertical column lines behind white sections ---------- */
const COLUMNS = ["7.5%", "26%", "44.5%", "63%", "81.5%"];
export function GridLines({ dark = false, className = "" }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
      {COLUMNS.map((left) => (
        <span
          key={left}
          className="absolute top-0 bottom-0 w-px"
          style={{ left, background: dark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.055)" }}
        />
      ))}
    </div>
  );
}

/* ---------- Infinite marquee ---------- */
export function Marquee({ children, duration = 30, reverse = false, className = "", pauseOnHover = false, gap = "3rem" }) {
  return (
    <div className={`marquee flex overflow-hidden ${className}`}>
      <div
        className="marquee-track flex shrink-0 items-center"
        data-pause={pauseOnHover}
        style={{ "--marquee-duration": `${duration}s`, "--marquee-direction": reverse ? "reverse" : "normal", gap }}
      >
        <div className="flex shrink-0 items-center" style={{ gap, paddingRight: gap }}>
          {children}
        </div>
        <div className="flex shrink-0 items-center" style={{ gap, paddingRight: gap }} aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}

/* ---------- Words that rise out of a mask when they enter the viewport ---------- */
export function RevealText({ text, as = "span", className = "", delay = 0, stagger = 0.06, once = true }) {
  const Tag = motion[as] || motion.span;
  const lines = String(text).split("\n");
  let index = 0;
  return (
    <Tag className={className} initial="hidden" whileInView="show" viewport={{ once, margin: "-10% 0px" }}>
      {lines.map((line, li) => (
        <span key={li} className="block">
          {line.split(" ").map((word, wi) => {
            const i = index++;
            return (
              <span key={wi} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                <motion.span
                  className="inline-block"
                  variants={{
                    hidden: { y: "105%" },
                    show: { y: "0%", transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: delay + i * stagger } },
                  }}
                >
                  {word}
                  {wi < line.split(" ").length - 1 ? " " : ""}
                </motion.span>
              </span>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}

export function FadeUp({ children, delay = 0, className = "", y = 24, as = "div" }) {
  const Tag = motion[as] || motion.div;
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay }}
    >
      {children}
    </Tag>
  );
}

/* ---------- Live clock in Kathmandu ---------- */
export function LocalTime({ className = "" }) {
  const format = () =>
    new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: site.timezone }).format(new Date());
  const [time, setTime] = useState(format);
  useEffect(() => {
    const id = setInterval(() => setTime(format()), 15000);
    return () => clearInterval(id);
  }, []);
  return <span className={className}>{time}</span>;
}

/* ---------- Tech chip with brand icon ---------- */
export function TechTag({ name, className = "", dark = false }) {
  const entry = tech[name];
  const Icon = entry?.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap ${className}`}>
      {Icon ? (
        <Icon aria-hidden="true" style={{ color: dark && entry.color === "#000000" ? "#fff" : entry.color }} className="h-[1em] w-[1em]" />
      ) : (
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current opacity-60" />
      )}
      {name}
    </span>
  );
}

/* ---------- Browser window frame for screenshots ---------- */
export function BrowserFrame({ src, alt, url, className = "", children }) {
  return (
    <div className={`overflow-hidden rounded-[10px] bg-[#e9e9e9] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.35)] ${className}`}>
      <div className="flex items-center gap-1.5 px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        {url && (
          <span className="ml-3 truncate rounded-md bg-white/80 px-3 py-0.5 font-mono text-[10px] text-black/50">
            {url.replace(/^https?:\/\//, "").replace(/\/$/, "")}
          </span>
        )}
      </div>
      <div className="relative aspect-[1484/792] overflow-hidden bg-black/5">
        {children || <img src={src} alt={alt} className="h-full w-full object-cover object-top" loading="lazy" />}
      </div>
    </div>
  );
}

/* ---------- Arrow link / button ---------- */
export function ArrowLink({ to, href, children, className = "", dark = false }) {
  const inner = (
    <>
      <span>{children}</span>
      <span
        className={`grid h-7 w-7 place-items-center transition-transform duration-500 ease-[var(--ease-expo)] group-hover:rotate-45 ${dark ? "bg-white text-ink" : "bg-ink text-white"}`}
      >
        ↗
      </span>
    </>
  );
  const cls = `group inline-flex items-center gap-3 bg-sage py-1.5 pl-4 pr-1.5 t-text text-ink ${className}`;
  if (href)
    return (
      <a href={href} className={cls} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
        {inner}
      </a>
    );
  return (
    <Link to={to} className={cls}>
      {inner}
    </Link>
  );
}

export function Meta({ children, className = "" }) {
  return <span className={`t-meta ${className}`}>{children}</span>;
}
