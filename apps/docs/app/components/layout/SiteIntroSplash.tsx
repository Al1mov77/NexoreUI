"use client";

import React, { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export type IntroPhase = "idle" | "waiting" | "playing" | "exiting" | "done";

export const INTRO_STORAGE_KEY = "nexore_intro_seen_v1";

export function isIntroExcludedPath(pathname: string): boolean {
  return (
    pathname.startsWith("/templates/preview") ||
    pathname.startsWith("/nexoremake")
  );
}

interface SiteIntroSplashProps {
  phase: IntroPhase;
  onSkip: () => void;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const EASE_STROKE: [number, number, number, number] = [0.65, 0, 0.2, 1];
const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const EASE_GLIDE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_EXIT: [number, number, number, number] = [0.4, 0, 0.2, 1];

const RIBBON_SPINE_PATH = "M 21 81.5 L 21 19.5 L 63.5 66.5";

const RIGHT_WING_PATH =
  "M 60.5 25.5 C 60.5 23.2 63.3 22.1 64.9 23.9 L 85.4 47.6 C 87.4 49.9 88.5 52.8 88.5 55.9 L 88.5 81.5 A 9.5 9.5 0 0 1 71.95 87.87 L 56.45 72.88 L 60.5 52 Z";

const STAR_PATH =
  "M 82.5 11.5 Q 83.4 20.1 92 21 Q 83.4 21.9 82.5 30.5 Q 81.6 21.9 73 21 Q 81.6 20.1 82.5 11.5 Z";

function getFallbackShift(): number {
  if (typeof window === "undefined") return 142;
  if (window.innerWidth >= 1024) return 142;
  if (window.innerWidth >= 640) return 128;
  return 96;
}

function getGapPx(): number {
  if (typeof window === "undefined") return 24;
  if (window.innerWidth >= 1024) return 24;
  if (window.innerWidth >= 640) return 20;
  return 16;
}

export function SiteIntroSplash({ phase, onSkip }: SiteIntroSplashProps) {
  const uid = useId().replace(/:/g, "");
  const isVisible =
    phase === "waiting" || phase === "playing" || phase === "exiting";
  const isPlayingOrExiting = phase === "playing" || phase === "exiting";
  const isExiting = phase === "exiting";

  const wordmarkRef = useRef<HTMLDivElement | null>(null);
  const [measuredShift, setMeasuredShift] = useState<number | null>(null);

  useIsomorphicLayoutEffect(() => {
    if (!isVisible) {
      setMeasuredShift(null);
      return;
    }

    const el = wordmarkRef.current;
    if (!el) return;
    const wordWidth = el.getBoundingClientRect().width;
    if (wordWidth > 40) {
      setMeasuredShift(Math.round((wordWidth + getGapPx()) / 2));
    }
  }, [phase, isVisible]);

  useEffect(() => {
    if (!isVisible) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onSkip();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isVisible, onSkip]);

  const ribbonGradId = `nx-ribbon-${uid}`;
  const starGradId = `nx-star-${uid}`;
  const foldShadowId = `nx-fold-${uid}`;
  const wingClipId = `nx-wing-clip-${uid}`;
  const wingGradId = `nx-wing-${uid}`;

  const initialShift = measuredShift ?? getFallbackShift();

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="nexore-site-intro"
          role="presentation"
          aria-hidden="true"
          onClick={onSkip}
          initial={{ opacity: 1 }}
          animate={{ opacity: isExiting ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: 0.44,
            delay: isExiting ? 0.06 : 0,
            ease: EASE_EXIT,
          }}
          className={`fixed inset-0 z-[9999] flex items-center justify-center bg-background px-6 select-none overflow-hidden ${
            isExiting ? "pointer-events-none" : "cursor-pointer"
          }`}
        >
          <motion.div
            initial={{ y: 0, opacity: 1 }}
            animate={
              isExiting
                ? { y: -14, opacity: 0 }
                : { y: 0, opacity: 1 }
            }
            transition={{
              duration: 0.34,
              ease: EASE_EXIT,
            }}
            className="relative inline-flex items-center gap-4 sm:gap-5 lg:gap-6 will-change-transform"
          >
            {isPlayingOrExiting ? (
              <motion.div
                key="nx-brand-tile"
                initial={{
                  x: initialShift,
                  y: 8,
                  opacity: 0,
                  scale: 0.92,
                }}
                animate={{
                  x: 0,
                  y: 0,
                  opacity: 1,
                  scale: 1,
                }}
                transition={{
                  opacity: { duration: 0.34, delay: 0, ease: EASE_EXPO },
                  y: { duration: 0.44, delay: 0, ease: EASE_EXPO },
                  scale: { duration: 0.44, delay: 0, ease: EASE_EXPO },
                  x: { duration: 0.66, delay: 1.12, ease: EASE_GLIDE },
                }}
                className="relative z-20 flex h-[74px] w-[74px] sm:h-[94px] sm:w-[94px] lg:h-[104px] lg:w-[104px] shrink-0 items-center justify-center rounded-[20px] sm:rounded-[24px] lg:rounded-[27px] border border-black/15 dark:border-white/[0.11] shadow-[0_18px_42px_-14px_rgba(9,9,11,0.3),0_4px_12px_-4px_rgba(9,9,11,0.14)] dark:shadow-[0_22px_48px_-14px_rgba(0,0,0,0.85)] overflow-hidden will-change-transform"
                style={{
                  background:
                    "radial-gradient(circle at 92% 8%, rgba(124, 58, 237, 0.44) 0%, rgba(76, 29, 149, 0.15) 38%, transparent 68%), linear-gradient(180deg, #0E0C18 0%, #06060B 100%)",
                }}
              >
                <div className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/[0.1]" />

                <svg
                  viewBox="0 0 100 100"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="relative z-10 h-[72%] w-[72%] overflow-visible"
                >
                  <defs>
                    <radialGradient
                      id={ribbonGradId}
                      cx="20"
                      cy="14"
                      r="76"
                      fx="20"
                      fy="14"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#EC82FF" />
                      <stop offset="36%" stopColor="#9333EA" />
                      <stop offset="72%" stopColor="#6D28D9" />
                      <stop offset="100%" stopColor="#4338CA" />
                    </radialGradient>

                    <linearGradient
                      id={wingGradId}
                      x1="60"
                      y1="24"
                      x2="88"
                      y2="92"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#FFFFFF" />
                      <stop offset="68%" stopColor="#F3EEFF" />
                      <stop offset="100%" stopColor="#DDD6FE" />
                    </linearGradient>

                    <linearGradient
                      id={foldShadowId}
                      x1="56"
                      y1="62"
                      x2="78"
                      y2="84"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#4C1D95" stopOpacity="0.54" />
                      <stop offset="55%" stopColor="#6D28D9" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#6D28D9" stopOpacity="0" />
                    </linearGradient>

                    <linearGradient
                      id={starGradId}
                      x1="74"
                      y1="12"
                      x2="91"
                      y2="30"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#E879F9" />
                      <stop offset="52%" stopColor="#A855F7" />
                      <stop offset="100%" stopColor="#6D28D9" />
                    </linearGradient>

                    <clipPath id={wingClipId}>
                      <path d={RIGHT_WING_PATH} />
                    </clipPath>
                  </defs>

                  <g clipPath={`url(#${wingClipId})`}>
                    <motion.g
                      initial={{ x: -44, y: -10, opacity: 0 }}
                      animate={{ x: 0, y: 0, opacity: 1 }}
                      transition={{
                        x: { duration: 0.54, delay: 0.42, ease: EASE_EXPO },
                        y: { duration: 0.54, delay: 0.42, ease: EASE_EXPO },
                        opacity: { duration: 0.04, delay: 0.42, ease: "linear" },
                      }}
                    >
                      <path d={RIGHT_WING_PATH} fill={`url(#${wingGradId})`} />
                      <motion.path
                        d="M 55 72 L 71 58.5 L 82 78.5 L 70 91 Z"
                        fill={`url(#${foldShadowId})`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{
                          duration: 0.34,
                          delay: 0.58,
                          ease: EASE_EXPO,
                        }}
                      />
                    </motion.g>
                  </g>

                  <motion.path
                    d={RIBBON_SPINE_PATH}
                    stroke={`url(#${ribbonGradId})`}
                    strokeWidth="19"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                    initial={{ pathLength: 0.001, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{
                      pathLength: {
                        duration: 0.6,
                        delay: 0.12,
                        ease: EASE_STROKE,
                      },
                      opacity: {
                        duration: 0.05,
                        delay: 0.12,
                        ease: "linear",
                      },
                    }}
                  />

                  <motion.path
                    d={STAR_PATH}
                    fill={`url(#${starGradId})`}
                    initial={{ opacity: 0, x: -9, y: 9, scale: 0.3, rotate: -90 }}
                    animate={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
                    transition={{
                      duration: 0.42,
                      delay: 0.72,
                      ease: EASE_EXPO,
                    }}
                    style={{ transformOrigin: "82.5px 21px" }}
                  />
                </svg>
              </motion.div>
            ) : (
              <div className="h-[74px] w-[74px] sm:h-[94px] sm:w-[94px] lg:h-[104px] lg:w-[104px] shrink-0 opacity-0" />
            )}

            <div
              ref={wordmarkRef}
              className={`relative z-10 flex flex-col justify-center pr-1 text-left overflow-hidden ${
                isPlayingOrExiting ? "" : "opacity-0"
              }`}
            >
              {isPlayingOrExiting ? (
                <motion.div
                  key="nx-wordmark-reveal"
                  initial={{
                    clipPath: "inset(0% 100% 0% 0%)",
                    x: -24,
                    opacity: 0,
                  }}
                  animate={{
                    clipPath: "inset(0% 0% 0% 0%)",
                    x: 0,
                    opacity: 1,
                  }}
                  transition={{
                    clipPath: { duration: 0.64, delay: 1.18, ease: EASE_GLIDE },
                    x: { duration: 0.64, delay: 1.18, ease: EASE_GLIDE },
                    opacity: { duration: 0.18, delay: 1.18, ease: "linear" },
                  }}
                  className="flex flex-col will-change-transform"
                >
                  <div className="flex items-center gap-2 sm:gap-2.5 lg:gap-3 whitespace-nowrap">
                    <span className="text-[28px] sm:text-[40px] lg:text-[46px] font-bold tracking-[-0.045em] leading-[0.96] text-foreground">
                      Nexore
                      <span className="text-[#7C3AED] dark:text-[#A855F7]">
                        UI
                      </span>
                    </span>
                    <motion.span
                      initial={{ opacity: 0, scale: 0.86, x: -6 }}
                      animate={{ opacity: 1, scale: 1, x: 0 }}
                      transition={{
                        duration: 0.36,
                        delay: 1.48,
                        ease: EASE_EXPO,
                      }}
                      className="inline-flex items-center rounded-full bg-foreground text-background px-2 sm:px-2.5 py-0.5 text-[10px] sm:text-[11px] lg:text-[12px] font-mono font-bold tracking-tight leading-none"
                    >
                      2.0
                    </motion.span>
                  </div>

                  <motion.div
                    initial={{ scaleX: 0, opacity: 0 }}
                    animate={{ scaleX: 1, opacity: 1 }}
                    transition={{
                      duration: 0.5,
                      delay: 1.38,
                      ease: EASE_EXPO,
                    }}
                    className="my-2 sm:my-2.5 h-px w-full origin-left bg-border/80"
                  />

                  <div className="overflow-hidden">
                    <motion.p
                      initial={{ y: "115%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      transition={{
                        duration: 0.44,
                        delay: 1.48,
                        ease: EASE_EXPO,
                      }}
                      className="text-[12px] sm:text-[14px] lg:text-[15px] font-normal tracking-[-0.01em] text-muted-foreground whitespace-nowrap leading-none"
                    >
                      Components &amp; Templates
                    </motion.p>
                  </div>
                </motion.div>
              ) : (
                <div className="flex flex-col">
                  <div className="flex items-center gap-2 sm:gap-2.5 lg:gap-3 whitespace-nowrap">
                    <span className="text-[28px] sm:text-[40px] lg:text-[46px] font-bold tracking-[-0.045em] leading-[0.96]">
                      NexoreUI
                    </span>
                    <span className="inline-flex items-center rounded-full px-2 sm:px-2.5 py-0.5 text-[10px] sm:text-[11px] lg:text-[12px] font-mono font-bold tracking-tight leading-none">
                      2.0
                    </span>
                  </div>
                  <div className="my-2 sm:my-2.5 h-px w-full" />
                  <p className="text-[12px] sm:text-[14px] lg:text-[15px] font-normal tracking-[-0.01em] whitespace-nowrap leading-none">
                    Components &amp; Templates
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
