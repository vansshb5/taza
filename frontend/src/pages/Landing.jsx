import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Check,
  X,
  Menu,
  ScanLine,
  Globe2,
  Languages,
  LineChart,
} from "lucide-react";
import { PRODUCE_GALLERY } from "../data/produceImages";
import { useAppContext } from "../context/AppContext";
import { dashboardPathForRole } from "../utils/roles";

const img = (name) => PRODUCE_GALLERY.find((p) => p.name === name)?.src;

const NAV = [
  { label: "Benefits", href: "#benefits" },
  { label: "Specifications", href: "#specs" },
  { label: "How-to", href: "#how-to" },
  { label: "Contact Us", href: "#contact" },
];

const BENEFITS = [
  {
    icon: ScanLine,
    title: "Inspect in seconds",
    body: "Upload photos and get a freshness read from our vision model, with the evidence behind every estimate.",
  },
  {
    icon: Globe2,
    title: "Trace every batch",
    body: "Follow produce from farm to shelf with a digital passport that keeps each stage of the chain in one place.",
  },
  {
    icon: Languages,
    title: "Speak your language",
    body: "English, Hindi and Marathi built in, so every team on the chain reads the same insight.",
  },
  {
    icon: LineChart,
    title: "Act before it spoils",
    body: "Get a clear next step for each batch: sell, discount, move or process, ranked by urgency.",
  },
];

const BIG_PICTURE = [
  "Spot risk early: see which batches need attention today.",
  "Get everyone on the same page: one view for farmers, mandis and retailers.",
  "Make better calls: recommendations grounded in shelf life and market demand.",
  "Your whole inventory at a glance: freshness, risk and value at stake.",
];

const COMPARE = {
  cols: ["Taza", "Manual checks", "Spreadsheets"],
  rows: [
    [true, true, false, "Photo-based freshness score"],
    [true, false, false, "Shelf-life estimate with evidence"],
    [true, false, false, "Ranked action per batch"],
    [true, false, true, "Batch-level traceability"],
    [true, true, true, "Works for mixed produce"],
    [true, false, false, "Multi-language interface"],
  ],
};

const STEPS = [
  { n: "01", title: "Add a batch", body: "Record the produce, quantity, origin and harvest date in a minute." },
  { n: "02", title: "Inspect with photos", body: "Upload images and storage conditions to get freshness and shelf life." },
  { n: "03", title: "Act on the advice", body: "Follow the recommended action and cut avoidable waste." },
];

function Pill({ to, href, children, variant = "dark", className = "" }) {
  const styles =
    variant === "dark"
      ? "bg-brand-700 hover:bg-brand-900 text-white"
      : "bg-lime hover:bg-[#d3e0b0] text-ink";
  const cls = `inline-flex items-center justify-center gap-1.5 rounded-full font-semibold text-sm transition-colors ${styles} ${className}`;
  return to ? (
    <Link to={to} className={cls}>{children}</Link>
  ) : (
    <a href={href} className={cls}>{children}</a>
  );
}

const Eyebrow = ({ children, center }) => (
  <p className={`font-mono text-xs text-brand-700 ${center ? "text-center" : ""}`}>{children}</p>
);

/* Decorative range-bar chart used inside the hero device (echoes the design). */
function RangeBars() {
  const bars = [
    [8, 30], [14, 34], [20, 36], [18, 40], [30, 52], [36, 58], [28, 52], [44, 66],
    [40, 62], [52, 74], [46, 70], [60, 80], [56, 78], [66, 88], [62, 84], [74, 94],
  ];
  return (
    <svg viewBox="0 0 320 120" className="absolute inset-x-0 bottom-0 w-full h-[52%]" preserveAspectRatio="none" aria-hidden="true">
      {bars.map(([lo, hi], i) => {
        const x = 8 + i * 19.5;
        const y1 = 120 - hi;
        const y2 = 120 - lo;
        return (
          <g key={i}>
            <line x1={x} x2={x} y1={y1} y2={y2} stroke="#fff" strokeWidth="1" />
            <rect x={x - 3} y={y1 - 3} width="6" height="6" fill="#fff" rx="1" />
            <rect x={x - 3} y={y2 - 3} width="6" height="6" fill="#fff" rx="1" />
          </g>
        );
      })}
    </svg>
  );
}

