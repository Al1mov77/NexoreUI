"use client";

import React, { useEffect, useRef } from "react";

interface WinterSnowfallProps {
  active: boolean;
  subtle?: boolean;
  theme?: string;
}

interface SnowflakeParticle {
  x: number;
  y: number;
  layer: 0 | 1 | 2;
  size: number;
  speedY: number;
  driftBase: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  alpha: number;
  rotation: number;
  rotSpeed: number;
}

const LAYER_CONFIG = [
  {
    weight: 0.42,
    sizeDarkMin: 2.2,
    sizeDarkMax: 3.4,
    sizeLightMin: 6.5,
    sizeLightMax: 9.0,
    speedMin: 18,
    speedMax: 30,
    swayMin: 6,
    swayMax: 12,
    freqMin: 0.35,
    freqMax: 0.7,
    alphaDarkMin: 0.34,
    alphaDarkMax: 0.56,
    alphaLightMin: 0.38,
    alphaLightMax: 0.58,
    windFactor: 0.35,
    scrollFactor: 0.05,
  },
  {
    weight: 0.4,
    sizeDarkMin: 4.2,
    sizeDarkMax: 6.4,
    sizeLightMin: 10.0,
    sizeLightMax: 14.0,
    speedMin: 30,
    speedMax: 46,
    swayMin: 10,
    swayMax: 19,
    freqMin: 0.45,
    freqMax: 0.85,
    alphaDarkMin: 0.52,
    alphaDarkMax: 0.78,
    alphaLightMin: 0.48,
    alphaLightMax: 0.72,
    windFactor: 0.7,
    scrollFactor: 0.11,
  },
  {
    weight: 0.18,
    sizeDarkMin: 7.2,
    sizeDarkMax: 10.6,
    sizeLightMin: 15.0,
    sizeLightMax: 20.5,
    speedMin: 44,
    speedMax: 64,
    swayMin: 14,
    swayMax: 24,
    freqMin: 0.55,
    freqMax: 1.0,
    alphaDarkMin: 0.58,
    alphaDarkMax: 0.86,
    alphaLightMin: 0.54,
    alphaLightMax: 0.78,
    windFactor: 1.1,
    scrollFactor: 0.18,
  },
] as const;

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function isDarkTheme(explicitTheme?: string): boolean {
  if (explicitTheme === "dark") return true;
  if (explicitTheme === "light") return false;
  if (typeof document === "undefined") return true;
  return (
    document.documentElement.classList.contains("dark") ||
    document.documentElement.getAttribute("data-theme") === "dark"
  );
}

function drawCrystalSprite(ctx: CanvasRenderingContext2D, dim: number, layerIdx: number) {
  const c = dim / 2;
  const r = dim * 0.42;

  ctx.save();
  ctx.translate(c, c);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const strokeColor =
    layerIdx === 2
      ? "rgba(105, 146, 192, 0.92)"
      : layerIdx === 1
      ? "rgba(116, 155, 198, 0.9)"
      : "rgba(128, 164, 204, 0.88)";

  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = layerIdx === 2 ? 2.4 : layerIdx === 1 ? 2.5 : 2.8;

  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.stroke();

    if (layerIdx >= 1) {
      const branchPos = -r * 0.62;
      const branchLen = r * 0.28;
      ctx.beginPath();
      ctx.moveTo(-branchLen * 0.75, branchPos - branchLen * 0.65);
      ctx.lineTo(0, branchPos);
      ctx.lineTo(branchLen * 0.75, branchPos - branchLen * 0.65);
      ctx.stroke();
    }

    if (layerIdx === 2) {
      const innerPos = -r * 0.34;
      const innerLen = r * 0.2;
      ctx.beginPath();
      ctx.moveTo(-innerLen * 0.78, innerPos - innerLen * 0.62);
      ctx.lineTo(0, innerPos);
      ctx.lineTo(innerLen * 0.78, innerPos - innerLen * 0.62);
      ctx.stroke();
    }

    ctx.restore();
  }

  ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
  ctx.beginPath();
  ctx.arc(0, 0, layerIdx === 2 ? 2.6 : 2.0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.restore();
}

