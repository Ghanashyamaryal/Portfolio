import { motion } from "framer-motion";
import { TbLock } from "react-icons/tb";

// Small looping illustrations for the "What's included" cards on /services.
const loop = (duration, delay = 0) => ({ duration, delay, repeat: Infinity, ease: "easeInOut" });
const Line = ({ w, c = "bg-white/20", className = "" }) => <span className={`block h-1.5 rounded-full ${c} ${className}`} style={{ width: w }} />;

function Browser() {
  return (
    <div className="h-full w-full overflow-hidden rounded-md bg-[#e9e9e9]">
      <div className="flex gap-1 bg-[#d7d7d7] px-2 py-1.5">
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-1.5 w-1.5 rounded-full bg-black/25" />
        ))}
      </div>
      <div className="space-y-2 p-3">
        <motion.div className="h-8 rounded bg-[#cfd6b1]" animate={{ width: ["40%", "70%", "40%"] }} transition={loop(4)} />
        <div className="grid grid-cols-3 gap-2">
          {[0, 1, 2].map((i) => (
            <motion.div key={i} className="h-10 rounded bg-white" animate={{ opacity: [0.5, 1, 0.5] }} transition={loop(2.4, i * 0.3)} />
          ))}
        </div>
        <Line w="80%" c="bg-black/15" />
        <Line w="55%" c="bg-black/15" />
      </div>
    </div>
  );
}

function Code({ json = false }) {
  const lines = json
    ? ['{ "rooms": 3,', '  "plot": "12x10m",', '  "garage": true,', '  "style": "modern" }']
    : ["// api/bookings/route.ts", "export async function POST(req) {", "  const data = schema.parse(await req.json());", "  return db.booking.create({ data });", "}"];
  return (
    <div className="h-full w-full space-y-1.5 overflow-hidden p-3 font-mono text-[10px] leading-relaxed text-white/70">
      {lines.map((l, i) => (
        <motion.p
          key={l}
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: [0, 1, 1, 0], x: [-6, 0, 0, 0] }}
          transition={{ duration: 5, times: [0, 0.15, 0.85, 1], delay: i * 0.25, repeat: Infinity }}
          className={i === 0 && !json ? "text-white/35" : ""}
        >
          {l}
        </motion.p>
      ))}
    </div>
  );
}

function Checkout() {
  return (
    <div className="mx-auto w-[78%] space-y-2 rounded-md bg-[#1d1d1f] p-3 text-[10px] text-white/70">
      <div className="flex justify-between">
        <span>Deposit · Sat 14:00</span>
        <span>$50.00</span>
      </div>
      <div className="flex justify-between text-white/40">
        <span>Fee</span>
        <span>$0.00</span>
      </div>
      <div className="flex justify-between border-t border-white/10 pt-2 text-white">
        <span>Total</span>
        <span>$50.00</span>
      </div>
      <motion.div className="rounded bg-sage py-1.5 text-center font-bold text-ink" animate={{ scale: [1, 0.97, 1] }} transition={loop(2.2)}>
        Pay now
      </motion.div>
    </div>
  );
}

function Cms() {
  return (
    <div className="grid h-full w-full grid-cols-[30%_1fr] gap-2 p-3">
      <div className="space-y-2 rounded bg-white/5 p-2">
        {[60, 80, 50, 70].map((w, i) => (
          <Line key={i} w={`${w}%`} c={i === 1 ? "bg-sage" : "bg-white/20"} />
        ))}
      </div>
      <div className="space-y-2 rounded bg-white/5 p-2">
        <motion.div className="h-6 rounded bg-white/15" animate={{ opacity: [0.4, 1, 0.4] }} transition={loop(2)} />
        <Line w="90%" />
        <Line w="70%" />
        <motion.span className="mt-2 inline-block rounded bg-sage px-2 py-0.5 text-[9px] font-bold text-ink" animate={{ opacity: [0, 1, 1, 0] }} transition={loop(3)}>
          Published
        </motion.span>
      </div>
    </div>
  );
}

