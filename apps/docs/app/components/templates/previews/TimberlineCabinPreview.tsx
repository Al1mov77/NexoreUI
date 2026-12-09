"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeftRight,
  ArrowRight,
  Check,
  Copy,
  Eye,
  Moon,
  RotateCcw,
  Sun,
} from "lucide-react";
import { useTemplateCustomizer } from "../../../context/TemplateCustomizerContext";

type ThemeMode = "dark" | "light";
type CladdingId = "charred" | "larch" | "zinc";
type InteriorId = "studio" | "dwelling" | "sauna";
type RoomFocusId = "all" | "peel" | "bed" | "kitchen" | "bath";
type SeasonSlotId = "spring" | "summer" | "autumn";

interface PaletteTokens {
  bg: string;
  surface: string;
  surfaceHigh: string;
  text: string;
  muted: string;
  accent: string;
  pillBg: string;
  pillInk: string;
}

const PALETTE: Record<ThemeMode, PaletteTokens> = {
  dark: {
    bg: "#100F0D",
    surface: "#181613",
    surfaceHigh: "#221F1A",
    text: "#F4EFE6",
    muted: "#9E9689",
    accent: "#DFA96A",
    pillBg: "#F4EFE6",
    pillInk: "#100F0D",
  },
  light: {
    bg: "#F5F1E9",
    surface: "#EBE5DA",
    surfaceHigh: "#DFD7C8",
    text: "#181613",
    muted: "#6B645A",
    accent: "#9A632C",
    pillBg: "#181613",
    pillInk: "#F5F1E9",
  },
};

const FONT = {
  display: "'Outfit', -apple-system, BlinkMacSystemFont, sans-serif",
  body: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
} as const;

const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap";

const MOTION = {
  spring: { type: "spring" as const, stiffness: 340, damping: 32, mass: 0.8 },
  cameraSpring: { type: "spring" as const, stiffness: 190, damping: 26, mass: 1.05 },
  ease: [0.22, 1, 0.36, 1] as const,
};

interface CladdingOption {
  id: CladdingId;
  name: string;
  shortName: string;
  origin: string;
  longevity: string;
  priceDelta: number;
  massDelta: number;
  dayImg: string;
  duskImg: string;
  macroImg: string;
  description: string;
}

interface CutawayLayer {
  id: string;
  title: string;
  caption: string;
  detail: string;
  align: "left" | "right";
  img: string;
}

interface RoomViewSpec {
  id: RoomFocusId;
  label: string;
  title: string;
  measure: string;
  note: string;
  scale: number;
  panX: number;
  panY: number;
  peelShell: boolean;
}

interface InteriorProgram {
  id: InteriorId;
  name: string;
  price: number;
  massKg: number;
  tagline: string;
}

const CLADDINGS: readonly CladdingOption[] = [
  {
    id: "charred",
    name: "Yakisugi Charred Cedar",
    shortName: "Charred Cedar",
    origin: "Kiln-fired Japanese cedar, brushed & oiled",
    longevity: "Zero chemical stain — fire-sealed grain resists rain and coastal mist",
    priceDelta: 0,
    massDelta: 0,
    dayImg: "/templates/timberline/facade-charred-day.webp",
    duskImg: "/templates/timberline/facade-charred-dusk.webp",
    macroImg: "/templates/timberline/macro-yakisugi.webp",
    description:
      "Deep matte carbonized timber boards that absorb forest shadows by day and frame the warm oak stove glow after sundown.",
  },
  {
    id: "larch",
    name: "Siberian Raw Larch",
    shortName: "Siberian Larch",
    origin: "Slow-grown heartwood planks, natural matte oil",
    longevity: "Weathers gracefully from warm honey into soft mineral silver",
    priceDelta: 2400,
    massDelta: 160,
    dayImg: "/templates/timberline/facade-larch-day.webp",
    duskImg: "/templates/timberline/facade-larch-dusk.webp",
    macroImg: "/templates/timberline/macro-larch.webp",
    description:
      "Dense boreal softwood rich in natural resin, milled with breathable 4 mm shadow gaps that echo surrounding pine trunks.",
  },
  {
    id: "zinc",
    name: "Pre-Weathered Titanium-Zinc",
    shortName: "Titanium-Zinc",
    origin: "Hand-folded 0.8 mm standing-seam mineral alloy",
    longevity: "80-year coastal & alpine lifespan, non-combustible Class A1",
    priceDelta: 5800,
    massDelta: 310,
    dayImg: "/templates/timberline/facade-zinc-day.webp",
    duskImg: "/templates/timberline/facade-zinc-dusk.webp",
    macroImg: "/templates/timberline/macro-zinc.webp",
    description:
      "Velvety slate-pewter standing seams folded for exposed sea cliffs, heavy mountain snow, and maintenance-free decades.",
  },
] as const;

const CUTAWAY_LAYERS: readonly CutawayLayer[] = [
  {
    id: "roof",
    title: "Standing-seam roof & wood-fiber cap",
    caption: "220 mm breathable wood-fiber insulation",
    detail:
      "Folded dark metal pans shed alpine snow into a hidden rear gutter while an insulated twin-wall boot seals the wood-stove flue.",
    align: "left",
    img: "/templates/timberline/layer-4-roof.webp",
  },
  {
    id: "walls",
    title: "Solid spruce CLT & triple low-iron glass",
    caption: "Five-ply cross-laminated timber envelope",
    detail:
      "Four-point-eight meters of floor-to-ceiling argon glass open the living space directly onto pine and granite without thermal loss.",
    align: "right",
    img: "/templates/timberline/layer-3-walls.webp",
  },
  {
    id: "interior",
    title: "Rift-oak rooms, stove & stone bath",
    caption: "Cabinetry and plumbing finished indoors",
    detail:
      "Oak sleeping platform, cantilevered worktable, induction galley, cast-iron wood stove, and a monolithic dark basalt walk-in shower.",
    align: "left",
    img: "/templates/timberline/layer-2-interior.webp",
  },
  {
    id: "foundation",
    title: "Steel frame on twelve ground screws",
    caption: "Zero concrete trucks on your land",
    detail:
      "Twelve galvanized helical piles thread into forest moraine or pin into bedrock in one morning, leaving moss and roots untouched.",
    align: "right",
    img: "/templates/timberline/layer-1-foundation.webp",
  },
] as const;