export default function Landing() {
  const { isAuthenticated, role } = useAppContext();
  const [open, setOpen] = useState(false);
  const appPath = isAuthenticated ? dashboardPathForRole(role) : "/login";
  const appLabel = isAuthenticated ? "Open dashboard" : "Get started";

  return (
    <div className="bg-white text-ink">
      {/* NAV */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur">
        <div className="mx-auto max-w-[1280px] px-5 md:px-9 h-[84px] flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5" aria-label="Taza home">
            <img src="/favicon.jpg" alt="" className="w-9 h-9 rounded-full object-cover" />
            <span className="text-[28px] leading-none font-semibold tracking-tight">Taza</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="text-sm font-semibold hover:text-brand-700">
                {n.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Pill to={appPath} className="h-11 px-5">
              {appLabel} <ArrowUpRight size={14} />
            </Pill>
            <button
              type="button"
              className="md:hidden w-11 h-11 rounded-full flex items-center justify-center"
              onClick={() => setOpen((o) => !o)}
              aria-label="Toggle menu"
              aria-expanded={open}
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
        {open && (
          <nav className="md:hidden px-5 pb-5 flex flex-col gap-4 border-b border-border">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="text-sm font-semibold">
                {n.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main>
        {/* HERO */}
        <section className="mx-auto max-w-[1280px] px-5 md:px-9 pt-8 md:pt-14">
          <h1 className="font-display text-center text-[56px] leading-[0.95] sm:text-[96px] lg:text-[150px] lg:leading-[0.9] tracking-[-0.03em]">
            Waste less.
            <br className="sm:hidden" /> Sell fresher.
          </h1>

          <div className="relative mt-10 md:mt-20">
            <div className="absolute inset-x-0 bottom-0 h-[62%] rounded-[28px] bg-sage" />
            <div className="relative mx-auto w-[88%] sm:w-[72%] max-w-[860px] rounded-t-[28px] border-[10px] border-b-0 border-black bg-black shadow-pop overflow-hidden">
              <div className="relative aspect-[4/3] sm:aspect-[16/10] rounded-t-[18px] overflow-hidden bg-[#9fb0bd]">
                <img
                  src={img("Fruits")}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#5f7f98]/70 via-[#7e95a6]/45 to-transparent" />
                <div className="relative p-5 sm:p-8 text-white">
                  <p className="text-[10px] sm:text-xs opacity-80">Reports › Overview</p>
                  <div className="mt-4 sm:mt-6 flex items-end justify-between gap-3">
                    <div className="flex items-baseline gap-3 sm:gap-4">
                      <span className="font-display text-4xl sm:text-6xl leading-none">30%</span>
                      <span className="font-display text-sm sm:text-xl">Less avoidable waste</span>
                    </div>
                    <span className="hidden sm:inline rounded-full bg-white/20 px-4 py-1.5 text-xs">
                      All batches
                    </span>
                  </div>
                  <div className="mt-4 border-t border-white/40 flex justify-between pt-2 font-mono text-[9px] sm:text-[11px]">
                    <span>WEEK 1</span><span>WEEK 2</span><span>WEEK 3</span><span>WEEK 4</span>
                  </div>
                </div>
                <RangeBars />
              </div>
            </div>
          </div>
        </section>

        {/* ROLES (replaces "Trusted by") */}
        <section className="mx-auto max-w-[1280px] px-5 md:px-9 mt-12 md:mt-16">
          <p className="text-sm text-muted">Built for everyone on the chain:</p>
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-y-8 text-center text-[#9a9c95]">
            {["Farmers", "Aggregators", "Pack houses", "Mandis", "Cold chain", "Retailers"].map((r, i) => (
              <span
                key={r}
                className={`text-xl md:text-2xl font-semibold tracking-tight ${i % 3 === 1 ? "font-display font-normal" : ""}`}
              >
                {r}
              </span>
            ))}
          </div>
        </section>

        {/* BENEFITS */}
        <section id="benefits" className="mx-auto max-w-[1280px] px-5 md:px-9 mt-20 md:mt-28 scroll-mt-24">
          <hr className="border-border" />
          <div className="pt-16 md:pt-24">
            <Eyebrow>Benefits</Eyebrow>
            <h2 className="mt-8 font-display text-[44px] md:text-[56px] leading-[1.02]">
              Fresh insight,
              <br className="md:hidden" /> not more data.
            </h2>
            <p className="mt-8 text-muted max-w-md">
              Taza gives you clear answers about your produce, without the spreadsheet overload.
            </p>
          </div>

          <div className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
            {BENEFITS.map(({ icon: Icon, title, body }) => (
              <div key={title} className="border-t border-border pt-9">
                <Icon size={22} />
                <h3 className="mt-6 font-display text-xl">{title}</h3>
                <p className="mt-4 text-muted text-[15px] leading-relaxed">{body}</p>
              </div>
            ))}
          </div>

          <div className="mt-16 md:mt-24 grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {["Mango", "Tomato", "Orange", "Banana"].map((n) => (
              <div key={n} className="aspect-[3/4] rounded-[24px] md:rounded-[32px] overflow-hidden bg-brand-50">
                <img src={img(n)} alt={n} className="w-full h-full object-cover" loading="lazy" />
              </div>
            ))}
          </div>
        </section>

        {/* BIG PICTURE */}
        <section className="mx-auto max-w-[1280px] px-5 md:px-9 mt-24 md:mt-36">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-8">
            <div className="border-t border-border pt-16 lg:pt-24 order-2 lg:order-1">
              <h2 className="font-display text-[44px] md:text-[56px] leading-[1.02]">See the big picture</h2>
              <p className="mt-8 text-muted max-w-sm">
                Taza turns inspections into clear visuals that show exactly what is happening in each batch.
              </p>
              <ol className="mt-12 border-t border-border">
                {BIG_PICTURE.map((t, i) => (
                  <li key={t} className="flex gap-6 py-5 border-b border-border text-[15px]">
                    <span className="font-semibold text-muted w-6 shrink-0">0{i + 1}</span>
                    <span className="max-w-md">{t}</span>
                  </li>
                ))}
              </ol>
              <Pill to={appPath} variant="light" className="mt-12 h-11 px-5">Discover more</Pill>
            </div>
            <div className="order-1 lg:order-2 rounded-[28px] md:rounded-[32px] bg-sand min-h-[360px] lg:min-h-[640px] p-6 md:p-10 flex items-end justify-center gap-3">
              {["Apple", "Papaya", "Green Apple"].map((n, i) => (
                <div
                  key={n}
                  className="w-1/3 max-w-[200px] rounded-t-[999px] rounded-b-2xl overflow-hidden shadow-pop bg-white/40"
                  style={{ height: `${[62, 82, 48][i]}%`, minHeight: [180, 240, 140][i] }}
                >
                  <img src={img(n)} alt={n} className="w-full h-full object-cover" loading="lazy" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SPECS / COMPARE */}
        <section id="specs" className="mx-auto max-w-[1280px] px-5 md:px-9 mt-24 md:mt-36 scroll-mt-24">
          <hr className="border-ink/60" />
          <div className="pt-16 md:pt-24 text-center">
            <Eyebrow center>Specs</Eyebrow>
            <h2 className="mt-6 font-display text-[44px] md:text-[56px] leading-[1.02]">Why choose Taza?</h2>
            <p className="mt-8 mx-auto max-w-xl text-muted">
              You need a solution that keeps up with produce that can't wait. Taza is built around that.
            </p>
            <Pill to={appPath} variant="light" className="mt-8 h-11 px-6">Discover more</Pill>
          </div>

          <div className="mt-16 overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr>
                  {COMPARE.cols.map((c, i) => (
                    <th
                      key={c}
                      className={`h-[88px] text-center font-semibold border-b border-ink/60 ${
                        i === 0
                          ? "rounded-t-[28px] border border-border border-b-ink/60 text-2xl text-ink shadow-card"
                          : "text-xl text-muted"
                      }`}
                    >
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARE.rows.map(([a, b, c, label], r) => (
                  <tr key={label} className="border-b border-border">
                    {[a, b, c].map((ok, i) => (
                      <td
                        key={i}
                        className={`h-[74px] px-6 font-mono text-[13px] ${
                          i === 0 ? "border-x border-border shadow-card" : ""
                        } ${i > 0 && i < 2 ? "border-r border-border" : ""}`}
                      >
                        <span className="inline-flex items-center gap-3">
                          {ok ? <Check size={14} /> : <X size={14} />}
                          {label}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted">Comparison is a general illustration of approaches, not a benchmark.</p>
        </section>

        {/* APPROACH (replaces testimonial; no invented customer) */}
        <section className="mx-auto max-w-[1280px] px-5 md:px-9 mt-24 md:mt-32">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-8 items-stretch">
            <div className="rounded-[28px] md:rounded-[32px] overflow-hidden bg-brand-50 min-h-[320px] lg:min-h-[620px]">
              <img src={img("Blueberry")} alt="" className="w-full h-full object-cover" loading="lazy" />
            </div>
            <div className="border-t border-border pt-12 lg:pt-24 flex flex-col justify-center">
              <blockquote className="font-display text-[30px] md:text-[40px] leading-[1.08]">
                “We never invent a number. Every freshness score and shelf-life estimate comes from the
                photos and conditions you provide, and when something is missing, we say so.”
              </blockquote>
              <p className="mt-10 text-sm">How Taza works</p>
              <p className="font-mono text-xs text-brand-700 mt-1">Our principle</p>
            </div>
          </div>
        </section>

        {/* HOW TO */}
        <section id="how-to" className="mx-auto max-w-[1280px] px-5 md:px-9 mt-24 md:mt-32 scroll-mt-24">
          <hr className="border-border" />
          <div className="py-12 md:py-16 flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-[44px] md:text-[56px] leading-[1.02]">Map your success</h2>
            <Pill to={appPath} variant="light" className="h-11 px-5">Discover more</Pill>
          </div>
          <div className="grid gap-10 md:grid-cols-3 md:gap-6">
            {STEPS.map((s) => (
              <div key={s.n} className="border-t border-border pt-10">
                <p className="text-[64px] md:text-[80px] leading-none font-light text-[#8f918a]">{s.n}</p>
                <h3 className="mt-16 md:mt-24 font-display text-xl">{s.title}</h3>
                <p className="mt-4 text-muted max-w-xs leading-relaxed">{s.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-16 md:mt-24 rounded-[28px] md:rounded-[32px] bg-gradient-to-br from-brand-700 via-brand-500 to-sage p-4 md:p-6 grid grid-cols-3 gap-3 md:gap-5">
            {["Green Apple", "Papaya", "Orange"].map((n) => (
              <div key={n} className="aspect-[3/4] rounded-[20px] md:rounded-[28px] overflow-hidden">
                <img src={img(n)} alt={n} className="w-full h-full object-cover" loading="lazy" />
              </div>
            ))}
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className="mx-auto max-w-[1280px] px-5 md:px-9 mt-16 scroll-mt-24">
          <hr className="border-border" />
          <div className="py-24 md:py-36 text-center">
            <h2 className="font-display text-[44px] md:text-[64px] leading-[1.02]">Connect with us</h2>
            <p className="mt-8 mx-auto max-w-md text-muted">
              Start inspecting your produce today and turn shelf-life uncertainty into a clear plan.
            </p>
            <Pill to={appPath} className="mt-10 h-12 w-full max-w-[600px]">
              {appLabel} <ArrowUpRight size={14} />
            </Pill>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="mx-auto max-w-[1280px] px-5 md:px-9">
        <hr className="border-border" />
        <nav className="pt-12 flex flex-wrap gap-8 text-sm font-semibold">
          {NAV.slice(0, 3).map((n) => (
            <a key={n.href} href={n.href} className="hover:text-brand-700">{n.label}</a>
          ))}
        </nav>
        <div className="py-12 md:py-16 flex items-end justify-between gap-4 font-mono text-xs text-brand-700">
          <div className="flex items-end gap-6">
            <img src="/favicon.jpg" alt="" className="w-12 h-12 rounded-full object-cover" />
            <span>© Taza. {new Date().getFullYear()}</span>
          </div>
          <span>All Rights Reserved</span>
        </div>
      </footer>
    </div>
  );
}