function Score() {
  return (
    <div className="grid h-full w-full place-items-center">
      <div className="relative grid h-24 w-24 place-items-center">
        <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
          <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
          <motion.circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke="#dde4c3"
            strokeWidth="8"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: [0, 1, 1] }}
            transition={{ duration: 3, times: [0, 0.6, 1], repeat: Infinity }}
          />
        </svg>
        <span className="text-2xl font-medium text-white">100</span>
      </div>
      <span className="-mt-4 font-mono text-[9px] uppercase tracking-widest text-white/50">Performance · LCP 0.9s</span>
    </div>
  );
}

function Table() {
  return (
    <div className="h-full w-full space-y-1.5 p-3">
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.div
          key={i}
          className={`grid grid-cols-[1fr_1fr_40px] gap-2 rounded px-2 py-1.5 ${i === 0 ? "bg-white/10" : "bg-white/[0.04]"}`}
          animate={i === 0 ? {} : { opacity: [0.4, 1, 0.4] }}
          transition={loop(3, i * 0.2)}
        >
          <Line w="80%" />
          <Line w="60%" />
          <span className={`h-1.5 w-full rounded-full ${i % 2 ? "bg-sage/70" : "bg-white/20"}`} />
        </motion.div>
      ))}
    </div>
  );
}

function Phone({ children }) {
  return (
    <div className="mx-auto h-full max-h-40 w-24 rounded-[14px] border-[3px] border-[#2a2a2e] bg-[#f4f2ec] p-2">
      <div className="mx-auto mb-2 h-1 w-6 rounded-full bg-black/20" />
      {children}
    </div>
  );
}

function PhoneApp() {
  return (
    <Phone>
      <div className="space-y-1.5">
        <motion.div className="h-10 rounded bg-[#cfd6b1]" animate={{ opacity: [0.6, 1, 0.6] }} transition={loop(2.5)} />
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-1.5">
            <span className="h-4 w-4 rounded-full bg-black/15" />
            <span className="h-1.5 flex-1 rounded-full bg-black/15" />
          </div>
        ))}
      </div>
    </Phone>
  );
}

function Login() {
  return (
    <Phone>
      <div className="space-y-1.5 pt-2">
        <div className="h-4 rounded border border-black/15 bg-white" />
        <div className="h-4 rounded border border-black/15 bg-white" />
        <motion.div className="h-4 rounded bg-ink" animate={{ scale: [1, 0.95, 1] }} transition={loop(1.8)} />
        <p className="pt-1 text-center text-[7px] text-black/40">Welcome back</p>
      </div>
    </Phone>
  );
}

function Notify() {
  return (
    <div className="w-[82%] space-y-2">
      {["Your booking is tomorrow, 2pm", "New event near you: sunrise yoga", "Deposit received"].map((t, i) => (
        <motion.div
          key={t}
          className="flex items-center gap-2 rounded-lg bg-white/10 p-2 text-[10px] text-white/80 backdrop-blur"
          animate={{ y: [12, 0, 0, -6], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 4.5, times: [0, 0.15, 0.85, 1], delay: i * 0.5, repeat: Infinity }}
        >
          <span className="h-4 w-4 shrink-0 rounded bg-sage" />
          {t}
        </motion.div>
      ))}
    </div>
  );
}

function Calendar() {
  return (
    <div className="grid w-[80%] grid-cols-7 gap-1">
      {Array.from({ length: 28 }, (_, i) => (
        <motion.span
          key={i}
          className={`aspect-square rounded-sm ${[9, 10, 17, 22].includes(i) ? "bg-sage" : "bg-white/10"}`}
          animate={[9, 17].includes(i) ? { opacity: [0.4, 1, 0.4] } : {}}
          transition={loop(2, i * 0.05)}
        />
      ))}
    </div>
  );
}

function Sync() {
  return (
    <div className="flex w-[84%] items-center justify-between">
      <div className="h-16 w-10 rounded-md border-2 border-white/30" />
      <div className="relative mx-2 h-px flex-1 bg-white/20">
        <motion.span className="absolute -top-1 h-2 w-2 rounded-full bg-sage" animate={{ left: ["0%", "100%"] }} transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }} />
        <motion.span className="absolute -top-1 h-2 w-2 rounded-full bg-white/60" animate={{ left: ["100%", "0%"] }} transition={{ duration: 1.6, repeat: Infinity, ease: "linear", delay: 0.8 }} />
      </div>
      <div className="h-12 w-16 rounded-md border-2 border-white/30" />
    </div>
  );
}

