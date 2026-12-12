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
  Copy,
  Menu,
  Play,
  X,
} from "lucide-react";
import { useTemplateCustomizer } from "../../../context/TemplateCustomizerContext";

const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap";

const FONT = {
  display: '"Instrument Sans", -apple-system, BlinkMacSystemFont, sans-serif',
  body: '"Instrument Sans", -apple-system, BlinkMacSystemFont, sans-serif',
  mono: '"Space Mono", ui-monospace, SFMono-Regular, monospace',
} as const;

const HERO_HELIX_IMG = "/templates/orvik/helical-titanium-hero.webp";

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
    bg: "#040405",
    surface: "#0B0C0E",
    surfaceAlt: "#121418",
    line: "#1F2228",
    text: "#F1F3F6",
    muted: "#8E94A0",
    accent: "#C9B382",
    accentInk: "#090805",
    headerBg: "rgba(4, 4, 5, 0.86)",
  },
  light: {
    bg: "#F4F4F1",
    surface: "#EAEAE5",
    surfaceAlt: "#DFDFD8",
    line: "#CCCCC3",
    text: "#0D0E10",
    muted: "#595D66",
    accent: "#7D6530",
    accentInk: "#FAF9F5",
    headerBg: "rgba(244, 244, 241, 0.90)",
  },
};

const MOTION = {
  easeMechanical: [0.3, 0, 0.2, 1] as const,
  springMechanical: { type: "spring" as const, stiffness: 520, damping: 44, mass: 0.6 },
  springMagnet: { stiffness: 360, damping: 28, mass: 0.5 },
  springParallax: { stiffness: 95, damping: 28, mass: 0.8 },
  revealDuration: 0.34,
  stagger: 0.04,
};

interface NavItem {
  id: string;
  label: string;
}

const NAV_ITEMS: readonly NavItem[] = [
  { id: "execution", label: "Execution" },
  { id: "venues", label: "Venues" },
  { id: "tiers", label: "Colocation" },
] as const;

interface BenchmarkItem {
  index: string;
  value: string;
  label: string;
  note: string;
}

const MANDATE_METRICS: readonly BenchmarkItem[] = [
  { index: "01", value: "42 us", label: "Wire-to-wire median", note: "Measured NIC-to-engine on LD4/NY4" },
  { index: "02", value: "14", label: "Direct matching engines", note: "Zero intermediate prime hops" },
  { index: "03", value: "0.18 bps", label: "Average price improvement", note: "Versus legacy single-venue sweep" },
  { index: "04", value: "100%", label: "Deterministic sequence", note: "Hardware-timestamped audit trail" },
] as const;

type PairId = "eurusd" | "xauusd" | "esm6" | "nkym6";
type StrategyId = "sweep" | "iceberg" | "midpoint";

interface InstrumentSpec {
  id: PairId;
  symbol: string;
  assetClass: string;
  midPrice: string;
  spreadBps: number;
  baseLatencyUs: number;
  venues: readonly { code: string; city: string; weight: number }[];
}

const INSTRUMENTS: readonly InstrumentSpec[] = [
  {
    id: "eurusd",
    symbol: "EUR / USD",
    assetClass: "Spot FX",
    midPrice: "1.08425",
    spreadBps: 0.14,
    baseLatencyUs: 38,
    venues: [
      { code: "LD4", city: "London", weight: 46 },
      { code: "NY4", city: "Secaucus", weight: 31 },
      { code: "FR2", city: "Frankfurt", weight: 14 },
      { code: "TY3", city: "Tokyo", weight: 9 },
    ],
  },
  {
    id: "xauusd",
    symbol: "XAU / USD",
    assetClass: "Bullion Spot",
    midPrice: "2,418.60",
    spreadBps: 0.22,
    baseLatencyUs: 41,
    venues: [
      { code: "LD4", city: "London", weight: 52 },
      { code: "NY4", city: "Secaucus", weight: 26 },
      { code: "SG1", city: "Singapore", weight: 13 },
      { code: "ZH4", city: "Zurich", weight: 9 },
    ],
  },
  {
    id: "esm6",
    symbol: "ES-M6",
    assetClass: "Index Futures",
    midPrice: "5,412.25",
    spreadBps: 0.19,
    baseLatencyUs: 34,
    venues: [
      { code: "NY4", city: "Secaucus", weight: 58 },
      { code: "CH1", city: "Aurora", weight: 28 },
      { code: "LD4", city: "London", weight: 10 },
      { code: "FR2", city: "Frankfurt", weight: 4 },
    ],
  },
  {
    id: "nkym6",
    symbol: "NKY-M6",
    assetClass: "APAC Futures",
    midPrice: "39,840.0",
    spreadBps: 0.26,
    baseLatencyUs: 46,
    venues: [
      { code: "TY3", city: "Tokyo", weight: 61 },
      { code: "SG1", city: "Singapore", weight: 22 },
      { code: "LD4", city: "London", weight: 11 },
      { code: "NY4", city: "Secaucus", weight: 6 },
    ],
  },
] as const;

interface StrategySpec {
  id: StrategyId;
  label: string;
  slippageFactor: number;
  latencyDeltaUs: number;
  description: string;
}

const STRATEGIES: readonly StrategySpec[] = [
  {
    id: "sweep",
    label: "Direct Sweep",
    slippageFactor: 0.82,
    latencyDeltaUs: 0,
    description: "Simultaneous IOC child orders timed to arrive at every matching engine within the same 4-microsecond window.",
  },
  {
    id: "iceberg",
    label: "Iceberg Slice",
    slippageFactor: 0.58,
    latencyDeltaUs: 12,
    description: "Adaptive visible clip sizing concealing parent institutional blocks from short-horizon liquidity detectors.",
  },
  {
    id: "midpoint",
    label: "Midpoint Peg",
    slippageFactor: 0.41,
    latencyDeltaUs: 18,
    description: "Passive primary-exchange midpoint pinning with automatic sweep fallback if queue probability drops below threshold.",
  },
] as const;

type CageRegion = "All" | "Europe" | "Americas" | "Asia-Pacific";

interface ColocationCage {
  facility: string;
  city: string;
  region: Exclude<CageRegion, "All">;
  linkType: string;
  medianUs: string;
  stack: string;
}

const COLOCATION_CAGES: readonly ColocationCage[] = [
  { facility: "Equinix LD4", city: "Slough / London", region: "Europe", linkType: "Direct SMF + Microwave", medianUs: "38 us", stack: "Solarflare kernel bypass" },
  { facility: "Equinix FR2", city: "Frankfurt", region: "Europe", linkType: "Hollow-core cross-connect", medianUs: "41 us", stack: "FPGA SBE parser" },
  { facility: "Equinix ZH4", city: "Zurich", region: "Europe", linkType: "Dedicated 100G wave", medianUs: "44 us", stack: "FIX 5.0 / binary" },
  { facility: "Equinix NY4", city: "Secaucus, NJ", region: "Americas", linkType: "Direct SMF cross-connect", medianUs: "34 us", stack: "FPGA + kernel bypass" },
  { facility: "Equinix TY3", city: "Tokyo", region: "Asia-Pacific", linkType: "Direct optical ring", medianUs: "46 us", stack: "Native binary gateway" },
  { facility: "Equinix SG1", city: "Singapore", region: "Asia-Pacific", linkType: "Subsea low-latency pair", medianUs: "49 us", stack: "Solarflare kernel bypass" },
] as const;

type VolumeTierId = "500m" | "2b" | "10b";

