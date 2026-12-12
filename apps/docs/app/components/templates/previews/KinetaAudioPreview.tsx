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
  Square,
  Volume2,
  X,
} from "lucide-react";
import { useTemplateCustomizer } from "../../../context/TemplateCustomizerContext";

const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap";

const FONT = {
  display: '"Syne", -apple-system, BlinkMacSystemFont, sans-serif',
  body: '"DM Sans", -apple-system, BlinkMacSystemFont, sans-serif',
  mono: '"IBM Plex Mono", ui-monospace, SFMono-Regular, monospace',
} as const;

const HERO_RIBS_IMG = "/templates/kineta/sculpted-ribs-hero.webp";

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
    bg: "#050505",
    surface: "#0D0D0E",
    surfaceAlt: "#161618",
    line: "#232326",
    text: "#F2F2F0",
    muted: "#96969A",
    accent: "#DFDBD2",
    accentInk: "#080809",
    headerBg: "rgba(5, 5, 5, 0.86)",
  },
  light: {
    bg: "#F3F2EE",
    surface: "#EAE8E2",
    surfaceAlt: "#E0DDD5",
    line: "#CFCBC2",
    text: "#101011",
    muted: "#5F5E5B",
    accent: "#18181A",
    accentInk: "#F5F4F0",
    headerBg: "rgba(243, 242, 238, 0.90)",
  },
};

const MOTION = {
  easeSculptural: [0.25, 1, 0.35, 1] as const,
  springWeighty: { type: "spring" as const, stiffness: 220, damping: 28, mass: 1.1 },
  springThumb: { type: "spring" as const, stiffness: 260, damping: 26, mass: 0.9 },
  springMagnet: { stiffness: 210, damping: 22, mass: 0.7 },
  springParallax: { stiffness: 80, damping: 24, mass: 1.0 },
  revealDuration: 0.76,
  stagger: 0.08,
};

interface NavItem {
  id: string;
  label: string;
}

const NAV_ITEMS: readonly NavItem[] = [
  { id: "acoustic-lab", label: "Acoustic Lab" },
  { id: "anatomy", label: "Anatomy" },
  { id: "editions", label: "Editions" },
] as const;

interface AcousticPrinciple {
  index: string;
  title: string;
  detail: string;
}

const ACOUSTIC_PRINCIPLES: readonly AcousticPrinciple[] = [
  {
    index: "01",
    title: "Zero parallel walls",
    detail: "Twenty-eight asymmetric carbon-ceramic ribs disperse internal standing waves before they color the midrange.",
  },
  {
    index: "02",
    title: "Time-aligned dispersion",
    detail: "Coaxial beryllium ribbon and mid-bass drivers share one acoustic origin across a 140-degree horizontal window.",
  },
  {
    index: "03",
    title: "Active room phase lock",
    detail: "Four concealed boundary microphones measure reflections in 12 seconds and compensate wall gain below 300 Hz.",
  },
] as const;

type RoomMaterialId = "concrete" | "timber" | "glass";
type ContourId = "reference" | "late" | "wide";

interface RoomProfile {
  id: RoomMaterialId;
  label: string;
  rt60Base: number;
  lowPeakOffset: number;
  highShelfOffset: number;
  filterCutoffHz: number;
  note: string;
}

const ROOM_PROFILES: readonly RoomProfile[] = [
  {
    id: "concrete",
    label: "Raw Concrete",
    rt60Base: 0.68,
    lowPeakOffset: 24,
    highShelfOffset: -14,
    filterCutoffHz: 2600,
    note: "Controls hard low-mid slap echoes common in poured concrete lofts.",
  },
  {
    id: "timber",
    label: "Timber & Wool",
    rt60Base: 0.36,
    lowPeakOffset: 10,
    highShelfOffset: 8,
    filterCutoffHz: 1850,
    note: "Preserves natural wooden decay while restoring crisp upper harmonic air.",
  },
  {
    id: "glass",
    label: "Glass Pavilion",
    rt60Base: 0.74,
    lowPeakOffset: 18,
    highShelfOffset: -22,
    filterCutoffHz: 3200,
    note: "Narrows lateral tweeter beaming away from floor-to-ceiling glazing.",
  },
] as const;

interface ContourProfile {
  id: ContourId;
  label: string;
  bassFloorHz: number;
  phaseDeg: string;
  louverDeg: string;
  tilt: number;
  chordHz: readonly number[];
}

const CONTOUR_PROFILES: readonly ContourProfile[] = [
  {
    id: "reference",
    label: "Studio Reference",
    bassFloorHz: 22,
    phaseDeg: "+/- 4 deg",
    louverDeg: "0.0 deg",
    tilt: 0,
    chordHz: [146.83, 220.0, 329.63],
  },
  {
    id: "late",
    label: "Late Night",
    bassFloorHz: 28,
    phaseDeg: "+/- 5 deg",
    louverDeg: "-6.5 deg",
    tilt: 8,
    chordHz: [130.81, 196.0, 293.66],
  },
  {
    id: "wide",
    label: "Wide Stage",
    bassFloorHz: 20,
    phaseDeg: "+/- 6 deg",
    louverDeg: "+11.0 deg",
    tilt: -6,
    chordHz: [164.81, 246.94, 369.99],
  },
] as const;

interface AnatomyPart {
  id: string;
  index: string;
  name: string;
  material: string;
  tolerance: string;
  mass: string;
  description: string;
  cropPosition: string;
}

const ANATOMY_PARTS: readonly AnatomyPart[] = [
  {
    id: "louvers",
    index: "01",
    name: "Carbon-ceramic louver shell",
    material: "Autoclaved matte carbon composite",
    tolerance: "+/- 0.08 mm",
    mass: "14.2 kg",
    description:
      "Twenty-eight curved acoustic ribs break edge diffraction around the baffle while shedding amplifier heat passively.",
    cropPosition: "75% 24%",
  },
  {
    id: "ribbon",
    index: "02",
    name: "Beryllium folded tweeter",
    material: "28-micron vapor-deposited foil",
    tolerance: "42 kHz upper limit",
    mass: "1.8 kg",
    description:
      "Near-zero moving mass tracks acoustic transients cleanly without the metallic ringing of conventional domes.",
    cropPosition: "82% 48%",
  },
  {
    id: "woofers",
    index: "03",
    name: "Dual opposed bass drivers",
    material: "Machined aluminum cone, neodymium",
    tolerance: "22 Hz (-3 dB)",
    mass: "16.6 kg",
    description:
      "Side-firing back-to-back bass transducers cancel mechanical cabinet vibration so energy goes strictly into air.",
    cropPosition: "72% 68%",
  },
  {
    id: "plinth",
    index: "04",
    name: "Isolated steel base plinth",
    material: "Bead-blasted 316L stainless steel",
    tolerance: "0.02 mm flatness",
    mass: "19.4 kg",
    description:
      "Elastomer-decoupled plinth anchors 52 kg per column and conceals balanced XLR, AES/EBU, and mains routing.",
    cropPosition: "68% 88%",
  },
] as const;

