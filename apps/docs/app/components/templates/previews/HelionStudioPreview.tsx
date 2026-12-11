"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionValue,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Menu,
  X,
} from "lucide-react";
import { useTemplateCustomizer } from "../../../context/TemplateCustomizerContext";

const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400&family=IBM+Plex+Mono:wght@400;500&display=swap";

const FONT = {
  display: '"Schibsted Grotesk", -apple-system, BlinkMacSystemFont, sans-serif',
  body: '"Schibsted Grotesk", -apple-system, BlinkMacSystemFont, sans-serif',
  mono: '"IBM Plex Mono", ui-monospace, SFMono-Regular, monospace',
} as const;

const HERO_ECLIPSE_IMG = "/templates/helion/horizon-hero.webp";

interface ThemeTokens {
  bg: string;
  surface: string;
  surfaceAlt: string;
  line: string;
  text: string;
  muted: string;
  accent: string;
  accentInk: string;
  headerBg: string;
}

const PALETTE: Record<"dark" | "light", ThemeTokens> = {
  dark: {
    bg: "#060505",
    surface: "#110F0E",
    surfaceAlt: "#191614",
    line: "#25201C",
    text: "#F3EFEA",
    muted: "#9E958C",
    accent: "#E5954F",
    accentInk: "#140B04",
    headerBg: "rgba(6, 5, 5, 0.84)",
  },
  light: {
    bg: "#F5F1EA",
    surface: "#ECE6DC",
    surfaceAlt: "#E3DCD0",
    line: "#D5CCC0",
    text: "#161311",
    muted: "#635B53",
    accent: "#B85A1E",
    accentInk: "#FFFBF7",
    headerBg: "rgba(245, 241, 234, 0.90)",
  },
};

const MOTION = {
  easeEditorial: [0.22, 1, 0.36, 1] as const,
  easeClip: [0.76, 0, 0.24, 1] as const,
  springLayout: { type: "spring" as const, stiffness: 320, damping: 32, mass: 0.8 },
  springThumb: { type: "spring" as const, stiffness: 360, damping: 30, mass: 0.7 },
  springMagnet: { stiffness: 260, damping: 22, mass: 0.5 },
  springParallax: { stiffness: 90, damping: 24, mass: 0.9 },
  revealDuration: 0.7,
  stagger: 0.075,
};

interface NavItem {
  id: string;
  label: string;
}

const NAV_ITEMS: readonly NavItem[] = [
  { id: "work", label: "Work" },
  { id: "approach", label: "Approach" },
  { id: "scope", label: "Scope" },
  { id: "process", label: "Process" },
] as const;

interface OperatingRule {
  title: string;
  body: string;
}

const OPERATING_RULES: readonly OperatingRule[] = [
  {
    title: "Direct access",
    body: "You work directly with the principal designer and engineer shipping the repository, never an account layer.",
  },
  {
    title: "Weekly live builds",
    body: "Every Friday closes with a working deployment URL you can test on desktop and mobile hardware.",
  },
  {
    title: "Clean ownership",
    body: "Typed React components, documented design tokens, and zero vendor lock-in once your internal team takes over.",
  },
] as const;

type CaseId = "northgate" | "kora" | "solaris";

interface CaseStudy {
  id: CaseId;
  index: string;
  client: string;
  year: string;
  discipline: string;
  duration: string;
  image: string;
  imageAlt: string;
  caption: string;
  summary: string;
  deliverables: readonly string[];
  stack: string;
  architectureNote: string;
  metrics: readonly { label: string; value: string }[];
}

const CASE_STUDIES: readonly CaseStudy[] = [
  {
    id: "northgate",
    index: "01",
    client: "Northgate Ledger",
    year: "2026",
    discipline: "Product Design & Web App",
    duration: "8 weeks",
    image: "/templates/helion/case-northgate.webp",
    imageAlt: "Stacked brushed dark titanium architectural plates with warm amber edge refraction",
    caption: "Treasury hardware & web reconciliation system",
    summary:
      "Multi-currency treasury workspace for European finance teams reconciling EUR, CHF, and GBP liquidity in one view.",
    deliverables: [
      "Settlement ledger UI",
      "Real-time FX conversion sheet",
      "Typed React component kit",
    ],
    stack: "Next.js, TypeScript, Tailwind CSS",
    architectureNote:
      "Tabular financial grid engineered for 400+ rows per viewport with zero layout shift and keyboard-first reconciliation.",
    metrics: [
      { label: "Build cycle", value: "8 wk" },
      { label: "Components", value: "38" },
      { label: "Currencies", value: "3 active" },
    ],
  },
  {
    id: "kora",
    index: "02",
    client: "Kora Acoustics",
    year: "2026",
    discipline: "Brand & Flagship Web",
    duration: "6 weeks",
    image: "/templates/helion/case-kora.webp",
    imageAlt: "Matte black cast aluminum reference studio monitor with brushed copper waveguide on dark basalt",
    caption: "M-04 reference monitor flagship & acoustic planner",
    summary:
      "Direct online flagship and acoustic response sheet for Copenhagen reference studio monitors.",
    deliverables: [
      "Editorial product pages",
      "Interactive boundary response graph",
      "Custom order configurator",
    ],
    stack: "Next.js, SVG Optics, Motion",
    architectureNote:
      "Hardware-grade product sheet replacing stock ecommerce galleries with real acoustic dispersion curves and room placement specs.",
    metrics: [
      { label: "Build cycle", value: "6 wk" },
      { label: "Model range", value: "4 monitors" },
      { label: "Response range", value: "28 Hz-24 kHz" },
    ],
  },
  {
    id: "solaris",
    index: "03",
    client: "Solaris Optics",
    year: "2025",
    discipline: "Design System & Docs",
    duration: "7 weeks",
    image: "/templates/helion/case-solaris.webp",
    imageAlt: "Macro atmospheric solar eclipse limb and golden optical corona horizon against deep dark sky",
    caption: "Optical imaging documentation & atmospheric calibration docs",
    summary:
      "Technical documentation, live band inspector, and dual-theme design token library for imaging instrument teams.",
    deliverables: [
      "Interactive optical band docs",
      "CLI & API reference layout",
      "Dual-theme design tokens",
    ],
    stack: "Next.js, MDX, Design Tokens",
    architectureNote:
      "Unified typography and code-first layout enabling engineers to compare optical filter passes and copy endpoints side by side.",
    metrics: [
      { label: "Build cycle", value: "7 wk" },
      { label: "Doc routes", value: "64" },
      { label: "Token roles", value: "24" },
    ],
  },
] as const;

type ScopeTrackId = "brand" | "product" | "launch";
type PaceId = "sprint" | "partner";

interface ScopeTrack {
  id: ScopeTrackId;
  label: string;
  shortDesc: string;
  baseFee: number;
  baseWeeks: number;
  team: string;
  coreDeliverables: readonly string[];
}

const SCOPE_TRACKS: readonly ScopeTrack[] = [
  {
    id: "brand",
    label: "Brand & Web",
    shortDesc: "Positioning, visual direction, and flagship marketing site.",
    baseFee: 18000,
    baseWeeks: 5,
    team: "1 Principal Designer, 1 Design Engineer",
    coreDeliverables: [
      "Visual direction & typographic hierarchy",
      "Responsive pages (375, 768, 1280)",
      "Production repository & deployment",
    ],
  },
  {
    id: "product",
    label: "Product UI",
    shortDesc: "Core web application workflows, states, and frontend architecture.",
    baseFee: 24000,
    baseWeeks: 6,
    team: "1 Principal Designer, 1 Senior Frontend Engineer",
    coreDeliverables: [
      "Core product flows & edge states",
      "Interactive prototypes in real code",
      "Accessible React component library",
    ],
  },
  {
    id: "launch",
    label: "Full Launch",
    shortDesc: "Brand identity, flagship site, and product interface under one roof.",
    baseFee: 34000,
    baseWeeks: 9,
    team: "1 Principal Designer, 2 Senior Engineers",
    coreDeliverables: [
      "Complete brand & digital system",
      "Flagship website + product workspace",
      "Shared tokens across marketing & app",
    ],
  },
] as const;

interface ScopeModule {
  id: string;
  label: string;
  detail: string;
  fee: number;
  weeks: number;
  deliverable: string;
}

const SCOPE_MODULES: readonly ScopeModule[] = [
  {
    id: "tokens",
    label: "Design system & tokens",
    detail: "Figma variables mirrored 1:1 to CSS/TS tokens",
    fee: 4000,
    weeks: 1,
    deliverable: "Documented dual-theme token library",
  },
  {
    id: "nextjs",
    label: "Production Next.js build",
    detail: "App Router, strict TypeScript, Lighthouse pass",
    fee: 6000,
    weeks: 2,
    deliverable: "Typed Next.js production codebase",
  },
  {
    id: "motion",
    label: "Art direction & motion",
    detail: "Custom hero visuals and scroll choreography",
    fee: 4500,
    weeks: 1,
    deliverable: "Art-directed hero scenes & reduced-motion states",
  },
  {
    id: "cms",
    label: "CMS & handover docs",
    detail: "Structured schemas and engineering walkthrough",
    fee: 2500,
    weeks: 1,
    deliverable: "Editorial CMS schema & handover playbook",
  },
] as const;

interface CadenceStage {
  step: string;
  window: string;
  title: string;
  description: string;
  artifact: string;
}