interface VolumeTier {
  id: VolumeTierId;
  label: string;
  apiPerMillion: number;
  fpgaMonthly: number;
  crossConnects: string;
}

const VOLUME_TIERS: readonly VolumeTier[] = [
  { id: "500m", label: "$500M / mo", apiPerMillion: 0.85, fpgaMonthly: 12500, crossConnects: "2 included" },
  { id: "2b", label: "$2B / mo", apiPerMillion: 0.62, fpgaMonthly: 18500, crossConnects: "4 included" },
  { id: "10b", label: "$10B+ / mo", apiPerMillion: 0.42, fpgaMonthly: 28000, crossConnects: "8 included" },
] as const;

interface SimulatedReceipt {
  seq: string;
  symbol: string;
  notionalM: number;
  strategy: string;
  fillUs: number;
  savedBps: string;
}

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
      const start = vh * 0.84;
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

function AnimatedNumber({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}) {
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
      duration: 0.28,
      ease: MOTION.easeMechanical,
      onUpdate: (latest) => setDisplay(latest),
    });
    return () => controls.stop();
  }, [value, reduce]);

  const text =
    decimals > 0
      ? display.toFixed(decimals)
      : Math.round(display).toLocaleString("en-US");

  return (
    <span className="tabular-nums">
      {prefix}
      {text}
      {suffix}
    </span>
  );
}

function MagneticButton({
  children,
  onClick,
  type = "button",
  className = "",
  style,
  isMobile,
  ariaLabel,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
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
    if (isMobile || reduce) return;
    const rect = btnRef.current?.getBoundingClientRect();
    if (!rect) return;
    mx.set((e.clientX - (rect.left + rect.width / 2)) * 0.1);
    my.set((e.clientY - (rect.top + rect.height / 2)) * 0.18);
  };

  const handleLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.button
      ref={btnRef}
      type={type}
      onClick={onClick}
      aria-label={ariaLabel}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      whileTap={reduce ? undefined : { y: 2 }}
      transition={{ duration: 0.12, ease: MOTION.easeMechanical }}
      className={className}
      style={{ ...style, x: reduce ? 0 : mx, y: reduce ? 0 : my }}
    >
      {children}
    </motion.button>
  );
}