function createFlakeSprites(dark: boolean): [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement] {
  const sprites = [0, 1, 2].map((layerIdx) => {
    const dim = dark
      ? layerIdx === 2 ? 40 : layerIdx === 1 ? 28 : 20
      : layerIdx === 2 ? 64 : layerIdx === 1 ? 48 : 36;
    const offscreen = document.createElement("canvas");
    offscreen.width = dim;
    offscreen.height = dim;
    const ctx = offscreen.getContext("2d");
    if (!ctx) return offscreen;

    if (dark) {
      const half = dim / 2;
      const grad = ctx.createRadialGradient(half, half, 0, half, half, half);

      if (layerIdx === 0) {
        grad.addColorStop(0, "rgba(255, 255, 255, 1)");
        grad.addColorStop(0.45, "rgba(241, 245, 249, 0.92)");
        grad.addColorStop(0.75, "rgba(226, 232, 240, 0.35)");
        grad.addColorStop(1, "rgba(226, 232, 240, 0)");
      } else if (layerIdx === 1) {
        grad.addColorStop(0, "rgba(255, 255, 255, 1)");
        grad.addColorStop(0.42, "rgba(248, 250, 252, 0.9)");
        grad.addColorStop(0.72, "rgba(226, 232, 240, 0.38)");
        grad.addColorStop(1, "rgba(203, 213, 225, 0)");
      } else {
        grad.addColorStop(0, "rgba(255, 255, 255, 0.96)");
        grad.addColorStop(0.36, "rgba(241, 245, 249, 0.72)");
        grad.addColorStop(0.68, "rgba(226, 232, 240, 0.24)");
        grad.addColorStop(1, "rgba(203, 213, 225, 0)");
      }

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, dim, dim);
    } else {
      drawCrystalSprite(ctx, dim, layerIdx);
    }

    return offscreen;
  });

  return [sprites[0], sprites[1], sprites[2]];
}

function pickLayer(): 0 | 1 | 2 {
  const r = Math.random();
  if (r < LAYER_CONFIG[0].weight) return 0;
  if (r < LAYER_CONFIG[0].weight + LAYER_CONFIG[1].weight) return 1;
  return 2;
}

function createParticle(width: number, height: number, dark: boolean, randomY: boolean): SnowflakeParticle {
  const layer = pickLayer();
  const cfg = LAYER_CONFIG[layer];
  const size = dark
    ? rand(cfg.sizeDarkMin, cfg.sizeDarkMax)
    : rand(cfg.sizeLightMin, cfg.sizeLightMax);

  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -size * 2 - Math.random() * 24,
    layer,
    size,
    speedY: rand(cfg.speedMin, cfg.speedMax),
    driftBase: rand(-4, 6),
    swayAmp: rand(cfg.swayMin, cfg.swayMax),
    swayFreq: rand(cfg.freqMin, cfg.freqMax),
    phase: Math.random() * Math.PI * 2,
    alpha: dark
      ? rand(cfg.alphaDarkMin, cfg.alphaDarkMax)
      : rand(cfg.alphaLightMin, cfg.alphaLightMax),
    rotation: Math.random() * Math.PI * 2,
    rotSpeed: rand(-0.45, 0.45),
  };
}

function getTargetCount(width: number, height: number, subtle: boolean): number {
  const area = width * height;
  const base = Math.round(area / 14000);
  const clamped = Math.max(32, Math.min(92, base));
  return subtle ? Math.max(20, Math.round(clamped * 0.55)) : clamped;
}