function Store() {
  return (
    <div className="w-[80%] space-y-2 text-[10px] text-white/80">
      {["Screenshots", "Privacy labels", "Review notes", "Release"].map((t, i) => (
        <motion.div key={t} className="flex items-center gap-2" animate={{ opacity: [0.3, 1] }} transition={{ duration: 0.4, delay: 0.4 + i * 0.5, repeat: Infinity, repeatDelay: 2.5 }}>
          <span className="grid h-4 w-4 place-items-center rounded-full bg-sage text-[8px] text-ink">✓</span>
          {t}
        </motion.div>
      ))}
    </div>
  );
}

function Chat() {
  return (
    <div className="w-[84%] space-y-2 text-[10px]">
      <motion.p className="ml-auto w-fit rounded-lg rounded-br-sm bg-sage px-2 py-1 text-ink" animate={{ opacity: [0, 1, 1, 0] }} transition={{ duration: 5, times: [0, 0.1, 0.9, 1], repeat: Infinity }}>
        Three bedrooms, small garden?
      </motion.p>
      <motion.p className="w-fit rounded-lg rounded-bl-sm bg-white/10 px-2 py-1 text-white/80" animate={{ opacity: [0, 0, 1, 1, 0] }} transition={{ duration: 5, times: [0, 0.3, 0.4, 0.9, 1], repeat: Infinity }}>
        Here are two layouts that fit your plot.
      </motion.p>
      <motion.span className="flex gap-1" animate={{ opacity: [1, 0, 0, 0, 1] }} transition={{ duration: 5, times: [0, 0.3, 0.5, 0.95, 1], repeat: Infinity }}>
        {[0, 1, 2].map((i) => (
          <motion.span key={i} className="h-1.5 w-1.5 rounded-full bg-white/50" animate={{ y: [0, -3, 0] }} transition={loop(0.8, i * 0.15)} />
        ))}
      </motion.span>
    </div>
  );
}

function Wave() {
  return (
    <div className="flex h-16 items-center gap-1">
      {Array.from({ length: 22 }, (_, i) => (
        <motion.span key={i} className="w-1 rounded-full bg-sage" animate={{ height: [6, 10 + ((i * 37) % 44), 6] }} transition={loop(0.9 + (i % 5) * 0.12, i * 0.04)} />
      ))}
    </div>
  );
}

function Plan() {
  return (
    <svg viewBox="0 0 160 110" className="h-full max-h-32 w-auto" fill="none" stroke="#dde4c3" strokeWidth="2">
      <motion.path d="M10 10h140v90H10zM70 10v50M10 60h90M100 60v40M70 35h-60" initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1] }} transition={{ duration: 3.5, times: [0, 0.7, 1], repeat: Infinity }} />
      <text x="22" y="30" fill="rgba(255,255,255,0.5)" stroke="none" fontSize="7" fontFamily="monospace">BED 1</text>
      <text x="22" y="85" fill="rgba(255,255,255,0.5)" stroke="none" fontSize="7" fontFamily="monospace">LIVING</text>
      <text x="110" y="85" fill="rgba(255,255,255,0.5)" stroke="none" fontSize="7" fontFamily="monospace">GARAGE</text>
    </svg>
  );
}

function Search() {
  return (
    <div className="w-[84%] space-y-2">
      <div className="flex items-center gap-2 rounded-full border border-white/20 px-3 py-1.5 text-[10px] text-white/70">
        <span>⌕</span>
        <motion.span animate={{ opacity: [0.4, 1, 0.4] }} transition={loop(2)}>
          calm studio near the beach
        </motion.span>
      </div>
      {[90, 70, 80].map((w, i) => (
        <motion.div key={i} className="space-y-1 rounded bg-white/5 p-2" animate={{ x: [8, 0], opacity: [0, 1] }} transition={{ duration: 0.5, delay: i * 0.3, repeat: Infinity, repeatDelay: 2.6 }}>
          <Line w={`${w}%`} c={i === 0 ? "bg-sage/80" : "bg-white/25"} />
          <Line w="50%" c="bg-white/10" />
        </motion.div>
      ))}
    </div>
  );
}