export function OrvikQuantPreview() {
  const { config, deviceMode } = useTemplateCustomizer();
  const reduce = useReducedMotion();
  const uid = useId();

  const isDark = config.theme !== "light";
  const P = isDark ? PALETTE.dark : PALETTE.light;
  const brand = config.brandName?.trim() || "ORVIK";
  const displayHeadline = config.heroTitle?.trim() || "Execution built for microsecond precision.";
  const displayLead =
    config.heroSubtitle?.trim() ||
    "Deterministic order routing and direct exchange colocation across 14 global liquidity venues.";

  const rootRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const mandateRef = useRef<HTMLElement>(null);

  const [containerWidth, setContainerWidth] = useState(1280);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [headerElevated, setHeaderElevated] = useState(false);

  const [pairId, setPairId] = useState<PairId>("eurusd");
  const [strategyId, setStrategyId] = useState<StrategyId>("sweep");
  const [notionalM, setNotionalM] = useState(12);
  const [seqCounter, setSeqCounter] = useState(88412);
  const [receipts, setReceipts] = useState<readonly SimulatedReceipt[]>([
    { seq: "ORD-88411", symbol: "EUR / USD", notionalM: 12, strategy: "Direct Sweep", fillUs: 38, savedBps: "0.21" },
  ]);

  const [cageRegion, setCageRegion] = useState<CageRegion>("All");
  const [volumeTierId, setVolumeTierId] = useState<VolumeTierId>("2b");
  const [attachedSpec, setAttachedSpec] = useState("");

  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactVenue, setContactVenue] = useState("");
  const [formError, setFormError] = useState("");
  const [formSubmitted, setFormSubmitted] = useState(false);

  const [copiedDesk, setCopiedDesk] = useState(false);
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
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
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
    if (!isMobile && mobileNavOpen) setMobileNavOpen(false);
  }, [isMobile, mobileNavOpen]);

  const pageProgress = useElementScrollProgress(rootRef, "page");
  const heroLeaveProgress = useElementScrollProgress(heroRef, "leave");
  const mandateProgress = useElementScrollProgress(mandateRef, "section");

  const smoothPageProgress = useSpring(pageProgress, { stiffness: 220, damping: 34, mass: 0.4 });
  const smoothMandateRule = useSpring(mandateProgress, { stiffness: 200, damping: 32, mass: 0.4 });

  const heroImageScale = useTransform(heroLeaveProgress, [0, 1], [1.02, 1.1]);
  const heroImageY = useTransform(heroLeaveProgress, [0, 1], [0, isMobile ? 20 : 42]);
  const watermarkY = useTransform(heroLeaveProgress, [0, 1], [0, isMobile ? 12 : 28]);

  useEffect(() => {
    const unsub = pageProgress.on("change", (v) => {
      setHeaderElevated(v > 0.08);
    });
    return () => unsub();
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
      pointerX.set(-nx * 10);
      pointerY.set(-ny * 6);
    },
    [isMobile, reduce, pointerX, pointerY]
  );

  const handleHeroPointerLeave = useCallback(() => {
    pointerX.set(0);
    pointerY.set(0);
  }, [pointerX, pointerY]);

  const activeInstrument = useMemo(
    () => INSTRUMENTS.find((i) => i.id === pairId) ?? INSTRUMENTS[0],
    [pairId]
  );

  const activeStrategy = useMemo(
    () => STRATEGIES.find((s) => s.id === strategyId) ?? STRATEGIES[0],
    [strategyId]
  );

  const routerModel = useMemo(() => {
    const sizeImpact = Math.log10(notionalM + 1) * 0.24;
    const legacySlippage = activeInstrument.spreadBps + sizeImpact * 1.45;
    const orvikSlippage = Number((activeInstrument.spreadBps * 0.65 + sizeImpact * activeStrategy.slippageFactor).toFixed(2));
    const savedBps = Math.max(0.08, Number((legacySlippage - orvikSlippage).toFixed(2)));
    const fillUs = activeInstrument.baseLatencyUs + activeStrategy.latencyDeltaUs;
    const savedUsd = Math.round(notionalM * 100 * savedBps);

    const allocations = activeInstrument.venues.map((v, idx) => {
      const shift = strategyId === "iceberg" ? (idx === 0 ? -6 : idx === 1 ? 4 : 1) : strategyId === "midpoint" ? (idx === 0 ? -4 : idx === 2 ? 3 : 1) : 0;
      const pct = Math.max(4, v.weight + shift);
      return {
        ...v,
        pct,
        amountM: Number(((notionalM * pct) / 100).toFixed(2)),
      };
    });

    return {
      orvikSlippage,
      savedBps,
      fillUs,
      savedUsd,
      allocations,
    };
  }, [activeInstrument, activeStrategy, notionalM, strategyId]);

  const handleSimulateFill = useCallback(() => {
    const nextSeq = seqCounter + 1;
    setSeqCounter(nextSeq);
    const entry: SimulatedReceipt = {
      seq: `ORD-${nextSeq}`,
      symbol: activeInstrument.symbol,
      notionalM,
      strategy: activeStrategy.label,
      fillUs: routerModel.fillUs,
      savedBps: routerModel.savedBps.toFixed(2),
    };
    setReceipts((prev) => [entry, ...prev].slice(0, 3));
  }, [seqCounter, activeInstrument.symbol, notionalM, activeStrategy.label, routerModel.fillUs, routerModel.savedBps]);

  const filteredCages = useMemo(
    () => (cageRegion === "All" ? COLOCATION_CAGES : COLOCATION_CAGES.filter((c) => c.region === cageRegion)),
    [cageRegion]
  );

  const activeVolumeTier = useMemo(
    () => VOLUME_TIERS.find((v) => v.id === volumeTierId) ?? VOLUME_TIERS[1],
    [volumeTierId]
  );

  const handleAttachTier = useCallback(
    (label: string) => {
      setAttachedSpec(`${label} (${activeVolumeTier.label})`);
      setFormSubmitted(false);
      scrollToSection("access");
    },
    [activeVolumeTier.label, scrollToSection]
  );

  const handleCopyDesk = useCallback(async () => {
    try {
      await navigator.clipboard.writeText("desk@orvik.ch");
      setCopiedDesk(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedDesk(false), 1800);
    } catch {
      setCopiedDesk(false);
    }
  }, []);

  const handleAccessSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!contactName.trim()) {
      setFormError("Enter your name or trading desk contact.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      setFormError("Enter a valid institutional email address.");
      return;
    }
    if (contactVenue.trim().length < 6) {
      setFormError("Specify target venues or protocol requirements (FIX 5.0 / SBE).");
      return;
    }
    setFormError("");
    setFormSubmitted(true);
  };

  const headlineLines = useMemo(() => {
    if (displayHeadline === "Execution built for microsecond precision.") {
      return ["Execution built", "for microsecond", "precision."];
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

  const padX = isMobile ? "px-4" : isTablet ? "px-6" : "px-10";
  const secPadY = isMobile ? "py-12" : isTablet ? "py-16" : "py-24";
  const headerH = isMobile ? 64 : 74;
  const scopeId = uid.replace(/:/g, "");

  const headerInk = headerElevated && !isDark ? P.text : PALETTE.dark.text;
  const headerAccent = headerElevated && !isDark ? P.accent : PALETTE.dark.accent;

  return (
    <div
      ref={rootRef}
      data-orvik-root={scopeId}
      className="relative w-full overflow-x-clip antialiased"
      style={{
        backgroundColor: P.bg,
        color: P.text,
        fontFamily: FONT.body,
      }}
    >
      <link rel="stylesheet" href={FONT_URL} />
      <style>{`
        [data-orvik-root="${scopeId}"] ::selection {
          background-color: ${P.accent};
          color: ${P.accentInk};
        }
        [data-orvik-root="${scopeId}"] *:focus-visible {
          outline: 2px solid ${P.accent};
          outline-offset: 2px;
        }
      `}</style>

      {/* STICKY HEADER */}
      <header
        className="sticky top-0 z-40 w-full transition-colors duration-200"
        style={{
          height: headerH,
          marginBottom: -headerH,
          backgroundColor: headerElevated || mobileNavOpen ? P.headerBg : "transparent",
          borderBottom: headerElevated || mobileNavOpen ? `1px solid ${P.line}` : "1px solid transparent",
          backdropFilter: headerElevated || mobileNavOpen ? "blur(12px)" : "none",
        }}
      >
        <div className={`mx-auto flex h-full max-w-[1200px] items-center justify-between ${padX}`}>
          <div className="flex items-center gap-12">
            <button
              type="button"
              onClick={() => scrollToSection("top")}
              className="inline-flex min-h-[44px] items-center gap-3 cursor-pointer"
              aria-label={`${brand} home`}
            >
              {config.customLogoUrl ? (
                <img src={config.customLogoUrl} alt={brand} className="h-6 w-6 rounded-sm object-cover" />
              ) : (
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <polygon points="0,10 10,0 20,10 10,20" stroke={headerInk} strokeWidth="2" />
                  <rect x="8.5" y="8.5" width="3" height="3" fill={headerAccent} />
                </svg>
              )}
              <span
                className="text-sm font-bold tracking-[0.18em] uppercase"
                style={{ color: headerInk, fontFamily: FONT.display }}
              >
                {brand}
              </span>
            </button>

            {isDesktop && (
              <nav aria-label="Primary navigation" className="flex items-center gap-7">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className="group relative inline-flex min-h-[44px] items-center text-[13.5px] font-medium cursor-pointer"
                    style={{ color: headerInk }}
                  >
                    <span className="opacity-75 transition-opacity duration-150 group-hover:opacity-100">
                      {item.label}
                    </span>
                    <span
                      className="pointer-events-none absolute left-0 bottom-2.5 h-px w-full origin-right scale-x-0 transition-transform duration-200 group-hover:origin-left group-hover:scale-x-100"
                      style={{ backgroundColor: headerAccent }}
                    />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => scrollToSection("access")}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-[2px] border px-3.5 text-[12.5px] font-medium cursor-pointer transition-colors"
                  style={{
                    borderColor: headerElevated ? P.line : "rgba(241, 243, 246, 0.18)",
                    backgroundColor: headerElevated ? P.surface : "rgba(11, 12, 14, 0.82)",
                    color: headerInk,
                  }}
                >
                  <span>Access</span>
                  <ArrowUpRight className="h-3.5 w-3.5" style={{ color: headerAccent }} aria-hidden="true" />
                </button>
              </nav>
            )}
          </div>

          {(isMobile || isTablet) && (
            <button
              type="button"
              onClick={() => setMobileNavOpen((open) => !open)}
              aria-expanded={mobileNavOpen}
              aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
              className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border cursor-pointer"
              style={{
                borderColor: headerElevated ? P.line : "rgba(241, 243, 246, 0.18)",
                backgroundColor: headerElevated ? P.surface : "rgba(11, 12, 14, 0.82)",
                color: headerInk,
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
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: MOTION.easeMechanical }}
              className={`border-b ${padX} py-4`}
              style={{ backgroundColor: P.bg, borderColor: P.line }}
            >
              <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className="flex min-h-[44px] items-center justify-between border-b py-2 text-left text-sm font-medium cursor-pointer"
                    style={{ borderColor: P.line, color: P.text }}
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="h-4 w-4" style={{ color: P.muted }} aria-hidden="true" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => scrollToSection("access")}
                  className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[2px] px-4 text-sm font-semibold cursor-pointer"
                  style={{ backgroundColor: P.accent, color: P.accentInk }}
                >
                  <span>Request desk access</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* SECTION 1: HELICAL TWISTED TITANIUM HERO */}
      <section
        ref={heroRef}
        data-section-id="top"
        onPointerMove={handleHeroPointerMove}
        onPointerLeave={handleHeroPointerLeave}
        className="relative flex w-full flex-col justify-between overflow-hidden"
        style={{
          backgroundColor: PALETTE.dark.bg,
          color: PALETTE.dark.text,
          minHeight: isMobile ? "650px" : isTablet ? "730px" : "min(860px, 95svh)",
          paddingTop: isMobile ? headerH + 34 : isTablet ? headerH + 74 : headerH + 114,
        }}
      >
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          style={{
            scale: reduce ? 1.02 : heroImageScale,
            y: reduce ? 0 : heroImageY,
            x: reduce || isMobile ? 0 : pointerX,
          }}
        >
          <motion.img
            src={HERO_HELIX_IMG}
            alt=""
            style={{
              y: reduce || isMobile ? 0 : pointerY,
              objectPosition: isMobile ? "78% 50%" : isTablet ? "66% 50%" : "60% 50%",
            }}
            className="h-full w-full object-cover select-none"
          />
        </motion.div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            backgroundImage: isDark
              ? "linear-gradient(90deg, rgba(4,4,5,0.78) 0%, rgba(4,4,5,0.44) 48%, rgba(4,4,5,0.04) 70%, transparent 100%), linear-gradient(180deg, rgba(4,4,5,0.22) 0%, transparent 32%, rgba(4,4,5,0.16) 76%, #040405 100%)"
              : "linear-gradient(90deg, rgba(4,4,5,0.82) 0%, rgba(4,4,5,0.48) 48%, rgba(4,4,5,0.06) 72%, transparent 100%), linear-gradient(180deg, rgba(4,4,5,0.22) 0%, transparent 34%, rgba(4,4,5,0.22) 80%, #F4F4F1 100%)",
          }}
        />

        <motion.div
          aria-hidden="true"
          style={{ y: reduce ? 0 : watermarkY }}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 overflow-hidden select-none"
        >
          <div className={`mx-auto max-w-[1200px] ${padX}`}>
            <span
              className="block whitespace-nowrap font-bold uppercase leading-[0.8]"
              style={{
                fontFamily: FONT.display,
                letterSpacing: "-0.05em",
                fontSize: isMobile ? "4.8rem" : isTablet ? "8.6rem" : "clamp(9rem, 15vw, 13.5rem)",
                color: isDark ? "rgba(241, 243, 246, 0.045)" : "rgba(241, 243, 246, 0.10)",
                transform: "translateY(14%)",
              }}
            >
              {brand}
            </span>
          </div>
        </motion.div>

        <div className={`relative z-20 mx-auto w-full max-w-[1200px] ${padX}`}>
          <div className={isMobile ? "w-full" : isTablet ? "max-w-[520px]" : "max-w-[610px]"}>
            <h1
              className="font-bold"
              style={{
                fontFamily: FONT.display,
                fontSize: isMobile ? "2.35rem" : isTablet ? "3rem" : "clamp(3.1rem, 4.5vw, 4.25rem)",
                lineHeight: 0.99,
                letterSpacing: "-0.04em",
                color: PALETTE.dark.text,
                textWrap: "balance",
              }}
            >
              {headlineLines.map((line, idx) => (
                <span key={`${line}-${idx}`} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
                  <motion.span
                    className="block"
                    initial={reduce ? { y: 0 } : { y: "108%" }}
                    animate={{ y: 0 }}
                    transition={{
                      duration: reduce ? 0 : MOTION.revealDuration,
                      delay: reduce ? 0 : 0.04 + idx * MOTION.stagger,
                      ease: MOTION.easeMechanical,
                    }}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduce ? 0 : 0.36, delay: reduce ? 0 : 0.18, ease: MOTION.easeMechanical }}
              className="mt-6 max-w-[44ch]"
              style={{
                fontSize: isMobile ? "15px" : "16.5px",
                lineHeight: 1.58,
                color: "rgba(241, 243, 246, 0.74)",
                textWrap: "pretty",
              }}
            >
              {displayLead}
            </motion.p>

            <motion.div
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduce ? 0 : 0.36, delay: reduce ? 0 : 0.24, ease: MOTION.easeMechanical }}
              className={`mt-7 flex ${isMobile ? "flex-col gap-3" : "flex-wrap items-center gap-4"}`}
            >
              <MagneticButton
                isMobile={isMobile}
                onClick={() => scrollToSection("access")}
                className={`inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-[2px] px-5 text-sm font-semibold cursor-pointer transition-opacity hover:opacity-92 ${
                  isMobile ? "w-full" : ""
                }`}
                style={{
                  backgroundColor: PALETTE.dark.accent,
                  color: PALETTE.dark.accentInk,
                }}
              >
                <span>Request desk access</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </MagneticButton>

              <button
                type="button"
                onClick={() => scrollToSection("execution")}
                className={`inline-flex min-h-[46px] items-center justify-between gap-3 rounded-[2px] border px-4 text-xs cursor-pointer transition-colors ${
                  isMobile ? "w-full" : ""
                }`}
                style={{
                  borderColor: PALETTE.dark.line,
                  backgroundColor: "rgba(11, 12, 14, 0.88)",
                  color: PALETTE.dark.text,
                  fontFamily: FONT.mono,
                }}
              >
                <span className="tabular-nums" style={{ color: PALETTE.dark.accent }}>
                  42 us
                </span>
                <span style={{ color: PALETTE.dark.muted }}>wire-to-wire p50</span>
                <ArrowRight className="h-3.5 w-3.5" style={{ color: PALETTE.dark.accent }} aria-hidden="true" />
              </button>
            </motion.div>
          </div>
        </div>

        <div
          className={`relative z-20 mx-auto flex w-full max-w-[1200px] items-end justify-between pb-6 ${padX}`}
          style={{ height: isMobile ? "140px" : isTablet ? "180px" : "220px" }}
        >
          <span
            className="text-xs tabular-nums"
            style={{ color: isDark ? PALETTE.dark.muted : P.muted, fontFamily: FONT.mono }}
          >
            LD4 / NY4 / FR2 / TY3 colocated
          </span>
          {!isMobile && (
            <span
              className="text-xs tabular-nums"
              style={{ color: isDark ? PALETTE.dark.accent : P.accent, fontFamily: FONT.mono }}
            >
              FIX 5.0 / SBE binary
            </span>
          )}
        </div>
      </section>

      {/* SECTION 2: MANDATE & DETERMINISTIC BENCHMARKS (PURE TYPOGRAPHY + RULED STRIP) */}
      {!config.hiddenSections?.mandate && (
        <section
          ref={mandateRef}
          data-section-id="mandate"
          className={`relative w-full border-t ${secPadY}`}
          style={{ borderColor: P.line }}
        >
          <div className={`mx-auto max-w-[1200px] ${padX}`}>
            <div className={isMobile ? "flex flex-col gap-5" : "grid grid-cols-12 gap-8 items-start"}>
              <div className={isMobile ? "" : "col-span-3 pt-1"}>
                <div className="text-xs tabular-nums" style={{ color: P.accent, fontFamily: FONT.mono }}>
                  01 / Mandate
                </div>
              </div>
              <div className={isMobile ? "" : "col-span-9"}>
                <p
                  className="max-w-[30ch] font-semibold tracking-[-0.03em]"
                  style={{
                    fontFamily: FONT.display,
                    fontSize: isMobile ? "1.55rem" : isTablet ? "2.05rem" : "clamp(2.15rem, 3.1vw, 2.75rem)",
                    lineHeight: 1.16,
                    color: P.text,
                  }}
                >
                  Slippage is an engineering defect. Every microsecond between signal and matching engine compounds across annual volume.
                </p>
              </div>
            </div>

            <div className="relative mt-12 h-px w-full" style={{ backgroundColor: P.line }}>
              <motion.div
                aria-hidden="true"
                className="absolute inset-y-0 left-0 right-0 h-[1.5px] origin-left"
                style={{
                  backgroundColor: P.accent,
                  scaleX: reduce ? 1 : smoothMandateRule,
                }}
              />
            </div>

            <div
              className={`mt-8 ${
                isMobile ? "grid grid-cols-2 gap-x-5 gap-y-7" : isTablet ? "grid grid-cols-2 gap-8" : "grid grid-cols-4 gap-8"
              }`}
            >
              {MANDATE_METRICS.map((m, idx) => (
                <motion.div
                  key={m.index}
                  initial={reduce ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-10% 0px" }}
                  transition={{
                    duration: reduce ? 0 : 0.3,
                    delay: reduce ? 0 : idx * 0.04,
                    ease: MOTION.easeMechanical,
                  }}
                >
                  <div className="text-[11px] tabular-nums" style={{ color: P.muted, fontFamily: FONT.mono }}>
                    {m.index}
                  </div>
                  <div
                    className="mt-2 font-bold tracking-[-0.03em] tabular-nums"
                    style={{
                      fontFamily: FONT.display,
                      fontSize: isMobile ? "1.65rem" : "2.1rem",
                      color: P.text,
                    }}
                  >
                    {m.value}
                  </div>
                  <div className="mt-1 text-sm font-medium" style={{ color: P.text }}>
                    {m.label}
                  </div>
                  <p className="mt-1 text-xs leading-[1.55]" style={{ color: P.muted }}>
                    {m.note}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 3: SIGNATURE MOMENT - MULTI-VENUE SMART ORDER ROUTER SIMULATOR */}
      {!config.hiddenSections?.execution && (
        <section
          data-section-id="execution"
          className={`relative w-full border-t ${secPadY}`}
          style={{ borderColor: P.line }}
        >
          <div className={`mx-auto max-w-[1200px] ${padX}`}>
            <div className={`mb-10 flex ${isMobile ? "flex-col gap-3" : "items-end justify-between gap-6"}`}>
              <div>
                <div className="text-xs tabular-nums" style={{ color: P.accent, fontFamily: FONT.mono }}>
                  02 / Execution router
                </div>
                <h2
                  className="mt-2 font-bold tracking-[-0.035em]"
                  style={{
                    fontFamily: FONT.display,
                    fontSize: isMobile ? "1.85rem" : isTablet ? "2.35rem" : "clamp(2.3rem, 3.4vw, 2.95rem)",
                    lineHeight: 1.05,
                    color: P.text,
                  }}
                >
                  Inspect multi-venue fill determinism.
                </h2>
              </div>
              <p className="max-w-[40ch] text-sm leading-[1.58]" style={{ color: P.muted }}>
                Configure instrument, parent order notional, and execution algorithm to model venue allocation and slippage capture.
              </p>
            </div>

            <div className={isDesktop ? "grid grid-cols-12 gap-6 items-start" : "flex flex-col gap-6"}>
              {/* Left control ledger */}
              <div className={`${isDesktop ? "col-span-5" : "w-full"} space-y-5`}>
                <div>
                  <div className="mb-2 text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                    Instrument pair
                  </div>
                  <div className="border-t" style={{ borderColor: P.line }}>
                    {INSTRUMENTS.map((inst) => {
                      const active = pairId === inst.id;
                      return (
                        <button
                          key={inst.id}
                          type="button"
                          onClick={() => setPairId(inst.id)}
                          className="relative flex min-h-[54px] w-full items-center justify-between border-b px-3.5 py-2.5 text-left cursor-pointer transition-colors"
                          style={{
                            borderColor: P.line,
                            backgroundColor: active ? P.surface : "transparent",
                          }}
                        >
                          {active && (
                            <motion.span
                              layoutId={`pair-rule-${scopeId}`}
                              transition={reduce ? { duration: 0 } : MOTION.springMechanical}
                              className="absolute left-0 top-0 bottom-0 w-[2px]"
                              style={{ backgroundColor: P.accent }}
                            />
                          )}
                          <div>
                            <span className="text-sm font-semibold tabular-nums" style={{ color: P.text, fontFamily: FONT.mono }}>
                              {inst.symbol}
                            </span>
                            <span className="ml-2.5 text-xs" style={{ color: P.muted }}>
                              {inst.assetClass}
                            </span>
                          </div>
                          <span className="text-xs tabular-nums" style={{ color: active ? P.accent : P.muted, fontFamily: FONT.mono }}>
                            {inst.midPrice}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="mb-2 text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                    Routing strategy
                  </div>
                  <div
                    className={`grid ${isMobile ? "grid-cols-1" : "grid-cols-3"} gap-1 rounded-[2px] border p-1`}
                    style={{ borderColor: P.line, backgroundColor: P.surface }}
                  >
                    {STRATEGIES.map((st) => {
                      const active = strategyId === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setStrategyId(st.id)}
                          className="relative min-h-[38px] rounded-[2px] px-2.5 text-xs font-medium cursor-pointer"
                          style={{ color: active ? P.accentInk : P.muted }}
                        >
                          {active && (
                            <motion.span
                              layoutId={`strategy-pill-${scopeId}`}
                              transition={reduce ? { duration: 0 } : MOTION.springMechanical}
                              className="absolute inset-0 rounded-[2px]"
                              style={{ backgroundColor: P.accent }}
                            />
                          )}
                          <span className="relative z-10">{st.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-xs leading-[1.55]" style={{ color: P.muted }}>
                    {activeStrategy.description}
                  </p>
                </div>

                <div className="rounded-[2px] border p-4" style={{ borderColor: P.line, backgroundColor: P.surface }}>
                  <div className="flex items-baseline justify-between gap-2">
                    <label
                      htmlFor={`${scopeId}-notional`}
                      className="text-xs"
                      style={{ color: P.muted, fontFamily: FONT.mono }}
                    >
                      Parent notional size
                    </label>
                    <span className="text-base font-bold tabular-nums" style={{ color: P.text, fontFamily: FONT.mono }}>
                      ${notionalM}M USD
                    </span>
                  </div>
                  <input
                    id={`${scopeId}-notional`}
                    type="range"
                    min={1}
                    max={50}
                    step={1}
                    value={notionalM}
                    onChange={(e) => setNotionalM(Number(e.target.value))}
                    className="mt-3.5 h-2 w-full cursor-pointer"
                    style={{ accentColor: P.accent }}
                  />
                  <div className="mt-2 flex justify-between text-[11px] tabular-nums" style={{ color: P.muted, fontFamily: FONT.mono }}>
                    <span>$1M</span>
                    <span>$15M</span>
                    <span>$30M</span>
                    <span>$50M</span>
                  </div>
                </div>
              </div>

              {/* Right live execution allocation ledger & receipts */}
              <div
                className={`${isDesktop ? "col-span-7" : "w-full"} rounded-[2px] border`}
                style={{ borderColor: P.line, backgroundColor: P.surface }}
              >
                <div
                  className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4"
                  style={{ borderColor: P.line }}
                >
                  <div>
                    <div className="text-xs font-bold tabular-nums" style={{ color: P.text, fontFamily: FONT.mono }}>
                      {activeInstrument.symbol} / ${notionalM}M / {activeStrategy.label}
                    </div>
                    <div className="mt-0.5 text-[11px] tabular-nums" style={{ color: P.muted, fontFamily: FONT.mono }}>
                      Est. capture vs single-venue: +${routerModel.savedUsd.toLocaleString("en-US")} per order
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSimulateFill}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] px-3.5 text-xs font-semibold cursor-pointer transition-opacity hover:opacity-92"
                    style={{ backgroundColor: P.accent, color: P.accentInk, fontFamily: FONT.mono }}
                  >
                    <Play className="h-3 w-3" aria-hidden="true" />
                    <span>Simulate fill</span>
                  </button>
                </div>

                {/* KPI summary row */}
                <div
                  className={`grid ${isMobile ? "grid-cols-2" : "grid-cols-3"} border-b`}
                  style={{ borderColor: P.line }}
                >
                  <div className="border-r p-4" style={{ borderColor: P.line }}>
                    <div className="text-[11px]" style={{ color: P.muted, fontFamily: FONT.mono }}>
                      Simulated fill time
                    </div>
                    <div className="mt-1 text-xl font-bold tabular-nums" style={{ color: P.text, fontFamily: FONT.mono }}>
                      <AnimatedNumber value={routerModel.fillUs} suffix=" us" />
                    </div>
                  </div>
                  <div className={`${isMobile ? "" : "border-r"} p-4`} style={{ borderColor: P.line }}>
                    <div className="text-[11px]" style={{ color: P.muted, fontFamily: FONT.mono }}>
                      Realized impact
                    </div>
                    <div className="mt-1 text-xl font-bold tabular-nums" style={{ color: P.text, fontFamily: FONT.mono }}>
                      <AnimatedNumber value={routerModel.orvikSlippage} decimals={2} suffix=" bps" />
                    </div>
                  </div>
                  <div className={`${isMobile ? "col-span-2 border-t" : ""} p-4`} style={{ borderColor: P.line }}>
                    <div className="text-[11px]" style={{ color: P.muted, fontFamily: FONT.mono }}>
                      Slippage saved
                    </div>
                    <div className="mt-1 text-xl font-bold tabular-nums" style={{ color: P.accent, fontFamily: FONT.mono }}>
                      <AnimatedNumber value={routerModel.savedBps} decimals={2} prefix="+" suffix=" bps" />
                    </div>
                  </div>
                </div>

                {/* Multi-venue depth allocation bars */}
                <div className="space-y-3.5 border-b p-5" style={{ borderColor: P.line }}>
                  <div className="text-[11px]" style={{ color: P.muted, fontFamily: FONT.mono }}>
                    VENUE CHILD ORDER SPLIT
                  </div>
                  {routerModel.allocations.map((alloc) => (
                    <div key={alloc.code} className="grid grid-cols-12 items-center gap-3 text-xs">
                      <span className="col-span-3 truncate tabular-nums" style={{ color: P.text, fontFamily: FONT.mono }}>
                        {alloc.code} <span style={{ color: P.muted }}>{isMobile ? "" : alloc.city}</span>
                      </span>
                      <div className="col-span-6 h-2.5 overflow-hidden rounded-[1px]" style={{ backgroundColor: P.bg }}>
                        <motion.div
                          animate={{ width: `${alloc.pct}%` }}
                          transition={reduce ? { duration: 0 } : { duration: 0.28, ease: MOTION.easeMechanical }}
                          className="h-full"
                          style={{ backgroundColor: alloc.pct > 35 ? P.accent : P.text, opacity: alloc.pct > 35 ? 1 : 0.65 }}
                        />
                      </div>
                      <span className="col-span-3 text-right tabular-nums" style={{ color: P.text, fontFamily: FONT.mono }}>
                        ${alloc.amountM.toFixed(1)}M ({alloc.pct}%)
                      </span>
                    </div>
                  ))}
                </div>

                {/* Deterministic sequence execution receipt log */}
                <div className="p-5" style={{ backgroundColor: P.bg }}>
                  <div className="mb-2.5 text-[11px]" style={{ color: P.muted, fontFamily: FONT.mono }}>
                    EXECUTION SEQUENCE RECEIPTS (LATEST 3)
                  </div>
                  <div className="space-y-1.5">
                    <AnimatePresence initial={false}>
                      {receipts.map((rec) => (
                        <motion.div
                          key={rec.seq}
                          initial={reduce ? { opacity: 1 } : { opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.2, ease: MOTION.easeMechanical }}
                          className="flex flex-wrap items-center justify-between gap-2 border px-3 py-2 text-[11px] tabular-nums"
                          style={{ borderColor: P.line, backgroundColor: P.surface, fontFamily: FONT.mono }}
                        >
                          <span style={{ color: P.accent }}>{rec.seq}</span>
                          <span style={{ color: P.text }}>
                            {rec.symbol} ${rec.notionalM}M ({rec.strategy})
                          </span>
                          <span style={{ color: P.muted }}>
                            {rec.fillUs} us / +{rec.savedBps} bps
                          </span>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 4: FILTERABLE GLOBAL COLOCATION CAGE MATRIX */}
      {!config.hiddenSections?.venues && (
        <section
          data-section-id="venues"
          className={`relative w-full border-t ${secPadY}`}
          style={{ borderColor: P.line }}
        >
          <div className={`mx-auto max-w-[1200px] ${padX}`}>
            <div className={`mb-8 flex ${isMobile ? "flex-col gap-4" : "items-end justify-between gap-6"}`}>
              <div>
                <div className="text-xs tabular-nums" style={{ color: P.accent, fontFamily: FONT.mono }}>
                  03 / Global cages
                </div>
                <h2
                  className="mt-2 font-bold tracking-[-0.035em]"
                  style={{
                    fontFamily: FONT.display,
                    fontSize: isMobile ? "1.85rem" : isTablet ? "2.35rem" : "clamp(2.3rem, 3.4vw, 2.95rem)",
                    lineHeight: 1.05,
                    color: P.text,
                  }}
                >
                  Direct cross-connects inside primary matching centers.
                </h2>
              </div>

              <div
                className="flex flex-wrap items-center gap-1 rounded-[2px] border p-1 self-start"
                style={{ borderColor: P.line, backgroundColor: P.surface }}
              >
                {(["All", "Europe", "Americas", "Asia-Pacific"] as const).map((reg) => {
                  const active = cageRegion === reg;
                  return (
                    <button
                      key={reg}
                      type="button"
                      onClick={() => setCageRegion(reg)}
                      className="relative min-h-[36px] rounded-[2px] px-3 text-xs font-medium cursor-pointer"
                      style={{ color: active ? P.accentInk : P.muted }}
                    >
                      {active && (
                        <motion.span
                          layoutId={`cage-region-${scopeId}`}
                          transition={reduce ? { duration: 0 } : MOTION.springMechanical}
                          className="absolute inset-0 rounded-[2px]"
                          style={{ backgroundColor: P.accent }}
                        />
                      )}
                      <span className="relative z-10">{reg}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {isMobile ? (
              <div className="space-y-3">
                {filteredCages.map((cage) => (
                  <div
                    key={cage.facility}
                    className="rounded-[2px] border p-4 space-y-2"
                    style={{ borderColor: P.line, backgroundColor: P.surface }}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold" style={{ color: P.text }}>
                        {cage.facility}
                      </span>
                      <span className="text-xs font-bold tabular-nums" style={{ color: P.accent, fontFamily: FONT.mono }}>
                        {cage.medianUs}
                      </span>
                    </div>
                    <div className="text-xs" style={{ color: P.muted }}>
                      {cage.city} ({cage.region})
                    </div>
                    <div className="border-t pt-2 text-[11px]" style={{ borderColor: P.line, color: P.text, fontFamily: FONT.mono }}>
                      {cage.linkType} / {cage.stack}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto border-t" style={{ borderColor: P.line }}>
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b text-[11px]" style={{ borderColor: P.line, color: P.muted, fontFamily: FONT.mono }}>
                      <th className="py-3 pr-4 font-normal">FACILITY</th>
                      <th className="py-3 px-4 font-normal">LOCATION</th>
                      <th className="py-3 px-4 font-normal">INTERCONNECT</th>
                      <th className="py-3 px-4 font-normal">NETWORK STACK</th>
                      <th className="py-3 pl-4 text-right font-normal">MEDIAN RTT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCages.map((cage) => (
                      <tr
                        key={cage.facility}
                        className="border-b transition-colors hover:opacity-95"
                        style={{ borderColor: P.line }}
                      >
                        <td className="py-4 pr-4 text-sm font-semibold" style={{ color: P.text }}>
                          {cage.facility}
                        </td>
                        <td className="py-4 px-4 text-xs" style={{ color: P.muted }}>
                          {cage.city}
                        </td>
                        <td className="py-4 px-4 text-xs" style={{ color: P.text, fontFamily: FONT.mono }}>
                          {cage.linkType}
                        </td>
                        <td className="py-4 px-4 text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                          {cage.stack}
                        </td>
                        <td
                          className="py-4 pl-4 text-right text-sm font-bold tabular-nums"
                          style={{ color: P.accent, fontFamily: FONT.mono }}
                        >
                          {cage.medianUs}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}

      {/* SECTION 5: INSTITUTIONAL CONNECTIVITY & VOLUME COMMITMENT TIERS */}
      {!config.hiddenSections?.tiers && (
        <section
          data-section-id="tiers"
          className={`relative w-full border-t ${secPadY}`}
          style={{ borderColor: P.line }}
        >
          <div className={`mx-auto max-w-[1200px] ${padX}`}>
            <div className={`mb-10 flex ${isMobile ? "flex-col gap-4" : "items-end justify-between gap-6"}`}>
              <div>
                <div className="text-xs tabular-nums" style={{ color: P.accent, fontFamily: FONT.mono }}>
                  04 / Connectivity
                </div>
                <h2
                  className="mt-2 font-bold tracking-[-0.035em]"
                  style={{
                    fontFamily: FONT.display,
                    fontSize: isMobile ? "1.85rem" : isTablet ? "2.35rem" : "clamp(2.3rem, 3.4vw, 2.95rem)",
                    lineHeight: 1.05,
                    color: P.text,
                  }}
                >
                  Transparent institutional schedules.
                </h2>
              </div>

              <div
                className="inline-flex flex-wrap gap-1 rounded-[2px] border p-1 self-start"
                style={{ borderColor: P.line, backgroundColor: P.surface }}
              >
                {VOLUME_TIERS.map((vt) => {
                  const active = volumeTierId === vt.id;
                  return (
                    <button
                      key={vt.id}
                      type="button"
                      onClick={() => setVolumeTierId(vt.id)}
                      className="relative min-h-[36px] rounded-[2px] px-3 text-xs font-medium cursor-pointer tabular-nums"
                      style={{ color: active ? P.accentInk : P.muted, fontFamily: FONT.mono }}
                    >
                      {active && (
                        <motion.span
                          layoutId={`vol-tier-${scopeId}`}
                          transition={reduce ? { duration: 0 } : MOTION.springMechanical}
                          className="absolute inset-0 rounded-[2px]"
                          style={{ backgroundColor: P.accent }}
                        />
                      )}
                      <span className="relative z-10">{vt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={`grid ${isMobile ? "grid-cols-1 gap-6" : "grid-cols-2 gap-6"}`}>
              <div
                className="flex flex-col justify-between rounded-[2px] border p-6 sm:p-7"
                style={{ borderColor: P.line, backgroundColor: P.surface }}
              >
                <div>
                  <div className="flex items-center justify-between text-xs" style={{ fontFamily: FONT.mono }}>
                    <span style={{ color: P.muted }}>01 / SOFTWARE GATEWAY</span>
                    <span style={{ color: P.accent }}>FIX 5.0 / SBE</span>
                  </div>
                  <h3 className="mt-3 text-xl font-bold tracking-[-0.02em]" style={{ color: P.text }}>
                    Colocated API Routing
                  </h3>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="text-3xl font-bold tabular-nums" style={{ color: P.text, fontFamily: FONT.display }}>
                      <AnimatedNumber value={activeVolumeTier.apiPerMillion} prefix="$" decimals={2} />
                    </span>
                    <span className="text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                      per $1M notional executed
                    </span>
                  </div>
                  <ul className="mt-6 space-y-2.5 border-t pt-5 text-xs" style={{ borderColor: P.line, color: P.text }}>
                    <li className="flex items-center gap-2.5">
                      <Check className="h-3.5 w-3.5 shrink-0" style={{ color: P.accent }} aria-hidden="true" />
                      <span>All 14 direct matching engines via single binary session</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="h-3.5 w-3.5 shrink-0" style={{ color: P.accent }} aria-hidden="true" />
                      <span>Cross-connect allowance: {activeVolumeTier.crossConnects}</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="h-3.5 w-3.5 shrink-0" style={{ color: P.accent }} aria-hidden="true" />
                      <span>Nanosecond PCAP sequence archive retained 7 years</span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleAttachTier("Colocated API Routing")}
                  className="mt-7 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[2px] border px-4 text-xs font-semibold cursor-pointer"
                  style={{ borderColor: P.line, backgroundColor: P.bg, color: P.text }}
                >
                  <span>Attach API spec to inquiry</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div
                className="flex flex-col justify-between rounded-[2px] border p-6 sm:p-7"
                style={{ borderColor: P.accent, backgroundColor: P.surface }}
              >
                <div>
                  <div className="flex items-center justify-between text-xs" style={{ fontFamily: FONT.mono }}>
                    <span style={{ color: P.muted }}>02 / HARDWARE CAGE</span>
                    <span style={{ color: P.accent }}>FPGA + KERNEL BYPASS</span>
                  </div>
                  <h3 className="mt-3 text-xl font-bold tracking-[-0.02em]" style={{ color: P.text }}>
                    Dedicated FPGA Cage
                  </h3>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="text-3xl font-bold tabular-nums" style={{ color: P.text, fontFamily: FONT.display }}>
                      <AnimatedNumber value={activeVolumeTier.fpgaMonthly} prefix="$" />
                    </span>
                    <span className="text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                      / mo flat hardware lease
                    </span>
                  </div>
                  <ul className="mt-6 space-y-2.5 border-t pt-5 text-xs" style={{ borderColor: P.line, color: P.text }}>
                    <li className="flex items-center gap-2.5">
                      <Check className="h-3.5 w-3.5 shrink-0" style={{ color: P.accent }} aria-hidden="true" />
                      <span>Single-tenant Xilinx FPGA risk gate inside Equinix LD4 / NY4</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="h-3.5 w-3.5 shrink-0" style={{ color: P.accent }} aria-hidden="true" />
                      <span>Custom hollow-core fiber & microwave routes on request</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check className="h-3.5 w-3.5 shrink-0" style={{ color: P.accent }} aria-hidden="true" />
                      <span>Direct 24/5 execution engineering desk in Zurich & London</span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleAttachTier("Dedicated FPGA Cage")}
                  className="mt-7 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[2px] px-4 text-xs font-semibold cursor-pointer transition-opacity hover:opacity-92"
                  style={{ backgroundColor: P.accent, color: P.accentInk }}
                >
                  <span>Attach FPGA cage spec</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 6: INSTITUTIONAL DESK ONBOARDING & FOOTER */}
      {!config.hiddenSections?.access && (
        <section
          data-section-id="access"
          className={`relative w-full overflow-hidden border-t ${secPadY} pb-12`}
          style={{ borderColor: P.line }}
        >
          {isDesktop && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-0 w-44 overflow-hidden opacity-22"
            >
              <img
                src={HERO_HELIX_IMG}
                alt=""
                className="h-full w-full object-cover object-right select-none"
              />
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage: isDark
                    ? "linear-gradient(90deg, #040405 0%, transparent 100%)"
                    : "linear-gradient(90deg, #F4F4F1 0%, transparent 100%)",
                }}
              />
            </div>
          )}

          <div className={`relative z-10 mx-auto max-w-[1200px] ${padX}`}>
            <div className={isMobile ? "flex flex-col gap-8" : "grid grid-cols-12 gap-10 items-start"}>
              <div className={isMobile ? "" : "col-span-5"}>
                <div className="text-xs tabular-nums" style={{ color: P.accent, fontFamily: FONT.mono }}>
                  05 / Desk onboarding
                </div>
                <h2
                  className="mt-2 font-bold tracking-[-0.035em]"
                  style={{
                    fontFamily: FONT.display,
                    fontSize: isMobile ? "1.95rem" : isTablet ? "2.4rem" : "clamp(2.35rem, 3.6vw, 3.05rem)",
                    lineHeight: 1.04,
                    color: P.text,
                  }}
                >
                  Speak directly with execution engineering.
                </h2>
                <p className="mt-4 max-w-[38ch] text-sm leading-[1.6]" style={{ color: P.muted }}>
                  Institutional onboarding includes a 14-day shadow paper-routing benchmark on your live market data feed before production cutover.
                </p>

                <div className="mt-8 space-y-3 border-t pt-6" style={{ borderColor: P.line }}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-sm font-medium" style={{ color: P.text, fontFamily: FONT.mono }}>
                      desk@orvik.ch
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyDesk}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] border px-3 text-xs cursor-pointer"
                      style={{
                        borderColor: copiedDesk ? P.accent : P.line,
                        color: copiedDesk ? P.accent : P.muted,
                        backgroundColor: P.surface,
                        fontFamily: FONT.mono,
                      }}
                    >
                      {copiedDesk ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                      <span>{copiedDesk ? "Copied" : "Copy desk email"}</span>
                    </button>
                  </div>
                  <div className="text-xs" style={{ color: P.muted }}>
                    Zurich / London institutional desks. Qualified entities only.
                  </div>
                </div>
              </div>

              <div
                className={`${isMobile ? "w-full" : "col-span-7"} rounded-[2px] border p-6 sm:p-8`}
                style={{ borderColor: P.line, backgroundColor: P.surface }}
              >
                {formSubmitted ? (
                  <motion.div
                    initial={reduce ? { opacity: 1 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: MOTION.easeMechanical }}
                    className="space-y-4 py-3"
                  >
                    <div
                      className="inline-flex h-10 w-10 items-center justify-center rounded-[2px]"
                      style={{ backgroundColor: P.accent, color: P.accentInk }}
                    >
                      <Check className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-lg font-semibold" style={{ color: P.text }}>
                      Onboarding dossier logged for {contactName.trim()}.
                    </h3>
                    <p className="text-sm leading-[1.6]" style={{ color: P.muted }}>
                      Execution engineering will send FIX certification credentials and NDA documentation to {contactEmail.trim()}.
                    </p>
                    <button
                      type="button"
                      onClick={() => setFormSubmitted(false)}
                      className="inline-flex min-h-[42px] items-center rounded-[2px] border px-4 text-xs font-medium cursor-pointer"
                      style={{ borderColor: P.line, color: P.text }}
                    >
                      Edit request
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleAccessSubmit} noValidate className="space-y-4">
                    {attachedSpec && (
                      <div
                        className="flex flex-wrap items-center justify-between gap-2 rounded-[2px] border px-3 py-2 text-xs tabular-nums"
                        style={{ borderColor: P.accent, backgroundColor: P.bg, color: P.text, fontFamily: FONT.mono }}
                      >
                        <span>Spec: {attachedSpec}</span>
                        <button
                          type="button"
                          onClick={() => setAttachedSpec("")}
                          aria-label="Clear attached spec"
                          className="inline-flex h-6 w-6 items-center justify-center cursor-pointer"
                          style={{ color: P.muted }}
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}

                    <div className={isMobile ? "space-y-4" : "grid grid-cols-2 gap-4"}>
                      <div>
                        <label
                          htmlFor={`${scopeId}-name`}
                          className="mb-1.5 block text-xs"
                          style={{ color: P.muted, fontFamily: FONT.mono }}
                        >
                          Name & desk
                        </label>
                        <input
                          id={`${scopeId}-name`}
                          type="text"
                          value={contactName}
                          onChange={(e) => {
                            setContactName(e.target.value);
                            if (formError) setFormError("");
                          }}
                          placeholder="Lukas Meyer, FX Desk"
                          className="min-h-[44px] w-full rounded-[2px] border px-3 text-sm"
                          style={{ borderColor: P.line, backgroundColor: P.bg, color: P.text }}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`${scopeId}-email`}
                          className="mb-1.5 block text-xs"
                          style={{ color: P.muted, fontFamily: FONT.mono }}
                        >
                          Institutional email
                        </label>
                        <input
                          id={`${scopeId}-email`}
                          type="email"
                          value={contactEmail}
                          onChange={(e) => {
                            setContactEmail(e.target.value);
                            if (formError) setFormError("");
                          }}
                          placeholder="lmeyer@fund-domain.ch"
                          className="min-h-[44px] w-full rounded-[2px] border px-3 text-sm"
                          style={{ borderColor: P.line, backgroundColor: P.bg, color: P.text }}
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`${scopeId}-venue`}
                        className="mb-1.5 block text-xs"
                        style={{ color: P.muted, fontFamily: FONT.mono }}
                      >
                        Target venues & protocols
                      </label>
                      <textarea
                        id={`${scopeId}-venue`}
                        rows={3}
                        value={contactVenue}
                        onChange={(e) => {
                          setContactVenue(e.target.value);
                          if (formError) setFormError("");
                        }}
                        placeholder="LD4 / NY4 colocation, FIX 5.0 or native SBE binary sessions, estimated monthly notional."
                        className="w-full rounded-[2px] border p-3 text-sm leading-[1.55] resize-y"
                        style={{ borderColor: P.line, backgroundColor: P.bg, color: P.text }}
                      />
                    </div>

                    {formError && (
                      <p role="alert" className="text-xs font-medium" style={{ color: P.accent }}>
                        {formError}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                      <span className="text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                        Response within 4 business hours
                      </span>
                      <MagneticButton
                        type="submit"
                        isMobile={isMobile}
                        className={`inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[2px] px-5 text-sm font-semibold cursor-pointer ${
                          isMobile ? "w-full" : ""
                        }`}
                        style={{ backgroundColor: P.accent, color: P.accentInk }}
                      >
                        <span>Request institutional access</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </MagneticButton>
                    </div>
                  </form>
                )}
              </div>
            </div>

            <footer
              className={`mt-14 flex ${
                isMobile ? "flex-col items-start gap-4" : "items-center justify-between gap-6"
              } border-t pt-6`}
              style={{ borderColor: P.line }}
            >
              <div className="text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                © 2026 {brand} Execution AG
              </div>

              <div className="flex flex-wrap items-center gap-5">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className="group relative min-h-[36px] text-xs cursor-pointer"
                    style={{ color: P.muted }}
                  >
                    <span className="transition-opacity group-hover:opacity-100" style={{ color: P.text, opacity: 0.72 }}>
                      {item.label}
                    </span>
                    <span
                      className="pointer-events-none absolute left-0 bottom-1.5 h-px w-full origin-right scale-x-0 transition-transform duration-200 group-hover:origin-left group-hover:scale-x-100"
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
