import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ContactModal, WhatsAppIcon, sendToWhatsApp } from "../components/ContactModal";
import { LANGS, Rich, useLang, useT } from "../i18n";

/** Public files live under the site's base path (e.g. /Spaceproduction-final/ on GitHub Pages). */
const asset = (path: string) => import.meta.env.BASE_URL + path.replace(/^\//, "");
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

const NAV = [
  { label: "Work", n: "01", href: "#work" },
  { label: "Reels", n: "02", href: "#reels" },
  { label: "Services", n: "03", href: "#services" },
  { label: "About", n: "04", href: "#about" },
];

// Brands with a logo file show the logo (tinted cream); the rest show their name as text.
// keepShape: logos with lettering knocked out of a filled shape go grey instead of flat cream.
const BRANDS: { name: string; logo?: string; size?: string; keepShape?: boolean }[] = [
  { name: "Xiaomi", logo: asset("/images/brands/xiaomi.svg"), size: "h-[44px] w-[44px]", keepShape: true },
  { name: "Honor", logo: asset("/images/brands/honor.svg"), size: "w-[112px]" },
  { name: "Infinix", logo: asset("/images/brands/infinix.svg"), size: "w-[112px]" },
  { name: "Itel", logo: asset("/images/brands/itel.svg"), size: "h-[42px]", keepShape: true },
  { name: "Samsung", logo: asset("/images/brands/samsung.svg"), size: "w-[124px]" },
  { name: "Kieslect", logo: asset("/images/brands/kieslect.webp"), size: "w-[124px]" },
  { name: "Soundpeats" },
  { name: "Riversong", logo: asset("/images/brands/riversong.png"), size: "w-[124px]" },
  { name: "Nyrix" }, { name: "MCI" }, { name: "Sicotel" }, { name: "Jad Pro Mat" },
  { name: "Luxe Harmony" }, { name: "Ma Clinique" }, { name: "Ranche Adarouche" },
  { name: "Gastromixte" }, { name: "Delta" },
];

const WORK = [
  { name: "Skyline", a: "Rooftop Fashion Film", b: "Fashion", y: "2026", vid: asset("/videos/work-rooftop.mp4") },
  { name: "Horizon", a: "Modern Architecture Film", b: "Aerial / Drone", y: "2026", vid: asset("/videos/work-drone.mp4") },
  { name: "Nocturne", a: "Portrait Series", b: "Brand Film", y: "2025", img: asset("/images/work-lumen-field-title-sequence.png"), vid: asset("/videos/work-karama.mp4") },
];

const REELS = [
  { vid: asset("/videos/reel-1.mp4"), user: "@spaceproduction", cap: "Autumn drop — shot cold, graded warm.", c: ["48.2k", "612", "1.2k"] },
  { vid: asset("/videos/reel-2.mp4"), user: "@spaceproduction", cap: "Every step in macro, paced to linger.", c: ["27.1k", "480", "910"] },
  { vid: asset("/videos/reel-3.mp4"), user: "@spaceproduction", cap: "Under real starlight, no relight.", c: ["21.6k", "204", "540"] },
];

const SERVICES = [
  { n: "01", t: "Production", d: "Commercials, brand films and documentaries — concept, crew, shoot and edit, handled end to end.", vids: [asset("/videos/service-1.mp4")], bg: asset("/images/gallery-1.png"), rev: false },
  { n: "02", t: "Short-form", d: "Reels, TikToks and Shorts built to stop the scroll. Hook in the first second, shot and cut for the feed.", vids: [asset("/videos/service-2.mp4"), asset("/videos/service-2.mp4"), asset("/videos/service-2.mp4")], bg: asset("/images/gallery-2.png"), rev: true },
  { n: "03", t: "Post & Colour", d: "Editing, colour grading and sound — footage finished to feel like film, with a look that carries the whole piece.", vids: [asset("/videos/service-3.mp4")], bg: asset("/images/gallery-3.png"), rev: false },
  { n: "04", t: "Motion & Titles", d: "Titles, logo animation and motion graphics that move with the edit — clean systems that scale across a full campaign.", vids: [asset("/videos/service-4.mp4")], bg: asset("/images/work-lumen-field-title-sequence.png"), rev: true },
];

const CREDITS = [
  ["Direction", "SpaceProduction"], ["Camera", "SpaceProduction"], ["Edit", "SpaceProduction"],
  ["Colour", "SpaceProduction"], ["Sound", "SpaceProduction"], ["Catering", "Still SpaceProduction"],
];

const RATES = [
  { n: "01", t: "One Project", d: "A single film, from shoot to final grade. Commercials, brand films, documentaries.", spec: "RUNTIME 00:00:30 — 00:30:00", l: "FROM", p: "$1,800" },
  { n: "02", t: "Retainer", d: "A monthly content slate. Shoot days plus cut-downs, priority turnaround.", spec: "SLATE — 4–8 VIDEOS / MONTH", l: "FROM — MONTHLY", p: "$6,400" },
  { n: "03", t: "Day Rate", d: "Crew and camera on set, or a day in the edit suite. Shoots, grading, finishing.", spec: "SESSION — UP TO 10 HRS", l: "PER DAY", p: "$850" },
];

const REVIEWS = [
  { q1: "They deliver one cut, not options.", q2: "Ten episodes in, it’s still the right one. Unbelievable.", name: "Dana Kovac", role: "Showrunner — Skyline", img: asset("/images/gallery-1.png") },
  { q1: "Retention beat our previous", q2: "by nineteen per cent. We stopped testing other studios.", name: "Sam Okafor", role: "Head of Brand — Horizon", img: asset("/images/gallery-2.png") },
  { q1: "The grade alone was worth it.", q2: "Nobody believes the footage came from our cameras.", name: "Leila Fares", role: "Director — Nocturne", img: asset("/images/gallery-3.png") },
];

const SECTION = "relative z-10 bg-ink pt-8 min-[810px]:pt-10";
const PB = "pb-14 min-[810px]:pb-20";
const GUTTER = "px-5 min-[810px]:px-10";
const STMT_A = "text-[44px] leading-[1.15] tracking-[-0.07em] min-[810px]:text-[64px] min-[1200px]:text-[77px] text-left";
const STMT_B = "text-[44px] leading-[1.1] tracking-[-0.07em] min-[810px]:text-[64px] min-[1200px]:text-[77px] text-left";

function LazyVideo({ src, poster, className = "" }: { src: string; poster?: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { rootMargin: "100px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} className={className} src={src} poster={poster} preload="metadata" muted loop playsInline />;
}

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

function Plus({ size = 16, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className={className}>
      <path d="M12 3v18M3 12h18" />
    </svg>
  );
}

function Eyebrow({ left, right }: { left: string; right: string }) {
  return (
    <div className="w-full">
      <motion.div
        className="h-px w-full origin-left bg-cream/8"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      />
      <div className={`flex items-start justify-between pt-2 ${GUTTER}`}>
        <div className="flex flex-col gap-3">
          <span className="block h-[10px] w-px bg-cream/60" />
          <span className="text-[11px] uppercase leading-[13.2px] text-cream/60">{left}</span>
        </div>
        <Plus className="mt-3 text-cream/60" />
        <div className="flex flex-col items-end gap-3">
          <span className="block h-[10px] w-px bg-cream/60" />
          <span className="text-[11px] uppercase leading-[13.2px] text-cream/60">{right}</span>
        </div>
      </div>
    </div>
  );
}

function Letter({ ch, i, n, p, final }: { ch: string; i: number; n: number; p: MotionValue<number>; final: string }) {
  const s = (i / n) * 0.7;
  const color = useTransform(p, [s, s + 0.3], ["rgba(244,242,237,0.14)", final]);
  return <motion.span style={{ color }}>{ch}</motion.span>;
}

/* Per-letter scroll-linked colour fade. One flowing paragraph; indent lives on the h2 only. */
function Statement({ parts, className = "", brMobOnly = false }: { parts: { t: string; dim?: boolean; mbr?: number }[]; className?: string; brMobOnly?: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "end 0.5"] });
  const { lang } = useLang();
  const t = useT();
  /* Arabic letters must stay joined, so Arabic fades word by word instead of letter by letter */
  const whole = lang === "ar";
  const words = parts.flatMap((p, pi) => {
    const ws = t(p.t).split(" ");
    /* the mobile line break after word `mbr` is tuned for the English wording only */
    return ws.map((w, wi) => ({ w, dim: !!p.dim, br: pi < parts.length - 1 && wi === ws.length - 1, mbr: lang === "en" && p.mbr === wi }));
  });
  const n = words.reduce((a, o) => a + o.w.length, 0);
  let idx = 0;
  return (
    <h2 ref={ref} className={className}>
      {words.map((o, wi) => (
        <Fragment key={wi}>
          <span className="inline-block indent-0 whitespace-nowrap">
            {(whole ? [o.w] : o.w.split("")).map((ch, ci) => (
              <Letter key={ci} ch={ch} i={idx++} n={n} p={scrollYProgress} final={o.dim ? "rgba(244,242,237,0.6)" : "rgba(244,242,237,1)"} />
            ))}
          </span>
          {o.br ? <br className={brMobOnly ? "min-[810px]:hidden" : ""} /> : o.mbr ? <><br className="min-[810px]:hidden" /><span className="max-[809px]:hidden"> </span></> : wi < words.length - 1 ? " " : null}
          {o.br && brMobOnly ? <span className="max-[809px]:hidden"> </span> : null}
        </Fragment>
      ))}
    </h2>
  );
}

function BookPill({ className = "" }: { className?: string }) {
  const t = useT();
  return (
    <a
      href="#book"
      className={`group relative inline-flex items-center gap-2 rounded-full bg-accent pb-[5px] pl-[14px] pr-[14px] pt-[6px] text-[13px] tracking-[-0.05em] text-cream ${className}`}
    >
      <span className="size-2 rounded-full bg-cream" />
      <span className="block h-5 overflow-hidden leading-5">
        <span className="flex flex-col transition-transform duration-300 ease-out group-hover:-translate-y-5">
          <span className="block h-5 whitespace-nowrap">{t("Book a call")}</span>
          <span className="block h-5 whitespace-nowrap text-[15px] tracking-[-0.05em]">{t("Let’s roll")}</span>
        </span>
      </span>
      <span className="absolute right-2 size-2 rounded-full bg-cream opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
    </a>
  );
}

/* Language picker: FR / EN / AR (choice is remembered in localStorage) */
function LangSwitch() {
  const { lang, setLang } = useLang();
  const t = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  const cur = LANGS.find((l) => l.code === lang) ?? LANGS[0];
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t("Language")}
        onClick={() => setOpen((v) => !v)}
        className="flex h-[31px] items-center gap-1.5 rounded-full border border-cream/15 bg-ink/40 px-2.5 text-[12px] min-[480px]:px-3 text-cream backdrop-blur-[10px] transition hover:border-cream/35"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" /></svg>
        {cur.short}
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`transition-transform max-[479px]:hidden ${open ? "rotate-180" : ""}`}><path d="M6 9l6 6 6-6" /></svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            aria-label={t("Language")}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 top-[calc(100%+8px)] z-40 m-0 min-w-[150px] list-none overflow-hidden rounded-[14px] border border-cream/10 bg-[#111111]/95 p-1 backdrop-blur-[14px]"
          >
            {LANGS.map((l) => (
              <li key={l.code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={l.code === lang}
                  lang={l.code}
                  onClick={() => {
                    setLang(l.code);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-4 rounded-[10px] px-3 py-2 text-left text-[14px] transition ${l.code === lang ? "bg-cream/10 text-cream" : "text-cream/70 hover:bg-cream/6 hover:text-cream"}`}
                >
                  <span>{l.label}</span>
                  <span className="text-[11px] text-cream/40">{l.short}</span>
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

function LogoMarquee({ className = "" }: { className?: string }) {
  return (
    <div className={`overflow-hidden ${className}`}>
      {/* 17 cards per half (was 10 at 40s), so the duration keeps the same speed */}
      <div className="flex w-max animate-marquee" style={{ animationDuration: "68s" }}>
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0" aria-hidden={k === 1}>
            {BRANDS.map(({ name, logo, size, keepShape }) => (
              <div key={name} className="mr-4 flex h-[150px] w-[180px] shrink-0 items-center justify-center rounded-[20px] bg-cream/4 px-5 py-6 min-[810px]:w-[220px]">
                {logo ? (
                  <img src={logo} alt={k === 0 ? name : ""} className={`max-h-[44px] object-contain ${keepShape ? "opacity-50 grayscale" : "opacity-60 brightness-0 invert"} ${size ?? ""}`} />
                ) : (
                  <span className="text-center text-[20px] leading-[1.1] tracking-[-0.04em] text-cream/60 min-[810px]:text-[24px]">{name}</span>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Stats({ items }: { items: [string, string][] }) {
  const t = useT();
  return (
    <Reveal className="mx-auto w-full max-w-[1200px]">
      <div className="h-[2px] w-full bg-cream/8" />
      <div className="h-[5px] w-full bg-[repeating-linear-gradient(to_right,rgba(244,242,237,0.3)_0_1px,transparent_1px_30.7px)]" />
      <div className="grid grid-cols-2 gap-x-6 gap-y-6 px-5 pt-12 min-[810px]:flex min-[810px]:justify-between min-[810px]:px-10 min-[1200px]:px-0">
        {items.map(([v, l], i) => (
          <div key={l} className="flex flex-col">
            <span className="mb-[19px] text-[11px] leading-[13.2px] tracking-[-0.05em] text-cream/30">{`0${i + 1}`}</span>
            <span className="text-[44px] leading-[1] tracking-[-0.05em] text-cream min-[810px]:text-[64px]">{v}</span>
            <span className="mt-3 text-[12px] uppercase leading-[14.4px] text-cream/60">{t(l)}</span>
          </div>
        ))}
      </div>
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */
/* Header + hero                                                       */
/* ------------------------------------------------------------------ */

function Header() {
  const t = useT();
  return (
    <header className="absolute inset-x-0 top-0 z-30 flex h-[79px] items-start justify-between px-5 pt-6 min-[810px]:px-10">
      <a href="#" lang="en" className="text-[18px] leading-[25.2px] tracking-[-0.05em] text-cream">SpaceProduction™</a>
      <nav className="absolute left-1/2 top-[26px] hidden -translate-x-1/2 items-start gap-[30px] min-[810px]:flex">
        {NAV.map((l) => (
          <a key={l.label} href={l.href} className="flex items-start gap-[6px] text-[13px] leading-[15.6px] tracking-[-0.05em] text-cream transition-opacity hover:opacity-70">
            {t(l.label)}
            <sup className="text-[10px] leading-[12px] tracking-[-0.05em] text-cream/40">{l.n}</sup>
          </a>
        ))}
      </nav>
      <div className="flex items-center gap-2">
        <LangSwitch />
        <BookPill />
      </div>
    </header>
  );
}

function Rec() {
  const [t, setT] = useState(0);
  useEffect(() => {
    const s = performance.now();
    const id = setInterval(() => setT(Math.floor((performance.now() - s) / (1000 / 24))), 42);
    return () => clearInterval(id);
  }, []);
  const total = (14 * 60 + 8) * 24 + t;
  const f = total % 24;
  const secs = Math.floor(total / 24);
  const pad = (v: number) => String(v).padStart(2, "0");
  return (
    <div className="flex items-center gap-2 text-[12px] uppercase leading-[14.4px] text-cream/60">
      <span className="size-2 animate-pulse-dot rounded-full bg-accent" />
      {`REC ${pad(Math.floor(secs / 3600))}:${pad(Math.floor(secs / 60) % 60)}:${pad(secs % 60)}:${pad(f)}`}
    </div>
  );
}

const HERO_LINES = [
  { t: "00:00", y: 320 },
  { t: "00:30", y: 575 },
  { t: "01:00", y: 772 },
  { t: "01:30", y: 186 },
  { t: "02:00", y: 366 },
];

function HeroIn({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16, filter: "blur(12px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.9, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

function Hero() {
  const [contactOpen, setContactOpen] = useState(false);
  const closeContact = useCallback(() => setContactOpen(false), []);
  const t = useT();
  return (
    <section className="sticky top-0 z-0 h-screen w-full overflow-hidden bg-ink">
      {/* ===== HERO SECTION ===== */}
      <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
        <img src={asset("/images/hero-cameras.webp")} alt={t("Two cinema cameras with lit lenses facing each other")} className="absolute inset-0 size-full object-cover object-[50%_45%]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(14,20,22,0.35)_0%,rgba(14,20,22,0.5)_50%,rgba(14,20,22,0.92)_100%)] opacity-30" />
        <div className="absolute inset-0 bg-[radial-gradient(50%_50%_at_50%_40%,rgba(6,9,10,0)_36%,rgba(6,9,10,0.2)_100%)]" />
      </motion.div>

      {/* timeline grid */}
      <div className="pointer-events-none absolute inset-0 [--g:20px] min-[810px]:[--g:56px]">
        {HERO_LINES.map((l, i) => (
          <motion.div
            key={l.t}
            className={`absolute bottom-0 top-[60px] w-px origin-top bg-cream/12 ${i % 2 ? "max-[809px]:hidden" : ""}`}
            style={{ left: `calc(var(--g) + ${i} * (100% - 2 * var(--g)) / 4)` }}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 1.2, delay: 0.2 + i * 0.1, ease: "easeOut" }}
          >
            <span className="absolute left-1/2 top-[22px] -translate-x-1/2 text-[11px] leading-[13.2px] tracking-[-0.05em] text-cream/30">{l.t}</span>
            <span className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 text-cream/50" style={{ top: `${l.y / 10.8}%` }}>
              <Plus size={13} />
            </span>
          </motion.div>
        ))}
      </div>

      <HeroIn delay={0.3} className="absolute left-5 top-[119px] min-[810px]:left-10 min-[810px]:top-[150px]">
        <Rec />
      </HeroIn>

      {/* mid row */}
      <div className="absolute inset-x-5 bottom-4 flex flex-col gap-[45px] max-[809px]:bottom-[72px] max-[809px]:gap-[32px] min-[810px]:inset-x-10 min-[1200px]:gap-[17px]">
      <div className="flex justify-between">
        <HeroIn delay={0.4} className="hidden flex-col min-[810px]:flex min-[1200px]:mt-[7px]">
          <span className="mb-[17px] text-[12px] uppercase leading-[14.4px] text-cream/60">{t("(01) — SERVICES")}</span>
          <ul className="m-0 list-none p-0 text-[18px] leading-[25.2px] tracking-[-0.05em] text-cream">
            {["Video Production", "Short-form", "Post & Colour", "Motion & Titles"].map((s) => (
              <li key={s} className="mb-[2px]">{t(s)}</li>
            ))}
          </ul>
          <span className="mt-[10px] text-[12px] uppercase leading-[14.4px] text-cream/60">{t("(PRODUCTION STUDIO — REEL 2026)")}</span>
        </HeroIn>
        <HeroIn delay={0.5} className="ml-auto flex w-full max-w-[312px] max-[809px]:max-w-[326px] min-[1200px]:max-w-[326px] flex-col items-end gap-8 text-left">
          {/* Contact us: opens the WhatsApp contact form */}
          <button
            type="button"
            onClick={() => setContactOpen(true)}
            className="group flex h-[69px] cursor-pointer items-center gap-3 rounded-[14px] border border-cream/10 bg-ink/50 pr-[18px] text-left backdrop-blur-[14px] transition hover:border-cream/25 hover:bg-ink/70 min-[1200px]:w-[216px]"
          >
            <img src={asset("/images/about-portrait.png")} alt="" className="h-[67px] w-[65px] rounded-l-[13px] object-cover" />
            <span className="flex flex-1 flex-col max-[809px]:gap-[6px]">
              <span className="text-[14px] leading-[16.8px] tracking-[-0.05em] text-cream">{t("Contact us")}</span>
              <span className="text-[12px] leading-[14.4px] tracking-[-0.05em] text-cream/60">{t("Chat on WhatsApp")}</span>
            </span>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-cream text-ink transition group-hover:scale-110">
              <WhatsAppIcon className="size-[18px]" />
            </span>
          </button>
          <ContactModal open={contactOpen} onClose={closeContact} />
          <p className="max-[809px]:w-[330px] max-[809px]:text-right text-[17px] leading-[24.65px] tracking-[-0.05em] text-cream/60">
            <Rich text={t("**Cinematic production** for brands and creators — from **concept and shoot** to **edit and colour**, made so it feels like **film.**")} />
          </p>
        </HeroIn>
      </div>

      {/* wordmark */}
      <HeroIn delay={0.6} className="[container-type:inline-size]">
        <h1 lang="en" className="whitespace-nowrap text-[13.7cqw] leading-[1.2] tracking-[-0.08em] text-cream max-[809px]:leading-none min-[1200px]:leading-[1]">
          SpaceProduction
        </h1>
      </HeroIn>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Edited For                                                          */
/* ------------------------------------------------------------------ */

function EditedFor() {
  const t = useT();
  return (
    <section className={`${SECTION} pb-[78px] min-[810px]:pb-20`}>
      {/* ===== EDITED FOR SECTION ===== */}
      <Eyebrow left={t("(02) — EDITED FOR")} right="00:02:00:00" />
      <div className={`mx-auto mt-[68px] w-full max-w-[1200px] min-[810px]:mt-24 min-[1200px]:mt-[120px] ${GUTTER} min-[1200px]:px-0`}>
        <Statement
          brMobOnly
          className={`${STMT_A} mx-auto indent-[120px] min-[810px]:indent-[174px] min-[1200px]:indent-[210px]`}
          parts={[{ t: "The studio brands call when it" }, { t: "has to feel like film, not content", dim: true }]}
        />
        <p className="mt-[14px] text-[12px] uppercase leading-[14.4px] text-cream/60 min-[810px]:mt-7">{t("CLIENTS — 2021–2026")}</p>
      </div>
      <LogoMarquee className="mt-[92px] min-[810px]:mt-[96px] min-[1200px]:mt-[120px]" />
      <div className="mt-px min-[810px]:mt-[73px] min-[1200px]:mt-[97px]">
        <Stats items={[["120+", "Projects Delivered"], ["48M+", "Views Generated"], ["12", "Years Producing"], ["24H", "Avg Turnaround"]]} />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Selected Work (scroll-pinned stack)                                 */
/* ------------------------------------------------------------------ */

function CropMarks() {
  const c = "absolute size-[18px] border-cream/90";
  return (
    <>
      <span className={`${c} left-4 top-4 border-l border-t`} />
      <span className={`${c} right-4 top-4 border-r border-t`} />
      <span className={`${c} bottom-4 left-4 border-b border-l`} />
      <span className={`${c} bottom-4 right-4 border-b border-r`} />
    </>
  );
}

function WorkScreen({ i, p }: { i: number; p: MotionValue<number> }) {
  const w = WORK[i];
  const b = (i + 1) / 3;
  const a = b - 0.148; /* last ~400px of each screen */
  const frameScale = useTransform(p, [a, b], [0.75, 1]);
  const bgScale = useTransform(p, [a, b], [1.19, 1]);
  const metaO = useTransform(p, [a + 0.05, b], [0, 1]);
  const metaY = useTransform(p, [a + 0.05, b], [18, 0]);
  const x = useTransform(p, [i / 4, 1], [0, -900]);
  const row = Array.from({ length: 6 });
  const t = useT();
  return (
    <div className="sticky top-0 flex h-screen flex-col justify-between overflow-hidden bg-ink pb-10 pt-10">
      {/* Blurred backdrop: the project's still if it has one, otherwise its own video */}
      {w.img ? (
        <motion.img src={w.img} alt="" style={{ scale: bgScale }} className="absolute inset-0 size-full object-cover blur-[24px]" />
      ) : (
        <motion.div style={{ scale: bgScale }} className="absolute inset-0">
          <LazyVideo src={w.vid} className="size-full object-cover blur-[24px]" />
        </motion.div>
      )}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(14,20,22,0.35)_0%,rgba(14,20,22,0.5)_50%,rgba(14,20,22,0.92)_100%)] opacity-70" />
      <div className="absolute inset-0 bg-[radial-gradient(50%_50%_at_50%_40%,rgba(6,9,10,0)_36%,rgba(6,9,10,0.35)_100%)]" />
      <div className="relative">
        <Eyebrow left={`(0${i + 1}) — ${t("SELECTED WORK")}`} right={w.y} />
      </div>
      <div className="relative flex flex-1 flex-col items-center justify-center gap-6 overflow-hidden min-[810px]:absolute min-[810px]:inset-x-0 min-[810px]:top-[130px] min-[810px]:flex-none min-[810px]:justify-start min-[810px]:gap-[80px]">
        <motion.div style={{ scale: frameScale }} className="relative aspect-[764/470] w-[min(764px,calc(100%-40px))] shrink-0 overflow-hidden bg-black">
          <LazyVideo className="absolute inset-0 size-full object-cover" src={w.vid} poster={w.img} />
          <CropMarks />
        </motion.div>
        <div className="w-full overflow-hidden">
          <motion.div style={{ x }} className="flex w-max items-center gap-12 pl-10 text-[56px] capitalize leading-[1.1] tracking-[-0.07em] min-[810px]:text-[120px] min-[810px]:leading-[120px]">
            {row.map((_, k) => (
              <span key={k} className="flex items-center gap-12">
                <span className={k % 2 ? "text-cream/60" : "text-cream"}>{w.name}</span>
                <Plus size={26} className="opacity-55" />
              </span>
            ))}
          </motion.div>
        </div>
      </div>
      <motion.div style={{ opacity: metaO, y: metaY }} className={`relative grid grid-cols-3 text-[12px] uppercase leading-[14.4px] text-cream/30 max-[809px]:text-[10px] ${GUTTER}`}>
        <span>{t(w.a)}</span>
        <span className="text-center">{t(w.b)}</span>
        <span className="text-right">{w.y}</span>
      </motion.div>
    </div>
  );
}

function Work() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  return (
    <section id="work" className="relative z-10 bg-ink">
      {/* ===== SELECTED WORK SECTION ===== */}
      <div ref={ref} className="relative h-[300vh]">
        {WORK.map((_, i) => (
          <WorkScreen key={i} i={i} p={scrollYProgress} />
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Reels (phone)                                                       */
/* ------------------------------------------------------------------ */

function Phone({ active }: { active: number }) {
  const r = REELS[active];
  const t = useT();
  return (
    <div className="relative h-[648px] w-[320px] rounded-[54px] border border-cream/16 bg-[linear-gradient(155deg,rgb(30,33,35)_0%,rgb(12,14,15)_60%,rgb(8,9,10)_100%)] p-[6px] shadow-[0_50px_90px_-24px_rgba(0,0,0,0.75),0_0_0_1px_rgba(244,242,237,0.04)]">
      <span className="absolute -right-[3px] top-[170px] h-[68px] w-[3px] rounded-full bg-cream/18" />
      <span className="absolute -left-[3px] top-[140px] h-[46px] w-[3px] rounded-full bg-cream/16" />
      <span className="absolute -left-[3px] top-[200px] h-[46px] w-[3px] rounded-full bg-cream/16" />
      <div className="relative size-full overflow-hidden rounded-[48px] bg-black">
        <motion.div animate={{ y: -active * 634 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }} className="absolute inset-x-0 top-0 flex flex-col">
          {REELS.map((x, k) => (
            <LazyVideo key={k} className="h-[634px] w-full shrink-0 object-cover" src={x.vid} />
          ))}
        </motion.div>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[150px] bg-[linear-gradient(rgba(0,0,0,0.5),rgba(0,0,0,0))]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[320px] bg-[linear-gradient(rgba(0,0,0,0),rgba(0,0,0,0.82))]" />
        <div className="absolute left-1/2 top-[14px] h-7 w-[89px] -translate-x-1/2 rounded-full bg-[#050506]" />
        {/* top bar */}
        <div className="absolute inset-x-4 top-[52px] flex items-center justify-between">
          <img src={asset("/icons/icon-reel-plus.svg")} alt="" className="size-6" />
          <div className="flex gap-4 text-[15px] font-semibold text-white/60">
            <span className="text-white/98">{t("Reels")}</span>
            <span>{t("Friends")}</span>
          </div>
          <img src={asset("/icons/icon-reel-sliders.svg")} alt="" className="size-6" />
        </div>
        {/* rail */}
        <div className="absolute right-4 top-[56%] flex flex-col items-center gap-5">
          {(["like", "comment", "share"] as const).map((n, k) => (
            <div key={n} className="flex flex-col items-center gap-1">
              <img src={asset(`/icons/icon-reel-${n}.svg`)} alt="" className="size-7" />
              <span className="text-[10px] font-medium text-white/85">{r.c[k]}</span>
            </div>
          ))}
          <img src={asset("/icons/icon-reel-bookmark.svg")} alt="" className="size-7" />
          <img src={asset("/icons/icon-reel-more.svg")} alt="" className="size-6" />
        </div>
        <div className="absolute bottom-7 left-4 w-[234px]">
          <div className="text-[13px] font-semibold text-white/95">{r.user}</div>
          <div className="mt-1 text-[12px] leading-[15px] text-white/82">{t(r.cap)}</div>
        </div>
      </div>
    </div>
  );
}

function Reels() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const phoneY = useTransform(scrollYProgress, [0, 0.2], ["70vh", "0vh"]);
  const { scrollYProgress: pin } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const shortX = useTransform(scrollYProgress, [0.1, 0.3], [230, 0]);
  const formX = useTransform(scrollYProgress, [0.1, 0.3], [-230, 0]);
  const [active, setActive] = useState(0);
  const t = useT();
  /* timed snap carousel: thresholds in px of scroll into the section */
  useMotionValueEvent(pin, "change", (p) => {
    const el = ref.current;
    if (!el) return;
    const off = p * (el.offsetHeight - window.innerHeight);
    const t2 = window.innerWidth >= 1200 ? 1375 : 1250;
    setActive(off > t2 ? 2 : off > 625 ? 1 : 0);
  });
  return (
    <section id="reels" className="relative z-10 bg-ink">
      {/* ===== SHORT-FORM REELS SECTION ===== */}
      <div ref={ref} className="relative h-[300vh]">
        <div className="sticky top-0 flex h-screen flex-col justify-between overflow-hidden pb-10 pt-10">
          <Eyebrow left={t("(03) — SHORT-FORM REELS")} right="00:03:00:00" />
          <div className="relative flex flex-1 items-center justify-center">
            <motion.span style={{ x: shortX }} className="absolute right-1/2 max-[1199px]:mr-[150px] mr-[200px] hidden text-[120px] capitalize leading-[120px] tracking-[-0.07em] text-cream min-[810px]:block max-[1199px]:text-[96px]">
              {t("Short")}
            </motion.span>
            <motion.span style={{ x: formX }} className="absolute left-1/2 max-[1199px]:ml-[150px] ml-[200px] hidden text-[120px] capitalize leading-[120px] tracking-[-0.07em] text-cream/60 min-[810px]:block max-[1199px]:text-[96px]">
              {t("Form")}
            </motion.span>
            <motion.div style={{ y: phoneY }} className="relative z-10 -mt-[29px] max-[809px]:-mt-[15px] max-[809px]:scale-[0.844]">
              <Phone active={active} />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Services                                                            */
/* ------------------------------------------------------------------ */

/* 810-1199 per-row padding so the rows land on the original's offsets */
const ROWPAD: Record<string, string> = {
  "01": "max-[809px]:pb-[39px] min-[810px]:max-[1199px]:pt-[71px] min-[810px]:max-[1199px]:pb-[54px]",
  "02": "max-[809px]:pb-[39px] min-[810px]:max-[1199px]:pb-[52px]",
  "03": "max-[809px]:pb-[38px] min-[810px]:max-[1199px]:pb-[44px]",
};

function ServiceRow({ s }: { s: (typeof SERVICES)[number] }) {
  const small = s.t === "Short-form" || s.t === "Motion & Titles";
  const t = useT();
  return (
    <motion.div
      className="group relative border-t border-cream/8 first:border-t-0"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, ease: "easeOut" }}
    >
      <div className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
        <img src={s.bg} alt="" className="size-full object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(14,20,22,0.35)_0%,rgba(14,20,22,0.7)_100%)]" />
      </div>
      <div className={`relative mx-auto flex max-w-[1120px] flex-col items-start gap-[28px] px-5 py-10 min-[810px]:gap-10 min-[1200px]:h-[262px] min-[1200px]:gap-[72px] min-[810px]:px-10 min-[810px]:py-14 min-[1200px]:px-0 min-[1200px]:pb-0 ${s.n === "04" ? "min-[1200px]:pt-8" : "min-[1200px]:pt-0"} ${ROWPAD[s.n] ?? ""} min-[810px]:items-center ${s.rev ? "min-[810px]:flex-row-reverse min-[810px]:text-right" : "min-[810px]:flex-row"}`}>
        <span className="shrink-0 text-[64px] leading-[64px] tracking-[-0.07em] text-cream/60 min-[810px]:text-[80px] min-[810px]:leading-[80px] min-[1200px]:text-[120px] min-[1200px]:leading-[120px]">{s.n}</span>
        <div className={`flex shrink-0 gap-3 overflow-hidden max-[809px]:w-full ${s.vids.length === 1 ? (s.rev ? "min-[810px]:max-[1199px]:-ml-4" : "min-[810px]:max-[1199px]:-mr-4") : ""} ${s.vids.length > 1 ? "max-[809px]:justify-between min-[1200px]:gap-0" : "min-[810px]:w-[277px]"}`}>
          {s.vids.length > 1
            ? s.vids.map((v, k) => (
                <div key={k} className="relative h-[150px] w-[96px] min-[810px]:max-[1199px]:w-[84px] shrink-0 overflow-hidden max-[809px]:h-[194px] max-[809px]:w-[105px]">
                  <LazyVideo src={v} className="absolute left-1/2 top-0 h-full w-[240px] max-w-none -translate-x-1/2 object-cover" />
                </div>
              ))
            : s.vids.map((v, k) => (
                <LazyVideo key={k} src={v} className="h-[150px] w-full object-cover transition-transform duration-500 group-hover:scale-[1.06] min-[810px]:h-[159px] max-[809px]:h-[201px]" />
              ))}
        </div>
        <div className={`flex flex-col gap-4 ${s.rev ? "flex-1 min-w-0" : "flex-1 min-[1200px]:w-[580px] min-[1200px]:flex-none"}`}>
          <h3 className={`tracking-[-0.07em] text-cream ${s.n === "02" ? "min-[810px]:whitespace-nowrap" : ""} ${small ? "text-[34px] leading-[36px] min-[810px]:text-[40px] min-[810px]:leading-[42px] min-[1200px]:text-[48px] min-[1200px]:leading-[50.4px]" : "text-[34px] leading-[36px] min-[810px]:text-[48px] min-[810px]:leading-[50.4px]"}`}>{t(s.t)}</h3>
          <p className="max-w-[397px] text-[17px] leading-[24.65px] tracking-[-0.05em] text-cream/60">{t(s.d)}</p>
        </div>
      </div>
    </motion.div>
  );
}

function Services() {
  const t = useT();
  return (
    <section id="services" className={`${SECTION} pb-[56px] min-[810px]:pb-[77px] min-[1200px]:pb-[78px]`}>
      {/* ===== SERVICES SECTION ===== */}
      <Eyebrow left={t("(04) — SERVICES")} right="00:04:00:00" />
      <div className="mt-[47px] border-t border-cream/8 min-[810px]:mt-16 min-[1200px]:mt-[78px]">
        {SERVICES.map((s) => (
          <ServiceRow key={s.n} s={s} />
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */

function About() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [120, -260]);
  const t = useT();
  return (
    <section id="about" className={`${SECTION} pb-[21px] min-[810px]:pb-[88px] min-[1200px]:pb-20`}>
      {/* ===== ABOUT SECTION ===== */}
      <Eyebrow left={t("(05) — ABOUT")} right="00:05:00:00" />
      <div ref={ref} className={`relative mx-auto mt-12 max-w-[1200px] min-[810px]:mt-[92px] min-[1200px]:mt-20 ${GUTTER} min-[1200px]:px-0`}>
        <Statement className={`${STMT_B} mx-auto max-w-[876px] indent-[112px] min-[810px]:-mx-[3px] min-[810px]:w-[730px] min-[810px]:max-w-none min-[810px]:indent-[163px] min-[1200px]:mx-auto min-[1200px]:w-[876px] min-[1200px]:indent-[196px]`} parts={[{ t: "Every frame handled", mbr: 0 }, { t: "by one studio", dim: true }]} />
        <div
          className="mx-auto mt-12 h-[469px] max-w-[876px] min-[810px]:h-[455px] min-[1200px]:h-[484px] overflow-hidden [mask-image:linear-gradient(transparent_0%,black_22%,black_78%,transparent_100%)]"
        >
          <motion.div style={{ y }} className="flex flex-col items-center gap-[35.6px]">
            {CREDITS.map(([l, n]) => (
              <div key={l} className="flex flex-col items-center gap-3 text-center">
                <span className="text-[12px] uppercase leading-[14.4px] text-cream/60">{t(l)}</span>
                <span className="text-[21px] leading-[25.2px] tracking-[-0.05em] text-cream min-[810px]:text-[24px] min-[810px]:leading-[28.8px]">{t(n)}</span>
              </div>
            ))}
          </motion.div>
        </div>
        <div className="mt-16 text-center">
          <p className="text-[17px] leading-[23.8px] tracking-[-0.05em] text-cream min-[810px]:text-[18px] min-[810px]:leading-[25.2px]">{t("Same name on every credit. That's just how we work.")}</p>
          <p className="mt-1 text-[17px] leading-[24.65px] tracking-[-0.05em] text-cream/60">{t("From concept to final grade, one team carries the whole production.")}</p>
        </div>
        <div className="relative mx-auto mt-20 w-[280px] min-[810px]:mt-[71px] max-w-full min-[1200px]:absolute min-[1200px]:left-0 min-[1200px]:top-[424px] min-[1200px]:mt-0">
          <img src={asset("/images/about-portrait.png")} alt={t("Behind the scenes at SpaceProduction")} className="h-[373px] w-[280px] max-w-full object-cover" />
          <img src={asset("/images/about-signature.png")} alt="" className="absolute -top-[53px] left-[100px] w-[217px] rotate-[14deg]" />
          <div className="mt-3 flex items-center justify-between text-[11px] leading-[13.2px] tracking-[-0.05em] text-cream/30">
            <span className="flex items-center gap-2"><span className="size-[6px] rounded-full bg-accent" />spaceproduction_bts.mov</span>
            <span>4K · 24 FPS</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Rates                                                               */
/* ------------------------------------------------------------------ */

function Rates() {
  const t = useT();
  return (
    <section className={`${SECTION} pb-[27px] min-[810px]:pb-[59px] min-[1200px]:pb-[31px]`}>
      {/* ===== RATES SECTION ===== */}
      <Eyebrow left={t("(06) — RATES")} right="00:06:00:00" />
      <div className={`mx-auto mt-12 w-full max-w-[1200px] min-[810px]:mt-[68px] ${GUTTER} min-[1200px]:px-0`}>
        <Statement className={`${STMT_B} mx-auto max-w-[732px] indent-[67px] min-[810px]:-mx-[4px] min-[810px]:w-[732px] min-[810px]:max-w-none min-[810px]:indent-[98px] min-[1200px]:mx-auto min-[1200px]:indent-[117px]`} parts={[{ t: "Clear rates up front", mbr: 0 }, { t: "no surprises later", dim: true }]} />
      </div>
      <div className="mx-auto mt-10 w-full max-w-[1200px] min-[810px]:mt-[50px] min-[810px]:px-10 min-[1200px]:px-0">
        <div className="flex justify-between px-5 text-[11px] leading-[13.2px] tracking-[-0.05em] text-cream/30 min-[810px]:px-0 min-[1200px]:px-3">
          <span>{t("RATE CARD — 2026")}</span>
          <span>{t("USD · EX VAT")}</span>
        </div>
        <div className="mx-5 mt-2 flex h-4 items-end justify-between min-[810px]:mx-0 min-[1200px]:mx-3">
          {Array.from({ length: 49 }).map((_, i) => (
            <span key={i} className={`w-px ${i % 6 === 0 ? "h-4 bg-cream/60" : "h-[7px] bg-cream/8"} ${i % 2 && i % 6 ? "max-[809px]:hidden" : ""}`} />
          ))}
        </div>
        <div className="mt-6 border-t border-cream/8 min-[810px]:mt-[21px] min-[1200px]:mt-[49px]">
          {RATES.map((r, i) => (
            <Reveal key={r.n} delay={i * 0.08}>
              <div className="group flex flex-col gap-5 border-b border-cream/8 px-5 py-8 min-[810px]:flex-row min-[810px]:items-center min-[810px]:gap-10 min-[810px]:px-0 min-[1200px]:px-10 min-[810px]:py-14">
                <span className="text-[40px] leading-[40px] tracking-[-0.05em] text-cream/30 min-[810px]:text-[60px] min-[810px]:leading-[60px] transition-colors duration-300 group-hover:text-cream/60 min-[810px]:w-[96px]">{r.n}</span>
                <div className="flex flex-col min-[810px]:w-[271px] min-[810px]:flex-none min-[1200px]:w-auto min-[1200px]:flex-1">
                  <h3 className="text-[21px] leading-[25.2px] tracking-[-0.05em] text-cream min-[810px]:text-[24px] min-[810px]:leading-[28.8px]">{t(r.t)}</h3>
                  <p className="mt-[6px] max-w-[520px] text-[17px] leading-[24.65px] tracking-[-0.05em] text-cream/60">{t(r.d)}</p>
                  <span className="mt-3 text-[11px] uppercase leading-[13.2px] tracking-[-0.05em] text-cream/30">{t(r.spec)}</span>
                </div>
                <div className="flex flex-col gap-[7px] min-[810px]:ml-auto min-[810px]:items-end min-[810px]:gap-[6px]">
                  <span className="text-[11px] uppercase leading-[13.2px] tracking-[-0.05em] text-cream/30">{t(r.l)}</span>
                  <span className="text-[21px] leading-[25.2px] tracking-[-0.05em] text-cream min-[810px]:text-[24px] min-[810px]:leading-[28.8px]">{r.p}</span>
                </div>
                <a href="#book" className="flex items-center gap-[6px] text-[12px] uppercase leading-[14.4px] tracking-[-0.05em] text-cream/60 transition-colors hover:text-cream">
                  {t("BOOK")}
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#db3903" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform duration-300 group-hover:translate-x-1"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </a>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Client reviews                                                      */
/* ------------------------------------------------------------------ */

function Arrow({ dir, onClick }: { dir: "l" | "r"; onClick: () => void }) {
  const t = useT();
  return (
    <button onClick={onClick} aria-label={dir === "l" ? t("Previous review") : t("Next review")} className="flex size-12 items-center justify-center rounded-full bg-cream/6 transition-colors hover:bg-cream/16">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f4f2ed" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        {dir === "l" ? <path d="M19 12H5M11 6l-6 6 6 6" /> : <path d="M5 12h14M13 6l6 6-6 6" />}
      </svg>
    </button>
  );
}

function Reviews() {
  const [i, setI] = useState(0);
  const r = REVIEWS[i];
  const go = (d: number) => setI((v) => (v + d + REVIEWS.length) % REVIEWS.length);
  const t = useT();
  return (
    <section className={`${SECTION} ${PB} max-[809px]:pb-[107px] min-[810px]:max-[1199px]:pb-[130px]`}>
      {/* ===== CLIENT REVIEWS SECTION ===== */}
      <Eyebrow left={t("(07) — CLIENT REVIEWS")} right="00:07:00:00" />
      <div className={`mx-auto mt-12 flex max-w-[1120px] flex-col gap-[63px] min-[810px]:mt-16 min-[1200px]:mt-20 min-[810px]:flex-row min-[810px]:gap-16 ${GUTTER} min-[1200px]:px-0`}>
        <div className="flex w-full flex-col justify-between gap-8 min-[810px]:w-[395px] min-[810px]:flex-none min-[1200px]:w-[634px] min-[1200px]:shrink-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="relative min-h-[242px] min-[810px]:min-h-[258px] min-[1200px]:min-h-[242px]"
            >
              <p className="text-[30px] leading-[34.5px] tracking-[-0.05em] min-[810px]:text-[38px] min-[810px]:leading-[43.7px] min-[1200px]:text-[46px] min-[1200px]:leading-[52.9px]">
                <span className="text-cream">{t(r.q1)}</span> <span className="text-cream/60">{t(r.q2)}</span>
              </p>
              <div className="mt-6 flex flex-col gap-1 min-[810px]:max-[1199px]:absolute min-[810px]:max-[1199px]:left-0 min-[810px]:max-[1199px]:top-[261px] min-[810px]:max-[1199px]:mt-0">
                <span className="text-[12px] uppercase leading-[14.4px] text-cream/60">{r.name}</span>
                <span className="text-[11px] uppercase leading-[13.2px] text-cream/30">{t(r.role)}</span>
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="flex items-center justify-between">
            <span className="text-[11px] leading-[13.2px] tracking-[-0.05em] text-cream/30">{`0${i + 1} / 03`}</span>
            <div className="flex gap-2">
              <Arrow dir="l" onClick={() => go(-1)} />
              <Arrow dir="r" onClick={() => go(1)} />
            </div>
          </div>
        </div>
        <div className="flex w-full flex-col gap-3 min-[810px]:max-[1199px]:mt-4 min-[810px]:w-[264px] min-[810px]:shrink-0 min-[1200px]:w-[422px]">
          <div className="relative aspect-video w-full overflow-hidden bg-black">
            <AnimatePresence mode="popLayout">
              <motion.img key={i} src={r.img} alt="" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }} className="absolute inset-0 size-full object-cover" />
            </AnimatePresence>
          </div>
          <div className="flex items-center justify-between text-[11px] leading-[13.2px] tracking-[-0.05em] text-cream/30">
            <span className="flex items-center gap-2"><span className="size-[6px] rounded-full bg-accent" />spaceproduction_master.mp4 · 00:04:12</span>
            <span>4K · 24 FPS</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Booking                                                             */
/* ------------------------------------------------------------------ */

function Field({ n, label, children }: { n: string; label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-5">
      <span className="flex items-center gap-3 text-[12px] uppercase leading-[14.4px]">
        <span className="text-accent">{n}</span>
        <span className="text-cream/60">{label}</span>
      </span>
      {children}
    </label>
  );
}

const CONTROL = "w-full bg-cream/3 px-6 py-6 text-[16px] leading-[19px] tracking-[-0.05em] text-cream outline-none placeholder:text-cream/30 focus:bg-cream/6 transition-colors";

function Booking() {
  const t = useT();
  const { lang } = useLang();
  return (
    <section id="book" className={`${SECTION} flex flex-col gap-20 pb-[57px] min-[810px]:pb-20`}>
      {/* ===== BOOKING SECTION ===== */}
      <Eyebrow left={t("(08) — BOOKING")} right={t("END OF REEL — 00:08:00:00")} />
      <div className={`mx-auto -mt-8 w-full max-w-[1200px] min-[810px]:mt-0 ${GUTTER} min-[1200px]:px-0`}>
        <Statement brMobOnly className={`${STMT_B} mx-auto max-w-[838px] max-[809px]:text-[40px] max-[809px]:leading-[44px] indent-[61px] min-[810px]:max-w-[723px] min-[810px]:indent-[98px] min-[1200px]:max-w-[838px] min-[1200px]:indent-[117px]`} parts={[{ t: "Let\u2019s make something", mbr: 0 }, { t: "people actually finish", dim: true }]} />
        <div className="mt-[18px] flex items-center justify-center gap-3 text-[12px] uppercase min-[810px]:mt-9 leading-[14.4px]">
          <span className="text-cream/60">{t("SLOTS FOR JUL:")}</span>
          <span className="flex gap-1">
            {[0, 1, 2, 3].map((k) => <span key={k} className="size-[7px] rounded-full bg-accent" />)}
            <span className="size-[7px] animate-pulse-dot rounded-full bg-accent" />
            <span className="size-[7px] rounded-full bg-cream/30" />
          </span>
          <span className="text-cream">{t("2 LEFT")}</span>
        </div>
      </div>
      {/* Sends the brief to the studio's WhatsApp with the same ready-made template as the Contact us popup */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const d = new FormData(e.currentTarget);
          const v = (k: string) => String(d.get(k) ?? "").trim();
          sendToWhatsApp({ name: v("name"), brand: "", email: v("email"), services: [v("project")], budget: "", deadline: "", details: v("brief") }, lang);
          e.currentTarget.reset();
        }}
        className="mx-auto -mt-6 flex w-full max-w-[520px] flex-col gap-6 px-5 pt-3 min-[810px]:-mt-[42px] min-[1200px]:-mt-11 min-[810px]:px-0"
      >
        <Field n="01" label={t("Name")}><input name="name" required autoComplete="name" className={`${CONTROL} h-[67px]`} placeholder={t("Your name")} /></Field>
        <Field n="02" label={t("Email")}><input name="email" type="email" autoComplete="email" className={`${CONTROL} h-[67px]`} placeholder={t("you@company.com (optional)")} /></Field>
        <Field n="03" label={t("Project")}>
          <div className="relative">
            <select name="project" defaultValue="Video production" className={`${CONTROL} h-[67px] appearance-none pr-14`}>
              {["Video production", "Short-form content", "Post & colour", "Motion & titles", "Something else"].map((o) => (
                <option key={o} value={o} className="bg-ink">{t(o)}</option>
              ))}
            </select>
            <svg className="pointer-events-none absolute right-6 top-1/2 -translate-y-1/2" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f4f2ed" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
          </div>
        </Field>
        <Field n="04" label={t("The brief")}><textarea name="brief" required rows={5} className={`${CONTROL} h-[150px] resize-none`} placeholder={t("Footage, references, deadline — and the one metric that matters.")} /></Field>
        <div className="flex items-center justify-center gap-5 pt-[7px] min-[810px]:pt-[9px] min-[1200px]:pt-7">
          <button type="submit" className="rounded-full bg-accent px-7 py-[14px] text-[15px] leading-[18px] tracking-[-0.05em] text-cream transition-opacity hover:opacity-85">{t("Send the brief")}</button>
          <a href="https://wa.me/212707030614" target="_blank" rel="noopener noreferrer" className="text-[11px] leading-[13.2px] tracking-[-0.05em] text-cream/60">{t("or WhatsApp:")} <bdi dir="ltr">+212 707-030614</bdi></a>
        </div>
      </form>
      <LogoMarquee className="max-[809px]:-mt-[84px] min-[810px]:-mt-2 min-[1200px]:mt-6" />
      <div className="-mt-[55px] min-[810px]:-mt-[68px] min-[1200px]:-mt-[67px]">
        <Stats items={[["24H", "Reply Time"], ["02", "Revision Rounds"], ["98%", "On-time Delivery"], ["5D", "First Cut"]]} />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

function Social({ label, children }: { label: string; children: ReactNode }) {
  return (
    <a href="#" aria-label={label} className="flex size-9 items-center justify-center rounded-full bg-cream/4 text-cream transition-colors hover:bg-cream/12">
      {children}
    </a>
  );
}

function Footer() {
  const t = useT();
  return (
    <footer className="relative z-10 border-t border-cream/8 bg-ink pt-14 min-[810px]:pt-20 min-[1200px]:pt-[87px]">
      {/* ===== FOOTER SECTION ===== */}
      <div className={`mx-auto grid max-w-[1200px] gap-10 ${GUTTER} min-[810px]:grid-cols-[264px_1fr_220px] min-[810px]:gap-10`}>
        <div className="flex flex-col gap-[18px]">
          <span className="text-[12px] uppercase leading-[14.4px] text-cream/30">{t("(00) — STUDIO")}</span>
          <h3 className="w-[264px] max-w-full text-[22px] leading-[26.4px] tracking-[-0.05em] text-cream/60">
            <Rich text={t("A **film-grade** production studio shooting and finishing commercials, reels and brand films for **creatives and brands.**")} />
          </h3>
        </div>
        <div className="flex flex-col gap-[18px] min-[810px]:pl-[23px] min-[1200px]:pl-[221px]">
          <span className="text-[12px] uppercase leading-[14.4px] text-cream/30">{t("(01) — NAVIGATION")}</span>
          <div className="flex flex-col gap-3 text-[16px] leading-[19.2px] tracking-[-0.05em] text-cream/60">
            {["Work", "Reels", "Services", "About", "Contact"].map((l) => (
              <a key={l} href={l === "Contact" ? "#book" : `#${l.toLowerCase()}`} className="transition-colors hover:text-cream">{t(l)}</a>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <span className="text-[12px] uppercase leading-[14.4px] text-cream/30">{t("(02) — VISIT US")}</span>
          <span className="mt-[8px] whitespace-nowrap text-[20px] leading-[24px] tracking-[-0.05em] text-cream">{t("Morocco")}</span>
          <div className="flex flex-col text-[14px] leading-[21.7px] tracking-[-0.05em] text-cream/60">
            <span>{t("Mon–Fri: 09:00 – 18:00")}</span>
            <span>{t("Sat: 10:00 – 16:00")}</span>
          </div>
          <div className="flex gap-3">
            <Social label="X">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
            </Social>
            <Social label="Instagram">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" /></svg>
            </Social>
            <Social label="YouTube">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="5" width="20" height="14" rx="4" /><path d="M10 9l5 3-5 3z" fill="currentColor" /></svg>
            </Social>
          </div>
        </div>
      </div>

      {/* ruler */}
      <div className="relative mt-[74px] h-px bg-cream/8 min-[810px]:mt-[88px] min-[1200px]:mt-[80px]">
        <div className={`absolute inset-x-0 top-0 flex justify-between ${GUTTER}`}>
          {(["00:00", "03:00", "06:00", "09:00", "12:00"] as const).map((t, k) => (
            <div key={t} className={`flex flex-col gap-2 text-[11px] leading-[13.2px] tracking-[-0.05em] text-cream/30 ${k % 2 ? "max-[809px]:hidden" : ""} ${k === 4 ? "items-end" : k === 0 ? "items-start" : "items-center"}`}>
              <Plus size={13} className="-mt-[6px]" />
              {t}
            </div>
          ))}
        </div>
      </div>

      <motion.div
        className={`mx-auto mt-[75px] min-[810px]:mt-[91px] min-[1200px]:mt-[93px] max-w-[1200px] ${GUTTER} min-[1200px]:px-0`}
        initial={{ opacity: 0.15 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 1.1 }}
      >
        <svg viewBox="0 0 1131 150" role="img" aria-label="SpaceProduction" lang="en" className="mx-auto block w-full max-w-[1131px] text-cream">
          <defs>
            <mask id="wm-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1131" height="150">
              <text x="565" y="122" textAnchor="middle" textLength="1125" lengthAdjust="spacingAndGlyphs" fill="#fff" style={{ fontSize: 140, letterSpacing: "-0.08em" }}>
                SpaceProduction
              </text>
            </mask>
          </defs>
          <g mask="url(#wm-mask)">
            <rect width="1131" height="150" fill="currentColor" opacity="0.18" />
            <foreignObject width="1131" height="150">
              <LazyVideo src={asset("/videos/hero-bg.mp4")} className="block h-[150px] w-[1131px] object-cover" />
            </foreignObject>
          </g>
        </svg>
      </motion.div>

      <div className={`mx-auto mt-[37px] min-[810px]:mt-[35px] min-[1200px]:mt-5 max-w-[1200px] ${GUTTER}`}>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-[19px] whitespace-nowrap border-t min-[810px]:flex-nowrap border-cream/12 pb-3 pt-8 min-[810px]:pb-[25px] min-[1200px]:pb-8 text-[11px] leading-[13.2px] tracking-[-0.05em] text-cream/60">
          <div className="flex gap-6">
            <a href="#">{t("Privacy Policy")}</a>
            <a href="#">{t("Terms of Service")}</a>
          </div>
          <span>© 2026 SpaceProduction™</span>
          <a href="#" className="flex items-center gap-1 transition-colors hover:text-cream">
            {t("Back To Top")}
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
          </a>
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/* Floating dock                                                       */
/* ------------------------------------------------------------------ */

function Dock() {
  const [show, setShow] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (v) => setShow(v > window.innerHeight * 0.7));
  const visible = show || open;
  const t = useT();
  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="backdrop"
            className="fixed inset-0 z-40 bg-ink/65 backdrop-blur-[16px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            onClick={() => setOpen(false)}
          />
        )}
      </AnimatePresence>
      <motion.div
        className="fixed bottom-[70px] left-5 z-50 min-[810px]:left-10"
        initial={false}
        animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : 20, pointerEvents: visible ? "auto" : "none" }}
        transition={{ duration: 0.4 }}
      >
        <AnimatePresence>
          {open && (
            <motion.div
              key="panel"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="absolute bottom-[64px] left-0 h-[216px] w-[min(440px,calc(100vw-40px))] rounded-[16px] bg-ink/65 p-6 backdrop-blur-[16px]"
            >
              <div className="grid grid-cols-2 gap-6">
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="flex flex-col gap-2">
                  <span className="mb-[4px] text-[12px] uppercase leading-[14.4px] text-cream/30">{t("MENU")}</span>
                  {NAV.map((l) => (
                    <a key={l.label} href={l.href} onClick={() => setOpen(false)} className="flex items-start gap-1 text-[13px] leading-[15.6px] tracking-[-0.05em] text-cream">
                      {t(l.label)}<sup className="text-[10px] text-cream/40">{l.n}</sup>
                    </a>
                  ))}
                  <div className="mt-4"><BookPill /></div>
                </motion.div>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="flex flex-col items-end gap-2 text-right">
                  <span className="text-[12px] uppercase leading-[14.4px] text-cream/30">{t("GET IN TOUCH")}</span>
                  <a href="https://wa.me/212707030614" target="_blank" rel="noopener noreferrer" className="mt-[1.6px] text-[17px] leading-[24.65px] tracking-[-0.05em] text-cream/60">+212 707-030614</a>
                  <span className="text-[11px] leading-[13.2px] tracking-[-0.05em] text-cream/30">© 2026 SpaceProduction™</span>
                </motion.div>
              </div>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} aria-label="Film runner game board" className="absolute bottom-0 right-0 h-[110px] w-[270px] max-w-full overflow-hidden rounded-[10px] border border-cream/8 bg-cream/3">
                <span className="absolute left-[98px] top-[14px] whitespace-nowrap text-[11px] uppercase leading-[14.4px] text-cream/60">FRAME 0000</span>
                <svg className="absolute bottom-[26px] left-6" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#f4f2ed" strokeWidth="1.8" strokeLinejoin="round"><rect x="3" y="7" width="13" height="10" /><path d="M16 11l5-3v8l-5-3" /></svg>
                <span className="absolute bottom-6 left-3 right-3 h-px bg-[repeating-linear-gradient(to_right,rgba(244,242,237,0.22)_0_4px,transparent_4px_10px)]" />
                <button className="absolute left-[109px] top-[43px] rounded-full bg-cream/10 px-4 py-1 text-[12px] uppercase text-cream transition-colors hover:bg-cream/20">{t("Play")}</button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="flex items-center gap-3">
          <button
            aria-label={open ? t("Close menu") : t("Open menu")}
            onClick={() => setOpen((v) => !v)}
            className="relative flex size-12 items-center justify-center rounded-full bg-ink/65 backdrop-blur-[16px]"
          >
            {open ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f4f2ed" strokeWidth="2" strokeLinecap="round"><path d="M5 5l14 14M19 5L5 19" /></svg>
            ) : (
              <span className="flex flex-col items-start gap-[3px]">
                <span className="h-[2px] w-[22px] bg-cream" />
                <span className="h-[2px] w-3 bg-accent" />
                <span className="h-[2px] w-[17px] bg-cream" />
              </span>
            )}
          </button>
          <div className="max-[809px]:hidden"><BookPill /></div>
        </div>
      </motion.div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function Clone() {
  return (
    <main className="relative min-h-screen bg-ink font-sans text-cream">
      <Header />
      <Hero />
      <EditedFor />
      <Work />
      <Reels />
      <Services />
      <About />
      <Rates />
      <Reviews />
      <Booking />
      <Footer />
      <Dock />
    </main>
  );
}