export function WinterSnowfall({ active, subtle = false, theme }: WinterSnowfallProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const subtleRef = useRef(subtle);
  const themeRef = useRef(theme);
  const syncCountRef = useRef<(() => void) | null>(null);
  const refreshThemeRef = useRef<(() => void) | null>(null);
  subtleRef.current = subtle;
  themeRef.current = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    if (!active) {
      const clearTimer = setTimeout(() => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }, 360);
      return () => clearTimeout(clearTimer);
    }

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let dark = isDarkTheme(themeRef.current);
    let sprites = createFlakeSprites(dark);
    let particles: SnowflakeParticle[] = [];

    let mouseTargetWind = 0;
    let mouseWind = 0;
    let lastScrollY = window.scrollY;
    let scrollImpulse = 0;

    let rafId: number | null = null;
    let lastNow = performance.now();
    let elapsed = 0;
    let isPageHidden = document.hidden;
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;

    const syncParticleCount = (initial: boolean) => {
      const target = getTargetCount(width, height, subtleRef.current);
      if (initial) {
        particles = Array.from({ length: target }, () =>
          createParticle(width, height, dark, true)
        );
        return;
      }
      if (particles.length < target) {
        const diff = target - particles.length;
        for (let i = 0; i < diff; i++) {
          particles.push(createParticle(width, height, dark, true));
        }
      } else if (particles.length > target) {
        particles.length = target;
      }
    };
    syncCountRef.current = () => syncParticleCount(false);

    const resize = (initial: boolean) => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      syncParticleCount(initial);
    };

    resize(true);

    const onPointerMove = (e: PointerEvent) => {
      if (width <= 0) return;
      const norm = e.clientX / width - 0.5;
      mouseTargetWind = norm * 22;
    };

    const onPointerLeave = () => {
      mouseTargetWind = 0;
    };

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY;
      lastScrollY = currentY;
      const clamped = Math.max(-45, Math.min(45, delta));
      scrollImpulse = Math.max(-65, Math.min(65, scrollImpulse + clamped * 0.45));
    };

    const onResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resize(false);
      }, 150);
    };

    const refreshTheme = () => {
      const nextDark = isDarkTheme(themeRef.current);
      if (nextDark !== dark) {
        dark = nextDark;
        sprites = createFlakeSprites(dark);
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const cfg = LAYER_CONFIG[p.layer];
          p.size = dark
            ? rand(cfg.sizeDarkMin, cfg.sizeDarkMax)
            : rand(cfg.sizeLightMin, cfg.sizeLightMax);
          p.alpha = dark
            ? rand(cfg.alphaDarkMin, cfg.alphaDarkMax)
            : rand(cfg.alphaLightMin, cfg.alphaLightMax);
        }
      }
    };
    refreshThemeRef.current = refreshTheme;

    const tick = (now: number) => {
      if (isPageHidden) {
        rafId = null;
        return;
      }

      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      elapsed += dt;

      mouseWind += (mouseTargetWind - mouseWind) * Math.min(1, dt * 2.4);
      scrollImpulse *= Math.pow(0.06, dt);

      const ambientWind = Math.sin(elapsed * 0.24) * 7 + Math.cos(elapsed * 0.11) * 4;
      const opacityScale = subtleRef.current ? 0.72 : 1;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const cfg = LAYER_CONFIG[p.layer];

        const sway = Math.sin(elapsed * p.swayFreq + p.phase) * p.swayAmp;
        const vx = p.driftBase + (ambientWind + mouseWind) * cfg.windFactor + sway * 0.45;
        const vy = p.speedY - scrollImpulse * cfg.scrollFactor;

        p.x += vx * dt;
        p.y += vy * dt;

        const margin = p.size * 3 + 12;
        if (p.y > height + margin) {
          p.y = -margin;
          p.x = Math.random() * width;
        } else if (p.y < -margin * 2) {
          p.y = height + margin;
          p.x = Math.random() * width;
        }

        if (p.x > width + margin) {
          p.x = -margin;
        } else if (p.x < -margin) {
          p.x = width + margin;
        }

        let edgeFade = 1;
        if (p.y < 36) {
          edgeFade = Math.max(0, p.y / 36);
        } else if (p.y > height - 42) {
          edgeFade = Math.max(0, (height - p.y) / 42);
        }

        const drawAlpha = p.alpha * edgeFade * opacityScale;
        if (drawAlpha <= 0.008) continue;

        const drawSize = p.size;
        const sprite = sprites[p.layer];
        ctx.globalAlpha = drawAlpha;
        if (dark) {
          ctx.drawImage(sprite, p.x - drawSize * 0.5, p.y - drawSize * 0.5, drawSize, drawSize);
        } else {
          p.rotation += p.rotSpeed * dt;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.drawImage(sprite, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
          ctx.restore();
        }
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    };

    const onVisibilityChange = () => {
      isPageHidden = document.hidden;
      if (!isPageHidden && rafId === null) {
        lastNow = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const themeObserver = new MutationObserver(refreshTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibilityChange);

    lastNow = performance.now();
    rafId = requestAnimationFrame(tick);

    return () => {
      syncCountRef.current = null;
      refreshThemeRef.current = null;
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (resizeTimer) clearTimeout(resizeTimer);
      themeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [active]);

  useEffect(() => {
    if (!active) return;
    syncCountRef.current?.();
  }, [subtle, active]);

  useEffect(() => {
    if (!active) return;
    refreshThemeRef.current?.();
  }, [theme, active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[35] h-full w-full select-none transition-opacity duration-300 ${
        active ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}

export default WinterSnowfall;