const ROOM_VIEWS: readonly RoomViewSpec[] = [
  {
    id: "all",
    label: "3D Stack",
    title: "Four assemblies, craned as one house",
    measure: "7.2 × 3.6 m footprint",
    note: "Scroll to float all four layers apart in open space, or tap any room pill below to peel away the roof and walls.",
    scale: 1,
    panX: 0,
    panY: 0,
    peelShell: false,
  },
  {
    id: "peel",
    label: "Open Interior",
    title: "Full interior cutaway without roof or walls",
    measure: "25.9 m² heated oak volume",
    note: "Every cabinet, pipe, and dimmer rail arrives factory-installed before the house is lifted onto your parcel.",
    scale: 1.12,
    panX: 0,
    panY: -2,
    peelShell: true,
  },
  {
    id: "bed",
    label: "Bed & Desk",
    title: "Queen oak platform & window worktable",
    measure: "2.26 × 3.32 m west wing",
    note: "Wake facing tall pines through triple glass, with deep linen drawers below and a solid oak desk cantilevered beside you.",
    scale: 1.44,
    panX: 16,
    panY: 2,
    peelShell: true,
  },
  {
    id: "kitchen",
    label: "Stove & Galley",
    title: "6.2 kW cast-iron stove & oak induction galley",
    measure: "Heats the entire cabin in 25 min",
    note: "Two-zone flush induction, matte-black sink, silent drawer fridge, and real wood fire visible from bed and terrace alike.",
    scale: 1.46,
    panX: 0,
    panY: 4,
    peelShell: true,
  },
  {
    id: "bath",
    label: "Stone Shower",
    title: "Dark basalt walk-in rain shower & washroom",
    measure: "2.24 × 3.32 m private core",
    note: "Honed natural stone slabs, frameless glass partition, heated floor, ceramic basin, and concealed heat-pump hot water.",
    scale: 1.44,
    panX: -17,
    panY: -3,
    peelShell: true,
  },
] as const;

const INTERIOR_PROGRAMS: readonly InteriorProgram[] = [
  {
    id: "studio",
    name: "Open Studio & Daybed",
    price: 78000,
    massKg: 6240,
    tagline: "Unbroken 4.8 m studio hall, oak worktable, daybed alcove, wood stove & stone shower.",
  },
  {
    id: "dwelling",
    name: "One-Bedroom Residence",
    price: 84500,
    massKg: 6480,
    tagline: "Enclosed queen bedroom, full 2.1 m induction kitchen, wood stove & year-round air recovery.",
  },
  {
    id: "sauna",
    name: "Nordic Sauna & Fire Lounge",
    price: 89000,
    massKg: 6790,
    tagline: "Six-person alder sauna with glass wall facing the fireplace lounge & twin rain showers.",
  },
] as const;

const SEASONS: readonly { id: SeasonSlotId; label: string; code: string }[] = [
  { id: "spring", label: "Spring Delivery", code: "SPR" },
  { id: "summer", label: "Summer Delivery", code: "SUM" },
  { id: "autumn", label: "Autumn Delivery", code: "AUT" },
] as const;

