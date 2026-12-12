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
  Terminal,
  X,
} from "lucide-react";
import { useTemplateCustomizer } from "../../../context/TemplateCustomizerContext";

const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap";

const FONT = {
  display: '"Sora", -apple-system, BlinkMacSystemFont, sans-serif',
  body: '"Sora", -apple-system, BlinkMacSystemFont, sans-serif',
  mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
} as const;

const HERO_FLUTED_IMG = "/templates/verron/fluted-hero.webp";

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
    bg: "#06080A",
    surface: "#0C1014",
    surfaceAlt: "#131920",
    line: "#1D252E",
    text: "#EEF2F6",
    muted: "#8C99A8",
    accent: "#9BC4F8",
    accentInk: "#050910",
    headerBg: "rgba(6, 8, 10, 0.86)",
  },
  light: {
    bg: "#F2F5F8",
    surface: "#E8EEF3",
    surfaceAlt: "#DDE5EC",
    line: "#C8D3DE",
    text: "#0B1117",
    muted: "#526171",
    accent: "#1A56B8",
    accentInk: "#F7FAFD",
    headerBg: "rgba(242, 245, 248, 0.90)",
  },
};

const MOTION = {
  easePrecise: [0.2, 0, 0, 1] as const,
  springInstrument: { type: "spring" as const, stiffness: 460, damping: 36, mass: 0.7 },
  springMagnet: { stiffness: 320, damping: 24, mass: 0.5 },
  springParallax: { stiffness: 100, damping: 26, mass: 0.8 },
  revealDuration: 0.48,
  stagger: 0.045,
};

interface NavLinkItem {
  id: string;
  label: string;
}

const NAV_LINKS: readonly NavLinkItem[] = [
  { id: "console", label: "Compute" },
  { id: "metrics", label: "Specs" },
  { id: "architecture", label: "Architecture" },
  { id: "pricing", label: "Pricing" },
] as const;

interface RuntimeMetric {
  code: string;
  value: string;
  label: string;
  detail: string;
}

const RUNTIME_METRICS: readonly RuntimeMetric[] = [
  { code: "01", value: "3.8 ms", label: "Median isolate boot", detail: "Measured p50 across 38 edge locations" },
  { code: "02", value: "38 PoPs", label: "Anycast network", detail: "Direct peering in EU, US, and APAC" },
  { code: "03", value: "128 KB", label: "Base memory footprint", detail: "Zero container overhead per request" },
  { code: "04", value: "0 files", label: "Infrastructure YAML", detail: "Routes inferred straight from TypeScript" },
] as const;

type RegionCode = "fra" | "iad" | "nrt" | "arn" | "sin";
type WorkloadId = "http" | "sql" | "image" | "auth";

interface RegionSpec {
  code: RegionCode;
  iata: string;
  city: string;
  dnsMs: number;
  tlsMs: number;
  bootMs: number;
  networkNote: string;
}

const REGIONS: readonly RegionSpec[] = [
  { code: "fra", iata: "FRA", city: "Frankfurt", dnsMs: 1.4, tlsMs: 4.2, bootMs: 3.4, networkNote: "DE-CIX direct peer" },
  { code: "iad", iata: "IAD", city: "Ashburn", dnsMs: 1.6, tlsMs: 4.8, bootMs: 3.7, networkNote: "Equinix DC11 fabric" },
  { code: "nrt", iata: "NRT", city: "Tokyo", dnsMs: 1.9, tlsMs: 5.1, bootMs: 3.9, networkNote: "JPIX optical ring" },
  { code: "arn", iata: "ARN", city: "Stockholm", dnsMs: 1.3, tlsMs: 4.0, bootMs: 3.5, networkNote: "Netnod Nordic core" },
  { code: "sin", iata: "SIN", city: "Singapore", dnsMs: 2.1, tlsMs: 5.4, bootMs: 4.1, networkNote: "SGIX Tier-1 transit" },
] as const;

interface WorkloadSpec {
  id: WorkloadId;
  label: string;
  computeMs: number;
  responseBytes: string;
  statusLine: string;
  code: string;
}

const WORKLOADS: readonly WorkloadSpec[] = [
  {
    id: "http",
    label: "HTTP Worker",
    computeMs: 1.8,
    responseBytes: "1.4 KB",
    statusLine: "200 OK / x-verron-isolate: warm",
    code: `export default {
  async fetch(req: Request, env: Env) {
    const geo = req.headers.get("x-verron-region");
    return Response.json({ ok: true, region: geo, runtime: "v4.2" });
  },
};`,
  },
  {
    id: "sql",
    label: "SQL Read",
    computeMs: 6.4,
    responseBytes: "4.8 KB",
    statusLine: "200 OK / x-verron-replica: local-ro",
    code: `export async function GET(req: Request, ctx: Context) {
  const rows = await ctx.db.read(
    "SELECT id, status, updated_at FROM invoices WHERE org = $1 LIMIT 20",
    [ctx.auth.orgId]
  );
  return Response.json({ rows, replica: ctx.region });
}`,
  },
  {
    id: "image",
    label: "Image Transform",
    computeMs: 9.2,
    responseBytes: "28.6 KB",
    statusLine: "200 OK / content-type: image/webp",
    code: `export async function GET(req: Request, ctx: Context) {
  const src = await ctx.storage.get("catalog/hero.png");
  const webp = await ctx.imaging.resize(src, { width: 1280, format: "webp" });
  return new Response(webp, { headers: { "cache-control": "public, max-age=31536000" } });
}`,
  },
  {
    id: "auth",
    label: "JWT Verify",
    computeMs: 0.9,
    responseBytes: "412 B",
    statusLine: "200 OK / x-verron-sig: ed25519",
    code: `export async function middleware(req: Request, ctx: Context) {
  const token = req.headers.get("authorization")?.slice(7) ?? "";
  const claims = await ctx.crypto.verifyEd25519(token, ctx.env.PUBLIC_KEY);
  if (!claims.sub) return new Response("Unauthorized", { status: 401 });
  return ctx.next({ userId: claims.sub });
}`,
  },
] as const;

interface IsolationLayer {
  id: string;
  index: string;
  title: string;
  metric: string;
  summary: string;
  details: readonly string[];
}