type FinishId = "carbon" | "titanium" | "basalt";
type ArrayId = "stereo" | "sub" | "cinema";

interface FinishOption {
  id: FinishId;
  label: string;
  swatch: string;
  feeDelta: number;
  leadWeeks: number;
  note: string;
}

const FINISH_OPTIONS: readonly FinishOption[] = [
  {
    id: "carbon",
    label: "Matte Carbon Ceramic",
    swatch: PALETTE.dark.surfaceAlt,
    feeDelta: 0,
    leadWeeks: 6,
    note: "Non-reflective architectural matte finish",
  },
  {
    id: "titanium",
    label: "Brushed Raw Titanium",
    swatch: PALETTE.dark.muted,
    feeDelta: 2400,
    leadWeeks: 8,
    note: "Hand-brushed grade-5 louver trim",
  },
  {
    id: "basalt",
    label: "Smoked Basalt",
    swatch: PALETTE.dark.line,
    feeDelta: 1200,
    leadWeeks: 7,
    note: "Mineral-blasted deep stone grain",
  },
] as const;

interface ArrayOption {
  id: ArrayId;
  label: string;
  channels: string;
  powerW: number;
  weightKg: number;
  basePrice: number;
}

const ARRAY_OPTIONS: readonly ArrayOption[] = [
  { id: "stereo", label: "Stereo Pair", channels: "2.0 Active", powerW: 1600, weightKg: 104, basePrice: 14800 },
  { id: "sub", label: "Pair + Architectural Sub", channels: "2.1 Active", powerW: 2600, weightKg: 146, basePrice: 21400 },
  { id: "cinema", label: "Reference Room Array", channels: "5.1 Active", powerW: 4800, weightKg: 268, basePrice: 34200 },
] as const;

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
      const start = vh * 0.85;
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

function AnimatedAmount({
  value,
  prefix = "",
  suffix = "",
}: {
  value: number;
  prefix?: string;
  suffix?: string;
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
      duration: 0.48,
      ease: MOTION.easeSculptural,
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
    mx.set((e.clientX - (rect.left + rect.width / 2)) * 0.11);
    my.set((e.clientY - (rect.top + rect.height / 2)) * 0.2);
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
      whileTap={reduce ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.18, ease: MOTION.easeSculptural }}
      className={className}
      style={{ ...style, x: reduce ? 0 : mx, y: reduce ? 0 : my }}
    >
      {children}
    </motion.button>
  );
}