function Bars() {
  return (
    <div className="flex h-24 w-[80%] items-end gap-2">
      {[40, 65, 50, 85, 60, 95, 70].map((h, i) => (
        <motion.span key={i} className={`flex-1 rounded-t ${i === 5 ? "bg-sage" : "bg-white/20"}`} animate={{ height: [`${h * 0.3}%`, `${h}%`, `${h * 0.3}%`] }} transition={loop(3, i * 0.1)} />
      ))}
    </div>
  );
}

function Servers() {
  return (
    <div className="w-[70%] space-y-2">
      {["api", "worker", "db"].map((n, i) => (
        <div key={n} className="flex items-center justify-between rounded bg-white/[0.06] px-3 py-2 font-mono text-[10px] text-white/70">
          {n}
          <motion.span className="h-2 w-2 rounded-full bg-[#7ee2a8]" animate={{ opacity: [1, 0.3, 1] }} transition={loop(1.4, i * 0.3)} />
        </div>
      ))}
    </div>
  );
}

function Pipeline() {
  return (
    <div className="flex w-[88%] items-center justify-between font-mono text-[9px] text-white/60">
      {["push", "test", "build", "deploy"].map((s, i) => (
        <div key={s} className="flex flex-1 items-center">
          <motion.span
            className="grid h-7 w-7 place-items-center rounded-full border border-white/25"
            animate={{ backgroundColor: ["rgba(221,228,195,0)", "rgba(221,228,195,1)", "rgba(221,228,195,1)"], color: ["#aaa", "#0f0f0f", "#0f0f0f"] }}
            transition={{ duration: 0.4, delay: i * 0.6, repeat: Infinity, repeatDelay: 2.4 - 0.4 }}
          >
            ✓
          </motion.span>
          {i < 3 && <span className="mx-1 h-px flex-1 bg-white/20" />}
          <span className="sr-only">{s}</span>
        </div>
      ))}
    </div>
  );
}

function Domain() {
  return (
    <div className="w-[84%] rounded-md bg-[#e9e9e9] p-2">
      <div className="flex items-center gap-2 rounded bg-white px-2 py-1 font-mono text-[10px] text-black/60">
        <motion.span animate={{ color: ["#999999", "#2bb673"] }} transition={{ duration: 1, repeat: Infinity, repeatType: "reverse" }}>
          <TbLock />
        </motion.span>
        https://your-product.com
      </div>
    </div>
  );
}

function Uptime() {
  return (
    <div className="w-[86%]">
      <div className="flex gap-[3px]">
        {Array.from({ length: 30 }, (_, i) => (
          <span key={i} className={`h-8 flex-1 rounded-sm ${i === 17 ? "bg-[#f2c94c]" : "bg-[#7ee2a8]/80"}`} />
        ))}
      </div>
      <p className="mt-2 font-mono text-[9px] uppercase tracking-widest text-white/50">99.98% uptime · 30 days</p>
    </div>
  );
}

const KINDS = {
  browser: Browser,
  code: () => <Code />,
  json: () => <Code json />,
  checkout: Checkout,
  cms: Cms,
  score: Score,
  table: Table,
  phone: PhoneApp,
  login: Login,
  notify: Notify,
  calendar: Calendar,
  sync: Sync,
  store: Store,
  chat: Chat,
  wave: Wave,
  plan: Plan,
  search: Search,
  bars: Bars,
  servers: Servers,
  pipeline: Pipeline,
  domain: Domain,
  uptime: Uptime,
};

export default function Mockup({ kind }) {
  const Kind = KINDS[kind] || Browser;
  return (
    <div className="grid aspect-[4/3] w-full place-items-center overflow-hidden rounded-md bg-[#191919]">
      <Kind />
    </div>
  );
}