const CADENCE_STAGES: readonly CadenceStage[] = [
  {
    step: "01",
    window: "Week 01",
    title: "Frame & architecture",
    description:
      "We strip away unnecessary pages, lock information hierarchy, and agree on exact product facts before drawing UI.",
    artifact: "Written scope spec & page map",
  },
  {
    step: "02",
    window: "Weeks 02-03",
    title: "Direction in the browser",
    description:
      "No static 90-slide decks. We prototype typography, imagery, and core interactions directly in real browser code.",
    artifact: "Live staging link on day 5",
  },
  {
    step: "03",
    window: "Weeks 04-06",
    title: "Production build",
    description:
      "Every breakpoint, dark and light theme, keyboard focus state, and data view is engineered in clean commits.",
    artifact: "Typed PRs & responsive QA matrix",
  },
  {
    step: "04",
    window: "Final week",
    title: "Launch & transfer",
    description:
      "Performance verification, zero-leak runtime checks, and full repository handover to your internal engineering team.",
    artifact: "Production deploy & token docs",
  },
] as const;

const MANIFESTO_WORDS =
  "Most digital products look assembled by committee because they were. We work as a compact senior unit, keeping design and engineering in the same repository from day one so what launches matches what was intended.".split(
    " "
  );

function findScroller(el: HTMLElement | null): HTMLElement | null {
  let parent = el?.parentElement ?? null;
  while (parent) {
    const overflowY = getComputedStyle(parent).overflowY;
    if (overflowY === "auto" || overflowY === "scroll") return parent;
    parent = parent.parentElement;
  }
  return null;
}

function useElementScrollProgress(
  ref: React.RefObject<HTMLElement | null>,
  mode: "leave" | "section" | "page"
): MotionValue<number> {
  const progress = useMotionValue(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const scroller = findScroller(el);

    const update = () => {
      const rect = el.getBoundingClientRect();
      const sTop = scroller ? scroller.getBoundingClientRect().top : 0;
      const vh = scroller ? scroller.clientHeight : window.innerHeight;

      if (mode === "page") {
        const scrollTop = scroller ? scroller.scrollTop : window.scrollY;
        const maxScroll = scroller
          ? scroller.scrollHeight - scroller.clientHeight
          : document.documentElement.scrollHeight - window.innerHeight;
        progress.set(maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0);
        return;
      }

      if (mode === "leave") {
        const relTop = rect.top - sTop;
        const total = Math.max(1, rect.height);
        progress.set(Math.min(1, Math.max(0, -relTop / total)));
        return;
      }

      const relTop = rect.top - sTop;
      const start = vh * 0.86;
      const end = -rect.height * 0.15;
      const ratio = (start - relTop) / Math.max(1, start - end);
      progress.set(Math.min(1, Math.max(0, ratio)));
    };

    update();
    const target: HTMLElement | Window = scroller ?? window;
    target.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    if (scroller) ro.observe(scroller);

    return () => {
      target.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      ro.disconnect();
    };
  }, [ref, mode, progress]);

  return progress;
}

function AnimatedAmount({ value, prefix = "", suffix = "" }: { value: number; prefix?: string; suffix?: string }) {
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    const from = prevRef.current;
    prevRef.current = value;
    if (reduce || from === value) {
      setDisplay(value);
      return;
    }
    const controls = animate(from, value, {
      duration: 0.45,
      ease: MOTION.easeEditorial,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value, reduce]);

  return (
    <span className="tabular-nums">
      {prefix}
      {display.toLocaleString("en-US")}
      {suffix}
    </span>
  );
}

function MagneticButton({
  children,
  onClick,
  type = "button",
  disabled = false,
  className = "",
  style,
  isMobile,
  ariaLabel,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
  isMobile: boolean;
  ariaLabel?: string;
}) {
  const reduce = useReducedMotion();
  const btnRef = useRef<HTMLButtonElement>(null);
  const mx = useSpring(0, MOTION.springMagnet);
  const my = useSpring(0, MOTION.springMagnet);

  const handleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (isMobile || reduce || disabled) return;
    const rect = btnRef.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    mx.set(dx * 0.12);
    my.set(dy * 0.24);
  };

  const handleLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.button
      ref={btnRef}
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      whileTap={reduce || disabled ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.16, ease: MOTION.easeEditorial }}
      className={className}
      style={{ ...style, x: reduce ? 0 : mx, y: reduce ? 0 : my }}
    >
      {children}
    </motion.button>
  );
}

function WordScrubToken({
  word,
  index,
  total,
  progress,
  reduce,
}: {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
  reduce: boolean | null;
}) {
  const start = (index / total) * 0.62;
  const end = Math.min(1, start + 0.16);
  const opacity = useTransform(progress, [start, end], [0.24, 1]);

  if (reduce) {
    return <span className="inline-block mr-[0.26em]">{word}</span>;
  }

  return (
    <motion.span style={{ opacity }} className="inline-block mr-[0.26em]">
      {word}
    </motion.span>
  );
}