export function KinetaAudioPreview() {
  const { config, deviceMode } = useTemplateCustomizer();
  const reduce = useReducedMotion();
  const uid = useId();

  const isDark = config.theme !== "light";
  const P = isDark ? PALETTE.dark : PALETTE.light;
  const brand = config.brandName?.trim() || "KINETA";
  const displayHeadline = config.heroTitle?.trim() || "Architecture shaped for pure sound.";
  const displayLead =
    config.heroSubtitle?.trim() ||
    "Model 01 milled carbon-ceramic reference system. Zero parallel walls, active room phase calibration.";

  const rootRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const philosophyRef = useRef<HTMLElement>(null);

  const [containerWidth, setContainerWidth] = useState(1280);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [headerElevated, setHeaderElevated] = useState(false);

  const [roomId, setRoomId] = useState<RoomMaterialId>("concrete");
  const [contourId, setContourId] = useState<ContourId>("reference");
  const [wallMeters, setWallMeters] = useState(0.6);
  const [isAuditioningTone, setIsAuditioningTone] = useState(false);

  const [activeAnatomyId, setActiveAnatomyId] = useState(ANATOMY_PARTS[0].id);

  const [finishId, setFinishId] = useState<FinishId>("carbon");
  const [arrayId, setArrayId] = useState<ArrayId>("stereo");
  const [includeSurvey, setIncludeSurvey] = useState(true);

  const [attachedBuild, setAttachedBuild] = useState("");
  const [visitorName, setVisitorName] = useState("");
  const [visitorEmail, setVisitorEmail] = useState("");
  const [cityChoice, setCityChoice] = useState("Copenhagen");
  const [formError, setFormError] = useState("");
  const [formSubmitted, setFormSubmitted] = useState(false);

  const [copiedEmail, setCopiedEmail] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioTimerRef = useRef<number | null>(null);

  const pointerX = useSpring(0, MOTION.springParallax);
  const pointerY = useSpring(0, MOTION.springParallax);

  const stopAcousticTone = useCallback(() => {
    if (audioTimerRef.current !== null) {
      window.clearTimeout(audioTimerRef.current);
      audioTimerRef.current = null;
    }
    if (audioCtxRef.current) {
      const ctx = audioCtxRef.current;
      audioCtxRef.current = null;
      ctx.close().catch(() => undefined);
    }
    setIsAuditioningTone(false);
  }, []);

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
      stopAcousticTone();
    };
  }, [stopAcousticTone]);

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
  const philosophyProgress = useElementScrollProgress(philosophyRef, "section");

  const smoothPageProgress = useSpring(pageProgress, { stiffness: 160, damping: 28, mass: 0.5 });
  const smoothRuleProgress = useSpring(philosophyProgress, { stiffness: 150, damping: 28, mass: 0.6 });

  const heroImageScale = useTransform(heroLeaveProgress, [0, 1], [1.02, 1.11]);
  const heroImageY = useTransform(heroLeaveProgress, [0, 1], [0, isMobile ? 18 : 44]);
  const watermarkShift = useTransform(heroLeaveProgress, [0, 1], [0, isMobile ? 14 : 32]);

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

  const activeRoom = useMemo(
    () => ROOM_PROFILES.find((r) => r.id === roomId) ?? ROOM_PROFILES[0],
    [roomId]
  );

  const activeContour = useMemo(
    () => CONTOUR_PROFILES.find((c) => c.id === contourId) ?? CONTOUR_PROFILES[0],
    [contourId]
  );

  const acousticModel = useMemo(() => {
    const boundaryGain = Math.round((1.8 - wallMeters) * 14);
    const rawLowY = Math.max(16, 78 - activeRoom.lowPeakOffset - boundaryGain);
    const rawMidDipY = Math.min(142, 92 + Math.round(activeRoom.lowPeakOffset * 0.55));
    const rawHighY = Math.max(24, Math.min(138, 84 + activeRoom.highShelfOffset));

    const calMidY = 82 + activeContour.tilt * 0.4;
    const calHighY = 84 + activeContour.tilt;

    const rawPath = `M 0 132 C 36 122, 64 ${rawLowY}, 108 ${rawLowY} C 164 ${rawLowY}, 196 ${rawMidDipY}, 256 ${rawMidDipY} C 318 ${rawMidDipY}, 376 ${rawHighY}, 460 ${rawHighY + 12}`;
    const calibratedPath = `M 0 126 C 32 114, 58 82, 96 81 C 176 80, 274 ${calMidY}, 356 ${calHighY} C 402 ${calHighY}, 434 ${calHighY + 4}, 460 ${calHighY + 14}`;

    const rt60 = Number((activeRoom.rt60Base - (wallMeters - 0.2) * 0.05).toFixed(2));
    return {
      rawPath,
      calibratedPath,
      rt60: Math.max(0.24, rt60),
    };
  }, [activeRoom, activeContour, wallMeters]);

  const toggleAcousticTone = useCallback(() => {
    if (isAuditioningTone) {
      stopAcousticTone();
      return;
    }
    try {
      const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      const ctx = new AudioCtor();
      audioCtxRef.current = ctx;

      const masterGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(activeRoom.filterCutoffHz, ctx.currentTime);
      filter.Q.setValueAtTime(1.2, ctx.currentTime);

      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      masterGain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.35);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.4);

      filter.connect(masterGain);
      masterGain.connect(ctx.destination);

      activeContour.chordHz.forEach((freq) => {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        osc.connect(filter);
        osc.start();
        osc.stop(ctx.currentTime + 2.45);
      });

      setIsAuditioningTone(true);
      audioTimerRef.current = window.setTimeout(() => {
        stopAcousticTone();
      }, 2500);
    } catch {
      stopAcousticTone();
    }
  }, [isAuditioningTone, stopAcousticTone, activeRoom.filterCutoffHz, activeContour.chordHz]);

  const activeAnatomy = useMemo(
    () => ANATOMY_PARTS.find((p) => p.id === activeAnatomyId) ?? ANATOMY_PARTS[0],
    [activeAnatomyId]
  );

  const buildSummary = useMemo(() => {
    const finish = FINISH_OPTIONS.find((f) => f.id === finishId) ?? FINISH_OPTIONS[0];
    const arr = ARRAY_OPTIONS.find((a) => a.id === arrayId) ?? ARRAY_OPTIONS[0];
    const surveyFee = includeSurvey ? 950 : 0;
    const totalPrice = arr.basePrice + finish.feeDelta + surveyFee;
    return {
      finish,
      arr,
      totalPrice,
      leadWeeks: finish.leadWeeks + (arrayId === "cinema" ? 2 : 0),
      summaryLine: `${arr.label} in ${finish.label}${includeSurvey ? " + On-site acoustic calibration" : ""} ($${totalPrice.toLocaleString("en-US")})`,
    };
  }, [finishId, arrayId, includeSurvey]);

  const handleReserveBuild = useCallback(() => {
    setAttachedBuild(buildSummary.summaryLine);
    setFormSubmitted(false);
    scrollToSection("audition");
  }, [buildSummary.summaryLine, scrollToSection]);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText("audition@kineta.audio");
      setCopiedEmail(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      setCopiedEmail(false);
    }
  }, []);

  const handleAuditionSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!visitorName.trim()) {
      setFormError("Enter your name for the listening room reservation.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(visitorEmail.trim())) {
      setFormError("Enter a valid email address.");
      return;
    }
    setFormError("");
    setFormSubmitted(true);
  };

  const headlineLines = useMemo(() => {
    if (displayHeadline === "Architecture shaped for pure sound.") {
      return ["Architecture", "shaped for", "pure sound."];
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

  const padX = isMobile ? "px-5" : isTablet ? "px-7" : "px-12";
  const secPadY = isMobile ? "py-14" : isTablet ? "py-20" : "py-28";
  const headerH = isMobile ? 64 : 76;
  const scopeId = uid.replace(/:/g, "");

  const headerInk = headerElevated && !isDark ? P.text : PALETTE.dark.text;
  const headerAccent = headerElevated && !isDark ? P.accent : PALETTE.dark.accent;

  return (
    <div
      ref={rootRef}
      data-kineta-root={scopeId}
      className="relative w-full overflow-x-clip antialiased"
      style={{
        backgroundColor: P.bg,
        color: P.text,
        fontFamily: FONT.body,
      }}
    >
      <link rel="stylesheet" href={FONT_URL} />
      <style>{`
        [data-kineta-root="${scopeId}"] ::selection {
          background-color: ${P.accent};
          color: ${P.accentInk};
        }
        [data-kineta-root="${scopeId}"] *:focus-visible {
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
                <svg width="16" height="20" viewBox="0 0 16 20" fill="none" aria-hidden="true">
                  <rect x="0" y="2" width="2.5" height="16" fill={headerInk} />
                  <rect x="5.5" y="0" width="2.5" height="20" fill={headerInk} />
                  <rect x="11" y="4" width="2.5" height="12" fill={headerAccent} fillOpacity="0.65" />
                </svg>
              )}
              <span
                className="text-sm font-bold tracking-[0.14em] uppercase"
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
                    <span className="opacity-75 transition-opacity duration-200 group-hover:opacity-100">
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
                  onClick={() => scrollToSection("audition")}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-[3px] border px-3.5 text-[12.5px] font-medium cursor-pointer transition-colors"
                  style={{
                    borderColor: headerElevated ? P.line : "rgba(242, 242, 240, 0.2)",
                    backgroundColor: headerElevated ? P.surface : "rgba(13, 13, 14, 0.78)",
                    color: headerInk,
                  }}
                >
                  <span>Audition</span>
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
              className="inline-flex h-11 w-11 items-center justify-center rounded-[3px] border cursor-pointer"
              style={{
                borderColor: headerElevated ? P.line : "rgba(242, 242, 240, 0.2)",
                backgroundColor: headerElevated ? P.surface : "rgba(13, 13, 14, 0.78)",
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
              transition={{ duration: 0.24, ease: MOTION.easeSculptural }}
              className={`border-b ${padX} py-5`}
              style={{ backgroundColor: P.bg, borderColor: P.line }}
            >
              <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className="flex min-h-[44px] items-center justify-between border-b py-2 text-left text-base font-medium cursor-pointer"
                    style={{ borderColor: P.line, color: P.text }}
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="h-4 w-4" style={{ color: P.muted }} aria-hidden="true" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => scrollToSection("audition")}
                  className="mt-4 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[3px] px-4 text-sm font-semibold cursor-pointer"
                  style={{ backgroundColor: P.accent, color: P.accentInk }}
                >
                  <span>Book an audition</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* SECTION 1: SCULPTURAL CURVED CARBON-CERAMIC RIBS HERO */}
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
            src={HERO_RIBS_IMG}
            alt=""
            style={{
              y: reduce || isMobile ? 0 : pointerY,
              objectPosition: isMobile ? "82% 50%" : isTablet ? "66% 50%" : "60% 50%",
            }}
            className="h-full w-full object-cover select-none"
          />
        </motion.div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            backgroundImage: isDark
              ? "linear-gradient(90deg, rgba(5,5,5,0.78) 0%, rgba(5,5,5,0.42) 45%, rgba(5,5,5,0.02) 72%, transparent 100%), linear-gradient(180deg, rgba(5,5,5,0.22) 0%, transparent 32%, rgba(5,5,5,0.16) 76%, #050505 100%)"
              : "linear-gradient(90deg, rgba(5,5,5,0.82) 0%, rgba(5,5,5,0.46) 46%, rgba(5,5,5,0.04) 74%, transparent 100%), linear-gradient(180deg, rgba(5,5,5,0.22) 0%, transparent 34%, rgba(5,5,5,0.24) 80%, #F3F2EE 100%)",
          }}
        />

        <motion.div
          aria-hidden="true"
          style={{ y: reduce ? 0 : watermarkShift }}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 overflow-hidden select-none"
        >
          <div className={`mx-auto max-w-[1200px] ${padX}`}>
            <span
              className="block whitespace-nowrap font-bold uppercase leading-[0.8]"
              style={{
                fontFamily: FONT.display,
                letterSpacing: "-0.04em",
                fontSize: isMobile ? "4.5rem" : isTablet ? "8.2rem" : "clamp(8.5rem, 14vw, 13rem)",
                color: isDark ? "rgba(242, 242, 240, 0.045)" : "rgba(242, 242, 240, 0.10)",
                transform: "translateY(14%)",
              }}
            >
              {brand}
            </span>
          </div>
        </motion.div>

        <div className={`relative z-20 mx-auto w-full max-w-[1200px] ${padX}`}>
          <div className={isMobile ? "w-full" : isTablet ? "max-w-[500px]" : "max-w-[590px]"}>
            <h1
              className="font-bold"
              style={{
                fontFamily: FONT.display,
                fontSize: isMobile ? "2.25rem" : isTablet ? "2.95rem" : "clamp(3rem, 4.4vw, 4.15rem)",
                lineHeight: 0.99,
                letterSpacing: "-0.035em",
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
                      ease: MOTION.easeSculptural,
                    }}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduce ? 0 : 0.65, delay: reduce ? 0 : 0.25, ease: MOTION.easeSculptural }}
              className="mt-6 max-w-[44ch]"
              style={{
                fontSize: isMobile ? "15px" : "16.5px",
                lineHeight: 1.6,
                color: "rgba(242, 242, 240, 0.74)",
                textWrap: "pretty",
              }}
            >
              {displayLead}
            </motion.p>

            <motion.div
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduce ? 0 : 0.65, delay: reduce ? 0 : 0.34, ease: MOTION.easeSculptural }}
              className={`mt-7 flex ${isMobile ? "flex-col gap-3" : "flex-wrap items-center gap-4"}`}
            >
              <MagneticButton
                isMobile={isMobile}
                onClick={() => scrollToSection("audition")}
                className={`inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-[3px] px-5 text-sm font-semibold cursor-pointer transition-opacity hover:opacity-92 ${
                  isMobile ? "w-full" : ""
                }`}
                style={{
                  backgroundColor: PALETTE.dark.accent,
                  color: PALETTE.dark.accentInk,
                }}
              >
                <span>Book an audition</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </MagneticButton>

              <button
                type="button"
                onClick={() => scrollToSection("acoustic-lab")}
                className={`group inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-[3px] border px-5 text-sm font-medium cursor-pointer transition-colors ${
                  isMobile ? "w-full" : ""
                }`}
                style={{
                  borderColor: PALETTE.dark.line,
                  backgroundColor: "rgba(13, 13, 14, 0.78)",
                  color: PALETTE.dark.text,
                }}
              >
                <span>Acoustic lab</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  style={{ color: PALETTE.dark.accent }}
                  aria-hidden="true"
                />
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
            22 Hz - 42 kHz / 114 dB peak SPL
          </span>
          {!isMobile && (
            <span
              className="text-xs tabular-nums"
              style={{ color: isDark ? PALETTE.dark.accent : P.accent, fontFamily: FONT.mono }}
            >
              Model 01 Reference
            </span>
          )}
        </div>
      </section>

      {/* SECTION 2: ACOUSTIC PHILOSOPHY (PURE TYPOGRAPHY, ZERO CARDS) */}
      {!config.hiddenSections?.philosophy && (
        <section
          ref={philosophyRef}
          data-section-id="philosophy"
          className={`relative w-full border-t ${secPadY}`}
          style={{ borderColor: P.line }}
        >
          <div className={`mx-auto max-w-[1200px] ${padX}`}>
            <div className={isMobile ? "flex flex-col gap-5" : "grid grid-cols-12 gap-8 items-start"}>
              <div className={isMobile ? "" : "col-span-3 pt-1"}>
                <div className="text-xs tabular-nums" style={{ color: P.muted, fontFamily: FONT.mono }}>
                  01 / Acoustic thesis
                </div>
              </div>
              <div className={isMobile ? "" : "col-span-9"}>
                <p
                  className="max-w-[30ch] font-semibold tracking-[-0.025em]"
                  style={{
                    fontFamily: FONT.display,
                    fontSize: isMobile ? "1.55rem" : isTablet ? "2.05rem" : "clamp(2.1rem, 3.1vw, 2.75rem)",
                    lineHeight: 1.18,
                    color: P.text,
                  }}
                >
                  A loudspeaker enclosure should never resonate with the music it reproduces. We sculpt geometry so the cabinet disappears.
                </p>
              </div>
            </div>

            <div className="relative mt-12 h-px w-full" style={{ backgroundColor: P.line }}>
              <motion.div
                aria-hidden="true"
                className="absolute inset-y-0 left-0 right-0 h-[1.5px] origin-left"
                style={{
                  backgroundColor: P.accent,
                  scaleX: reduce ? 1 : smoothRuleProgress,
                }}
              />
            </div>

            <div
              className={`mt-10 ${
                isMobile ? "flex flex-col gap-7" : "grid grid-cols-3 gap-10"
              }`}
            >
              {ACOUSTIC_PRINCIPLES.map((item, idx) => (
                <motion.div
                  key={item.index}
                  initial={reduce ? { opacity: 1 } : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-12% 0px" }}
                  transition={{
                    duration: reduce ? 0 : 0.65,
                    delay: reduce ? 0 : idx * 0.08,
                    ease: MOTION.easeSculptural,
                  }}
                >
                  <div className="text-xs tabular-nums" style={{ color: P.muted, fontFamily: FONT.mono }}>
                    {item.index}
                  </div>
                  <h3 className="mt-2.5 text-base font-semibold tracking-[-0.015em]" style={{ color: P.text }}>
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-[1.62]" style={{ color: P.muted }}>
                    {item.detail}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 3: SIGNATURE MOMENT - INTERACTIVE ACOUSTIC ROOM CALIBRATION LAB */}
      {!config.hiddenSections?.lab && (
        <section
          data-section-id="acoustic-lab"
          className={`relative w-full border-t ${secPadY}`}
          style={{ borderColor: P.line }}
        >
          <div className={`mx-auto max-w-[1200px] ${padX}`}>
            <div className={`mb-10 flex ${isMobile ? "flex-col gap-3" : "items-end justify-between gap-6"}`}>
              <div>
                <div className="text-xs tabular-nums" style={{ color: P.muted, fontFamily: FONT.mono }}>
                  02 / Acoustic lab
                </div>
                <h2
                  className="mt-2 font-bold tracking-[-0.03em]"
                  style={{
                    fontFamily: FONT.display,
                    fontSize: isMobile ? "1.85rem" : isTablet ? "2.35rem" : "clamp(2.3rem, 3.4vw, 3rem)",
                    lineHeight: 1.05,
                    color: P.text,
                  }}
                >
                  Calibrate Model 01 to your room.
                </h2>
              </div>
              <p className="max-w-[40ch] text-sm leading-[1.6]" style={{ color: P.muted }}>
                Compare uncalibrated room modes against active phase compensation across real architectural surfaces.
              </p>
            </div>

            <div className={isDesktop ? "grid grid-cols-12 gap-8 items-start" : "flex flex-col gap-6"}>
              {/* Calibration controls */}
              <div className={`${isDesktop ? "col-span-5" : "w-full"} space-y-6`}>
                <div>
                  <div className="mb-2.5 text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                    Room surface material
                  </div>
                  <div
                    className={`grid ${isMobile ? "grid-cols-1" : "grid-cols-3"} gap-1.5 rounded-[3px] border p-1`}
                    style={{ borderColor: P.line, backgroundColor: P.surface }}
                  >
                    {ROOM_PROFILES.map((rm) => {
                      const active = roomId === rm.id;
                      return (
                        <button
                          key={rm.id}
                          type="button"
                          onClick={() => setRoomId(rm.id)}
                          className="relative min-h-[42px] rounded-[2px] px-3 text-xs font-medium cursor-pointer"
                          style={{ color: active ? P.accentInk : P.muted }}
                        >
                          {active && (
                            <motion.span
                              layoutId={`room-mat-${scopeId}`}
                              transition={reduce ? { duration: 0 } : MOTION.springWeighty}
                              className="absolute inset-0 rounded-[2px]"
                              style={{ backgroundColor: P.accent }}
                            />
                          )}
                          <span className="relative z-10">{rm.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2.5 text-xs leading-[1.55]" style={{ color: P.muted }}>
                    {activeRoom.note}
                  </p>
                </div>

                <div>
                  <div className="mb-2.5 text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                    Listening contour
                  </div>
                  <div
                    className={`grid ${isMobile ? "grid-cols-1" : "grid-cols-3"} gap-1.5 rounded-[3px] border p-1`}
                    style={{ borderColor: P.line, backgroundColor: P.surface }}
                  >
                    {CONTOUR_PROFILES.map((ct) => {
                      const active = contourId === ct.id;
                      return (
                        <button
                          key={ct.id}
                          type="button"
                          onClick={() => setContourId(ct.id)}
                          className="relative min-h-[42px] rounded-[2px] px-3 text-xs font-medium cursor-pointer"
                          style={{ color: active ? P.accentInk : P.muted }}
                        >
                          {active && (
                            <motion.span
                              layoutId={`contour-mode-${scopeId}`}
                              transition={reduce ? { duration: 0 } : MOTION.springWeighty}
                              className="absolute inset-0 rounded-[2px]"
                              style={{ backgroundColor: P.accent }}
                            />
                          )}
                          <span className="relative z-10">{ct.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-[3px] border p-4" style={{ borderColor: P.line, backgroundColor: P.surface }}>
                  <div className="flex items-baseline justify-between gap-2">
                    <label
                      htmlFor={`${scopeId}-wall`}
                      className="text-xs"
                      style={{ color: P.muted, fontFamily: FONT.mono }}
                    >
                      Distance from rear wall
                    </label>
                    <span className="text-sm font-semibold tabular-nums" style={{ color: P.text, fontFamily: FONT.mono }}>
                      {wallMeters.toFixed(1)} m
                    </span>
                  </div>
                  <input
                    id={`${scopeId}-wall`}
                    type="range"
                    min={0.2}
                    max={1.8}
                    step={0.1}
                    value={wallMeters}
                    onChange={(e) => setWallMeters(Number(e.target.value))}
                    className="mt-3.5 h-2 w-full cursor-pointer"
                    style={{ accentColor: P.accent }}
                  />
                  <div className="mt-2 flex justify-between text-[11px] tabular-nums" style={{ color: P.muted, fontFamily: FONT.mono }}>
                    <span>0.2 m (near wall)</span>
                    <span>1.0 m</span>
                    <span>1.8 m (free space)</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={toggleAcousticTone}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-[3px] border px-4 text-xs font-medium cursor-pointer transition-colors"
                  style={{
                    borderColor: isAuditioningTone ? P.accent : P.line,
                    backgroundColor: isAuditioningTone ? P.accent : P.surface,
                    color: isAuditioningTone ? P.accentInk : P.text,
                    fontFamily: FONT.mono,
                  }}
                >
                  {isAuditioningTone ? (
                    <>
                      <Square className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Stop reference chord</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                      <span>Audition filtered room tone (WebAudio)</span>
                    </>
                  )}
                </button>
              </div>

              {/* Live SVG frequency response analyzer */}
              <div
                className={`${isDesktop ? "col-span-7" : "w-full"} rounded-[3px] border p-5 sm:p-6`}
                style={{ borderColor: P.line, backgroundColor: P.surface }}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: P.line }}>
                  <span className="text-xs font-medium" style={{ color: P.text, fontFamily: FONT.mono }}>
                    FREQUENCY RESPONSE / 20 Hz - 20 kHz
                  </span>
                  <div className="flex items-center gap-4 text-[11px]" style={{ fontFamily: FONT.mono }}>
                    <span className="inline-flex items-center gap-1.5" style={{ color: P.muted }}>
                      <span className="inline-block h-px w-4 border-t border-dashed" style={{ borderColor: P.muted }} />
                      <span>Raw room</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5" style={{ color: P.text }}>
                      <span className="inline-block h-[2px] w-4" style={{ backgroundColor: P.accent }} />
                      <span>Kineta DSP</span>
                    </span>
                  </div>
                </div>

                <div className="py-5">
                  <svg viewBox="0 0 460 165" className="w-full h-44 sm:h-52 overflow-visible" aria-label="Frequency response comparison curve">
                    {[28, 64, 100, 136].map((y) => (
                      <line key={y} x1="0" y1={y} x2="460" y2={y} stroke={P.line} strokeWidth="1" />
                    ))}
                    {[72, 168, 268, 368].map((x) => (
                      <line key={x} x1={x} y1="18" x2={x} y2="148" stroke={P.line} strokeDasharray="2 4" strokeWidth="1" />
                    ))}

                    <motion.path
                      animate={{ d: acousticModel.rawPath }}
                      transition={reduce ? { duration: 0 } : MOTION.springWeighty}
                      fill="none"
                      stroke={P.muted}
                      strokeOpacity="0.65"
                      strokeDasharray="5 5"
                      strokeWidth="1.5"
                    />

                    <motion.path
                      animate={{ d: acousticModel.calibratedPath }}
                      transition={reduce ? { duration: 0 } : MOTION.springWeighty}
                      fill="none"
                      stroke={P.accent}
                      strokeWidth="2.4"
                    />
                  </svg>

                  <div className="mt-1 flex justify-between text-[10px] tabular-nums" style={{ color: P.muted, fontFamily: FONT.mono }}>
                    <span>20 Hz</span>
                    <span>100 Hz</span>
                    <span>1 kHz</span>
                    <span>5 kHz</span>
                    <span>20 kHz</span>
                  </div>
                </div>

                <div
                  className={`grid ${isMobile ? "grid-cols-2 gap-4" : "grid-cols-4 gap-4"} border-t pt-4`}
                  style={{ borderColor: P.line }}
                >
                  <div>
                    <div className="text-[11px]" style={{ color: P.muted, fontFamily: FONT.mono }}>
                      Room RT60
                    </div>
                    <div className="mt-1 text-base font-semibold tabular-nums" style={{ color: P.text }}>
                      {acousticModel.rt60.toFixed(2)} s
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px]" style={{ color: P.muted, fontFamily: FONT.mono }}>
                      Bass floor
                    </div>
                    <div className="mt-1 text-base font-semibold tabular-nums" style={{ color: P.text }}>
                      {activeContour.bassFloorHz} Hz
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px]" style={{ color: P.muted, fontFamily: FONT.mono }}>
                      Phase lock
                    </div>
                    <div className="mt-1 text-base font-semibold tabular-nums" style={{ color: P.text }}>
                      {activeContour.phaseDeg}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px]" style={{ color: P.muted, fontFamily: FONT.mono }}>
                      Acoustic axis
                    </div>
                    <div className="mt-1 text-base font-semibold tabular-nums" style={{ color: P.text }}>
                      {activeContour.louverDeg}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 4: CABINET ANATOMY (CROPPED MACRO RIB PLATE + SPEC DOSSIER) */}
      {!config.hiddenSections?.anatomy && (
        <section
          data-section-id="anatomy"
          className={`relative w-full border-t ${secPadY}`}
          style={{ borderColor: P.line }}
        >
          <div className={`mx-auto max-w-[1200px] ${padX}`}>
            <div className="mb-10 max-w-[54ch]">
              <div className="text-xs tabular-nums" style={{ color: P.muted, fontFamily: FONT.mono }}>
                03 / Cabinet anatomy
              </div>
              <h2
                className="mt-2 font-bold tracking-[-0.03em]"
                style={{
                  fontFamily: FONT.display,
                  fontSize: isMobile ? "1.85rem" : isTablet ? "2.35rem" : "clamp(2.3rem, 3.4vw, 3rem)",
                  lineHeight: 1.05,
                  color: P.text,
                }}
              >
                52 kilograms of zero-resonance mass.
              </h2>
            </div>

            <div className={isMobile ? "flex flex-col gap-6" : "grid grid-cols-12 gap-8 items-start"}>
              {/* Cropped macro photography frame that shifts focal region per selected assembly */}
              <div
                className={`${isMobile ? "w-full" : "col-span-5"} overflow-hidden rounded-[3px] border`}
                style={{ borderColor: P.line, backgroundColor: PALETTE.dark.bg }}
              >
                <div className={`relative w-full overflow-hidden ${isMobile ? "aspect-[16/10]" : "aspect-[4/5]"}`}>
                  <img
                    src={HERO_RIBS_IMG}
                    alt="Sculptural curved carbon-ceramic acoustic louvers macro detail"
                    className="h-full w-full object-cover transition-all duration-700 select-none"
                    style={{
                      objectPosition: activeAnatomy.cropPosition,
                      transform: "scale(1.16)",
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      backgroundImage: "linear-gradient(180deg, rgba(5,5,5,0.12) 0%, rgba(5,5,5,0.68) 100%)",
                    }}
                  />
                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4">
                    <div>
                      <div className="text-[11px] tabular-nums" style={{ color: PALETTE.dark.accent, fontFamily: FONT.mono }}>
                        ASSEMBLY {activeAnatomy.index}
                      </div>
                      <div className="mt-0.5 text-base font-semibold" style={{ color: PALETTE.dark.text }}>
                        {activeAnatomy.name}
                      </div>
                    </div>
                    <span className="text-xs tabular-nums" style={{ color: PALETTE.dark.muted, fontFamily: FONT.mono }}>
                      {activeAnatomy.mass}
                    </span>
                  </div>
                </div>
              </div>

              {/* Ruled hardware assembly index */}
              <div className={`${isMobile ? "w-full" : "col-span-7"} border-t`} style={{ borderColor: P.line }}>
                {ANATOMY_PARTS.map((part) => {
                  const active = activeAnatomy.id === part.id;
                  return (
                    <button
                      key={part.id}
                      type="button"
                      onClick={() => setActiveAnatomyId(part.id)}
                      onMouseEnter={() => {
                        if (isDesktop) setActiveAnatomyId(part.id);
                      }}
                      className="relative block w-full border-b px-4 py-5 text-left cursor-pointer transition-colors"
                      style={{
                        borderColor: P.line,
                        backgroundColor: active ? P.surface : "transparent",
                      }}
                    >
                      {active && (
                        <motion.span
                          layoutId={`anatomy-rule-${scopeId}`}
                          transition={reduce ? { duration: 0 } : MOTION.springWeighty}
                          className="absolute left-0 top-0 bottom-0 w-[2px]"
                          style={{ backgroundColor: P.accent }}
                        />
                      )}
                      <div className="flex flex-wrap items-baseline justify-between gap-3">
                        <div className="flex items-baseline gap-3">
                          <span className="text-xs tabular-nums" style={{ color: P.muted, fontFamily: FONT.mono }}>
                            {part.index}
                          </span>
                          <span className="text-lg font-semibold tracking-[-0.02em]" style={{ color: P.text }}>
                            {part.name}
                          </span>
                        </div>
                        <span className="text-xs tabular-nums" style={{ color: P.muted, fontFamily: FONT.mono }}>
                          {part.tolerance}
                        </span>
                      </div>

                      <p className="mt-2.5 pl-7 max-w-[54ch] text-sm leading-[1.6]" style={{ color: P.muted }}>
                        {part.description}
                      </p>

                      <div
                        className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1 pl-7 text-xs tabular-nums"
                        style={{ color: P.text, fontFamily: FONT.mono }}
                      >
                        <span>Material: {part.material}</span>
                        <span style={{ color: P.muted }}>Mass: {part.mass}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 5: EDITION & ROOM ALLOCATION CONFIGURATOR */}
      {!config.hiddenSections?.editions && (
        <section
          data-section-id="editions"
          className={`relative w-full border-t ${secPadY}`}
          style={{ borderColor: P.line }}
        >
          <div className={`mx-auto max-w-[1200px] ${padX}`}>
            <div className="mb-10 max-w-[54ch]">
              <div className="text-xs tabular-nums" style={{ color: P.muted, fontFamily: FONT.mono }}>
                04 / Editions & allocation
              </div>
              <h2
                className="mt-2 font-bold tracking-[-0.03em]"
                style={{
                  fontFamily: FONT.display,
                  fontSize: isMobile ? "1.85rem" : isTablet ? "2.35rem" : "clamp(2.3rem, 3.4vw, 3rem)",
                  lineHeight: 1.05,
                  color: P.text,
                }}
              >
                Built to order in Copenhagen.
              </h2>
            </div>

            <div className={isDesktop ? "grid grid-cols-12 gap-8 items-start" : "flex flex-col gap-6"}>
              <div className={`${isDesktop ? "col-span-7" : "w-full"} space-y-6`}>
                <div>
                  <div className="mb-2.5 text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                    Surface finish
                  </div>
                  <div className={`grid ${isMobile ? "grid-cols-1" : "grid-cols-3"} gap-2.5`}>
                    {FINISH_OPTIONS.map((opt) => {
                      const active = finishId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setFinishId(opt.id)}
                          className="relative flex min-h-[78px] flex-col justify-between rounded-[3px] border p-4 text-left cursor-pointer"
                          style={{
                            borderColor: active ? P.accent : P.line,
                            backgroundColor: active ? P.surface : "transparent",
                          }}
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className="h-4 w-4 rounded-full border"
                              style={{ backgroundColor: opt.swatch, borderColor: P.line }}
                            />
                            <span className="text-[11px] tabular-nums" style={{ color: P.muted, fontFamily: FONT.mono }}>
                              {opt.feeDelta > 0 ? `+$${opt.feeDelta.toLocaleString("en-US")}` : "Included"}
                            </span>
                          </div>
                          <div className="mt-3 text-sm font-medium" style={{ color: P.text }}>
                            {opt.label}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-xs" style={{ color: P.muted }}>
                    {buildSummary.finish.note}
                  </p>
                </div>

                <div>
                  <div className="mb-2.5 text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                    System architecture
                  </div>
                  <div className={`grid ${isMobile ? "grid-cols-1" : "grid-cols-3"} gap-2.5`}>
                    {ARRAY_OPTIONS.map((arr) => {
                      const active = arrayId === arr.id;
                      return (
                        <button
                          key={arr.id}
                          type="button"
                          onClick={() => setArrayId(arr.id)}
                          className="relative flex min-h-[76px] flex-col justify-between rounded-[3px] border p-4 text-left cursor-pointer"
                          style={{
                            borderColor: active ? P.accent : P.line,
                            backgroundColor: active ? P.surface : "transparent",
                          }}
                        >
                          {active && (
                            <motion.span
                              layoutId={`array-mark-${scopeId}`}
                              transition={reduce ? { duration: 0 } : MOTION.springWeighty}
                              className="absolute top-0 left-0 right-0 h-[2px]"
                              style={{ backgroundColor: P.accent }}
                            />
                          )}
                          <span className="text-[11px]" style={{ color: P.muted, fontFamily: FONT.mono }}>
                            {arr.channels}
                          </span>
                          <span className="mt-2 text-sm font-semibold" style={{ color: P.text }}>
                            {arr.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={includeSurvey}
                  onClick={() => setIncludeSurvey((prev) => !prev)}
                  className="flex min-h-[62px] w-full items-center justify-between gap-4 rounded-[3px] border px-4 py-3 text-left cursor-pointer transition-colors"
                  style={{
                    borderColor: includeSurvey ? P.accent : P.line,
                    backgroundColor: includeSurvey ? P.surface : "transparent",
                  }}
                >
                  <div>
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-sm font-medium" style={{ color: P.text }}>
                        On-site acoustic engineer calibration
                      </span>
                      <span className="text-xs tabular-nums" style={{ color: P.muted, fontFamily: FONT.mono }}>
                        +$950
                      </span>
                    </div>
                    <div className="mt-0.5 text-xs" style={{ color: P.muted }}>
                      Full room measurement, boundary curve lock, and placement optimization at delivery.
                    </div>
                  </div>
                  <span
                    aria-hidden="true"
                    className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 transition-colors"
                    style={{
                      borderColor: includeSurvey ? P.accent : P.line,
                      backgroundColor: includeSurvey ? P.accent : P.surfaceAlt,
                    }}
                  >
                    <motion.span
                      layout
                      transition={reduce ? { duration: 0 } : MOTION.springThumb}
                      className="block h-4 w-4 rounded-full"
                      style={{
                        backgroundColor: includeSurvey ? P.accentInk : P.muted,
                        marginLeft: includeSurvey ? "auto" : "0",
                      }}
                    />
                  </span>
                </button>
              </div>

              {/* Allocation summary sheet */}
              <div
                className={`${isDesktop ? "col-span-5" : "w-full"} rounded-[3px] border p-6`}
                style={{ borderColor: P.line, backgroundColor: P.surface }}
              >
                <div className="flex items-start justify-between gap-4 border-b pb-5" style={{ borderColor: P.line }}>
                  <div>
                    <div className="text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                      Build allocation
                    </div>
                    <div
                      className="mt-1 text-3xl sm:text-4xl font-bold tracking-[-0.03em]"
                      style={{ color: P.text, fontFamily: FONT.display }}
                    >
                      <AnimatedAmount value={buildSummary.totalPrice} prefix="$" />
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                      Lead time
                    </div>
                    <div className="mt-1 text-lg font-semibold tabular-nums" style={{ color: P.text, fontFamily: FONT.mono }}>
                      {buildSummary.leadWeeks} weeks
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-b py-4 text-xs tabular-nums" style={{ borderColor: P.line, fontFamily: FONT.mono }}>
                  <div>
                    <div style={{ color: P.muted }}>Amplification</div>
                    <div className="mt-1 text-sm font-semibold" style={{ color: P.text }}>
                      {buildSummary.arr.powerW.toLocaleString("en-US")} W RMS
                    </div>
                  </div>
                  <div>
                    <div style={{ color: P.muted }}>System mass</div>
                    <div className="mt-1 text-sm font-semibold" style={{ color: P.text }}>
                      {buildSummary.arr.weightKg} kg
                    </div>
                  </div>
                </div>

                <ul className="space-y-2.5 py-5 text-xs" style={{ color: P.text }}>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-3.5 w-3.5 shrink-0" style={{ color: P.accent }} aria-hidden="true" />
                    <span>{buildSummary.arr.label} ({buildSummary.arr.channels})</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-3.5 w-3.5 shrink-0" style={{ color: P.accent }} aria-hidden="true" />
                    <span>{buildSummary.finish.label} cabinet</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-3.5 w-3.5 shrink-0" style={{ color: P.accent }} aria-hidden="true" />
                    <span>10-year transducer & electronics warranty</span>
                  </li>
                  {includeSurvey && (
                    <li className="flex items-center gap-2.5">
                      <Check className="h-3.5 w-3.5 shrink-0" style={{ color: P.accent }} aria-hidden="true" />
                      <span>On-site acoustic engineer calibration</span>
                    </li>
                  )}
                </ul>

                <button
                  type="button"
                  onClick={handleReserveBuild}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[3px] px-5 text-sm font-semibold cursor-pointer transition-opacity hover:opacity-92"
                  style={{ backgroundColor: P.accent, color: P.accentInk }}
                >
                  <span>Reserve audition with this build</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 6: PRIVATE AUDITION BOOKING & FOOTER */}
      {!config.hiddenSections?.audition && (
        <section
          data-section-id="audition"
          className={`relative w-full overflow-hidden border-t ${secPadY} pb-12`}
          style={{ borderColor: P.line }}
        >
          {isDesktop && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-0 w-48 overflow-hidden opacity-20"
            >
              <img
                src={HERO_RIBS_IMG}
                alt=""
                className="h-full w-full object-cover object-right select-none"
              />
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage: isDark
                    ? "linear-gradient(90deg, #050505 0%, transparent 100%)"
                    : "linear-gradient(90deg, #F3F2EE 0%, transparent 100%)",
                }}
              />
            </div>
          )}

          <div className={`relative z-10 mx-auto max-w-[1200px] ${padX}`}>
            <div className={isMobile ? "flex flex-col gap-8" : "grid grid-cols-12 gap-10 items-start"}>
              <div className={isMobile ? "" : "col-span-5"}>
                <div className="text-xs tabular-nums" style={{ color: P.muted, fontFamily: FONT.mono }}>
                  05 / Listening rooms
                </div>
                <h2
                  className="mt-2 font-bold tracking-[-0.03em]"
                  style={{
                    fontFamily: FONT.display,
                    fontSize: isMobile ? "1.95rem" : isTablet ? "2.4rem" : "clamp(2.35rem, 3.6vw, 3.1rem)",
                    lineHeight: 1.04,
                    color: P.text,
                  }}
                >
                  Hear Model 01 in a silent room.
                </h2>
                <p className="mt-4 max-w-[38ch] text-sm leading-[1.62]" style={{ color: P.muted }}>
                  Bring your own vinyl, master files, or streaming playlist. Private 90-minute sessions hosted by our acoustic engineers in Copenhagen, Zurich, and Tokyo.
                </p>

                <div className="mt-8 space-y-3 border-t pt-6" style={{ borderColor: P.line }}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-sm font-medium" style={{ color: P.text, fontFamily: FONT.mono }}>
                      audition@kineta.audio
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[3px] border px-3 text-xs cursor-pointer"
                      style={{
                        borderColor: copiedEmail ? P.accent : P.line,
                        color: copiedEmail ? P.text : P.muted,
                        backgroundColor: P.surface,
                        fontFamily: FONT.mono,
                      }}
                    >
                      {copiedEmail ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                      <span>{copiedEmail ? "Copied" : "Copy email"}</span>
                    </button>
                  </div>
                  <div className="text-xs" style={{ color: P.muted }}>
                    By appointment only, Tuesday through Saturday.
                  </div>
                </div>
              </div>

              <div
                className={`${isMobile ? "w-full" : "col-span-7"} rounded-[3px] border p-6 sm:p-8`}
                style={{ borderColor: P.line, backgroundColor: P.surface }}
              >
                {formSubmitted ? (
                  <motion.div
                    initial={reduce ? { opacity: 1 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: MOTION.easeSculptural }}
                    className="space-y-4 py-3"
                  >
                    <div
                      className="inline-flex h-10 w-10 items-center justify-center rounded-[3px]"
                      style={{ backgroundColor: P.accent, color: P.accentInk }}
                    >
                      <Check className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-xl font-semibold" style={{ color: P.text }}>
                      Audition request logged for {cityChoice}.
                    </h3>
                    <p className="text-sm leading-[1.6]" style={{ color: P.muted }}>
                      Our studio engineer will contact {visitorEmail.trim()} with available 90-minute listening windows.
                    </p>
                    <button
                      type="button"
                      onClick={() => setFormSubmitted(false)}
                      className="inline-flex min-h-[42px] items-center rounded-[3px] border px-4 text-xs font-medium cursor-pointer"
                      style={{ borderColor: P.line, color: P.text }}
                    >
                      Edit appointment details
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleAuditionSubmit} noValidate className="space-y-5">
                    {attachedBuild && (
                      <div
                        className="flex flex-wrap items-center justify-between gap-2 rounded-[3px] border px-3.5 py-2.5 text-xs tabular-nums"
                        style={{ borderColor: P.accent, backgroundColor: P.bg, color: P.text, fontFamily: FONT.mono }}
                      >
                        <span>Build: {attachedBuild}</span>
                        <button
                          type="button"
                          onClick={() => setAttachedBuild("")}
                          aria-label="Clear attached build"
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
                          Your name
                        </label>
                        <input
                          id={`${scopeId}-name`}
                          type="text"
                          value={visitorName}
                          onChange={(e) => {
                            setVisitorName(e.target.value);
                            if (formError) setFormError("");
                          }}
                          placeholder="Henrik Holm"
                          className="min-h-[44px] w-full rounded-[3px] border px-3.5 text-sm"
                          style={{ borderColor: P.line, backgroundColor: P.bg, color: P.text }}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`${scopeId}-email`}
                          className="mb-1.5 block text-xs"
                          style={{ color: P.muted, fontFamily: FONT.mono }}
                        >
                          Email
                        </label>
                        <input
                          id={`${scopeId}-email`}
                          type="email"
                          value={visitorEmail}
                          onChange={(e) => {
                            setVisitorEmail(e.target.value);
                            if (formError) setFormError("");
                          }}
                          placeholder="henrik@studioholm.dk"
                          className="min-h-[44px] w-full rounded-[3px] border px-3.5 text-sm"
                          style={{ borderColor: P.line, backgroundColor: P.bg, color: P.text }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="mb-2 text-xs" style={{ color: P.muted, fontFamily: FONT.mono }}>
                        Listening room city
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {(["Copenhagen", "Zurich", "Tokyo"] as const).map((city) => {
                          const on = cityChoice === city;
                          return (
                            <button
                              key={city}
                              type="button"
                              onClick={() => setCityChoice(city)}
                              className="min-h-[42px] rounded-[3px] border text-xs font-medium cursor-pointer transition-colors"
                              style={{
                                borderColor: on ? P.accent : P.line,
                                backgroundColor: on ? P.accent : P.bg,
                                color: on ? P.accentInk : P.text,
                              }}
                            >
                              {city}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {formError && (
                      <p role="alert" className="text-xs font-medium" style={{ color: P.text }}>
                        {formError}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                      <span className="text-xs" style={{ color: P.muted }}>
                        Private session. No sales pressure.
                      </span>
                      <MagneticButton
                        type="submit"
                        isMobile={isMobile}
                        className={`inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[3px] px-6 text-sm font-semibold cursor-pointer ${
                          isMobile ? "w-full" : ""
                        }`}
                        style={{ backgroundColor: P.accent, color: P.accentInk }}
                      >
                        <span>Request listening session</span>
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
                © 2026 {brand} Acoustics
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
                      className="pointer-events-none absolute left-0 bottom-1.5 h-px w-full origin-right scale-x-0 transition-transform duration-300 group-hover:origin-left group-hover:scale-x-100"
                      style={{ backgroundColor: P.accent }}
                    />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => scrollToSection("top")}
                  className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium cursor-pointer"
                  style={{ color: P.text, fontFamily: FONT.mono }}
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