const ISOLATION_LAYERS: readonly IsolationLayer[] = [
  {
    id: "isolate",
    index: "01",
    title: "V8 snapshot isolates",
    metric: "3.8 ms boot",
    summary:
      "Every deployment compiles to a pre-initialized memory snapshot loaded directly into a sandboxed V8 isolate with zero OS boot penalty.",
    details: [
      "Per-tenant hardware memory guard pages",
      "Deterministic CPU time budgets per invocation",
      "Instant rollback to any previous immutable snapshot",
    ],
  },
  {
    id: "routing",
    index: "02",
    title: "Zero-copy anycast routing",
    metric: "38 PoPs",
    summary:
      "Incoming TLS terminates on the nearest optical edge node and forwards request buffers straight into the worker heap without double serialization.",
    details: [
      "TLS 1.3 0-RTT handshake termination at edge",
      "Automatic failover within 80 ms on regional brownout",
      "Typed route table compiled at deploy time",
    ],
  },
  {
    id: "state",
    index: "03",
    title: "Regional read replicas & KV",
    metric: "< 7 ms read",
    summary:
      "Co-locate hot configuration, session keys, and Postgres read replicas alongside workers so data never crosses continents for read queries.",
    details: [
      "Consistent write forwarding to primary cluster",
      "Tag-based cache purge propagating in under 250 ms",
      "End-to-end encrypted replication streams",
    ],
  },
] as const;

const DEPLOY_CLI = "npx verron deploy --edge";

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
      duration: 0.36,
      ease: MOTION.easePrecise,
      onUpdate: (latest) => setDisplay(latest),
    });
    return () => controls.stop();
  }, [value, reduce]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : Math.round(display).toLocaleString("en-US");

  return (
    <span className="tabular-nums">
      {prefix}
      {formatted}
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
    mx.set((e.clientX - (rect.left + rect.width / 2)) * 0.12);
    my.set((e.clientY - (rect.top + rect.height / 2)) * 0.22);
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
      whileTap={reduce ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.14, ease: MOTION.easePrecise }}
      className={className}
      style={{ ...style, x: reduce ? 0 : mx, y: reduce ? 0 : my }}
    >
      {children}
    </motion.button>
  );
}