function findScroller(el: HTMLElement | null): HTMLElement | null {
  let node = el?.parentElement ?? null;
  while (node) {
    const oy = window.getComputedStyle(node).overflowY;
    if (oy === "auto" || oy === "scroll") return node;
    node = node.parentElement;
  }
  return null;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function formatEur(n: number): string {
  return "€" + Math.round(n).toLocaleString("en-US");
}

function clockFromDusk(p: number): { time: string; label: string } {
  const mins = Math.round(630 + clamp(p, 0, 1) * 675);
  const hh = Math.floor(mins / 60);
  const mm = mins % 60;
  const time = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
  if (p < 0.3) return { time, label: "Morning forest sun" };
  if (p < 0.65) return { time, label: "Late pine shadow" };
  return { time, label: "Twilight & stove fire" };
}

export function TimberlineCabinPreview() {
  const { config, deviceMode } = useTemplateCustomizer();
  const reduce = Boolean(useReducedMotion());

  const rootRef = useRef<HTMLDivElement>(null);
  const heroTrackRef = useRef<HTMLDivElement>(null);
  const heroImageWrapRef = useRef<HTMLDivElement>(null);
  const sunScrubRef = useRef<HTMLDivElement>(null);
  const cutawayTrackRef = useRef<HTMLDivElement>(null);
  const layerDomRefs = useRef<(HTMLDivElement | null)[]>([null, null, null, null]);
  const wipeBoxRef = useRef<HTMLDivElement>(null);
  const loupeRefs = useRef<Record<CladdingId, HTMLDivElement | null>>({
    charred: null,
    larch: null,
    zinc: null,
  });

  const [width, setWidth] = useState<number>(1280);
  const [viewH, setViewH] = useState<number>(820);
  const [themeOverride, setThemeOverride] = useState<ThemeMode | null>(null);
  const [floatingNavSolid, setFloatingNavSolid] = useState<boolean>(false);

  const [claddingId, setCladdingId] = useState<CladdingId>("charred");
  const [heroScrollBeat, setHeroScrollBeat] = useState<number>(0);
  const [heroDusk, setHeroDusk] = useState<number>(0.12);
  const [manualDusk, setManualDusk] = useState<number | null>(null);

  const [roomViewId, setRoomViewId] = useState<RoomFocusId>("all");
  const [cutawayBeat, setCutawayBeat] = useState<number>(0);

  const [wipeLeftId, setWipeLeftId] = useState<CladdingId>("charred");
  const [wipeRightId, setWipeRightId] = useState<CladdingId>("larch");
  const [wipePct, setWipePct] = useState<number>(50);
  const [wipeNight, setWipeNight] = useState<boolean>(true);

  const [expandedGrainId, setExpandedGrainId] = useState<CladdingId>("charred");
  const [loupeCoords, setLoupeCoords] = useState<{ x: number; y: number }>({ x: 52, y: 48 });

  const [interiorId, setInteriorId] = useState<InteriorId>("dwelling");
  const [withTerrace, setWithTerrace] = useState<boolean>(true);
  const [withSolar, setWithSolar] = useState<boolean>(false);
  const [withAlpineRoof, setWithAlpineRoof] = useState<boolean>(false);
  const [configNight, setConfigNight] = useState<boolean>(true);
  const [seasonSlot, setSeasonSlot] = useState<SeasonSlotId>("summer");
  const [clientName, setClientName] = useState<string>("");
  const [nameError, setNameError] = useState<boolean>(false);
  const [reservedPass, setReservedPass] = useState<string | null>(null);
  const [copiedPass, setCopiedPass] = useState<boolean>(false);

  const clientInputId = useId();

  useEffect(() => {
    setThemeOverride(null);
  }, [config.theme]);

  const themeMode: ThemeMode =
    themeOverride ?? (config.theme === "light" ? "light" : "dark");
  const pal = PALETTE[themeMode];

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const scroller = findScroller(el);
    const sync = () => {
      setWidth(el.getBoundingClientRect().width || 1280);
      setViewH(scroller ? scroller.clientHeight : window.innerHeight);
    };
    sync();
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === el) setWidth(entry.contentRect.width);
      }
      setViewH(scroller ? scroller.clientHeight : window.innerHeight);
    });
    ro.observe(el);
    if (scroller) ro.observe(scroller);
    window.addEventListener("resize", sync);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", sync);
    };
  }, []);

  const isMobile = deviceMode === "mobile" || width < 640;
  const isTablet = !isMobile && (deviceMode === "tablet" || width < 1024);

  const activeCladding = useMemo(
    () => CLADDINGS.find((c) => c.id === claddingId) ?? CLADDINGS[0],
    [claddingId]
  );
  const wipeLeft = useMemo(
    () => CLADDINGS.find((c) => c.id === wipeLeftId) ?? CLADDINGS[0],
    [wipeLeftId]
  );
  const wipeRight = useMemo(
    () => CLADDINGS.find((c) => c.id === wipeRightId) ?? CLADDINGS[1],
    [wipeRightId]
  );
  const activeRoom = useMemo(
    () => ROOM_VIEWS.find((r) => r.id === roomViewId) ?? ROOM_VIEWS[0],
    [roomViewId]
  );
  const activeInterior = useMemo(
    () => INTERIOR_PROGRAMS.find((i) => i.id === interiorId) ?? INTERIOR_PROGRAMS[1],
    [interiorId]
  );

  const shownDusk = manualDusk !== null ? manualDusk : heroDusk;
  const heroClock = useMemo(() => clockFromDusk(shownDusk), [shownDusk]);

  const pileCount = withTerrace ? 16 : 12;
  const totalMassKg =
    activeInterior.massKg +
    activeCladding.massDelta +
    (withTerrace ? 680 : 0) +
    (withSolar ? 215 : 0) +
    (withAlpineRoof ? 390 : 0);

  const totalEur =
    activeInterior.price +
    activeCladding.priceDelta +
    (withTerrace ? 6900 : 0) +
    (withSolar ? 9400 : 0) +
    (withAlpineRoof ? 3800 : 0);

  const depositEur = Math.round(totalEur * 0.15);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;
    const scroller = findScroller(rootEl);

    let rafId = 0;
    let smoothHero = 0.12;
    let smoothSpread = 0;
    let prevSolid = false;
    let prevHeroBeat = -1;
    let prevHeroBucket = -1;
    let prevCutBeat = -1;

    const maxGap = isMobile ? 46 : isTablet ? 74 : 104;

    const loop = () => {
      const rootRect = rootEl.getBoundingClientRect();
      const scrollerTop = scroller ? scroller.getBoundingClientRect().top : 0;
      const vh = scroller ? scroller.clientHeight : window.innerHeight;
      const scrolledY = -(rootRect.top - scrollerTop);

      const shouldSolid = scrolledY > vh * 0.65;
      if (shouldSolid !== prevSolid) {
        prevSolid = shouldSolid;
        setFloatingNavSolid(shouldSolid);
      }

      const heroEl = heroTrackRef.current;
      if (heroEl) {
        const hr = heroEl.getBoundingClientRect();
        const span = Math.max(1, hr.height - vh);
        const raw = clamp(-(hr.top - scrollerTop) / span, 0, 1);

        const beat = raw < 0.36 ? 0 : raw < 0.72 ? 1 : 2;
        if (beat !== prevHeroBeat) {
          prevHeroBeat = beat;
          setHeroScrollBeat(beat);
        }

        if (heroImageWrapRef.current && !reduce) {
          const sc = 1 + raw * 0.075;
          heroImageWrapRef.current.style.transform = `scale(${sc.toFixed(4)})`;
        }

        if (manualDusk === null) {
          const tgt = 0.06 + raw * 0.94;
          smoothHero = reduce ? tgt : smoothHero + (tgt - smoothHero) * 0.12;
          const bucket = Math.round(smoothHero * 100);
          if (bucket !== prevHeroBucket) {
            prevHeroBucket = bucket;
            setHeroDusk(smoothHero);
          }
        }
      }

      const cutEl = cutawayTrackRef.current;
      if (cutEl) {
        const cr = cutEl.getBoundingClientRect();
        const span = Math.max(1, cr.height - vh);
        const raw = clamp(-(cr.top - scrollerTop) / span, 0, 1);

        const tgt = activeRoom.peelShell
          ? 0.34
          : raw <= 0.06
          ? 0
          : raw >= 0.88
          ? 1
          : (raw - 0.06) / 0.82;

        smoothSpread = reduce ? tgt : smoothSpread + (tgt - smoothSpread) * 0.13;
        if (Math.abs(tgt - smoothSpread) < 0.0005) smoothSpread = tgt;

        const mults = activeRoom.peelShell
          ? [-2.2, -1.4, -0.04, 0.16]
          : [-1.45, -0.45, 0.46, 1.4];

        for (let i = 0; i < 4; i++) {
          const dom = layerDomRefs.current[i];
          if (dom) {
            const y = smoothSpread * maxGap * mults[i];
            dom.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
          }
        }

        const cBeat = raw < 0.27 ? 0 : raw < 0.52 ? 1 : raw < 0.76 ? 2 : 3;
        if (cBeat !== prevCutBeat) {
          prevCutBeat = cBeat;
          setCutawayBeat(cBeat);
        }
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [activeRoom.peelShell, isMobile, isTablet, manualDusk, reduce]);

  const scrollToStage = useCallback(
    (stageId: string) => {
      const rootEl = rootRef.current;
      if (!rootEl) return;
      const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
      if (stageId === "top") {
        const scroller = findScroller(rootEl);
        if (scroller) scroller.scrollTo({ top: 0, behavior });
        else window.scrollTo({ top: 0, behavior });
        return;
      }
      rootEl.querySelector<HTMLElement>(`[data-act="${stageId}"]`)?.scrollIntoView({
        behavior,
        block: "start",
      });
    },
    [reduce]
  );

  const scrubSunFromX = useCallback((clientX: number) => {
    const el = sunScrubRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width <= 0) return;
    setManualDusk(clamp((clientX - r.left) / r.width, 0, 1));
  }, []);

  const scrubWipeFromX = useCallback((clientX: number) => {
    const el = wipeBoxRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width <= 0) return;
    setWipePct(Math.round(clamp(((clientX - r.left) / r.width) * 100, 5, 95)));
  }, []);

  const updateLoupeFor = useCallback((skinId: CladdingId, clientX: number, clientY: number) => {
    const el = loupeRefs.current[skinId];
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    setLoupeCoords({
      x: clamp(((clientX - r.left) / r.width) * 100, 12, 88),
      y: clamp(((clientY - r.top) / r.height) * 100, 12, 88),
    });
  }, []);

  const handleReserve = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!clientName.trim()) {
        setNameError(true);
        return;
      }
      setNameError(false);
      const season = SEASONS.find((s) => s.id === seasonSlot) ?? SEASONS[1];
      const skinTag = claddingId === "charred" ? "YK" : claddingId === "larch" ? "LR" : "ZN";
      setReservedPass(`TL-${skinTag}-${season.code}27`);
    },
    [claddingId, clientName, seasonSlot]
  );

  const handleCopySpec = useCallback(async () => {
    const text = [
      `${config.brandName || "Timberline"} — Custom Cabin Summary`,
      reservedPass ? `Reservation Pass: ${reservedPass}` : "Draft Configuration",
      `Exterior: ${activeCladding.name}`,
      `Interior: ${activeInterior.name}`,
      `Options: ${
        [
          withTerrace ? "+12 m2 Larch Terrace" : null,
          withSolar ? "Solar Roof + 10.2 kWh Battery" : null,
          withAlpineRoof ? "Alpine Snow Roof" : null,
        ]
          .filter(Boolean)
          .join(", ") || "Base Factory Spec"
      }`,
      `Foundation & Mass: ${pileCount} ground screws, ${totalMassKg.toLocaleString("en-US")} kg crane weight`,
      `Total: ${formatEur(totalEur)} (15% Deposit: ${formatEur(depositEur)})`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPass(true);
      window.setTimeout(() => setCopiedPass(false), 2000);
    } catch {
      setCopiedPass(false);
    }
  }, [
    activeCladding.name,
    activeInterior.name,
    config.brandName,
    depositEur,
    pileCount,
    reservedPass,
    totalEur,
    totalMassKg,
    withAlpineRoof,
    withSolar,
    withTerrace,
  ]);

  const studioName = config.brandName || "Timberline";
  const hidden = config.hiddenSections || {};
  const heroChapters = [
    {
      title: config.heroTitle || "A wooden house, placed in one morning.",
      sub:
        config.heroSubtitle ||
        "Solid cross-laminated spruce, craned finished onto twelve ground screws without pouring a drop of concrete.",
      align: "left" as const,
    },
    {
      title: "Roots, moss, and bedrock stay untouched.",
      sub:
        "Elevated 350 mm above raw granite on galvanized helical piles — zero bulldozers, zero concrete curing, reversible in hours.",
      align: "right" as const,
    },
    {
      title: "Fire in the stove by nightfall.",
      sub:
        "Oak cabinetry, induction galley, basalt rain shower, and a 6.2 kW cast-iron stove arrive pre-tested and ready on day one.",
      align: "left" as const,
    },
  ];
  const currentHeroChapter = heroChapters[heroScrollBeat] ?? heroChapters[0];
  const currentCutawayLayer = CUTAWAY_LAYERS[cutawayBeat] ?? CUTAWAY_LAYERS[0];

  return (
    <div
      ref={rootRef}
      className="tl-organic relative w-full overflow-x-clip transition-colors duration-500"
      style={{
        backgroundColor: pal.bg,
        color: pal.text,
        fontFamily: FONT.body,
      }}
    >
      <link rel="stylesheet" href={FONT_URL} />
      <style>{`
        .tl-organic ::selection {
          background: ${pal.accent};
          color: #100F0D;
        }
        .tl-focus-ring:focus-visible {
          outline: 2px solid ${pal.accent};
          outline-offset: 3px;
        }
      `}</style>

      <header className="sticky top-0 z-50 pointer-events-none" style={{ marginBottom: "-76px" }}>
        <div
          className={`mx-auto flex h-[76px] max-w-[1340px] items-center justify-between ${
            isMobile ? "px-4" : "px-8"
          }`}
        >
          <button
            type="button"
            onClick={() => scrollToStage("top")}
            className="tl-focus-ring pointer-events-auto rounded-full px-4 py-2 text-base font-medium tracking-[-0.02em] cursor-pointer transition-colors"
            style={{
              fontFamily: FONT.display,
              backgroundColor: floatingNavSolid
                ? pal.surface
                : "rgba(16,15,13,0.45)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
              color: floatingNavSolid ? pal.text : "#F4EFE6",
            }}
          >
            {studioName}
          </button>

          {!isMobile && (
            <nav
              aria-label="Story chapters"
              className="pointer-events-auto flex items-center gap-1 rounded-full p-1.5 transition-colors"
              style={{
                backgroundColor: floatingNavSolid
                  ? pal.surface
                  : "rgba(16,15,13,0.45)",
                backdropFilter: "blur(16px)",
                WebkitBackdropFilter: "blur(16px)",
              }}
            >
              {[
                { id: "unbuild", label: "3D Inside" },
                { id: "curtain", label: "Three Skins" },
                { id: "grain", label: "Wood & Zinc" },
                { id: "build", label: "Configure" },
              ].map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => scrollToStage(link.id)}
                  className="tl-focus-ring rounded-full px-4 py-1.5 text-[13px] font-medium cursor-pointer transition-opacity hover:opacity-75"
                  style={{ color: floatingNavSolid ? pal.text : "#F4EFE6" }}
                >
                  {link.label}
                </button>
              ))}
            </nav>
          )}

          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setThemeOverride(themeMode === "dark" ? "light" : "dark")}
              aria-label={themeMode === "dark" ? "Switch to warm linen light theme" : "Switch to evening dark theme"}
              className="tl-focus-ring flex h-10 w-10 items-center justify-center rounded-full cursor-pointer transition-transform active:scale-95"
              style={{
                backgroundColor: floatingNavSolid
                  ? pal.surface
                  : "rgba(16,15,13,0.45)",
                backdropFilter: "blur(16px)",
                WebkitBackdropFilter: "blur(16px)",
                color: floatingNavSolid ? pal.text : "#F4EFE6",
              }}
            >
              {themeMode === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => scrollToStage("build")}
              className="tl-focus-ring inline-flex h-10 items-center gap-2 rounded-full px-4 text-xs font-semibold cursor-pointer transition-transform active:scale-95"
              style={{
                backgroundColor: floatingNavSolid ? pal.pillBg : "#F4EFE6",
                color: floatingNavSolid ? pal.pillInk : "#100F0D",
              }}
            >
              <span>Reserve</span>
              <span className="tabular-nums opacity-70">{formatEur(totalEur)}</span>
            </button>
          </div>
        </div>
      </header>

      {!hidden.hero && (
        <section
          ref={heroTrackRef}
          data-act="forest"
          className="relative w-full"
          style={{
            height: reduce
              ? "auto"
              : `${Math.round(viewH * (isMobile ? 2.5 : 3.1))}px`,
          }}
        >
          <div
            className={reduce ? "relative min-h-[680px] w-full" : "sticky top-0 w-full overflow-hidden"}
            style={{ height: reduce ? undefined : `${Math.max(580, viewH)}px` }}
          >
            <div ref={heroImageWrapRef} className="absolute inset-0 will-change-transform">
              {CLADDINGS.map((skin) => {
                const active = skin.id === claddingId;
                return (
                  <div
                    key={skin.id}
                    className="absolute inset-0 transition-opacity duration-700"
                    style={{ opacity: active ? 1 : 0, pointerEvents: "none" }}
                  >
                    <img
                      src={skin.dayImg}
                      alt={`${skin.name} cabin in morning forest daylight`}
                      className="absolute inset-0 h-full w-full object-cover"
                      style={{ objectPosition: isMobile ? "57% 50%" : "50% 52%" }}
                    />
                    <img
                      src={skin.duskImg}
                      alt={`${skin.name} cabin at twilight with glowing stove fire`}
                      className="absolute inset-0 h-full w-full object-cover"
                      style={{
                        objectPosition: isMobile ? "57% 50%" : "50% 52%",
                        opacity: shownDusk,
                      }}
                    />
                  </div>
                );
              })}
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(to top, rgba(12,11,9,0.86) 0%, rgba(12,11,9,0.28) 44%, rgba(12,11,9,0.06) 72%, rgba(12,11,9,0.34) 100%)",
              }}
            />

            <div
              className={`relative z-10 mx-auto flex h-full max-w-[1340px] flex-col justify-end ${
                isMobile ? "px-5 pb-6" : "px-10 pb-10"
              }`}
            >
              <div
                className={`mb-8 flex w-full ${
                  !isMobile && currentHeroChapter.align === "right"
                    ? "justify-end text-right"
                    : "justify-start text-left"
                }`}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={heroScrollBeat}
                    initial={reduce ? false : { opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, y: -18 }}
                    transition={{ duration: 0.55, ease: MOTION.ease }}
                    className="max-w-[680px]"
                  >
                    <div className="mb-3 inline-flex items-center gap-2.5 text-xs font-medium text-[#F4EFE6]/75">
                      <span className="tabular-nums text-[#DFA96A]">{heroClock.time}</span>
                      <span>—</span>
                      <span>{heroClock.label}</span>
                    </div>

                    <h1
                      className="font-normal tracking-[-0.032em] text-[#F7F3EC]"
                      style={{
                        fontFamily: FONT.display,
                        fontSize: isMobile
                          ? "clamp(2.2rem, 8.8vw, 2.85rem)"
                          : isTablet
                          ? "clamp(3rem, 5.5vw, 3.9rem)"
                          : "clamp(3.6rem, 5.4vw, 5.1rem)",
                        lineHeight: 1.01,
                        textWrap: "balance",
                      }}
                    >
                      {currentHeroChapter.title}
                    </h1>

                    <p
                      className={`mt-4 max-w-[46ch] text-[15px] sm:text-[17px] leading-[1.6] text-[#F7F3EC]/80 ${
                        !isMobile && currentHeroChapter.align === "right" ? "ml-auto" : ""
                      }`}
                    >
                      {currentHeroChapter.sub}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div
                  className="inline-flex flex-wrap items-center gap-1.5 rounded-full p-1.5"
                  style={{
                    backgroundColor: "rgba(18,16,14,0.68)",
                    backdropFilter: "blur(18px)",
                    WebkitBackdropFilter: "blur(18px)",
                  }}
                  role="radiogroup"
                  aria-label="Cabin exterior timber or zinc skin"
                >
                  {CLADDINGS.map((skin) => {
                    const active = skin.id === claddingId;
                    return (
                      <button
                        key={skin.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => {
                          setCladdingId(skin.id);
                          setExpandedGrainId(skin.id);
                        }}
                        className="tl-focus-ring relative flex min-h-[42px] items-center gap-2.5 rounded-full pl-1.5 pr-3.5 text-xs font-medium cursor-pointer transition-colors"
                        style={{ color: active ? "#100F0D" : "#F4EFE6" }}
                      >
                        {active && (
                          <motion.span
                            layoutId="tl-hero-skin-pill"
                            transition={reduce ? { duration: 0 } : MOTION.spring}
                            className="absolute inset-0 rounded-full"
                            style={{ backgroundColor: "#F4EFE6" }}
                          />
                        )}
                        <img
                          src={skin.macroImg}
                          alt=""
                          aria-hidden="true"
                          className="relative z-10 h-7 w-7 rounded-full object-cover"
                        />
                        <span className="relative z-10">{skin.shortName}</span>
                      </button>
                    );
                  })}
                </div>

                <div
                  className={`flex items-center gap-3 rounded-full px-4 py-2 ${
                    isMobile ? "w-full justify-between" : ""
                  }`}
                  style={{
                    backgroundColor: "rgba(18,16,14,0.68)",
                    backdropFilter: "blur(18px)",
                    WebkitBackdropFilter: "blur(18px)",
                    color: "#F4EFE6",
                  }}
                >
                  <Sun className="h-3.5 w-3.5 shrink-0 text-[#F4EFE6]/70" />
                  <div
                    ref={sunScrubRef}
                    role="slider"
                    tabIndex={0}
                    aria-label="Scrub daylight to night stove firelight"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(shownDusk * 100)}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowRight") setManualDusk(clamp(shownDusk + 0.1, 0, 1));
                      if (e.key === "ArrowLeft") setManualDusk(clamp(shownDusk - 0.1, 0, 1));
                    }}
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      scrubSunFromX(e.clientX);
                    }}
                    onPointerMove={(e) => {
                      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                        scrubSunFromX(e.clientX);
                      }
                    }}
                    className={`tl-focus-ring relative flex h-7 touch-none select-none items-center cursor-ew-resize ${
                      isMobile ? "flex-1" : "w-36"
                    }`}
                  >
                    <div className="h-1 w-full rounded-full bg-white/20 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${shownDusk * 100}%`, backgroundColor: "#DFA96A" }}
                      />
                    </div>
                    <div
                      className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F4EFE6] shadow"
                      style={{ left: `${shownDusk * 100}%` }}
                    />
                  </div>
                  <Moon className="h-3.5 w-3.5 shrink-0 text-[#DFA96A]" />
                  {manualDusk !== null && (
                    <button
                      type="button"
                      onClick={() => setManualDusk(null)}
                      aria-label="Return light control to scroll"
                      className="tl-focus-ring ml-1 text-white/65 hover:text-white cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <section data-act="unbuild" className="relative w-full">
        <div
          ref={cutawayTrackRef}
          className="relative w-full"
          style={{
            height: reduce
              ? "auto"
              : `${Math.round(viewH * (isMobile ? 2.5 : 3.3))}px`,
          }}
        >
          <div
            className={reduce ? "relative w-full py-16" : "sticky top-0 w-full overflow-hidden"}
            style={{ height: reduce ? undefined : `${Math.max(580, viewH)}px` }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  themeMode === "dark"
                    ? "radial-gradient(52% 48% at 50% 52%, rgba(223,169,106,0.08) 0%, rgba(16,15,13,0) 100%)"
                    : "radial-gradient(52% 48% at 50% 52%, rgba(255,255,255,0.8) 0%, rgba(245,241,233,0) 100%)",
              }}
            />

            <div
              className={`relative z-10 mx-auto flex h-full max-w-[1340px] flex-col justify-between ${
                isMobile ? "px-5 pt-20 pb-6" : "px-10 pt-24 pb-9"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-md">
                  <p className="text-xs font-medium" style={{ color: pal.accent }}>
                    {activeRoom.peelShell ? activeRoom.measure : currentCutawayLayer.caption}
                  </p>
                  <AnimatePresence mode="wait">
                    <motion.h2
                      key={activeRoom.peelShell ? activeRoom.id : currentCutawayLayer.id}
                      initial={reduce ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
                      transition={{ duration: 0.35, ease: MOTION.ease }}
                      className="mt-1.5 font-normal tracking-[-0.028em]"
                      style={{
                        fontFamily: FONT.display,
                        fontSize: isMobile
                          ? "clamp(1.65rem, 6.8vw, 2.1rem)"
                          : "clamp(2rem, 3.2vw, 2.85rem)",
                        lineHeight: 1.06,
                      }}
                    >
                      {activeRoom.peelShell ? activeRoom.title : currentCutawayLayer.title}
                    </motion.h2>
                  </AnimatePresence>
                </div>

                <AnimatePresence mode="wait">
                  <motion.p
                    key={activeRoom.peelShell ? `n-${activeRoom.id}` : `d-${currentCutawayLayer.id}`}
                    initial={reduce ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: MOTION.ease }}
                    className="max-w-[38ch] text-sm leading-[1.6]"
                    style={{ color: pal.muted }}
                  >
                    {activeRoom.peelShell ? activeRoom.note : currentCutawayLayer.detail}
                  </motion.p>
                </AnimatePresence>
              </div>

              <div className="relative flex flex-1 items-center justify-center my-2">
                <motion.div
                  animate={
                    reduce
                      ? { scale: 1, x: "0%", y: "0%" }
                      : {
                          scale: isMobile
                            ? Math.min(1.22, activeRoom.scale)
                            : activeRoom.scale,
                          x: `${activeRoom.panX}%`,
                          y: `${activeRoom.panY}%`,
                        }
                  }
                  transition={MOTION.cameraSpring}
                  className="relative aspect-[1400/980] w-full max-w-[820px] select-none"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-[22%] right-[20%] bottom-[5%] h-14 rounded-full opacity-35"
                    style={{
                      background:
                        "radial-gradient(ellipse at center, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 72%)",
                    }}
                  />

                  {[3, 2, 1, 0].map((idx) => {
                    const layer = CUTAWAY_LAYERS[idx];
                    const isUpperShell = idx === 0 || idx === 1;
                    const opacity = activeRoom.peelShell
                      ? isUpperShell
                        ? 0.05
                        : 1
                      : 1;
                    return (
                      <div
                        key={layer.id}
                        ref={(el) => {
                          layerDomRefs.current[idx] = el;
                        }}
                        className="pointer-events-none absolute inset-0 will-change-transform transition-opacity duration-500"
                        style={{
                          zIndex: 10 + (3 - idx),
                          opacity,
                        }}
                      >
                        <img
                          src={layer.img}
                          alt={layer.title}
                          draggable={false}
                          className="h-full w-full object-contain drop-shadow-[0_18px_32px_rgba(0,0,0,0.22)]"
                        />
                      </div>
                    );
                  })}
                </motion.div>
              </div>

              <div className="flex justify-center">
                <div
                  className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  style={{ backgroundColor: pal.surface }}
                  role="tablist"
                  aria-label="Inspect 3D cabin interior rooms"
                >
                  {ROOM_VIEWS.map((view) => {
                    const active = view.id === roomViewId;
                    return (
                      <button
                        key={view.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setRoomViewId(view.id)}
                        className="tl-focus-ring relative shrink-0 min-h-[40px] rounded-full px-4 text-xs font-medium cursor-pointer transition-colors"
                        style={{
                          color: active ? pal.pillInk : pal.text,
                        }}
                      >
                        {active && (
                          <motion.span
                            layoutId="tl-room-capsule"
                            transition={reduce ? { duration: 0 } : MOTION.spring}
                            className="absolute inset-0 rounded-full"
                            style={{ backgroundColor: pal.pillBg }}
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-1.5">
                          {view.id === "peel" && <Eye className="h-3.5 w-3.5" />}
                          <span>{view.label}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        data-act="curtain"
        className={`relative w-full ${
          isMobile ? "py-14 px-4" : isTablet ? "py-20 px-8" : "py-28 px-10"
        }`}
      >
        <div className="mx-auto max-w-[1240px]">
          <div className="mx-auto max-w-2xl text-center">
            <h2
              className="font-normal tracking-[-0.03em]"
              style={{
                fontFamily: FONT.display,
                fontSize: isMobile
                  ? "clamp(2rem, 8vw, 2.5rem)"
                  : "clamp(2.6rem, 4.4vw, 3.85rem)",
                lineHeight: 1.04,
                textWrap: "balance",
              }}
            >
              One timber structure. Three outer skins.
            </h2>
            <p className="mt-3 text-[15px] sm:text-base leading-relaxed" style={{ color: pal.muted }}>
              Slide across the cabin to compare charred cedar, raw Siberian larch, and folded
              titanium-zinc on the exact same granite clearing.
            </p>
          </div>

          <div
            ref={wipeBoxRef}
            role="slider"
            tabIndex={0}
            aria-label="Drag curtain to compare cabin exterior claddings"
            aria-valuemin={5}
            aria-valuemax={95}
            aria-valuenow={wipePct}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") setWipePct((v) => clamp(v - 5, 5, 95));
              if (e.key === "ArrowRight") setWipePct((v) => clamp(v + 5, 5, 95));
            }}
            onPointerDown={(e) => {
              if ((e.target as HTMLElement).closest("button")) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              scrubWipeFromX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                scrubWipeFromX(e.clientX);
              }
            }}
            className={`tl-focus-ring relative mt-10 aspect-[16/10] w-full touch-none select-none overflow-hidden cursor-ew-resize ${
              isMobile ? "rounded-2xl" : "rounded-[28px]"
            }`}
          >
            <img
              src={wipeNight ? wipeRight.duskImg : wipeRight.dayImg}
              alt={wipeRight.name}
              draggable={false}
              className="absolute inset-0 h-full w-full object-cover"
            />

            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - wipePct}% 0 0)` }}
            >
              <img
                src={wipeNight ? wipeLeft.duskImg : wipeLeft.dayImg}
                alt={wipeLeft.name}
                draggable={false}
                className="absolute inset-0 h-full w-full object-cover"
              />
            </div>

            <div
              className="pointer-events-none absolute top-0 bottom-0 w-[1.5px] bg-[#F4EFE6]/90"
              style={{ left: `${wipePct}%` }}
            >
              <div className="absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#F4EFE6] text-[#100F0D] shadow-xl">
                <ArrowLeftRight className="h-4 w-4" />
              </div>
            </div>

            <div className="absolute top-3.5 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-2">
              <div
                className="inline-flex items-center gap-1 rounded-full p-1"
                style={{
                  backgroundColor: "rgba(16,15,13,0.68)",
                  backdropFilter: "blur(14px)",
                }}
              >
                {CLADDINGS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setWipeLeftId(c.id)}
                    className="tl-focus-ring min-h-[34px] rounded-full px-3 text-xs font-medium cursor-pointer transition-colors"
                    style={{
                      backgroundColor: wipeLeftId === c.id ? "#F4EFE6" : "transparent",
                      color: wipeLeftId === c.id ? "#100F0D" : "#F4EFE6",
                    }}
                  >
                    {isMobile ? c.shortName.split(" ")[0] : c.shortName}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setWipeNight((v) => !v)}
                className="tl-focus-ring inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 text-xs font-medium cursor-pointer"
                style={{
                  backgroundColor: "rgba(16,15,13,0.68)",
                  backdropFilter: "blur(14px)",
                  color: "#F4EFE6",
                }}
              >
                {wipeNight ? <Moon className="h-3.5 w-3.5 text-[#DFA96A]" /> : <Sun className="h-3.5 w-3.5 text-[#DFA96A]" />}
                <span>{wipeNight ? "Firelight" : "Daylight"}</span>
              </button>

              {!isMobile && (
                <div
                  className="inline-flex items-center gap-1 rounded-full p-1"
                  style={{
                    backgroundColor: "rgba(16,15,13,0.68)",
                    backdropFilter: "blur(14px)",
                  }}
                >
                  {CLADDINGS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setWipeRightId(c.id)}
                      className="tl-focus-ring min-h-[34px] rounded-full px-3 text-xs font-medium cursor-pointer transition-colors"
                      style={{
                        backgroundColor: wipeRightId === c.id ? "#DFA96A" : "transparent",
                        color: wipeRightId === c.id ? "#100F0D" : "#F4EFE6",
                      }}
                    >
                      {c.shortName}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section
        data-act="grain"
        className={`relative w-full ${
          isMobile ? "py-10 px-4" : isTablet ? "py-16 px-8" : "py-20 px-10"
        }`}
      >
        <div className="mx-auto max-w-[1240px]">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2
              className="font-normal tracking-[-0.03em]"
              style={{
                fontFamily: FONT.display,
                fontSize: isMobile ? "1.85rem" : "clamp(2.2rem, 3.6vw, 3.15rem)",
                lineHeight: 1.06,
              }}
            >
              Touch the raw timber and folded zinc.
            </h2>
            <p className="text-sm" style={{ color: pal.muted }}>
              Select a surface and glide across it to magnify the real grain at 2.4x.
            </p>
          </div>

          <div
            className={
              isMobile || isTablet
                ? "flex flex-col gap-5"
                : "flex h-[460px] items-stretch gap-4"
            }
          >
            {CLADDINGS.map((skin) => {
              const expanded = skin.id === expandedGrainId;
              return (
                <motion.div
                  key={skin.id}
                  layout
                  transition={reduce ? { duration: 0 } : MOTION.spring}
                  onClick={() => {
                    setExpandedGrainId(skin.id);
                    setCladdingId(skin.id);
                  }}
                  style={{ flex: !isMobile && !isTablet ? (expanded ? 2.3 : 1) : undefined }}
                  className={`group relative overflow-hidden rounded-[26px] cursor-pointer ${
                    isMobile || isTablet
                      ? expanded
                        ? "h-[330px]"
                        : "h-[120px]"
                      : "h-full"
                  }`}
                >
                  <div
                    ref={(el) => {
                      loupeRefs.current[skin.id] = el;
                    }}
                    onPointerDown={(e) => {
                      if (!expanded) return;
                      e.currentTarget.setPointerCapture(e.pointerId);
                      updateLoupeFor(skin.id, e.clientX, e.clientY);
                    }}
                    onPointerMove={(e) => {
                      if (!expanded) return;
                      if (!isMobile || e.currentTarget.hasPointerCapture(e.pointerId)) {
                        updateLoupeFor(skin.id, e.clientX, e.clientY);
                      }
                    }}
                    className="relative h-full w-full touch-none select-none"
                  >
                    <img
                      src={skin.macroImg}
                      alt={skin.name}
                      draggable={false}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(to top, rgba(12,11,9,0.88) 0%, rgba(12,11,9,0.18) 52%, rgba(12,11,9,0.1) 100%)",
                      }}
                    />

                    {expanded && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full"
                        style={{
                          left: `${loupeCoords.x}%`,
                          top: `${loupeCoords.y}%`,
                          backgroundImage: `url(${skin.macroImg})`,
                          backgroundRepeat: "no-repeat",
                          backgroundSize: "240% 240%",
                          backgroundPosition: `${loupeCoords.x}% ${loupeCoords.y}%`,
                          boxShadow:
                            "0 16px 40px rgba(0,0,0,0.55), inset 0 0 0 2px rgba(244,239,230,0.85)",
                        }}
                      />
                    )}

                    <div className="pointer-events-none absolute inset-x-0 bottom-0 p-6 text-[#F4EFE6]">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3
                          className="text-xl font-medium tracking-[-0.02em]"
                          style={{ fontFamily: FONT.display }}
                        >
                          {skin.name}
                        </h3>
                        <span className="text-xs text-[#DFA96A] tabular-nums">
                          {skin.priceDelta === 0
                            ? "Included"
                            : `+${formatEur(skin.priceDelta)}`}
                        </span>
                      </div>
                      {expanded && (
                        <p className="mt-2 max-w-[46ch] text-sm leading-relaxed text-[#F4EFE6]/80">
                          {skin.description}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {!hidden.pricing && (
        <section
          data-act="build"
          className={`relative w-full ${
            isMobile ? "py-12 px-4" : isTablet ? "py-20 px-8" : "py-24 px-10"
          }`}
        >
          <div
            className={`mx-auto max-w-[1240px] rounded-[32px] ${
              isMobile ? "p-5" : isTablet ? "p-8" : "p-10"
            }`}
            style={{ backgroundColor: pal.surface }}
          >
            <div
              className={
                isMobile || isTablet
                  ? "flex flex-col gap-8"
                  : "grid grid-cols-12 gap-10 items-start"
              }
            >
              <div className={isMobile || isTablet ? "w-full" : "col-span-7 sticky top-24"}>
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[24px]">
                  <img
                    src={configNight ? activeCladding.duskImg : activeCladding.dayImg}
                    alt={`Configured ${studioName} cabin in ${activeCladding.name}`}
                    className="h-full w-full object-cover transition-all duration-500"
                  />

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(to top, rgba(12,11,9,0.75) 0%, rgba(12,11,9,0) 45%)",
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => setConfigNight((v) => !v)}
                    className="tl-focus-ring absolute top-4 right-4 inline-flex min-h-[38px] items-center gap-2 rounded-full px-4 text-xs font-medium cursor-pointer"
                    style={{
                      backgroundColor: "rgba(16,15,13,0.68)",
                      backdropFilter: "blur(14px)",
                      color: "#F4EFE6",
                    }}
                  >
                    {configNight ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                    <span>{configNight ? "View in morning sun" : "View with stove fire"}</span>
                  </button>

                  <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {[
                        withTerrace ? "40.4 m² with deck" : "28.4 m² cabin",
                        `${totalMassKg.toLocaleString("en-US")} kg crane lift`,
                        `${pileCount} ground screws`,
                      ].map((chip) => (
                        <span
                          key={chip}
                          className="rounded-full px-3.5 py-1.5 text-xs font-medium tabular-nums text-[#F4EFE6]"
                          style={{
                            backgroundColor: "rgba(16,15,13,0.68)",
                            backdropFilter: "blur(14px)",
                          }}
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-baseline justify-between gap-4 px-1">
                  <div>
                    <div className="text-xs" style={{ color: pal.muted }}>
                      Turnkey factory build &amp; screw-pile placement
                    </div>
                    <div
                      className="mt-1 text-3xl sm:text-4xl font-medium tracking-[-0.03em] tabular-nums"
                      style={{ fontFamily: FONT.display }}
                    >
                      {formatEur(totalEur)}
                    </div>
                  </div>
                  <div className="text-right text-xs" style={{ color: pal.muted }}>
                    <div>15% refundable slot deposit</div>
                    <div className="mt-0.5 text-sm font-semibold tabular-nums" style={{ color: pal.text }}>
                      {formatEur(depositEur)} due today
                    </div>
                  </div>
                </div>
              </div>

              <div className={isMobile || isTablet ? "w-full" : "col-span-5"}>
                <h2
                  className="font-normal tracking-[-0.03em]"
                  style={{
                    fontFamily: FONT.display,
                    fontSize: isMobile ? "1.95rem" : "2.45rem",
                    lineHeight: 1.06,
                  }}
                >
                  Shape your cabin.
                </h2>

                <div className="mt-6">
                  <div className="text-xs font-medium" style={{ color: pal.muted }}>
                    Exterior timber or zinc
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {CLADDINGS.map((skin) => {
                      const selected = skin.id === claddingId;
                      return (
                        <button
                          key={skin.id}
                          type="button"
                          onClick={() => setCladdingId(skin.id)}
                          className="tl-focus-ring flex min-h-[46px] items-center gap-2.5 rounded-full pl-2 pr-4 text-xs font-medium cursor-pointer transition-colors"
                          style={{
                            backgroundColor: selected ? pal.pillBg : pal.surfaceHigh,
                            color: selected ? pal.pillInk : pal.text,
                          }}
                        >
                          <img
                            src={skin.macroImg}
                            alt=""
                            aria-hidden="true"
                            className="h-7 w-7 rounded-full object-cover"
                          />
                          <span>{skin.shortName}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6">
                  <div className="text-xs font-medium" style={{ color: pal.muted }}>
                    Interior architecture
                  </div>
                  <div className="mt-2.5 flex flex-col gap-2.5">
                    {INTERIOR_PROGRAMS.map((prog) => {
                      const selected = prog.id === interiorId;
                      return (
                        <button
                          key={prog.id}
                          type="button"
                          onClick={() => setInteriorId(prog.id)}
                          className="tl-focus-ring relative overflow-hidden rounded-2xl p-4 text-left cursor-pointer transition-colors"
                          style={{
                            backgroundColor: selected ? pal.surfaceHigh : pal.bg,
                          }}
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <span
                              className="text-base font-medium"
                              style={{
                                fontFamily: FONT.display,
                                color: selected ? pal.accent : pal.text,
                              }}
                            >
                              {prog.name}
                            </span>
                            <span className="text-xs font-semibold tabular-nums">
                              {formatEur(prog.price)}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed" style={{ color: pal.muted }}>
                            {prog.tagline}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6">
                  <div className="text-xs font-medium" style={{ color: pal.muted }}>
                    Site additions
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {[
                      {
                        label: "+12 m² Larch Deck",
                        cost: 6900,
                        on: withTerrace,
                        toggle: () => setWithTerrace((v) => !v),
                      },
                      {
                        label: "Roof Solar + 10 kWh Battery",
                        cost: 9400,
                        on: withSolar,
                        toggle: () => setWithSolar((v) => !v),
                      },
                      {
                        label: "Alpine Snow Roof",
                        cost: 3800,
                        on: withAlpineRoof,
                        toggle: () => setWithAlpineRoof((v) => !v),
                      },
                    ].map((chip) => (
                      <button
                        key={chip.label}
                        type="button"
                        aria-pressed={chip.on}
                        onClick={chip.toggle}
                        className="tl-focus-ring inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 text-xs font-medium cursor-pointer transition-colors"
                        style={{
                          backgroundColor: chip.on ? pal.pillBg : pal.bg,
                          color: chip.on ? pal.pillInk : pal.text,
                        }}
                      >
                        <span>{chip.label}</span>
                        <span className="opacity-65 tabular-nums">+{formatEur(chip.cost)}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-7 pt-6" style={{ borderTop: `1px solid ${pal.surfaceHigh}` }}>
                  <AnimatePresence mode="wait" initial={false}>
                    {reservedPass ? (
                      <motion.div
                        key="reserved"
                        initial={reduce ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="rounded-2xl p-5"
                        style={{ backgroundColor: pal.bg }}
                      >
                        <div className="text-xs font-medium" style={{ color: pal.accent }}>
                          Allocated build pass — {reservedPass}
                        </div>
                        <h3
                          className="mt-1 text-xl font-medium"
                          style={{ fontFamily: FONT.display }}
                        >
                          Reserved for {clientName.trim()}.
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed" style={{ color: pal.muted }}>
                          {activeCladding.name} with {activeInterior.name.toLowerCase()} on{" "}
                          {pileCount} helical ground screws.
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={handleCopySpec}
                            className="tl-focus-ring inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full px-5 text-xs font-semibold cursor-pointer"
                            style={{ backgroundColor: pal.pillBg, color: pal.pillInk }}
                          >
                            {copiedPass ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                            <span>{copiedPass ? "Copied summary" : "Copy build summary"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setReservedPass(null)}
                            className="tl-focus-ring min-h-[44px] rounded-full px-4 text-xs font-medium cursor-pointer"
                            style={{ backgroundColor: pal.surfaceHigh, color: pal.text }}
                          >
                            Modify
                          </button>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.form
                        key="reserve-form"
                        onSubmit={handleReserve}
                        noValidate
                        className="space-y-3.5"
                      >
                        <div className="flex gap-1.5 rounded-full p-1" style={{ backgroundColor: pal.bg }}>
                          {SEASONS.map((s) => {
                            const active = s.id === seasonSlot;
                            return (
                              <button
                                key={s.id}
                                type="button"
                                onClick={() => setSeasonSlot(s.id)}
                                className="tl-focus-ring flex-1 min-h-[38px] rounded-full text-xs font-medium cursor-pointer transition-colors"
                                style={{
                                  backgroundColor: active ? pal.surfaceHigh : "transparent",
                                  color: pal.text,
                                }}
                              >
                                {isMobile ? s.label.split(" ")[0] : s.label}
                              </button>
                            );
                          })}
                        </div>

                        <div>
                          <label htmlFor={clientInputId} className="sr-only">
                            Your name or architectural studio
                          </label>
                          <input
                            id={clientInputId}
                            type="text"
                            placeholder="Your name or studio (e.g. Lindqvist)"
                            value={clientName}
                            onChange={(e) => {
                              setClientName(e.target.value);
                              if (nameError) setNameError(false);
                            }}
                            className="tl-focus-ring h-12 w-full rounded-full px-5 text-sm"
                            style={{
                              backgroundColor: pal.bg,
                              color: pal.text,
                              boxShadow: nameError ? `inset 0 0 0 1.5px ${pal.accent}` : undefined,
                            }}
                          />
                          {nameError && (
                            <p className="mt-1.5 pl-4 text-xs" style={{ color: pal.accent }}>
                              Enter a name or practice to hold your production window.
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="submit"
                            className="tl-focus-ring inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold cursor-pointer transition-transform active:scale-[0.985]"
                            style={{
                              backgroundColor: pal.pillBg,
                              color: pal.pillInk,
                            }}
                          >
                            <span>Reserve build slot</span>
                            <ArrowRight className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            onClick={handleCopySpec}
                            aria-label="Copy configured specification"
                            className="tl-focus-ring inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full px-4 text-xs font-medium cursor-pointer"
                            style={{
                              backgroundColor: pal.bg,
                              color: pal.text,
                            }}
                          >
                            {copiedPass ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                            <span>{copiedPass ? "Copied" : "Copy"}</span>
                          </button>
                        </div>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {!hidden.footer && (
        <footer className="w-full py-10">
          <div
            className={`mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4 ${
              isMobile ? "px-5" : "px-10"
            } text-xs`}
            style={{ color: pal.muted }}
          >
            <div className="flex items-center gap-3">
              <span
                className="text-sm font-medium"
                style={{ fontFamily: FONT.display, color: pal.text }}
              >
                {studioName}
              </span>
              <span>Cross-laminated spruce dwellings</span>
            </div>
            <button
              type="button"
              onClick={() => scrollToStage("top")}
              className="tl-focus-ring rounded-full px-3.5 py-1.5 cursor-pointer transition-colors"
              style={{ backgroundColor: pal.surface, color: pal.text }}
            >
              Back to forest
            </button>
          </div>
        </footer>
      )}
    </div>
  );
}