function CaseLiveUI({
  caseStudy,
  palette,
  isDark,
  isMobile,
}: {
  caseStudy: CaseStudy;
  palette: ThemeTokens;
  isDark: boolean;
  isMobile: boolean;
}) {
  const [currency, setCurrency] = useState<"EUR" | "CHF" | "GBP">("EUR");
  const [boundary, setBoundary] = useState<"near" | "mid">("near");
  const [bands, setBands] = useState({ thermal: true, visible: true, limb: false });

  if (caseStudy.id === "northgate") {
    const ledgerData: Record<
      "EUR" | "CHF" | "GBP",
      { balance: string; delta: string; rows: readonly { ref: string; entity: string; status: string; amount: string }[] }
    > = {
      EUR: {
        balance: "4,820,400",
        delta: "+142,800 net 7d",
        rows: [
          { ref: "NG-418", entity: "Nordic Rail Freight", status: "Settled", amount: "+284,000" },
          { ref: "NG-419", entity: "Zurich Clearing Pool", status: "Pending", amount: "-96,200" },
          { ref: "NG-420", entity: "Baltic Energy Grid", status: "Settled", amount: "+118,500" },
        ],
      },
      CHF: {
        balance: "2,190,850",
        delta: "+64,120 net 7d",
        rows: [
          { ref: "NG-302", entity: "Helvetia Optics AG", status: "Settled", amount: "+154,000" },
          { ref: "NG-303", entity: "Basel Logistics GmbH", status: "Settled", amount: "-48,880" },
          { ref: "NG-304", entity: "Geneva Treasury Node", status: "Queued", amount: "+41,000" },
        ],
      },
      GBP: {
        balance: "1,640,210",
        delta: "+31,450 net 7d",
        rows: [
          { ref: "NG-188", entity: "Thames Maritime Ltd", status: "Settled", amount: "+92,400" },
          { ref: "NG-189", entity: "Edinburgh Foundry", status: "Pending", amount: "-34,950" },
          { ref: "NG-190", entity: "North Sea Supply Co", status: "Settled", amount: "+68,000" },
        ],
      },
    };
    const active = ledgerData[currency];

    return (
      <div className="flex h-full w-full flex-col justify-between gap-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] uppercase tracking-[0.06em]" style={{ color: palette.muted, fontFamily: FONT.mono }}>
              Treasury Balance ({currency})
            </div>
            <div className="mt-1 flex items-baseline gap-2.5">
              <span className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] tabular-nums" style={{ color: palette.text }}>
                {active.balance}
              </span>
              <span className="text-xs tabular-nums" style={{ color: palette.accent, fontFamily: FONT.mono }}>
                {active.delta}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1 rounded-md border p-0.5" style={{ borderColor: palette.line, backgroundColor: palette.bg }}>
            {(["EUR", "CHF", "GBP"] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setCurrency(code)}
                className="relative min-h-[32px] px-2.5 text-xs font-medium cursor-pointer rounded"
                style={{
                  fontFamily: FONT.mono,
                  color: currency === code ? palette.accentInk : palette.muted,
                  backgroundColor: currency === code ? palette.accent : "transparent",
                }}
              >
                {code}
              </button>
            ))}
          </div>
        </div>

        <svg viewBox="0 0 420 74" className="w-full h-16 overflow-visible" aria-hidden="true">
          <line x1="0" y1="68" x2="420" y2="68" stroke={palette.line} strokeWidth="1" />
          <line x1="0" y1="36" x2="420" y2="36" stroke={palette.line} strokeDasharray="3 4" strokeWidth="1" />
          <path
            d={
              currency === "EUR"
                ? "M 0 56 L 68 48 L 136 52 L 204 34 L 272 28 L 340 22 L 420 12"
                : currency === "CHF"
                  ? "M 0 50 L 68 44 L 136 38 L 204 42 L 272 26 L 340 24 L 420 18"
                  : "M 0 60 L 68 52 L 136 46 L 204 38 L 272 40 L 340 28 L 420 20"
            }
            fill="none"
            stroke={palette.accent}
            strokeWidth="2"
          />
        </svg>

        <div className="border-t" style={{ borderColor: palette.line }}>
          {active.rows.map((row) => (
            <div
              key={row.ref}
              className="grid grid-cols-12 items-center gap-2 border-b py-2 text-xs"
              style={{ borderColor: palette.line }}
            >
              <span className="col-span-2 tabular-nums" style={{ color: palette.muted, fontFamily: FONT.mono }}>
                {row.ref}
              </span>
              <span className="col-span-5 truncate font-medium" style={{ color: palette.text }}>
                {row.entity}
              </span>
              {!isMobile && (
                <span className="col-span-2 text-[11px]" style={{ color: palette.muted, fontFamily: FONT.mono }}>
                  {row.status}
                </span>
              )}
              <span
                className={`${isMobile ? "col-span-5" : "col-span-3"} text-right font-medium tabular-nums`}
                style={{ color: row.amount.startsWith("+") ? palette.text : palette.muted, fontFamily: FONT.mono }}
              >
                {row.amount}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (caseStudy.id === "kora") {
    return (
      <div className="flex h-full w-full flex-col justify-between gap-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] uppercase tracking-[0.06em]" style={{ color: palette.muted, fontFamily: FONT.mono }}>
              Kora M-04 Reference Monitor
            </div>
            <div className="mt-1 text-lg sm:text-xl font-semibold tracking-[-0.02em]" style={{ color: palette.text }}>
              On-Axis Acoustic Response
            </div>
          </div>
          <div className="flex items-center gap-1 rounded-md border p-0.5" style={{ borderColor: palette.line, backgroundColor: palette.bg }}>
            {(
              [
                { id: "near", label: "Nearfield 1.2m" },
                { id: "mid", label: "Midfield 2.6m" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setBoundary(opt.id)}
                className="min-h-[32px] px-2.5 text-xs font-medium cursor-pointer rounded"
                style={{
                  fontFamily: FONT.mono,
                  color: boundary === opt.id ? palette.accentInk : palette.muted,
                  backgroundColor: boundary === opt.id ? palette.accent : "transparent",
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <svg viewBox="0 0 440 130" className="w-full h-32" aria-hidden="true">
          {[25, 55, 85, 115].map((y) => (
            <line key={y} x1="0" y1={y} x2="440" y2={y} stroke={palette.line} strokeWidth="1" />
          ))}
          {[60, 150, 240, 330, 410].map((x) => (
            <line key={x} x1={x} y1="12" x2={x} y2="118" stroke={palette.line} strokeDasharray="2 4" strokeWidth="1" />
          ))}
          <path
            d={
              boundary === "near"
                ? "M 0 108 C 28 102, 46 60, 74 56 C 140 53, 210 55, 290 54 C 350 54, 396 56, 440 66"
                : "M 0 112 C 32 98, 56 54, 88 52 C 150 56, 224 58, 304 56 C 360 58, 404 62, 440 74"
            }
            fill="none"
            stroke={palette.accent}
            strokeWidth="2.2"
          />
          <path
            d={
              boundary === "near"
                ? "M 0 114 C 36 106, 62 72, 92 68 C 166 64, 246 70, 332 76 C 382 80, 412 88, 440 96"
                : "M 0 116 C 40 108, 72 76, 108 72 C 176 70, 260 76, 344 84 C 388 88, 418 96, 440 104"
            }
            fill="none"
            stroke={palette.muted}
            strokeDasharray="4 4"
            strokeWidth="1.2"
          />
        </svg>

        <div className="grid grid-cols-3 gap-3 border-t pt-3" style={{ borderColor: palette.line }}>
          <div>
            <div className="text-[11px]" style={{ color: palette.muted, fontFamily: FONT.mono }}>
              Tolerance
            </div>
            <div className="mt-0.5 text-sm font-semibold tabular-nums" style={{ color: palette.text }}>
              {boundary === "near" ? "+/- 1.1 dB" : "+/- 1.6 dB"}
            </div>
          </div>
          <div>
            <div className="text-[11px]" style={{ color: palette.muted, fontFamily: FONT.mono }}>
              Crossover
            </div>
            <div className="mt-0.5 text-sm font-semibold tabular-nums" style={{ color: palette.text }}>
              2,150 Hz
            </div>
          </div>
          <div>
            <div className="text-[11px]" style={{ color: palette.muted, fontFamily: FONT.mono }}>
              Enclosure
            </div>
            <div className="mt-0.5 text-sm font-semibold" style={{ color: palette.text }}>
              Cast aluminum
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col justify-between gap-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium" style={{ color: palette.text, fontFamily: FONT.mono }}>
          GET /v2/optics/pass/589nm
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { key: "thermal", label: "Thermal IR" },
              { key: "visible", label: "Visible 589nm" },
              { key: "limb", label: "Limb Axis" },
            ] as const
          ).map((layer) => {
            const on = bands[layer.key];
            return (
              <button
                key={layer.key}
                type="button"
                onClick={() => setBands((prev) => ({ ...prev, [layer.key]: !prev[layer.key] }))}
                className="min-h-[30px] rounded border px-2.5 text-[11px] font-medium cursor-pointer transition-colors"
                style={{
                  fontFamily: FONT.mono,
                  borderColor: on ? palette.accent : palette.line,
                  color: on ? palette.text : palette.muted,
                  backgroundColor: on ? (isDark ? "rgba(229,149,79,0.12)" : "rgba(184,90,30,0.1)") : "transparent",
                }}
              >
                {layer.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        className="relative flex-1 min-h-[140px] overflow-hidden rounded-lg border"
        style={{ borderColor: palette.line, backgroundColor: palette.bg }}
      >
        <svg viewBox="0 0 420 150" className="h-full w-full" aria-hidden="true">
          {bands.visible && (
            <g stroke={palette.line} strokeWidth="1" fill="none">
              <line x1="0" y1="50" x2="420" y2="50" />
              <line x1="0" y1="100" x2="420" y2="100" />
              <line x1="105" y1="0" x2="105" y2="150" />
              <line x1="210" y1="0" x2="210" y2="150" />
              <line x1="315" y1="0" x2="315" y2="150" />
            </g>
          )}
          {bands.thermal && (
            <g stroke={palette.accent} strokeOpacity="0.82" strokeWidth="1.6" fill="none">
              <path d="M 0 128 Q 210 42 420 128" />
              <path d="M 24 134 Q 210 62 396 134" strokeOpacity="0.4" />
            </g>
          )}
          {bands.limb && (
            <g stroke={palette.text} strokeWidth="1.4" strokeDasharray="4 4" fill="none">
              <line x1="210" y1="18" x2="210" y2="136" />
              <circle cx="210" cy="84" r="24" />
            </g>
          )}
        </svg>
      </div>

      <div className="flex items-center justify-between text-xs tabular-nums" style={{ color: palette.muted, fontFamily: FONT.mono }}>
        <span>Payload: 14.2 KB gzip</span>
        <span>Active passes: {Object.values(bands).filter(Boolean).length} / 3</span>
      </div>
    </div>
  );
}

export function HelionStudioPreview() {
  const { config, deviceMode } = useTemplateCustomizer();
  const reduce = useReducedMotion();
  const uid = useId();

  const isDark = config.theme !== "light";
  const P = isDark ? PALETTE.dark : PALETTE.light;
  const brand = config.brandName?.trim() || "Helion";
  const displayHeadline = config.heroTitle?.trim() || "Design and software studio for teams that ship.";
  const displayLead =
    config.heroSubtitle?.trim() ||
    "We design and build websites, interfaces, and software that drive results. Small senior team. Direct with the builders.";

  const rootRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const manifestoRef = useRef<HTMLElement>(null);
  const processRef = useRef<HTMLElement>(null);

  const [containerWidth, setContainerWidth] = useState(1280);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [headerElevated, setHeaderElevated] = useState(false);

  const [activeCaseId, setActiveCaseId] = useState<CaseId>("northgate");
  const [caseTab, setCaseTab] = useState<"visual" | "live" | "spec">("visual");
  const [mobileOpenCase, setMobileOpenCase] = useState<CaseId>("northgate");

  const [selectedTrack, setSelectedTrack] = useState<ScopeTrackId>("brand");
  const [selectedPace, setSelectedPace] = useState<PaceId>("sprint");
  const [selectedModules, setSelectedModules] = useState<Record<string, boolean>>({
    tokens: true,
    nextjs: true,
    motion: false,
    cms: false,
  });

  const [attachedScope, setAttachedScope] = useState<string>("");
  const [briefName, setBriefName] = useState("");
  const [briefEmail, setBriefEmail] = useState("");
  const [briefNote, setBriefNote] = useState("");
  const [briefError, setBriefError] = useState("");
  const [briefSubmitted, setBriefSubmitted] = useState(false);

  const [copiedEmail, setCopiedEmail] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const pointerX = useSpring(0, MOTION.springParallax);
  const pointerY = useSpring(0, MOTION.springParallax);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileNavOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileNavOpen]);

  const isMobile = deviceMode === "mobile" || containerWidth < 640;
  const isTablet = !isMobile && (deviceMode === "tablet" || containerWidth < 1024);
  const isDesktop = !isMobile && !isTablet;

  useEffect(() => {
    if (!isMobile && mobileNavOpen) {
      setMobileNavOpen(false);
    }
  }, [isMobile, mobileNavOpen]);

  const pageProgress = useElementScrollProgress(rootRef, "page");
  const heroLeaveProgress = useElementScrollProgress(heroRef, "leave");
  const manifestoProgress = useElementScrollProgress(manifestoRef, "section");
  const processProgress = useElementScrollProgress(processRef, "section");

  const smoothPageProgress = useSpring(pageProgress, { stiffness: 180, damping: 28, mass: 0.4 });
  const smoothProcessProgress = useSpring(processProgress, { stiffness: 160, damping: 26, mass: 0.5 });

  const heroImageScale = useTransform(heroLeaveProgress, [0, 1], [1.03, 1.13]);
  const heroImageY = useTransform(heroLeaveProgress, [0, 1], [0, isMobile ? 24 : 52]);
  const wordmarkShift = useTransform(heroLeaveProgress, [0, 1], [0, isMobile ? 16 : 38]);

  useEffect(() => {
    const unsubPage = pageProgress.on("change", (v) => {
      setHeaderElevated(v > 0.08);
    });
    return () => {
      unsubPage();
    };
  }, [pageProgress]);

  const scrollToSection = useCallback((sectionId: string) => {
    setMobileNavOpen(false);
    const root = rootRef.current;
    if (!root) return;
    const target = root.querySelector(`[data-section-id="${sectionId}"]`) as HTMLElement | null;
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleHeroPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (isMobile || reduce) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      pointerX.set(-nx * 14);
      pointerY.set(-ny * 8);
    },
    [isMobile, reduce, pointerX, pointerY]
  );

  const handleHeroPointerLeave = useCallback(() => {
    pointerX.set(0);
    pointerY.set(0);
  }, [pointerX, pointerY]);

  const activeCase = useMemo(
    () => CASE_STUDIES.find((c) => c.id === activeCaseId) ?? CASE_STUDIES[0],
    [activeCaseId]
  );

  const scopeSummary = useMemo(() => {
    const track = SCOPE_TRACKS.find((t) => t.id === selectedTrack) ?? SCOPE_TRACKS[0];
    const activeMods = SCOPE_MODULES.filter((m) => selectedModules[m.id]);
    const paceFee = selectedPace === "partner" ? 11000 : 0;
    const paceWeeks = selectedPace === "partner" ? 3 : 0;

    const totalFee = track.baseFee + paceFee + activeMods.reduce((sum, m) => sum + m.fee, 0);
    const totalWeeks = track.baseWeeks + paceWeeks + activeMods.reduce((sum, m) => sum + m.weeks, 0);
    const deliverables = [
      ...track.coreDeliverables,
      ...activeMods.map((m) => m.deliverable),
      ...(selectedPace === "partner" ? ["Bi-weekly architecture & design reviews"] : []),
    ];

    return {
      track,
      totalFee,
      totalWeeks,
      deliverables,
      summaryLine: `${track.label} (${selectedPace === "sprint" ? "Fixed Sprint" : "Embedded Partner"}) - $${totalFee.toLocaleString("en-US")} / ${totalWeeks} wk`,
    };
  }, [selectedTrack, selectedPace, selectedModules]);

  const handleAttachScope = useCallback(() => {
    setAttachedScope(scopeSummary.summaryLine);
    setBriefSubmitted(false);
    scrollToSection("contact");
  }, [scopeSummary.summaryLine, scrollToSection]);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText("hello@helion.studio");
      setCopiedEmail(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      setCopiedEmail(false);
    }
  }, []);

  const handleBriefSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanName = briefName.trim();
    const cleanEmail = briefEmail.trim();
    const cleanNote = briefNote.trim();

    if (!cleanName) {
      setBriefError("Enter your name so we know who to address.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setBriefError("Enter a valid work email address.");
      return;
    }
    if (cleanNote.length < 12) {
      setBriefError("Add a short note (at least two sentences) about what you are building.");
      return;
    }

    setBriefError("");
    setBriefSubmitted(true);
  };

  const headlineLines = useMemo(() => {
    if (displayHeadline === "Design and software studio for teams that ship.") {
      return ["Design and software", "studio for teams", "that ship."];
    }
    const words = displayHeadline.split(/\s+/).filter(Boolean);
    if (words.length <= 3) return [displayHeadline];
    const perLine = Math.ceil(words.length / 3);
    const lines: string[] = [];
    for (let i = 0; i < words.length; i += perLine) {
      lines.push(words.slice(i, i + perLine).join(" "));
    }
    return lines;
  }, [displayHeadline]);

  const padX = isMobile ? "px-5" : isTablet ? "px-8" : "px-12";
  const secPadY = isMobile ? "py-14" : isTablet ? "py-20" : "py-28";
  const headerH = isMobile ? 64 : 76;
  const scopeIdPrefix = uid.replace(/:/g, "");

  const headerInk = headerElevated && !isDark ? P.text : PALETTE.dark.text;
  const headerMuted = headerElevated && !isDark ? P.muted : PALETTE.dark.muted;
  const headerAccent = headerElevated && !isDark ? P.accent : PALETTE.dark.accent;

  return (
    <div
      ref={rootRef}
      data-helion-root={scopeIdPrefix}
      className="relative w-full overflow-x-clip antialiased"
      style={{
        backgroundColor: P.bg,
        color: P.text,
        fontFamily: FONT.body,
      }}
    >
      <link rel="stylesheet" href={FONT_URL} />
      <style>{`
        [data-helion-root="${scopeIdPrefix}"] ::selection {
          background-color: ${P.accent};
          color: ${P.accentInk};
        }
        [data-helion-root="${scopeIdPrefix}"] *:focus-visible {
          outline: 2px solid ${P.accent};
          outline-offset: 2px;
        }
      `}</style>

      {/* STICKY HEADER */}
      <header
        className="sticky top-0 z-40 w-full transition-colors duration-300"
        style={{
          height: headerH,
          marginBottom: -headerH,
          backgroundColor: headerElevated || mobileNavOpen ? P.headerBg : "transparent",
          borderBottom: headerElevated || mobileNavOpen ? `1px solid ${P.line}` : "1px solid transparent",
          backdropFilter: headerElevated || mobileNavOpen ? "blur(12px)" : "none",
        }}
      >
        <div className={`mx-auto flex h-full max-w-[1200px] items-center justify-between ${padX}`}>
          <button
            type="button"
            onClick={() => scrollToSection("top")}
            className="group inline-flex min-h-[44px] items-center gap-2.5 text-left cursor-pointer"
            aria-label={`${brand} home`}
          >
            {config.customLogoUrl ? (
              <img
                src={config.customLogoUrl}
                alt={brand}
                className="h-6 w-6 rounded-sm object-cover"
              />
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M4 4H8.5V10.25H15.5V4H20V20H15.5V13.75H8.5V20H4V4Z"
                  fill={headerInk}
                />
                <rect x="10.25" y="10.25" width="3.5" height="3.5" fill={headerAccent} />
              </svg>
            )}
            <span
              className="text-sm font-semibold tracking-[-0.02em]"
              style={{ color: headerInk, fontFamily: FONT.display }}
            >
              {brand}
            </span>
          </button>

          {isDesktop && (
            <nav aria-label="Primary navigation" className="flex items-center gap-8">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className="group relative inline-flex min-h-[44px] items-center text-[13.5px] font-medium cursor-pointer"
                  style={{ color: headerInk }}
                >
                  <span className="opacity-78 transition-opacity duration-200 group-hover:opacity-100">
                    {item.label}
                  </span>
                  <span
                    className="pointer-events-none absolute left-0 bottom-2.5 h-px w-full origin-right scale-x-0 transition-transform duration-300 group-hover:origin-left group-hover:scale-x-100"
                    style={{ backgroundColor: headerAccent }}
                  />
                </button>
              ))}
              <button
                type="button"
                onClick={() => scrollToSection("contact")}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3.5 text-[13px] font-medium cursor-pointer transition-colors"
                style={{
                  borderColor: headerElevated ? P.line : "rgba(243, 239, 234, 0.16)",
                  backgroundColor: headerElevated ? P.surface : "rgba(18, 16, 14, 0.55)",
                  color: headerInk,
                }}
              >
                <span>Contact</span>
                <ArrowUpRight className="h-3.5 w-3.5" style={{ color: headerAccent }} aria-hidden="true" />
              </button>
            </nav>
          )}

          {isDesktop && <div className="w-16" aria-hidden="true" />}

          {(isMobile || isTablet) && (
            <button
              type="button"
              onClick={() => setMobileNavOpen((open) => !open)}
              aria-expanded={mobileNavOpen}
              aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border cursor-pointer"
              style={{
                borderColor: headerElevated ? P.line : "rgba(243, 239, 234, 0.16)",
                color: headerInk,
                backgroundColor: headerElevated ? P.surface : "rgba(18, 16, 14, 0.6)",
              }}
            >
              {mobileNavOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          )}
        </div>

        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-[1.5px] origin-left"
          style={{
            backgroundColor: headerAccent,
            scaleX: reduce ? pageProgress : smoothPageProgress,
          }}
        />

        <AnimatePresence>
          {mobileNavOpen && (isMobile || isTablet) && (
            <motion.div
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: MOTION.easeEditorial }}
              className={`border-b ${padX} py-5`}
              style={{ backgroundColor: P.bg, borderColor: P.line }}
            >
              <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className="flex min-h-[44px] items-center justify-between border-b py-2.5 text-left text-base font-medium cursor-pointer"
                    style={{ borderColor: P.line, color: P.text }}
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="h-4 w-4" style={{ color: P.muted }} aria-hidden="true" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => scrollToSection("contact")}
                  className="mt-4 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold cursor-pointer"
                  style={{ backgroundColor: P.accent, color: P.accentInk }}
                >
                  <span>Start a project</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* SECTION 1: ATMOSPHERIC LUMINOUS HORIZON HERO */}
      <section
        ref={heroRef}
        data-section-id="top"
        onPointerMove={handleHeroPointerMove}
        onPointerLeave={handleHeroPointerLeave}
        className="relative flex w-full flex-col justify-between overflow-hidden"
        style={{
          backgroundColor: PALETTE.dark.bg,
          color: PALETTE.dark.text,
          minHeight: isMobile ? "660px" : isTablet ? "740px" : "min(860px, 95svh)",
          paddingTop: isMobile ? headerH + 46 : isTablet ? headerH + 115 : headerH + 160,
        }}
      >
        {/* Full-bleed atmospheric luminous horizon with GPU scroll & pointer parallax */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          style={{
            scale: reduce ? 1.03 : heroImageScale,
            y: reduce ? 0 : heroImageY,
            x: reduce || isMobile ? 0 : pointerX,
          }}
        >
          <motion.img
            src={HERO_ECLIPSE_IMG}
            alt=""
            style={{
              y: reduce || isMobile ? 0 : pointerY,
              objectPosition: isMobile ? "50% 60%" : isTablet ? "50% 56%" : "50% 54%",
            }}
            className="h-full w-full object-cover select-none"
          />
        </motion.div>

        {/* Subtle directional readability scrim and smooth bottom blend into page ground */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            backgroundImage: isDark
              ? "linear-gradient(to bottom, rgba(6,5,5,0.22) 0%, rgba(6,5,5,0.02) 45%, rgba(6,5,5,0.08) 76%, #060505 100%)"
              : "linear-gradient(to bottom, rgba(6,5,5,0.24) 0%, rgba(6,5,5,0.04) 48%, rgba(6,5,5,0.18) 80%, #F5F1EA 100%)",
          }}
        />

        {/* Oversized architectural studio wordmark framed below the illuminated horizon */}
        <motion.div
          aria-hidden="true"
          style={{ y: reduce ? 0 : wordmarkShift }}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center overflow-hidden select-none"
        >
          <span
            className="block whitespace-nowrap text-center font-bold leading-[0.78]"
            style={{
              fontFamily: FONT.display,
              letterSpacing: "-0.055em",
              fontSize: isMobile ? "5.2rem" : isTablet ? "9.2rem" : "clamp(10rem, 18vw, 16.5rem)",
              color: isDark ? "rgba(243, 239, 234, 0.075)" : "rgba(243, 239, 234, 0.14)",
              transform: isMobile ? "translateY(10%)" : "translateY(12%)",
            }}
          >
            {brand}
          </span>
        </motion.div>

        {/* Upper-mid Hero Copy Band (positioned cleanly above the rising solar eclipse crest) */}
        <div className={`relative z-20 mx-auto w-full max-w-[1200px] ${padX}`}>
          <div
            className={
              isMobile
                ? "flex flex-col gap-5"
                : "grid grid-cols-12 items-end gap-8"
            }
          >
            <div className={isMobile ? "w-full" : "col-span-7"}>
              <h1
                className="font-bold"
                style={{
                  fontFamily: FONT.display,
                  fontSize: isMobile
                    ? "2.25rem"
                    : isTablet
                      ? "2.75rem"
                      : "clamp(2.85rem, 4.3vw, 4.15rem)",
                  lineHeight: isMobile ? 1.03 : 0.99,
                  letterSpacing: "-0.042em",
                  color: PALETTE.dark.text,
                  textWrap: "balance",
                }}
              >
                {headlineLines.map((line, idx) => (
                  <span key={`${line}-${idx}`} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
                    <motion.span
                      className="block"
                      initial={reduce ? { y: 0 } : { y: "110%" }}
                      animate={{ y: 0 }}
                      transition={{
                        duration: reduce ? 0 : MOTION.revealDuration,
                        delay: reduce ? 0 : 0.06 + idx * MOTION.stagger,
                        ease: MOTION.easeEditorial,
                      }}
                    >
                      {line}
                    </motion.span>
                  </span>
                ))}
              </h1>
            </div>

            <motion.div
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduce ? 0 : 0.65, delay: reduce ? 0 : 0.24, ease: MOTION.easeEditorial }}
              className={isMobile ? "w-full" : "col-span-5 pb-1"}
            >
              <p
                className="max-w-[38ch]"
                style={{
                  fontSize: isMobile ? "14.5px" : "15.5px",
                  lineHeight: 1.58,
                  color: "rgba(243, 239, 234, 0.76)",
                  textWrap: "pretty",
                }}
              >
                {displayLead}
              </p>

              <div className={`mt-5 flex ${isMobile ? "flex-col gap-2.5" : "flex-wrap items-center gap-4"}`}>
                <MagneticButton
                  isMobile={isMobile}
                  onClick={() => scrollToSection("contact")}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold cursor-pointer transition-opacity hover:opacity-95 ${
                    isMobile ? "w-full" : ""
                  }`}
                  style={{
                    backgroundColor: PALETTE.dark.accent,
                    color: PALETTE.dark.accentInk,
                  }}
                >
                  <span>Talk to the founders</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </MagneticButton>

                <button
                  type="button"
                  onClick={() => scrollToSection("work")}
                  className={`group inline-flex min-h-[44px] items-center justify-center gap-2 text-sm font-medium cursor-pointer ${
                    isMobile ? "w-full rounded-lg border px-4" : "px-1"
                  }`}
                  style={{
                    color: PALETTE.dark.text,
                    borderColor: isMobile ? "rgba(243, 239, 234, 0.18)" : "transparent",
                    backgroundColor: isMobile ? "rgba(9, 8, 7, 0.56)" : "transparent",
                  }}
                >
                  <span>View work</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    style={{ color: PALETTE.dark.accent }}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Open lower aperture framing the luminous horizon arc & wordmark */}
        <div
          className={`relative z-20 mx-auto flex w-full max-w-[1200px] items-end justify-between pb-6 ${padX}`}
          style={{ height: isMobile ? "225px" : isTablet ? "265px" : "310px" }}
        >
          <span
            className="text-xs"
            style={{ color: isDark ? PALETTE.dark.muted : P.muted, fontFamily: FONT.mono }}
          >
            Copenhagen / Zurich
          </span>
          <span
            className="text-xs tabular-nums"
            style={{ color: isDark ? PALETTE.dark.muted : P.muted, fontFamily: FONT.mono }}
          >
            Direct studio model
          </span>
        </div>
      </section>

      {/* SECTION 2: TYPOGRAPHIC MANIFESTO (PURE TYPOGRAPHY, ZERO CARDS) */}
      {!config.hiddenSections?.approach && (
        <section
          ref={manifestoRef}
          data-section-id="approach"
          className={`relative w-full border-t ${secPadY}`}
          style={{ borderColor: P.line }}
        >
          <div className={`mx-auto max-w-[1200px] ${padX}`}>
            <div className={isMobile ? "flex flex-col gap-6" : "grid grid-cols-12 gap-8"}>
              <div className={isMobile ? "" : "col-span-3 pt-2"}>
                <div className="text-xs tabular-nums" style={{ color: P.accent, fontFamily: FONT.mono }}>
                  01 / Approach
                </div>
              </div>

              <div className={isMobile ? "" : "col-span-9"}>
                <p
                  className="font-medium tracking-[-0.028em]"
                  style={{
                    fontFamily: FONT.display,
                    fontSize: isMobile ? "1.55rem" : isTablet ? "2rem" : "clamp(2.15rem, 3.2vw, 2.85rem)",
                    lineHeight: 1.24,
                    color: P.text,
                  }}
                >
                  {MANIFESTO_WORDS.map((word, idx) => (
                    <WordScrubToken
                      key={`${word}-${idx}`}
                      word={word}
                      index={idx}
                      total={MANIFESTO_WORDS.length}
                      progress={manifestoProgress}
                      reduce={reduce}
                    />
                  ))}
                </p>

                <div
                  className={`mt-12 border-t pt-8 ${
                    isMobile
                      ? "flex flex-col gap-6"
                      : isTablet
                        ? "grid grid-cols-2 gap-8"
                        : "grid grid-cols-3 gap-10"
                  }`}
                  style={{ borderColor: P.line }}
                >
                  {OPERATING_RULES.map((rule, idx) => (
                    <motion.div
                      key={rule.title}
                      initial={reduce ? { opacity: 1 } : { opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-12% 0px" }}
                      transition={{
                        duration: reduce ? 0 : 0.6,
                        delay: reduce ? 0 : idx * 0.08,
                        ease: MOTION.easeEditorial,
                      }}
                    >
                      <h3 className="text-base font-semibold tracking-[-0.015em]" style={{ color: P.text }}>
                        {rule.title}
                      </h3>
                      <p className="mt-2 text-sm leading-[1.6]" style={{ color: P.muted }}>
                        {rule.body}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 3: SELECTED WORK INDEX + REAL STUDIO PHOTOGRAPHY & LIVE INTERACTIVE UI */}
      {!config.hiddenSections?.work && (
        <section
          data-section-id="work"
          className={`relative w-full border-t ${secPadY}`}
          style={{ borderColor: P.line }}
        >
          <div className={`mx-auto max-w-[1200px] ${padX}`}>
            <div className={`flex ${isMobile ? "flex-col gap-3" : "items-end justify-between gap-6"} mb-10`}>
              <div>
                <div className="text-xs tabular-nums" style={{ color: P.accent, fontFamily: FONT.mono }}>
                  02 / Selected work
                </div>
                <h2
                  className="mt-2 font-semibold tracking-[-0.035em]"
                  style={{
                    fontFamily: FONT.display,
                    fontSize: isMobile ? "1.95rem" : isTablet ? "2.4rem" : "clamp(2.35rem, 3.6vw, 3.1rem)",
                    lineHeight: 1.06,
                    color: P.text,
                  }}
                >
                  Shipped work, inspectable up close.
                </h2>
              </div>
              <p className="max-w-[38ch] text-sm leading-[1.55]" style={{ color: P.muted }}>
                Switch between studio visuals, interactive product interfaces, and system notes.
              </p>
            </div>

            {isMobile ? (
              <div className="border-t" style={{ borderColor: P.line }}>
                {CASE_STUDIES.map((item) => {
                  const open = mobileOpenCase === item.id;
                  return (
                    <div key={item.id} className="border-b" style={{ borderColor: P.line }}>
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => setMobileOpenCase(item.id)}
                        className="flex min-h-[60px] w-full items-center justify-between gap-3 py-4 text-left cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2.5">
                            <span className="text-xs tabular-nums" style={{ color: P.accent, fontFamily: FONT.mono }}>
                              {item.index}
                            </span>
                            <span className="truncate text-lg font-semibold tracking-[-0.02em]" style={{ color: P.text }}>
                              {item.client}
                            </span>
                          </div>
                          <div className="mt-0.5 pl-7 text-xs" style={{ color: P.muted }}>
                            {item.discipline} ({item.year})
                          </div>
                        </div>
                        <ChevronDown
                          className="h-4 w-4 shrink-0 transition-transform duration-300"
                          style={{
                            color: open ? P.accent : P.muted,
                            transform: open ? "rotate(180deg)" : "rotate(0deg)",
                          }}
                          aria-hidden="true"
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {open && (
                          <motion.div
                            initial={reduce ? { opacity: 1 } : { height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                            transition={{ duration: 0.32, ease: MOTION.easeEditorial }}
                            className="overflow-hidden"
                          >
                            <div className="pb-5 space-y-4">
                              <p className="text-sm leading-[1.58]" style={{ color: P.muted }}>
                                {item.summary}
                              </p>
                              <div
                                className="overflow-hidden rounded-xl border"
                                style={{ borderColor: P.line, backgroundColor: P.surface }}
                              >
                                <div className="aspect-[16/10] w-full overflow-hidden">
                                  <img
                                    src={item.image}
                                    alt={item.imageAlt}
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                                <div className="border-t" style={{ borderColor: P.line }}>
                                  <CaseLiveUI caseStudy={item} palette={P} isDark={isDark} isMobile={true} />
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className={isTablet ? "flex flex-col gap-6" : "grid grid-cols-12 gap-8 items-start"}>
                <div
                  className={isTablet ? "grid grid-cols-3 gap-3" : "col-span-5 border-t"}
                  style={{ borderColor: P.line }}
                >
                  {CASE_STUDIES.map((item) => {
                    const isActive = activeCase.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveCaseId(item.id)}
                        onMouseEnter={() => {
                          if (isDesktop) setActiveCaseId(item.id);
                        }}
                        className={`group relative w-full text-left cursor-pointer transition-colors ${
                          isTablet ? "rounded-xl border p-4" : "border-b px-4 py-5"
                        }`}
                        style={{
                          borderColor: isTablet && isActive ? P.accent : P.line,
                          backgroundColor: isActive ? P.surface : "transparent",
                        }}
                      >
                        {!isTablet && isActive && (
                          <motion.span
                            layoutId={`work-active-rule-${scopeIdPrefix}`}
                            transition={reduce ? { duration: 0 } : MOTION.springLayout}
                            className="absolute left-0 top-0 bottom-0 w-[2px]"
                            style={{ backgroundColor: P.accent }}
                          />
                        )}
                        <div className="flex items-baseline justify-between gap-3">
                          <div className="flex items-baseline gap-3">
                            <span
                              className="text-xs tabular-nums"
                              style={{ color: isActive ? P.accent : P.muted, fontFamily: FONT.mono }}
                            >
                              {item.index}
                            </span>
                            <span className="text-lg font-semibold tracking-[-0.02em]" style={{ color: P.text }}>
                              {item.client}
                            </span>
                          </div>
                          <span className="text-xs tabular-nums" style={{ color: P.muted, fontFamily: FONT.mono }}>
                            {item.year}
                          </span>
                        </div>
                        <div className="mt-1.5 pl-7 text-xs" style={{ color: P.muted }}>
                          {item.discipline}
                        </div>
                        {!isTablet && (
                          <p className="mt-2.5 pl-7 text-sm leading-[1.55]" style={{ color: P.muted }}>
                            {item.summary}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className={isTablet ? "w-full" : "col-span-7"}>
                  <div
                    className="overflow-hidden rounded-xl border"
                    style={{ borderColor: P.line, backgroundColor: P.surface }}
                  >
                    <div
                      className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5"
                      style={{ borderColor: P.line }}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-medium" style={{ color: P.text }}>
                          {activeCase.client}
                        </span>
                        <span className="text-xs tabular-nums" style={{ color: P.muted, fontFamily: FONT.mono }}>
                          {activeCase.duration}
                        </span>
                      </div>

                      <div
                        className="inline-flex rounded-lg border p-0.5"
                        style={{ borderColor: P.line, backgroundColor: P.bg }}
                      >
                        {(
                          [
                            { id: "visual", label: "Visual" },
                            { id: "live", label: "Live UI" },
                            { id: "spec", label: "System Spec" },
                          ] as const
                        ).map((tab) => {
                          const on = caseTab === tab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => setCaseTab(tab.id)}
                              className="relative min-h-[32px] px-3 text-xs font-medium cursor-pointer rounded-md"
                              style={{ color: on ? P.accentInk : P.muted }}
                            >
                              {on && (
                                <motion.span
                                  layoutId={`case-view-pill-${scopeIdPrefix}`}
                                  transition={reduce ? { duration: 0 } : MOTION.springLayout}
                                  className="absolute inset-0 rounded-md"
                                  style={{ backgroundColor: P.accent }}
                                />
                              )}
                              <span className="relative z-10">{tab.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="min-h-[360px]">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={`${activeCase.id}-${caseTab}`}
                          initial={reduce ? { opacity: 1 } : { opacity: 0, clipPath: "inset(0 0 8% 0)" }}
                          animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
                          exit={reduce ? { opacity: 0 } : { opacity: 0 }}
                          transition={{ duration: reduce ? 0 : 0.36, ease: MOTION.easeClip }}
                          className="h-full"
                        >
                          {caseTab === "visual" ? (
                            <div className="flex flex-col">
                              <div className="group relative aspect-[16/10] w-full overflow-hidden">
                                <motion.img
                                  src={activeCase.image}
                                  alt={activeCase.imageAlt}
                                  whileHover={reduce ? undefined : { scale: 1.04 }}
                                  transition={{ duration: 0.75, ease: MOTION.easeEditorial }}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                              <div
                                className="flex items-center justify-between gap-4 border-t px-5 py-3 text-xs"
                                style={{ borderColor: P.line }}
                              >
                                <span style={{ color: P.text }}>{activeCase.caption}</span>
                                <span style={{ color: P.muted, fontFamily: FONT.mono }}>{activeCase.stack}</span>
                              </div>
                            </div>
                          ) : caseTab === "live" ? (
                            <CaseLiveUI caseStudy={activeCase} palette={P} isDark={isDark} isMobile={false} />
                          ) : (
                            <div className="flex h-full flex-col justify-between gap-6 p-6">
                              <div>
                                <div className="text-xs" style={{ color: P.accent, fontFamily: FONT.mono }}>
                                  Engineering & design notes
                                </div>
                                <p className="mt-2.5 max-w-[54ch] text-base leading-[1.6]" style={{ color: P.text }}>
                                  {activeCase.architectureNote}
                                </p>
                              </div>

                              <div className="grid grid-cols-3 gap-4 border-y py-4" style={{ borderColor: P.line }}>
                                {activeCase.metrics.map((m) => (
                                  <div key={m.label}>
                                    <div className="text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                                      {m.label}
                                    </div>
                                    <div className="mt-1 text-lg font-semibold tabular-nums" style={{ color: P.text }}>
                                      {m.value}
                                    </div>
                                  </div>
                                ))}
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-4">
                                <div>
                                  <div className="text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                                    Delivered scope
                                  </div>
                                  <div className="mt-1.5 flex flex-wrap gap-2">
                                    {activeCase.deliverables.map((d) => (
                                      <span
                                        key={d}
                                        className="rounded border px-2.5 py-1 text-xs"
                                        style={{ borderColor: P.line, color: P.text, backgroundColor: P.bg }}
                                      >
                                        {d}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                                <div className="text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                                  {activeCase.stack}
                                </div>
                              </div>
                            </div>
                          )}
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* SECTION 4: SCOPE STUDIO (INTERACTIVE PROJECT CONFIGURATOR) */}
      {!config.hiddenSections?.scope && (
        <section
          data-section-id="scope"
          className={`relative w-full border-t ${secPadY}`}
          style={{ borderColor: P.line }}
        >
          <div className={`mx-auto max-w-[1200px] ${padX}`}>
            <div className="mb-10 max-w-[54ch]">
              <div className="text-xs tabular-nums" style={{ color: P.accent, fontFamily: FONT.mono }}>
                03 / Scope studio
              </div>
              <h2
                className="mt-2 font-semibold tracking-[-0.035em]"
                style={{
                  fontFamily: FONT.display,
                  fontSize: isMobile ? "1.95rem" : isTablet ? "2.4rem" : "clamp(2.35rem, 3.6vw, 3.1rem)",
                  lineHeight: 1.06,
                  color: P.text,
                }}
              >
                Transparent scope before the first call.
              </h2>
              <p className="mt-3 text-sm sm:text-base leading-[1.6]" style={{ color: P.muted }}>
                Select an engagement track and modules to see team size, fixed pricing, and week-by-week deliverables.
              </p>
            </div>

            <div className={isDesktop ? "grid grid-cols-12 gap-8 items-start" : "flex flex-col gap-6"}>
              <div className={isDesktop ? "col-span-7 space-y-6" : "space-y-6"}>
                <div>
                  <div className="mb-2.5 text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                    Engagement track
                  </div>
                  <div
                    className={`grid ${isMobile ? "grid-cols-1" : "grid-cols-3"} gap-2 rounded-xl border p-1.5`}
                    style={{ borderColor: P.line, backgroundColor: P.surface }}
                  >
                    {SCOPE_TRACKS.map((track) => {
                      const active = selectedTrack === track.id;
                      return (
                        <button
                          key={track.id}
                          type="button"
                          onClick={() => setSelectedTrack(track.id)}
                          className="relative flex min-h-[54px] flex-col justify-center rounded-lg px-3.5 py-2.5 text-left cursor-pointer"
                        >
                          {active && (
                            <motion.span
                              layoutId={`scope-track-${scopeIdPrefix}`}
                              transition={reduce ? { duration: 0 } : MOTION.springLayout}
                              className="absolute inset-0 rounded-lg border"
                              style={{ backgroundColor: P.surfaceAlt, borderColor: P.accent }}
                            />
                          )}
                          <span className="relative z-10 text-sm font-semibold" style={{ color: P.text }}>
                            {track.label}
                          </span>
                          <span
                            className="relative z-10 mt-0.5 text-xs tabular-nums"
                            style={{ color: active ? P.accent : P.muted, fontFamily: FONT.mono }}
                          >
                            From ${track.baseFee.toLocaleString("en-US")}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2.5 text-sm" style={{ color: P.muted }}>
                    {scopeSummary.track.shortDesc}
                  </p>
                </div>

                <div>
                  <div className="mb-2.5 text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                    Working cadence
                  </div>
                  <div
                    className="inline-grid w-full grid-cols-2 gap-1.5 rounded-xl border p-1.5"
                    style={{ borderColor: P.line, backgroundColor: P.surface }}
                  >
                    {(
                      [
                        { id: "sprint", label: "Fixed Sprint", meta: "Defined delivery" },
                        { id: "partner", label: "Embedded Partner", meta: "+3 wk iteration" },
                      ] as const
                    ).map((pace) => {
                      const active = selectedPace === pace.id;
                      return (
                        <button
                          key={pace.id}
                          type="button"
                          onClick={() => setSelectedPace(pace.id)}
                          className="relative flex min-h-[48px] flex-col justify-center rounded-lg px-3.5 py-2 text-left cursor-pointer"
                        >
                          {active && (
                            <motion.span
                              layoutId={`scope-pace-${scopeIdPrefix}`}
                              transition={reduce ? { duration: 0 } : MOTION.springLayout}
                              className="absolute inset-0 rounded-lg"
                              style={{ backgroundColor: P.accent }}
                            />
                          )}
                          <span
                            className="relative z-10 text-sm font-semibold"
                            style={{ color: active ? P.accentInk : P.text }}
                          >
                            {pace.label}
                          </span>
                          <span
                            className="relative z-10 text-xs"
                            style={{ color: active ? P.accentInk : P.muted, opacity: active ? 0.85 : 1 }}
                          >
                            {pace.meta}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="mb-2.5 text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                    Optional modules
                  </div>
                  <div className={isTablet ? "grid grid-cols-2 gap-2.5" : "space-y-2.5"}>
                    {SCOPE_MODULES.map((mod) => {
                      const checked = Boolean(selectedModules[mod.id]);
                      return (
                        <button
                          key={mod.id}
                          type="button"
                          role="switch"
                          aria-checked={checked}
                          onClick={() =>
                            setSelectedModules((prev) => ({ ...prev, [mod.id]: !prev[mod.id] }))
                          }
                          className="flex min-h-[60px] w-full items-center justify-between gap-4 rounded-xl border px-4 py-3 text-left cursor-pointer transition-colors"
                          style={{
                            borderColor: checked ? P.accent : P.line,
                            backgroundColor: checked ? P.surface : "transparent",
                          }}
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-baseline gap-2">
                              <span className="text-sm font-medium" style={{ color: P.text }}>
                                {mod.label}
                              </span>
                              <span className="text-xs tabular-nums" style={{ color: P.accent, fontFamily: FONT.mono }}>
                                +${mod.fee.toLocaleString("en-US")}
                              </span>
                            </div>
                            <div className="mt-0.5 text-xs" style={{ color: P.muted }}>
                              {mod.detail}
                            </div>
                          </div>

                          <span
                            aria-hidden="true"
                            className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 transition-colors"
                            style={{
                              borderColor: checked ? P.accent : P.line,
                              backgroundColor: checked ? P.accent : P.surfaceAlt,
                            }}
                          >
                            <motion.span
                              layout
                              transition={reduce ? { duration: 0 } : MOTION.springThumb}
                              className="block h-4 w-4 rounded-full"
                              style={{
                                backgroundColor: checked ? P.accentInk : P.muted,
                                marginLeft: checked ? "auto" : "0",
                              }}
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div
                className={`${isDesktop ? "col-span-5" : "w-full"} rounded-xl border p-6`}
                style={{ borderColor: P.line, backgroundColor: P.surface }}
              >
                <div className="flex items-start justify-between gap-4 border-b pb-5" style={{ borderColor: P.line }}>
                  <div>
                    <div className="text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                      Estimated fixed fee
                    </div>
                    <div
                      className="mt-1 text-3xl sm:text-4xl font-bold tracking-[-0.03em]"
                      style={{ color: P.text, fontFamily: FONT.display }}
                    >
                      <AnimatedAmount value={scopeSummary.totalFee} prefix="$" />
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                      Timeline
                    </div>
                    <div className="mt-1 text-xl font-semibold tabular-nums" style={{ color: P.accent }}>
                      <AnimatedAmount value={scopeSummary.totalWeeks} suffix=" weeks" />
                    </div>
                  </div>
                </div>

                <div className="border-b py-4" style={{ borderColor: P.line }}>
                  <div className="text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                    Assigned team
                  </div>
                  <div className="mt-1 text-sm font-medium" style={{ color: P.text }}>
                    {scopeSummary.track.team}
                  </div>
                </div>

                <div className="py-5">
                  <div className="mb-3 text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                    Included deliverables ({scopeSummary.deliverables.length})
                  </div>
                  <ul className="space-y-2.5">
                    <AnimatePresence initial={false}>
                      {scopeSummary.deliverables.map((item) => (
                        <motion.li
                          key={item}
                          initial={reduce ? { opacity: 1 } : { opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
                          transition={{ duration: reduce ? 0 : 0.24, ease: MOTION.easeEditorial }}
                          className="flex items-start gap-2.5 text-sm"
                          style={{ color: P.text }}
                        >
                          <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: P.accent }} aria-hidden="true" />
                          <span>{item}</span>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={handleAttachScope}
                  className="mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold cursor-pointer transition-opacity hover:opacity-95"
                  style={{ backgroundColor: P.accent, color: P.accentInk }}
                >
                  <span>Attach scope to brief</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 5: WEEKLY CADENCE (SCROLL-SCRUBBED PROGRESS TIMELINE) */}
      {!config.hiddenSections?.process && (
        <section
          ref={processRef}
          data-section-id="process"
          className={`relative w-full border-t ${secPadY}`}
          style={{ borderColor: P.line }}
        >
          <div className={`mx-auto max-w-[1200px] ${padX}`}>
            <div className="mb-10 max-w-[52ch]">
              <div className="text-xs tabular-nums" style={{ color: P.accent, fontFamily: FONT.mono }}>
                04 / Process
              </div>
              <h2
                className="mt-2 font-semibold tracking-[-0.035em]"
                style={{
                  fontFamily: FONT.display,
                  fontSize: isMobile ? "1.95rem" : isTablet ? "2.4rem" : "clamp(2.35rem, 3.6vw, 3.1rem)",
                  lineHeight: 1.06,
                  color: P.text,
                }}
              >
                Four stages, concrete output every week.
              </h2>
            </div>

            {isMobile ? (
              <div className="relative pl-6">
                <div
                  aria-hidden="true"
                  className="absolute left-1.5 top-2 bottom-2 w-px"
                  style={{ backgroundColor: P.line }}
                />
                <motion.div
                  aria-hidden="true"
                  className="absolute left-1.5 top-2 bottom-2 w-[2px] origin-top"
                  style={{
                    backgroundColor: P.accent,
                    scaleY: reduce ? 1 : smoothProcessProgress,
                  }}
                />
                <div className="space-y-8">
                  {CADENCE_STAGES.map((stage) => (
                    <div key={stage.step} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[22px] top-1.5 h-2 w-2 rounded-full"
                        style={{ backgroundColor: P.accent }}
                      />
                      <div className="flex items-center gap-3 text-xs tabular-nums" style={{ fontFamily: FONT.mono }}>
                        <span style={{ color: P.accent }}>{stage.step}</span>
                        <span style={{ color: P.muted }}>{stage.window}</span>
                      </div>
                      <h3 className="mt-1.5 text-lg font-semibold tracking-[-0.02em]" style={{ color: P.text }}>
                        {stage.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-[1.6]" style={{ color: P.muted }}>
                        {stage.description}
                      </p>
                      <div
                        className="mt-3 inline-block rounded border px-2.5 py-1 text-xs"
                        style={{ borderColor: P.line, color: P.text, fontFamily: FONT.mono }}
                      >
                        {stage.artifact}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <div className="relative mb-8 h-px w-full" style={{ backgroundColor: P.line }}>
                  <motion.div
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 right-0 h-[2px] -top-[0.5px] origin-left"
                    style={{
                      backgroundColor: P.accent,
                      scaleX: reduce ? 1 : smoothProcessProgress,
                    }}
                  />
                </div>

                <div className={isTablet ? "grid grid-cols-2 gap-8" : "grid grid-cols-4 gap-8"}>
                  {CADENCE_STAGES.map((stage, idx) => (
                    <motion.div
                      key={stage.step}
                      initial={reduce ? { opacity: 1 } : { opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-12% 0px" }}
                      transition={{
                        duration: reduce ? 0 : 0.6,
                        delay: reduce ? 0 : idx * 0.08,
                        ease: MOTION.easeEditorial,
                      }}
                      className="flex flex-col justify-between border-t pt-5"
                      style={{ borderColor: P.line }}
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs tabular-nums" style={{ fontFamily: FONT.mono }}>
                          <span style={{ color: P.accent }}>{stage.step}</span>
                          <span style={{ color: P.muted }}>{stage.window}</span>
                        </div>
                        <h3 className="mt-3 text-lg font-semibold tracking-[-0.02em]" style={{ color: P.text }}>
                          {stage.title}
                        </h3>
                        <p className="mt-2 text-sm leading-[1.6]" style={{ color: P.muted }}>
                          {stage.description}
                        </p>
                      </div>
                      <div
                        className="mt-5 border-t pt-3 text-xs"
                        style={{ borderColor: P.line, color: P.text, fontFamily: FONT.mono }}
                      >
                        {stage.artifact}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* SECTION 6: HORIZON BRIEF & FOOTER */}
      {!config.hiddenSections?.contact && (
        <section
          data-section-id="contact"
          className={`relative w-full overflow-hidden border-t ${secPadY} pb-12`}
          style={{
            borderColor: P.line,
            backgroundImage: isDark
              ? "radial-gradient(64% 48% at 50% 106%, rgba(229, 149, 79, 0.22), rgba(154, 72, 24, 0.08) 44%, transparent 74%)"
              : "radial-gradient(64% 48% at 50% 106%, rgba(184, 90, 30, 0.14), rgba(229, 149, 79, 0.06) 44%, transparent 74%)",
          }}
        >
          <div className={`relative z-10 mx-auto max-w-[1200px] ${padX}`}>
            <div className={isMobile ? "flex flex-col gap-10" : "grid grid-cols-12 gap-10 items-start"}>
              <div className={isMobile ? "" : "col-span-5"}>
                <div className="text-xs tabular-nums" style={{ color: P.accent, fontFamily: FONT.mono }}>
                  05 / Start a project
                </div>
                <h2
                  className="mt-2 font-semibold tracking-[-0.035em]"
                  style={{
                    fontFamily: FONT.display,
                    fontSize: isMobile ? "2rem" : isTablet ? "2.45rem" : "clamp(2.4rem, 3.8vw, 3.2rem)",
                    lineHeight: 1.04,
                    color: P.text,
                    textWrap: "balance",
                  }}
                >
                  Have something worth building properly?
                </h2>
                <p className="mt-4 max-w-[38ch] text-sm sm:text-base leading-[1.6]" style={{ color: P.muted }}>
                  Send a short note on what you are shipping and when. Both founders read every brief and reply within one working day.
                </p>

                <div className="mt-8 space-y-3 border-t pt-6" style={{ borderColor: P.line }}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-sm font-medium" style={{ color: P.text, fontFamily: FONT.mono }}>
                      hello@helion.studio
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-3 text-xs font-medium cursor-pointer transition-colors"
                      style={{
                        borderColor: copiedEmail ? P.accent : P.line,
                        color: copiedEmail ? P.accent : P.text,
                        backgroundColor: P.surface,
                        fontFamily: FONT.mono,
                      }}
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {copiedEmail ? (
                          <motion.span
                            key="copied"
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.16 }}
                            className="inline-flex items-center gap-1.5"
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copied</span>
                          </motion.span>
                        ) : (
                          <motion.span
                            key="copy"
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.16 }}
                            className="inline-flex items-center gap-1.5"
                          >
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copy email</span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>
                  </div>
                  <div className="text-xs" style={{ color: P.muted }}>
                    Copenhagen and Zurich (CET). Two active client slots per quarter.
                  </div>
                </div>
              </div>

              <div
                className={`${isMobile ? "w-full" : "col-span-7"} rounded-xl border p-6 sm:p-8`}
                style={{ borderColor: P.line, backgroundColor: P.surface }}
              >
                {briefSubmitted ? (
                  <motion.div
                    initial={reduce ? { opacity: 1 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: MOTION.easeEditorial }}
                    className="space-y-4 py-4"
                  >
                    <div
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg"
                      style={{ backgroundColor: P.accent, color: P.accentInk }}
                    >
                      <Check className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-xl font-semibold tracking-[-0.02em]" style={{ color: P.text }}>
                      Brief logged for {briefName.trim()}.
                    </h3>
                    <p className="max-w-[46ch] text-sm leading-[1.6]" style={{ color: P.muted }}>
                      We will follow up at {briefEmail.trim()} with concrete next steps and open calendar times.
                    </p>
                    {attachedScope && (
                      <div
                        className="rounded-lg border px-3.5 py-2.5 text-xs tabular-nums"
                        style={{ borderColor: P.line, backgroundColor: P.bg, color: P.text, fontFamily: FONT.mono }}
                      >
                        Scope: {attachedScope}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setBriefSubmitted(false);
                        setBriefNote("");
                      }}
                      className="inline-flex min-h-[42px] items-center rounded-lg border px-4 text-xs font-medium cursor-pointer"
                      style={{ borderColor: P.line, color: P.text }}
                    >
                      Edit or send another note
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleBriefSubmit} noValidate className="space-y-5">
                    {attachedScope && (
                      <div
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5"
                        style={{ borderColor: P.accent, backgroundColor: P.bg }}
                      >
                        <span className="text-xs tabular-nums" style={{ color: P.text, fontFamily: FONT.mono }}>
                          Scope: {attachedScope}
                        </span>
                        <button
                          type="button"
                          onClick={() => setAttachedScope("")}
                          aria-label="Clear attached scope"
                          className="inline-flex h-7 w-7 items-center justify-center rounded cursor-pointer"
                          style={{ color: P.muted }}
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}

                    <div className={isMobile ? "space-y-4" : "grid grid-cols-2 gap-4"}>
                      <div>
                        <label
                          htmlFor={`${scopeIdPrefix}-name`}
                          className="mb-1.5 block text-xs font-medium"
                          style={{ color: P.muted, fontFamily: FONT.mono }}
                        >
                          Your name
                        </label>
                        <input
                          id={`${scopeIdPrefix}-name`}
                          type="text"
                          value={briefName}
                          onChange={(e) => {
                            setBriefName(e.target.value);
                            if (briefError) setBriefError("");
                          }}
                          placeholder="Soren Lindqvist"
                          className="min-h-[44px] w-full rounded-lg border px-3.5 text-sm transition-colors"
                          style={{
                            borderColor: P.line,
                            backgroundColor: P.bg,
                            color: P.text,
                          }}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`${scopeIdPrefix}-email`}
                          className="mb-1.5 block text-xs font-medium"
                          style={{ color: P.muted, fontFamily: FONT.mono }}
                        >
                          Work email
                        </label>
                        <input
                          id={`${scopeIdPrefix}-email`}
                          type="email"
                          value={briefEmail}
                          onChange={(e) => {
                            setBriefEmail(e.target.value);
                            if (briefError) setBriefError("");
                          }}
                          placeholder="soren@northgate.eu"
                          className="min-h-[44px] w-full rounded-lg border px-3.5 text-sm transition-colors"
                          style={{
                            borderColor: P.line,
                            backgroundColor: P.bg,
                            color: P.text,
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`${scopeIdPrefix}-note`}
                        className="mb-1.5 block text-xs font-medium"
                        style={{ color: P.muted, fontFamily: FONT.mono }}
                      >
                        What are you building?
                      </label>
                      <textarea
                        id={`${scopeIdPrefix}-note`}
                        rows={4}
                        value={briefNote}
                        onChange={(e) => {
                          setBriefNote(e.target.value);
                          if (briefError) setBriefError("");
                        }}
                        placeholder="Share the product context, target launch window, and links if you have them."
                        className="w-full rounded-lg border p-3.5 text-sm leading-[1.55] transition-colors resize-y"
                        style={{
                          borderColor: P.line,
                          backgroundColor: P.bg,
                          color: P.text,
                        }}
                      />
                    </div>

                    {briefError && (
                      <p role="alert" className="text-xs font-medium" style={{ color: P.accent }}>
                        {briefError}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                      <span className="text-xs" style={{ color: P.muted }}>
                        Direct inbox. No automated sequences.
                      </span>
                      <MagneticButton
                        type="submit"
                        isMobile={isMobile}
                        className={`inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg px-6 text-sm font-semibold cursor-pointer ${
                          isMobile ? "w-full" : ""
                        }`}
                        style={{ backgroundColor: P.accent, color: P.accentInk }}
                      >
                        <span>Send project brief</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </MagneticButton>
                    </div>
                  </form>
                )}
              </div>
            </div>

            <footer
              className={`mt-16 flex ${
                isMobile ? "flex-col items-start gap-4" : "items-center justify-between gap-6"
              } border-t pt-6`}
              style={{ borderColor: P.line }}
            >
              <div className="text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                © 2026 {brand} Studio
              </div>

              <div className="flex flex-wrap items-center gap-5">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className="group relative min-h-[36px] text-xs cursor-pointer"
                    style={{ color: headerMuted }}
                  >
                    <span className="transition-opacity group-hover:opacity-100" style={{ color: P.text, opacity: 0.72 }}>
                      {item.label}
                    </span>
                    <span
                      className="pointer-events-none absolute left-0 bottom-1.5 h-px w-full origin-right scale-x-0 transition-transform duration-300 group-hover:origin-left group-hover:scale-x-100"
                      style={{ backgroundColor: P.accent }}
                    />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => scrollToSection("top")}
                  className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium cursor-pointer"
                  style={{ color: P.accent, fontFamily: FONT.mono }}
                >
                  <span>Top</span>
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </footer>
          </div>
        </section>
      )}
    </div>
  );
}