export function VerronCloudPreview() {
  const { config, deviceMode } = useTemplateCustomizer();
  const reduce = useReducedMotion();
  const uid = useId();

  const isDark = config.theme !== "light";
  const P = isDark ? PALETTE.dark : PALETTE.light;
  const brand = config.brandName?.trim() || "Verron";
  const displayHeadline = config.heroTitle?.trim() || "Edge compute built for low tail latency.";
  const displayLead =
    config.heroSubtitle?.trim() ||
    "Deploy isolated V8 workers across 38 regions with 3.8 ms cold starts. Typed routing, zero container warmup.";

  const rootRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const metricsRef = useRef<HTMLElement>(null);

  const [containerWidth, setContainerWidth] = useState(1280);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [headerElevated, setHeaderElevated] = useState(false);

  const [copiedCli, setCopiedCli] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  const [activeRegion, setActiveRegion] = useState<RegionCode>("fra");
  const [activeWorkload, setActiveWorkload] = useState<WorkloadId>("http");
  const [probeCycle, setProbeCycle] = useState(1);
  const [probeJitter, setProbeJitter] = useState(0);

  const [activeLayerIndex, setActiveLayerIndex] = useState(0);

  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");
  const [requestsMillions, setRequestsMillions] = useState(15);
  const [selectedPlanLabel, setSelectedPlanLabel] = useState("");

  const [emailInput, setEmailInput] = useState("");
  const [regionInput, setRegionInput] = useState("Frankfurt (FRA)");
  const [workloadNote, setWorkloadNote] = useState("");
  const [formError, setFormError] = useState("");
  const [formSubmitted, setFormSubmitted] = useState(false);

  const cliTimerRef = useRef<number | null>(null);
  const codeTimerRef = useRef<number | null>(null);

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
      if (cliTimerRef.current !== null) window.clearTimeout(cliTimerRef.current);
      if (codeTimerRef.current !== null) window.clearTimeout(codeTimerRef.current);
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
  const metricsProgress = useElementScrollProgress(metricsRef, "section");

  const smoothPageProgress = useSpring(pageProgress, { stiffness: 220, damping: 32, mass: 0.4 });
  const smoothMetricsRule = useSpring(metricsProgress, { stiffness: 180, damping: 28, mass: 0.4 });

  const heroImageScale = useTransform(heroLeaveProgress, [0, 1], [1.02, 1.1]);
  const heroImageY = useTransform(heroLeaveProgress, [0, 1], [0, isMobile ? 20 : 44]);
  const watermarkY = useTransform(heroLeaveProgress, [0, 1], [0, isMobile ? 12 : 30]);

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
      pointerX.set(-nx * 12);
      pointerY.set(-ny * 7);
    },
    [isMobile, reduce, pointerX, pointerY]
  );

  const handleHeroPointerLeave = useCallback(() => {
    pointerX.set(0);
    pointerY.set(0);
  }, [pointerX, pointerY]);

  const copyCli = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(DEPLOY_CLI);
      setCopiedCli(true);
      if (cliTimerRef.current !== null) window.clearTimeout(cliTimerRef.current);
      cliTimerRef.current = window.setTimeout(() => setCopiedCli(false), 1800);
    } catch {
      setCopiedCli(false);
    }
  }, []);

  const currentRegion = useMemo(
    () => REGIONS.find((r) => r.code === activeRegion) ?? REGIONS[0],
    [activeRegion]
  );

  const currentWorkload = useMemo(
    () => WORKLOADS.find((w) => w.id === activeWorkload) ?? WORKLOADS[0],
    [activeWorkload]
  );

  const copyWorkerSnippet = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(currentWorkload.code);
      setCopiedSnippet(true);
      if (codeTimerRef.current !== null) window.clearTimeout(codeTimerRef.current);
      codeTimerRef.current = window.setTimeout(() => setCopiedSnippet(false), 1800);
    } catch {
      setCopiedSnippet(false);
    }
  }, [currentWorkload.code]);

  const runLiveProbe = useCallback(() => {
    setProbeCycle((c) => c + 1);
    const deterministicOffset = ((probeCycle * 7) % 5) * 0.1 - 0.2;
    setProbeJitter(deterministicOffset);
  }, [probeCycle]);

  const traceStages = useMemo(() => {
    const dns = Math.max(0.8, Number((currentRegion.dnsMs + probeJitter * 0.3).toFixed(1)));
    const tls = Math.max(2.5, Number((currentRegion.tlsMs + probeJitter * 0.5).toFixed(1)));
    const boot = Math.max(2.8, Number((currentRegion.bootMs + probeJitter * 0.4).toFixed(1)));
    const compute = Math.max(0.6, Number((currentWorkload.computeMs + probeJitter * 0.6).toFixed(1)));
    const total = Number((dns + tls + boot + compute).toFixed(1));
    return {
      total,
      stages: [
        { label: "DNS anycast", ms: dns, offset: 0 },
        { label: "TLS 1.3 handshake", ms: tls, offset: dns },
        { label: "V8 isolate boot", ms: boot, offset: dns + tls },
        { label: currentWorkload.label, ms: compute, offset: dns + tls + boot },
      ],
    };
  }, [currentRegion, currentWorkload, probeJitter]);

  const pricingCalc = useMemo(() => {
    const baseProMonthly = 25 + Math.max(0, requestsMillions - 5) * 2.4;
    const discount = billing === "annual" ? 0.8 : 1;
    const proMonthly = Math.round(baseProMonthly * discount);
    const dedicatedMonthly = Math.round((420 + requestsMillions * 4.5) * discount);
    return {
      proMonthly,
      dedicatedMonthly,
      includedGb: Math.round(requestsMillions * 6),
    };
  }, [requestsMillions, billing]);

  const handleSelectPlan = useCallback(
    (planLabel: string) => {
      setSelectedPlanLabel(planLabel);
      setFormSubmitted(false);
      scrollToSection("deploy");
    },
    [scrollToSection]
  );

  const handleProvisionSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanEmail = emailInput.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError("Enter a valid work email address.");
      return;
    }
    if (workloadNote.trim().length < 8) {
      setFormError("Add a brief note on your workload or expected request volume.");
      return;
    }
    setFormError("");
    setFormSubmitted(true);
  };

  const headlineLines = useMemo(() => {
    if (displayHeadline === "Edge compute built for low tail latency.") {
      return ["Edge compute", "built for low", "tail latency."];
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
      data-verron-root={scopeId}
      className="relative w-full overflow-x-clip antialiased"
      style={{
        backgroundColor: P.bg,
        color: P.text,
        fontFamily: FONT.body,
      }}
    >
      <link rel="stylesheet" href={FONT_URL} />
      <style>{`
        [data-verron-root="${scopeId}"] ::selection {
          background-color: ${P.accent};
          color: ${P.accentInk};
        }
        [data-verron-root="${scopeId}"] *:focus-visible {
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
          <div className="flex items-center gap-10">
            <button
              type="button"
              onClick={() => scrollToSection("top")}
              className="inline-flex min-h-[44px] items-center gap-2.5 cursor-pointer"
              aria-label={`${brand} home`}
            >
              {config.customLogoUrl ? (
                <img src={config.customLogoUrl} alt={brand} className="h-6 w-6 rounded-sm object-cover" />
              ) : (
                <svg width="20" height="18" viewBox="0 0 20 18" fill="none" aria-hidden="true">
                  <polygon points="0,0 5,0 10,13 15,0 20,0 12,18 8,18" fill={headerInk} />
                  <rect x="8.5" y="14" width="3" height="3" fill={headerAccent} />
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
              <nav aria-label="Primary navigation" className="flex items-center gap-7">
                {NAV_LINKS.map((item) => (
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
                  onClick={() => scrollToSection("deploy")}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border px-3 text-[12.5px] font-medium cursor-pointer transition-colors"
                  style={{
                    borderColor: headerElevated ? P.line : "rgba(238, 242, 246, 0.16)",
                    backgroundColor: headerElevated ? P.surface : "rgba(12, 16, 20, 0.72)",
                    color: headerInk,
                  }}
                >
                  <span>Deploy</span>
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
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border cursor-pointer"
              style={{
                borderColor: headerElevated ? P.line : "rgba(238, 242, 246, 0.18)",
                backgroundColor: headerElevated ? P.surface : "rgba(12, 16, 20, 0.76)",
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
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: MOTION.easePrecise }}
              className={`border-b ${padX} py-4`}
              style={{ backgroundColor: P.bg, borderColor: P.line }}
            >
              <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
                {NAV_LINKS.map((item) => (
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
                  onClick={() => scrollToSection("deploy")}
                  className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold cursor-pointer"
                  style={{ backgroundColor: P.accent, color: P.accentInk }}
                >
                  <span>Start deploying</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* SECTION 1: FLUTED GLASS OPTICAL REFRACTION HERO */}
      <section
        ref={heroRef}
        data-section-id="top"
        onPointerMove={handleHeroPointerMove}
        onPointerLeave={handleHeroPointerLeave}
        className="relative flex w-full flex-col justify-between overflow-hidden"
        style={{
          backgroundColor: PALETTE.dark.bg,
          color: PALETTE.dark.text,
          minHeight: isMobile ? "640px" : isTablet ? "720px" : "min(860px, 94svh)",
          paddingTop: isMobile ? headerH + 36 : isTablet ? headerH + 72 : headerH + 112,
        }}
      >
        {/* Full-bleed fluted glass vertical platinum light column */}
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
            src={HERO_FLUTED_IMG}
            alt=""
            style={{
              y: reduce || isMobile ? 0 : pointerY,
              objectPosition: isMobile ? "84% 50%" : isTablet ? "72% 50%" : "68% 50%",
            }}
            className="h-full w-full object-cover select-none"
          />
        </motion.div>

        {/* Left readability scrim and smooth bottom transition */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            backgroundImage: isDark
              ? "linear-gradient(90deg, rgba(6,8,10,0.72) 0%, rgba(6,8,10,0.44) 48%, rgba(6,8,10,0.06) 76%, rgba(6,8,10,0.12) 100%), linear-gradient(180deg, rgba(6,8,10,0.22) 0%, transparent 32%, rgba(6,8,10,0.14) 76%, #06080A 100%)"
              : "linear-gradient(90deg, rgba(6,8,10,0.76) 0%, rgba(6,8,10,0.46) 50%, rgba(6,8,10,0.08) 78%, rgba(6,8,10,0.14) 100%), linear-gradient(180deg, rgba(6,8,10,0.22) 0%, transparent 34%, rgba(6,8,10,0.20) 80%, #F2F5F8 100%)",
          }}
        />

        {/* Oversized low-contrast architectural watermark anchored left-bottom */}
        <motion.div
          aria-hidden="true"
          style={{ y: reduce ? 0 : watermarkY }}
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 overflow-hidden select-none`}
        >
          <div className={`mx-auto max-w-[1200px] ${padX}`}>
            <span
              className="block whitespace-nowrap font-bold leading-[0.8]"
              style={{
                fontFamily: FONT.display,
                letterSpacing: "-0.055em",
                fontSize: isMobile ? "4.8rem" : isTablet ? "8.5rem" : "clamp(9rem, 15vw, 13.5rem)",
                color: isDark ? "rgba(238, 242, 246, 0.05)" : "rgba(238, 242, 246, 0.11)",
                transform: "translateY(14%)",
              }}
            >
              {brand}
            </span>
          </div>
        </motion.div>

        {/* Left-aligned technical hero composition in dark space beside the fluted glass column */}
        <div className={`relative z-20 mx-auto w-full max-w-[1200px] ${padX}`}>
          <div className={isMobile ? "w-full" : isTablet ? "max-w-[540px]" : "max-w-[650px]"}>
            <h1
              className="font-bold"
              style={{
                fontFamily: FONT.display,
                fontSize: isMobile ? "2.35rem" : isTablet ? "3.05rem" : "clamp(3.15rem, 4.7vw, 4.35rem)",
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
                      delay: reduce ? 0 : 0.05 + idx * MOTION.stagger,
                      ease: MOTION.easePrecise,
                    }}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : 0.2, ease: MOTION.easePrecise }}
              className="mt-6 max-w-[46ch]"
              style={{
                fontSize: isMobile ? "15px" : "16.5px",
                lineHeight: 1.58,
                color: "rgba(238, 242, 246, 0.74)",
                textWrap: "pretty",
              }}
            >
              {displayLead}
            </motion.p>

            <motion.div
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : 0.28, ease: MOTION.easePrecise }}
              className={`mt-7 flex ${isMobile ? "flex-col gap-3" : "flex-wrap items-center gap-4"}`}
            >
              <MagneticButton
                isMobile={isMobile}
                onClick={() => scrollToSection("console")}
                className={`inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md px-5 text-sm font-semibold cursor-pointer transition-opacity hover:opacity-95 ${
                  isMobile ? "w-full" : ""
                }`}
                style={{
                  backgroundColor: PALETTE.dark.text,
                  color: PALETTE.dark.bg,
                }}
              >
                <span>Start deploying</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </MagneticButton>

              <button
                type="button"
                onClick={copyCli}
                aria-label={copiedCli ? "Deploy CLI command copied" : `Copy CLI command: ${DEPLOY_CLI}`}
                className={`inline-flex min-h-[46px] items-center justify-between gap-3 rounded-md border px-4 text-xs cursor-pointer transition-colors ${
                  isMobile ? "w-full" : ""
                }`}
                style={{
                  borderColor: copiedCli ? PALETTE.dark.accent : PALETTE.dark.line,
                  backgroundColor: "rgba(12, 16, 20, 0.84)",
                  color: PALETTE.dark.text,
                  fontFamily: FONT.mono,
                }}
              >
                <span className="flex items-center gap-2 truncate">
                  <span style={{ color: PALETTE.dark.accent }}>$</span>
                  <span>{DEPLOY_CLI}</span>
                </span>
                <AnimatePresence mode="wait" initial={false}>
                  {copiedCli ? (
                    <motion.span
                      key="copied"
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.85 }}
                      transition={{ duration: 0.14 }}
                      className="inline-flex items-center gap-1 shrink-0"
                      style={{ color: PALETTE.dark.accent }}
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="copy"
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.85 }}
                      transition={{ duration: 0.14 }}
                      className="inline-flex items-center shrink-0"
                      style={{ color: PALETTE.dark.muted }}
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </motion.div>
          </div>
        </div>

        {/* Lower technical coordinate bar */}
        <div
          className={`relative z-20 mx-auto flex w-full max-w-[1200px] items-end justify-between pb-6 ${padX}`}
          style={{ height: isMobile ? "140px" : isTablet ? "180px" : "220px" }}
        >
          <span
            className="text-xs tabular-nums"
            style={{ color: isDark ? PALETTE.dark.muted : P.muted, fontFamily: FONT.mono }}
          >
            38 regions / 3.8 ms median boot
          </span>
          {!isMobile && (
            <span
              className="text-xs tabular-nums"
              style={{ color: isDark ? PALETTE.dark.accent : P.accent, fontFamily: FONT.mono }}
            >
              v4.2 isolate runtime
            </span>
          )}
        </div>
      </section>

      {/* SECTION 2: TYPOGRAPHIC THESIS & HAIRLINE RUNTIME SPEC STRIP (PURE TYPE, ZERO CARDS) */}
      {!config.hiddenSections?.metrics && (
        <section
          ref={metricsRef}
          data-section-id="metrics"
          className={`relative w-full border-t ${secPadY}`}
          style={{ borderColor: P.line }}
        >
          <div className={`mx-auto max-w-[1200px] ${padX}`}>
            <div className={isMobile ? "flex flex-col gap-5" : "grid grid-cols-12 gap-8 items-start"}>
              <div className={isMobile ? "" : "col-span-3 pt-1"}>
                <div className="text-xs tabular-nums" style={{ color: P.accent, fontFamily: FONT.mono }}>
                  01 / Runtime specs
                </div>
              </div>
              <div className={isMobile ? "" : "col-span-9"}>
                <p
                  className="max-w-[30ch] font-medium tracking-[-0.03em]"
                  style={{
                    fontFamily: FONT.display,
                    fontSize: isMobile ? "1.55rem" : isTablet ? "2.05rem" : "clamp(2.15rem, 3.1vw, 2.75rem)",
                    lineHeight: 1.18,
                    color: P.text,
                  }}
                >
                  Compute belongs where the request arrives, not across an ocean behind a cold container queue.
                </p>
              </div>
            </div>

            <div className="relative mt-12 h-px w-full" style={{ backgroundColor: P.line }}>
              <motion.div
                aria-hidden="true"
                className="absolute inset-y-0 left-0 right-0 h-[1.5px] origin-left"
                style={{
                  backgroundColor: P.accent,
                  scaleX: reduce ? 1 : smoothMetricsRule,
                }}
              />
            </div>

            <div
              className={`mt-8 ${
                isMobile
                  ? "grid grid-cols-2 gap-x-5 gap-y-7"
                  : isTablet
                    ? "grid grid-cols-2 gap-8"
                    : "grid grid-cols-4 gap-8"
              }`}
            >
              {RUNTIME_METRICS.map((item, idx) => (
                <motion.div
                  key={item.code}
                  initial={reduce ? { opacity: 1 } : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-10% 0px" }}
                  transition={{
                    duration: reduce ? 0 : 0.44,
                    delay: reduce ? 0 : idx * 0.05,
                    ease: MOTION.easePrecise,
                  }}
                >
                  <div className="text-[11px] tabular-nums" style={{ color: P.muted, fontFamily: FONT.mono }}>
                    {item.code}
                  </div>
                  <div
                    className="mt-2 font-semibold tracking-[-0.03em] tabular-nums"
                    style={{
                      fontFamily: FONT.display,
                      fontSize: isMobile ? "1.65rem" : "2.1rem",
                      color: P.text,
                    }}
                  >
                    {item.value}
                  </div>
                  <div className="mt-1 text-sm font-medium" style={{ color: P.text }}>
                    {item.label}
                  </div>
                  <p className="mt-1 text-xs leading-[1.55]" style={{ color: P.muted }}>
                    {item.detail}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 3: SIGNATURE MOMENT - INTERACTIVE EDGE LATENCY SANDBOX & WORKER CONSOLE */}
      {!config.hiddenSections?.console && (
        <section
          data-section-id="console"
          className={`relative w-full border-t ${secPadY}`}
          style={{ borderColor: P.line }}
        >
          <div className={`mx-auto max-w-[1200px] ${padX}`}>
            <div className={`mb-10 flex ${isMobile ? "flex-col gap-3" : "items-end justify-between gap-6"}`}>
              <div>
                <div className="text-xs tabular-nums" style={{ color: P.accent, fontFamily: FONT.mono }}>
                  02 / Edge sandbox
                </div>
                <h2
                  className="mt-2 font-semibold tracking-[-0.035em]"
                  style={{
                    fontFamily: FONT.display,
                    fontSize: isMobile ? "1.85rem" : isTablet ? "2.35rem" : "clamp(2.3rem, 3.4vw, 2.95rem)",
                    lineHeight: 1.06,
                    color: P.text,
                  }}
                >
                  Inspect execution across regions.
                </h2>
              </div>
              <p className="max-w-[40ch] text-sm leading-[1.58]" style={{ color: P.muted }}>
                Choose an edge location and TypeScript handler to test real stage timings and response headers.
              </p>
            </div>

            <div className={isDesktop ? "grid grid-cols-12 gap-6 items-start" : "flex flex-col gap-6"}>
              {/* Region selector column */}
              <div className={isDesktop ? "col-span-4" : "w-full"}>
                <div className="mb-2.5 text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                  Edge location ({REGIONS.length} active sample PoPs)
                </div>

                <div
                  className={
                    isMobile
                      ? "grid grid-cols-2 gap-2"
                      : isTablet
                        ? "grid grid-cols-5 gap-2"
                        : "border-t"
                  }
                  style={{ borderColor: P.line }}
                >
                  {REGIONS.map((region) => {
                    const active = activeRegion === region.code;
                    return (
                      <button
                        key={region.code}
                        type="button"
                        onClick={() => setActiveRegion(region.code)}
                        className={`relative flex min-h-[54px] w-full items-center justify-between text-left cursor-pointer transition-colors ${
                          isDesktop ? "border-b px-3.5 py-3" : "rounded-md border px-3 py-2.5"
                        }`}
                        style={{
                          borderColor: !isDesktop && active ? P.accent : P.line,
                          backgroundColor: active ? P.surface : "transparent",
                        }}
                      >
                        {isDesktop && active && (
                          <motion.span
                            layoutId={`region-indicator-${scopeId}`}
                            transition={reduce ? { duration: 0 } : MOTION.springInstrument}
                            className="absolute left-0 top-0 bottom-0 w-[2px]"
                            style={{ backgroundColor: P.accent }}
                          />
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className="text-xs font-medium tabular-nums"
                              style={{ color: active ? P.accent : P.muted, fontFamily: FONT.mono }}
                            >
                              {region.iata}
                            </span>
                            <span className="truncate text-sm font-medium" style={{ color: P.text }}>
                              {region.city}
                            </span>
                          </div>
                          {isDesktop && (
                            <div className="mt-0.5 text-[11px]" style={{ color: P.muted, fontFamily: FONT.mono }}>
                              {region.networkNote}
                            </div>
                          )}
                        </div>
                        {isDesktop && (
                          <span className="text-xs tabular-nums" style={{ color: P.muted, fontFamily: FONT.mono }}>
                            {region.bootMs} ms
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live worker + execution waterfall console */}
              <div
                className={`${isDesktop ? "col-span-8" : "w-full"} overflow-hidden rounded-lg border`}
                style={{ borderColor: P.line, backgroundColor: P.surface }}
              >
                {/* Workload tab header */}
                <div
                  className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3"
                  style={{ borderColor: P.line }}
                >
                  <div className="flex flex-wrap items-center gap-1">
                    {WORKLOADS.map((wl) => {
                      const on = activeWorkload === wl.id;
                      return (
                        <button
                          key={wl.id}
                          type="button"
                          onClick={() => setActiveWorkload(wl.id)}
                          className="relative min-h-[34px] rounded px-3 text-xs font-medium cursor-pointer"
                          style={{ color: on ? P.accentInk : P.muted }}
                        >
                          {on && (
                            <motion.span
                              layoutId={`workload-pill-${scopeId}`}
                              transition={reduce ? { duration: 0 } : MOTION.springInstrument}
                              className="absolute inset-0 rounded"
                              style={{ backgroundColor: P.accent }}
                            />
                          )}
                          <span className="relative z-10">{wl.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={runLiveProbe}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded border px-3 text-xs font-medium cursor-pointer transition-colors"
                    style={{
                      borderColor: P.accent,
                      color: P.text,
                      backgroundColor: P.bg,
                      fontFamily: FONT.mono,
                    }}
                  >
                    <Play className="h-3 w-3" style={{ color: P.accent }} aria-hidden="true" />
                    <span>Run probe</span>
                  </button>
                </div>

                {/* TypeScript handler snippet */}
                <div className="border-b p-4 sm:p-5" style={{ borderColor: P.line, backgroundColor: P.bg }}>
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                      <Terminal className="h-3.5 w-3.5" style={{ color: P.accent }} aria-hidden="true" />
                      <span>src/worker.ts</span>
                    </span>
                    <button
                      type="button"
                      onClick={copyWorkerSnippet}
                      className="inline-flex min-h-[30px] items-center gap-1.5 rounded border px-2.5 text-[11px] cursor-pointer"
                      style={{
                        borderColor: copiedSnippet ? P.accent : P.line,
                        color: copiedSnippet ? P.accent : P.muted,
                        fontFamily: FONT.mono,
                      }}
                    >
                      {copiedSnippet ? <Check className="h-3 w-3" aria-hidden="true" /> : <Copy className="h-3 w-3" aria-hidden="true" />}
                      <span>{copiedSnippet ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                  <pre
                    className="overflow-x-auto text-xs leading-[1.65]"
                    style={{ color: P.text, fontFamily: FONT.mono }}
                  >
                    <code>{currentWorkload.code}</code>
                  </pre>
                </div>

                {/* Live execution waterfall breakdown */}
                <div className="p-4 sm:p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b" style={{ borderColor: P.line }}>
                    <div className="text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                      {currentRegion.iata} / {currentWorkload.statusLine}
                    </div>
                    <div className="flex items-baseline gap-3">
                      <span className="text-xs tabular-nums" style={{ color: P.muted, fontFamily: FONT.mono }}>
                        {currentWorkload.responseBytes}
                      </span>
                      <span className="text-lg font-semibold tabular-nums" style={{ color: P.accent, fontFamily: FONT.mono }}>
                        <AnimatedNumber value={traceStages.total} decimals={1} suffix=" ms" />
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3">
                    {traceStages.stages.map((stage, sIdx) => {
                      const leftPct = (stage.offset / Math.max(1, traceStages.total)) * 100;
                      const widthPct = Math.max(4, (stage.ms / Math.max(1, traceStages.total)) * 100);
                      return (
                        <div key={`${stage.label}-${probeCycle}`} className="grid grid-cols-12 items-center gap-3 text-xs">
                          <span
                            className={`${isMobile ? "col-span-5" : "col-span-3"} truncate`}
                            style={{ color: P.muted, fontFamily: FONT.mono }}
                          >
                            {stage.label}
                          </span>
                          <div
                            className={`${isMobile ? "col-span-5" : "col-span-7"} relative h-2.5 overflow-hidden rounded-sm`}
                            style={{ backgroundColor: P.bg }}
                          >
                            <motion.div
                              initial={reduce ? { scaleX: 1 } : { scaleX: 0 }}
                              animate={{ scaleX: 1 }}
                              transition={{
                                duration: reduce ? 0 : 0.34,
                                delay: reduce ? 0 : sIdx * 0.055,
                                ease: MOTION.easePrecise,
                              }}
                              className="absolute top-0 bottom-0 origin-left rounded-sm"
                              style={{
                                left: `${leftPct}%`,
                                width: `${widthPct}%`,
                                backgroundColor: sIdx === 3 ? P.accent : P.text,
                                opacity: sIdx === 3 ? 1 : 0.65,
                              }}
                            />
                          </div>
                          <span
                            className="col-span-2 text-right tabular-nums"
                            style={{ color: P.text, fontFamily: FONT.mono }}
                          >
                            {stage.ms.toFixed(1)} ms
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 4: RUNTIME ISOLATION ARCHITECTURE (STICKY OPTICAL STACK + CHAPTERS) */}
      {!config.hiddenSections?.architecture && (
        <section
          data-section-id="architecture"
          className={`relative w-full border-t ${secPadY}`}
          style={{ borderColor: P.line }}
        >
          <div className={`mx-auto max-w-[1200px] ${padX}`}>
            <div className="mb-10 max-w-[54ch]">
              <div className="text-xs tabular-nums" style={{ color: P.accent, fontFamily: FONT.mono }}>
                03 / Architecture
              </div>
              <h2
                className="mt-2 font-semibold tracking-[-0.035em]"
                style={{
                  fontFamily: FONT.display,
                  fontSize: isMobile ? "1.85rem" : isTablet ? "2.35rem" : "clamp(2.3rem, 3.4vw, 2.95rem)",
                  lineHeight: 1.06,
                  color: P.text,
                }}
              >
                Three layers from packet to response.
              </h2>
            </div>

            <div className={isMobile ? "flex flex-col gap-6" : "grid grid-cols-12 gap-8 items-start"}>
              {/* Optical fluted-rib architecture visualizer */}
              <div
                className={`${isMobile ? "w-full" : isTablet ? "col-span-5" : "col-span-5 sticky top-24"} overflow-hidden rounded-lg border p-5`}
                style={{ borderColor: P.line, backgroundColor: P.surface }}
              >
                <div className="flex items-center justify-between text-xs pb-4 border-b" style={{ borderColor: P.line, fontFamily: FONT.mono }}>
                  <span style={{ color: P.muted }}>ISOLATE PIPELINE</span>
                  <span style={{ color: P.accent }}>LAYER {ISOLATION_LAYERS[activeLayerIndex].index}</span>
                </div>

                <div className="mt-5 space-y-2.5">
                  {ISOLATION_LAYERS.map((layer, idx) => {
                    const active = activeLayerIndex === idx;
                    return (
                      <button
                        key={layer.id}
                        type="button"
                        onClick={() => setActiveLayerIndex(idx)}
                        className="relative flex min-h-[66px] w-full items-center justify-between overflow-hidden rounded-md border px-4 py-3 text-left cursor-pointer transition-colors"
                        style={{
                          borderColor: active ? P.accent : P.line,
                          backgroundColor: active ? P.surfaceAlt : P.bg,
                        }}
                      >
                        {/* Subtle fluted vertical light ribs across active optical plate */}
                        {active && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 right-0 w-24 opacity-40"
                            style={{
                              backgroundImage:
                                "repeating-linear-gradient(90deg, rgba(155,196,248,0.22) 0px, rgba(155,196,248,0.22) 2px, transparent 2px, transparent 6px)",
                            }}
                          />
                        )}
                        <div className="relative z-10 flex items-center gap-3">
                          <span className="text-xs tabular-nums" style={{ color: active ? P.accent : P.muted, fontFamily: FONT.mono }}>
                            {layer.index}
                          </span>
                          <span className="text-sm font-medium" style={{ color: P.text }}>
                            {layer.title}
                          </span>
                        </div>
                        <span
                          className="relative z-10 text-xs tabular-nums"
                          style={{ color: active ? P.accent : P.muted, fontFamily: FONT.mono }}
                        >
                          {layer.metric}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Technical chapter breakdown */}
              <div className={`${isMobile ? "w-full" : "col-span-7"} border-t`} style={{ borderColor: P.line }}>
                {ISOLATION_LAYERS.map((layer, idx) => {
                  const active = activeLayerIndex === idx;
                  return (
                    <div
                      key={layer.id}
                      onMouseEnter={() => {
                        if (isDesktop) setActiveLayerIndex(idx);
                      }}
                      onClick={() => setActiveLayerIndex(idx)}
                      className="border-b py-6 cursor-pointer transition-opacity"
                      style={{
                        borderColor: P.line,
                        opacity: active ? 1 : 0.62,
                      }}
                    >
                      <div className="flex items-baseline justify-between gap-4">
                        <div className="flex items-baseline gap-3">
                          <span className="text-xs tabular-nums" style={{ color: P.accent, fontFamily: FONT.mono }}>
                            {layer.index}
                          </span>
                          <h3 className="text-lg sm:text-xl font-semibold tracking-[-0.02em]" style={{ color: P.text }}>
                            {layer.title}
                          </h3>
                        </div>
                        <span className="text-xs tabular-nums" style={{ color: P.muted, fontFamily: FONT.mono }}>
                          {layer.metric}
                        </span>
                      </div>

                      <p className="mt-3 max-w-[56ch] text-sm leading-[1.62]" style={{ color: P.muted }}>
                        {layer.summary}
                      </p>

                      <ul className="mt-4 space-y-1.5">
                        {layer.details.map((detail) => (
                          <li key={detail} className="flex items-center gap-2.5 text-xs" style={{ color: P.text }}>
                            <Check className="h-3.5 w-3.5 shrink-0" style={{ color: P.accent }} aria-hidden="true" />
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 5: TRANSPARENT USAGE PRICING LEDGER */}
      {!config.hiddenSections?.pricing && (
        <section
          data-section-id="pricing"
          className={`relative w-full border-t ${secPadY}`}
          style={{ borderColor: P.line }}
        >
          <div className={`mx-auto max-w-[1200px] ${padX}`}>
            <div className={`mb-10 flex ${isMobile ? "flex-col gap-4" : "items-end justify-between gap-6"}`}>
              <div>
                <div className="text-xs tabular-nums" style={{ color: P.accent, fontFamily: FONT.mono }}>
                  04 / Predictable billing
                </div>
                <h2
                  className="mt-2 font-semibold tracking-[-0.035em]"
                  style={{
                    fontFamily: FONT.display,
                    fontSize: isMobile ? "1.85rem" : isTablet ? "2.35rem" : "clamp(2.3rem, 3.4vw, 2.95rem)",
                    lineHeight: 1.06,
                    color: P.text,
                  }}
                >
                  Pay for compute, not idle seats.
                </h2>
              </div>

              <div
                className="inline-flex rounded-md border p-0.5 self-start"
                style={{ borderColor: P.line, backgroundColor: P.surface }}
              >
                {(
                  [
                    { id: "monthly", label: "Monthly" },
                    { id: "annual", label: "Annual (-20%)" },
                  ] as const
                ).map((cycle) => {
                  const active = billing === cycle.id;
                  return (
                    <button
                      key={cycle.id}
                      type="button"
                      onClick={() => setBilling(cycle.id)}
                      className="relative min-h-[36px] rounded px-3.5 text-xs font-medium cursor-pointer"
                      style={{ color: active ? P.accentInk : P.muted }}
                    >
                      {active && (
                        <motion.span
                          layoutId={`billing-toggle-${scopeId}`}
                          transition={reduce ? { duration: 0 } : MOTION.springInstrument}
                          className="absolute inset-0 rounded"
                          style={{ backgroundColor: P.accent }}
                        />
                      )}
                      <span className="relative z-10">{cycle.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive monthly invocations control bar */}
            <div
              className="mb-6 rounded-lg border p-5"
              style={{ borderColor: P.line, backgroundColor: P.surface }}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <label
                  htmlFor={`${scopeId}-requests`}
                  className="text-xs font-medium"
                  style={{ color: P.muted, fontFamily: FONT.mono }}
                >
                  Estimated monthly edge invocations
                </label>
                <div className="flex items-baseline gap-3 tabular-nums">
                  <span className="text-xl font-semibold" style={{ color: P.text, fontFamily: FONT.display }}>
                    {requestsMillions}M req / mo
                  </span>
                  <span className="text-xs" style={{ color: P.accent, fontFamily: FONT.mono }}>
                    {pricingCalc.includedGb} GB egress est.
                  </span>
                </div>
              </div>
              <input
                id={`${scopeId}-requests`}
                type="range"
                min={1}
                max={100}
                step={1}
                value={requestsMillions}
                onChange={(e) => setRequestsMillions(Number(e.target.value))}
                className="mt-4 h-2 w-full cursor-pointer"
                style={{ accentColor: P.accent }}
              />
              <div className="mt-2 flex justify-between text-[11px] tabular-nums" style={{ color: P.muted, fontFamily: FONT.mono }}>
                <span>1M</span>
                <span>25M</span>
                <span>50M</span>
                <span>100M</span>
              </div>
            </div>

            {/* Asymmetric 3-tier hairline ledger */}
            <div
              className={`grid ${isMobile ? "grid-cols-1" : isTablet ? "grid-cols-1" : "grid-cols-3"} border-t border-l`}
              style={{ borderColor: P.line }}
            >
              {[
                {
                  name: "Hobby",
                  price: 0,
                  unit: "/ mo",
                  note: "Personal projects and staging branches",
                  specs: ["1M invocations included", "All 38 edge regions", "CLI preview URLs"],
                  primary: false,
                  cta: "Use Hobby",
                },
                {
                  name: "Production",
                  price: pricingCalc.proMonthly,
                  unit: "/ mo",
                  note: `Scaled for ${requestsMillions}M invocations / mo`,
                  specs: ["3.8 ms isolate SLA", "Regional read replicas & KV", "Zero-downtime atomic rollbacks"],
                  primary: true,
                  cta: "Provision Production",
                },
                {
                  name: "Dedicated",
                  price: pricingCalc.dedicatedMonthly,
                  unit: "/ mo",
                  note: "Isolated hardware pools & custom peering",
                  specs: ["Single-tenant edge nodes", "SOC2 & custom DPA", "Direct Slack engineering channel"],
                  primary: false,
                  cta: "Configure Dedicated",
                },
              ].map((tier) => (
                <div
                  key={tier.name}
                  className="flex flex-col justify-between border-r border-b p-6"
                  style={{
                    borderColor: P.line,
                    backgroundColor: tier.primary ? P.surface : "transparent",
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-semibold" style={{ color: P.text }}>
                        {tier.name}
                      </h3>
                      {tier.primary && (
                        <span className="text-[11px]" style={{ color: P.accent, fontFamily: FONT.mono }}>
                          Recommended
                        </span>
                      )}
                    </div>
                    <div className="mt-4 flex items-baseline gap-1.5">
                      <span
                        className="text-3xl font-bold tracking-[-0.03em]"
                        style={{ color: P.text, fontFamily: FONT.display }}
                      >
                        <AnimatedNumber value={tier.price} prefix="$" />
                      </span>
                      <span className="text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                        {tier.unit}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-[1.55]" style={{ color: P.muted }}>
                      {tier.note}
                    </p>

                    <ul className="mt-6 space-y-2.5 border-t pt-5" style={{ borderColor: P.line }}>
                      {tier.specs.map((spec) => (
                        <li key={spec} className="flex items-start gap-2.5 text-xs" style={{ color: P.text }}>
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: P.accent }} aria-hidden="true" />
                          <span>{spec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectPlan(`${tier.name} ($${tier.price}/mo, ${requestsMillions}M req)`)}
                    className="mt-7 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border px-4 text-xs font-semibold cursor-pointer transition-opacity hover:opacity-90"
                    style={{
                      borderColor: tier.primary ? P.accent : P.line,
                      backgroundColor: tier.primary ? P.accent : P.bg,
                      color: tier.primary ? P.accentInk : P.text,
                    }}
                  >
                    <span>{tier.cta}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 6: CLUSTER PROVISIONING & FOOTER */}
      {!config.hiddenSections?.deploy && (
        <section
          data-section-id="deploy"
          className={`relative w-full overflow-hidden border-t ${secPadY} pb-12`}
          style={{ borderColor: P.line }}
        >
          {/* Cropped subtle fluted glass vertical light echo along far right edge on desktop */}
          {isDesktop && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-0 w-44 overflow-hidden opacity-25"
            >
              <img
                src={HERO_FLUTED_IMG}
                alt=""
                className="h-full w-full object-cover object-right select-none"
              />
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage: isDark
                    ? "linear-gradient(90deg, #06080A 0%, transparent 100%)"
                    : "linear-gradient(90deg, #F2F5F8 0%, transparent 100%)",
                }}
              />
            </div>
          )}

          <div className={`relative z-10 mx-auto max-w-[1200px] ${padX}`}>
            <div className={isMobile ? "flex flex-col gap-8" : "grid grid-cols-12 gap-10 items-start"}>
              <div className={isMobile ? "" : "col-span-5"}>
                <div className="text-xs tabular-nums" style={{ color: P.accent, fontFamily: FONT.mono }}>
                  05 / Deploy cluster
                </div>
                <h2
                  className="mt-2 font-semibold tracking-[-0.035em]"
                  style={{
                    fontFamily: FONT.display,
                    fontSize: isMobile ? "1.9rem" : isTablet ? "2.35rem" : "clamp(2.3rem, 3.6vw, 3rem)",
                    lineHeight: 1.05,
                    color: P.text,
                  }}
                >
                  Ship your first edge worker in 60 seconds.
                </h2>
                <p className="mt-4 max-w-[38ch] text-sm leading-[1.6]" style={{ color: P.muted }}>
                  Run the CLI locally or request a provisioned production cluster with custom peering and dedicated IP ranges.
                </p>

                <div className="mt-6 rounded-md border p-4" style={{ borderColor: P.line, backgroundColor: P.surface }}>
                  <div className="text-[11px]" style={{ color: P.muted, fontFamily: FONT.mono }}>
                    Quickstart CLI
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2 text-xs" style={{ fontFamily: FONT.mono }}>
                    <span className="truncate" style={{ color: P.text }}>
                      <span style={{ color: P.accent }}>$ </span>
                      {DEPLOY_CLI}
                    </span>
                    <button
                      type="button"
                      onClick={copyCli}
                      className="inline-flex min-h-[32px] items-center gap-1 rounded border px-2.5 text-[11px] cursor-pointer"
                      style={{ borderColor: P.line, color: copiedCli ? P.accent : P.muted }}
                    >
                      {copiedCli ? <Check className="h-3 w-3" aria-hidden="true" /> : <Copy className="h-3 w-3" aria-hidden="true" />}
                      <span>{copiedCli ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                </div>
              </div>

              <div
                className={`${isMobile ? "w-full" : "col-span-7"} rounded-lg border p-6`}
                style={{ borderColor: P.line, backgroundColor: P.surface }}
              >
                {formSubmitted ? (
                  <motion.div
                    initial={reduce ? { opacity: 1 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, ease: MOTION.easePrecise }}
                    className="space-y-4 py-3"
                  >
                    <div
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md"
                      style={{ backgroundColor: P.accent, color: P.accentInk }}
                    >
                      <Check className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-lg font-semibold" style={{ color: P.text }}>
                      Provisioning request queued.
                    </h3>
                    <p className="text-sm leading-[1.6]" style={{ color: P.muted }}>
                      Credentials and cluster endpoint details for {regionInput} will be sent to {emailInput.trim()}.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setFormSubmitted(false);
                        setWorkloadNote("");
                      }}
                      className="inline-flex min-h-[40px] items-center rounded-md border px-3.5 text-xs font-medium cursor-pointer"
                      style={{ borderColor: P.line, color: P.text }}
                    >
                      Modify request
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleProvisionSubmit} noValidate className="space-y-4">
                    {selectedPlanLabel && (
                      <div
                        className="flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-xs tabular-nums"
                        style={{ borderColor: P.accent, backgroundColor: P.bg, color: P.text, fontFamily: FONT.mono }}
                      >
                        <span>Selected: {selectedPlanLabel}</span>
                        <button
                          type="button"
                          onClick={() => setSelectedPlanLabel("")}
                          aria-label="Clear selected plan"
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
                          htmlFor={`${scopeId}-email`}
                          className="mb-1.5 block text-xs"
                          style={{ color: P.muted, fontFamily: FONT.mono }}
                        >
                          Work email
                        </label>
                        <input
                          id={`${scopeId}-email`}
                          type="email"
                          value={emailInput}
                          onChange={(e) => {
                            setEmailInput(e.target.value);
                            if (formError) setFormError("");
                          }}
                          placeholder="infra@company.com"
                          className="min-h-[44px] w-full rounded-md border px-3 text-sm"
                          style={{ borderColor: P.line, backgroundColor: P.bg, color: P.text }}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`${scopeId}-region`}
                          className="mb-1.5 block text-xs"
                          style={{ color: P.muted, fontFamily: FONT.mono }}
                        >
                          Primary region
                        </label>
                        <select
                          id={`${scopeId}-region`}
                          value={regionInput}
                          onChange={(e) => setRegionInput(e.target.value)}
                          className="min-h-[44px] w-full rounded-md border px-3 text-sm"
                          style={{ borderColor: P.line, backgroundColor: P.bg, color: P.text }}
                        >
                          <option value="Frankfurt (FRA)">Frankfurt (FRA)</option>
                          <option value="Ashburn (IAD)">Ashburn (IAD)</option>
                          <option value="Tokyo (NRT)">Tokyo (NRT)</option>
                          <option value="Stockholm (ARN)">Stockholm (ARN)</option>
                          <option value="Singapore (SIN)">Singapore (SIN)</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`${scopeId}-workload`}
                        className="mb-1.5 block text-xs"
                        style={{ color: P.muted, fontFamily: FONT.mono }}
                      >
                        Workload notes
                      </label>
                      <textarea
                        id={`${scopeId}-workload`}
                        rows={3}
                        value={workloadNote}
                        onChange={(e) => {
                          setWorkloadNote(e.target.value);
                          if (formError) setFormError("");
                        }}
                        placeholder="API gateway, auth middleware, image resizing, or regional SQL reads."
                        className="w-full rounded-md border p-3 text-sm leading-[1.55] resize-y"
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
                        No credit card for Hobby tier
                      </span>
                      <MagneticButton
                        type="submit"
                        isMobile={isMobile}
                        className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md px-5 text-sm font-semibold cursor-pointer ${
                          isMobile ? "w-full" : ""
                        }`}
                        style={{ backgroundColor: P.accent, color: P.accentInk }}
                      >
                        <span>Request cluster access</span>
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
                © 2026 {brand} Infrastructure
              </div>

              <div className="flex flex-wrap items-center gap-5">
                {NAV_LINKS.map((item) => (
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
