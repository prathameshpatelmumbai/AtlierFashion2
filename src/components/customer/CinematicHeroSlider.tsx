"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { ArrowRight } from "lucide-react";
import { useStudio } from "@/context/StudioContext";

const BASE_PATH =
  process.env.NEXT_PUBLIC_BASE_PATH ??
  (process.env.NODE_ENV === "production" ? "/AtlierFashion2" : "");
const asset = (path: string) => `${BASE_PATH}${path}`;

export interface CinematicHeroSlide {
  id: string;
  badge: string;
  titleLine1: string;
  titleLine2: string; // Rendered in elegant italic serif
  description: string;
  ctaText: string;
  ctaAction: "signature" | "catalog" | "custom-orders" | "uvibe";
  image: string;
  alt: string;
}

export const CINEMATIC_HERO_SLIDES: CinematicHeroSlide[] = [
  {
    id: "slide-1",
    badge: "TIMELESS FASHION",
    titleLine1: "Redefine",
    titleLine2: "Your Style.",
    description:
      "Step into elegance with STYTELL's curated collection of distinctive designer creations and timeless luxury.",
    ctaText: "EXPLORE COLLECTIONS",
    ctaAction: "signature",
    image: "/images/hero/slide-1-couture-tailoring.jpg",
    alt: "STYTELL Timeless Fashion - Sculpted Ivory Couture Duo Against Sunlit Limestone",
  },
  {
    id: "slide-2",
    badge: "EXCLUSIVE CURATION",
    titleLine1: "Curated",
    titleLine2: "With You.",
    description:
      "Uncover exceptional designs, artistic inspirations and limited atelier creations made to leave an impression.",
    ctaText: "EXPLORE COLLECTIONS",
    ctaAction: "catalog",
    image: "/images/hero/slide-2-exclusive-curation.jpg",
    alt: "STYTELL Exclusive Curation - Rose Couture Atelier Table & Beadwork",
  },
  {
    id: "slide-3",
    badge: "BESPOKE COMMISSIONS",
    titleLine1: "Your Vision,",
    titleLine2: "Our Craft.",
    description:
      "Describe your dream outfit, connect with master couturiers, and bring personalized bespoke commissions to life.",
    ctaText: "COMMISSION BESPOKE",
    ctaAction: "custom-orders",
    image: "/images/hero/slide-3-bespoke-atelier.jpg",
    alt: "STYTELL Bespoke Commissions - Brass Couture Rack & Sunlit Studio",
  },
  {
    id: "slide-4",
    badge: "AI NEURAL SYNTHESIS",
    titleLine1: "Dream It,",
    titleLine2: "Wear It.",
    description:
      "Describe your dream look in natural words. Let Uvibe's neural AI studio bring your fashion vision to reality.",
    ctaText: "EXPERIENCE UVIBE",
    ctaAction: "uvibe",
    image: "/images/hero/slide-4-neural-synthesis.jpg",
    alt: "STYTELL UVIBE - Crimson Silk Drape & Holographic AI Pattern Studio",
  },
];

const SLIDE_DURATION = 7000; // 7 seconds per slide as requested

interface CinematicHeroSliderProps {
  onOpenLookbook?: () => void;
}

export default function CinematicHeroSlider({
  onOpenLookbook,
}: CinematicHeroSliderProps) {
  const { setCustomerSection, setHeroSlideIndex } = useStudio();
  const [slideState, setSlideState] = useState<{
    currentIndex: number;
    prevIndex: number | null;
    transitionTick: number;
  }>({ currentIndex: 0, prevIndex: null, transitionTick: 0 });
  const { currentIndex, prevIndex, transitionTick } = slideState;
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    setHeroSlideIndex(currentIndex);
    return () => setHeroSlideIndex(0);
  }, [currentIndex, setHeroSlideIndex]);

  const advanceToIndex = useCallback((nextIdx: number) => {
    setSlideState((prev) => {
      if (prev.currentIndex === nextIdx) return prev;
      return {
        currentIndex: nextIdx,
        prevIndex: prev.currentIndex,
        transitionTick: prev.transitionTick + 1,
      };
    });
  }, []);

  // Navigate to next / previous
  const goToNext = useCallback(() => {
    setSlideState((prev) => ({
      currentIndex: (prev.currentIndex + 1) % CINEMATIC_HERO_SLIDES.length,
      prevIndex: prev.currentIndex,
      transitionTick: prev.transitionTick + 1,
    }));
  }, []);

  const goToPrev = useCallback(() => {
    setSlideState((prev) => ({
      currentIndex: (prev.currentIndex - 1 + CINEMATIC_HERO_SLIDES.length) % CINEMATIC_HERO_SLIDES.length,
      prevIndex: prev.currentIndex,
      transitionTick: prev.transitionTick + 1,
    }));
  }, []);

  const selectIndex = (index: number) => {
    advanceToIndex(index);
  };

  // Rock-solid 7-second slide timer - always auto-transitions every 7000ms
  useEffect(() => {
    const timer = setTimeout(() => {
      goToNext();
    }, SLIDE_DURATION);

    return () => clearTimeout(timer);
  }, [currentIndex, goToNext]);

  // Handle keyboard arrow navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goToNext();
      if (e.key === "ArrowLeft") goToPrev();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goToNext, goToPrev]);

  // Touch Swipe handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const diff = touchStartXRef.current - e.changedTouches[0].clientX;
    if (diff > 50) goToNext();
    else if (diff < -50) goToPrev();
    touchStartXRef.current = null;
  };

  // CTA button click handler
  const handleCta = (action: string) => {
    if (action === "signature") {
      const el = document.getElementById("signature-collections");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      } else {
        setCustomerSection("catalog");
      }
    } else if (action === "catalog") {
      setCustomerSection("catalog");
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      }
    } else if (action === "custom-orders") {
      setCustomerSection("custom-orders");
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      }
    } else if (action === "uvibe") {
      setCustomerSection("uvibe");
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      }
    }
  };

  const tickSuffix = transitionTick % 2 === 0 ? "A" : "B";
  const hasTransitioned = transitionTick > 0;

  return (
    <section
      aria-label="STYTELL Cinematic Haute Couture Hero Showcase"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={`relative w-full overflow-hidden ${
        currentIndex === 0
          ? "bg-[#BBAE9E]"
          : currentIndex === 1
          ? "bg-[#3A1E22]"
          : currentIndex === 3
          ? "bg-[#14070B]"
          : "bg-[#1F1610]"
      } select-none min-h-[590px] sm:min-h-[640px] md:min-h-[680px] lg:min-h-[750px] xl:min-h-[810px] flex items-center`}
      style={{
        backgroundColor:
          currentIndex === 0
            ? "#BBAE9E"
            : currentIndex === 1
            ? "#3A1E22"
            : currentIndex === 3
            ? "#14070B"
            : "#1F1610",
      }}
    >
      <style>{`
        @keyframes heroSlideProgress {
          0% { width: 0%; }
          100% { width: 100%; }
        }
        @keyframes heroTrainEnterA {
          0% { transform: translate3d(-100%, 0, 0) scale(1.04); opacity: 0.92; }
          72% { transform: translate3d(0.6%, 0, 0) scale(1); opacity: 1; }
          100% { transform: translate3d(0%, 0, 0) scale(1); opacity: 1; }
        }
        @keyframes heroTrainEnterB {
          0% { transform: translate3d(-100%, 0, 0) scale(1.04); opacity: 0.92; }
          72% { transform: translate3d(0.6%, 0, 0) scale(1); opacity: 1; }
          100% { transform: translate3d(0%, 0, 0) scale(1); opacity: 1; }
        }
        @keyframes heroTrainExitA {
          0% { transform: translate3d(0%, 0, 0) scale(1); opacity: 1; }
          100% { transform: translate3d(100%, 0, 0) scale(0.98); opacity: 0.72; }
        }
        @keyframes heroTrainExitB {
          0% { transform: translate3d(0%, 0, 0) scale(1); opacity: 1; }
          100% { transform: translate3d(100%, 0, 0) scale(0.98); opacity: 0.72; }
        }
        @keyframes heroCarPopA {
          0% { opacity: 0; transform: translate3d(-44px, 24px, 0) scale(0.92); }
          68% { opacity: 1; transform: translate3d(4px, -3px, 0) scale(1.015); }
          100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
        }
        @keyframes heroCarPopB {
          0% { opacity: 0; transform: translate3d(-44px, 24px, 0) scale(0.92); }
          68% { opacity: 1; transform: translate3d(4px, -3px, 0) scale(1.015); }
          100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
        }
        @keyframes heroCarExitA {
          0% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
          100% { opacity: 0; transform: translate3d(72px, 0, 0) scale(0.97); }
        }
        @keyframes heroCarExitB {
          0% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
          100% { opacity: 0; transform: translate3d(72px, 0, 0) scale(0.97); }
        }
      `}</style>
      {/* 1. CINEMATIC BACKGROUND SLIDES (Left-to-Right Train Transition Across All 4 Slides) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {CINEMATIC_HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === currentIndex;
          const isExiting = hasTransitioned && idx === prevIndex;
          const bgAnim = isActive && hasTransitioned
            ? `heroTrainEnter${tickSuffix} 0.72s cubic-bezier(0.22, 1, 0.36, 1) forwards`
            : isExiting
            ? `heroTrainExit${tickSuffix} 0.72s cubic-bezier(0.22, 1, 0.36, 1) forwards`
            : undefined;

          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className="absolute inset-0 w-full h-full will-change-[transform,opacity]"
              style={{
                opacity: isActive || isExiting ? 1 : 0,
                transform: isActive ? "translate3d(0%, 0, 0)" : "translate3d(-100%, 0, 0)",
                animation: bgAnim,
                zIndex: isActive ? 10 : isExiting ? 5 : 0,
              }}
            >
              <img
                src={asset(slide.image)}
                alt={slide.alt}
                loading={idx <= 1 ? "eager" : "lazy"}
                className={`w-full h-full object-cover transform scale-100 will-change-transform ${
                  idx === 0
                    ? "object-[79%_bottom] lg:object-right-bottom"
                    : idx === 1
                    ? "object-[72%_center] md:object-center"
                    : idx === 2
                    ? "object-[76%_center] md:object-center"
                    : "object-[74%_center] md:object-center"
                }`}
              />

              {/* Seamless Studio Gradient Overlay tailored per slide palette */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    idx === 0
                      ? "linear-gradient(to top, rgba(43, 27, 20, 0.14) 0%, transparent 16%)"
                      : idx === 1
                      ? "linear-gradient(to right, rgba(38, 15, 19, 0.68) 0%, rgba(38, 15, 19, 0.38) 38%, rgba(38, 15, 19, 0.10) 58%, transparent 74%), linear-gradient(to top, rgba(38, 15, 19, 0.66) 0%, rgba(38, 15, 19, 0.25) 14%, transparent 28%), linear-gradient(to bottom, rgba(38, 15, 19, 0.44) 0%, transparent 16%)"
                      : idx === 2
                      ? "linear-gradient(to right, rgba(22, 14, 10, 0.56) 0%, rgba(22, 14, 10, 0.28) 36%, rgba(22, 14, 10, 0.06) 58%, transparent 74%), linear-gradient(to top, rgba(22, 14, 10, 0.58) 0%, transparent 24%), linear-gradient(to bottom, rgba(22, 14, 10, 0.38) 0%, transparent 15%)"
                      : "linear-gradient(to right, rgba(16, 6, 9, 0.50) 0%, rgba(16, 6, 9, 0.24) 36%, rgba(16, 6, 9, 0.05) 56%, transparent 72%), linear-gradient(to top, rgba(16, 6, 9, 0.52) 0%, transparent 24%), linear-gradient(to bottom, rgba(16, 6, 9, 0.36) 0%, transparent 15%)",
                }}
              />
            </div>
          );
        })}
      </div>

      {/* 1B. SLIDE 1 BEHIND-MODEL MONUMENTAL WORDMARK LAYER (z-[12] synced with Slide 1 train rail) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-[12] flex items-center will-change-[transform,opacity]"
        style={{
          opacity: currentIndex === 0 || (hasTransitioned && prevIndex === 0) ? 1 : 0,
          transform: currentIndex === 0 ? "translate3d(0%, 0, 0)" : "translate3d(-100%, 0, 0)",
          animation:
            currentIndex === 0 && hasTransitioned
              ? `heroTrainEnter${tickSuffix} 0.72s cubic-bezier(0.22, 1, 0.36, 1) forwards`
              : hasTransitioned && prevIndex === 0
              ? `heroTrainExit${tickSuffix} 0.72s cubic-bezier(0.22, 1, 0.36, 1) forwards`
              : undefined,
        }}
      >
        <div className="max-w-[1360px] w-full mx-auto px-6 sm:px-10 lg:px-14 pt-36 sm:pt-28 md:pt-16 pb-20 sm:pb-24 flex flex-col justify-between min-h-[560px] sm:min-h-[600px] lg:min-h-[680px]">
          <div className="w-full pt-2 sm:pt-6 md:pt-8">
            {/* Invisible spacer matching exact calligraphy eyebrow height + gap */}
            <div className="flex items-center gap-4 sm:gap-5 mb-2.5 sm:mb-3.5 invisible">
              <span className="w-14 sm:w-24 md:w-28 h-[1.5px] shrink-0" />
              <span
                className="text-2xl sm:text-4xl md:text-[46px] lg:text-[52px] leading-none"
                style={{ fontFamily: "var(--font-alex-brush), 'Alex Brush', cursive" }}
              >
                Where Art meets Attire...
              </span>
            </div>

            {/* Monumental Translucent Display Wordmark passing cleanly behind the ivory couture silhouettes */}
            <div
              className="font-semibold uppercase leading-[0.86] tracking-[0.015em] text-[#4B3629]/[0.24] select-none"
              style={{
                fontFamily: "var(--font-playfair), 'Playfair Display', Georgia, serif",
                fontSize: "clamp(60px, 15.8vw, 238px)",
              }}
            >
              STYTELL
            </div>
          </div>
          <div className="h-10" />
        </div>
      </div>

      {/* 1C. SLIDE 1 FOREGROUND MODEL CUTOUT LAYER (z-[16] synced with Slide 1 train rail) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none overflow-hidden z-[16] will-change-[transform,opacity]"
        style={{
          opacity: currentIndex === 0 || (hasTransitioned && prevIndex === 0) ? 1 : 0,
          transform: currentIndex === 0 ? "translate3d(0%, 0, 0)" : "translate3d(-100%, 0, 0)",
          animation:
            currentIndex === 0 && hasTransitioned
              ? `heroTrainEnter${tickSuffix} 0.72s cubic-bezier(0.22, 1, 0.36, 1) forwards`
              : hasTransitioned && prevIndex === 0
              ? `heroTrainExit${tickSuffix} 0.72s cubic-bezier(0.22, 1, 0.36, 1) forwards`
              : undefined,
        }}
      >
        <img
          src={asset("/images/hero/slide-1-subject-cutout.png")}
          alt=""
          loading="eager"
          className="w-full h-full object-cover object-[79%_bottom] lg:object-right-bottom transform scale-100 will-change-transform"
        />
      </div>

      {/* 2. SUBTLE RADIAL HIGHLIGHT (Adds warm architectural studio atmosphere) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-[1]"
        style={{
          background:
            "radial-gradient(ellipse 65% 55% at 75% 45%, rgba(197, 160, 89, 0.08) 0%, transparent 70%)",
        }}
      />

      {/* 3. HERO CONTENT CONTAINER (Interactive Layer z-[25] above cutout & background) */}
      <div className="relative z-[25] max-w-[1360px] w-full mx-auto px-6 sm:px-10 lg:px-14 pt-36 sm:pt-28 md:pt-16 pb-20 sm:pb-24 flex flex-col justify-between min-h-[560px] sm:min-h-[600px] lg:min-h-[680px]">
        {/* Top/Middle: Editorial Typography & Call-To-Action */}
        <div className="w-full relative">
          {CINEMATIC_HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === currentIndex;
            const isExiting = hasTransitioned && idx === prevIndex;
            const popStyle = (delayMs: number): React.CSSProperties =>
              isActive
                ? { animation: `heroCarPop${tickSuffix} 0.62s cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms both` }
                : {};

            return (
              <div
                key={slide.id}
                className="will-change-[opacity,transform]"
                style={{
                  opacity: isActive || isExiting ? 1 : 0,
                  animation: isExiting
                    ? `heroCarExit${tickSuffix} 0.4s cubic-bezier(0.4, 0, 1, 1) forwards`
                    : undefined,
                  position: isActive ? "relative" : "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  pointerEvents: isActive ? "auto" : "none",
                  zIndex: isActive ? 20 : isExiting ? 15 : 0,
                }}
              >
                {idx === 0 ? (
                  /* SLIDE 1 FOREGROUND LAYOUT — STAGGERED TRAIN CAR POP-UP */
                  <div className="w-full pt-2 sm:pt-6 md:pt-8">
                    {/* Horizontal Espresso Rule + Calligraphy Tagline (Car 1) */}
                    <div
                      className="flex items-center gap-4 sm:gap-5 mb-2.5 sm:mb-3.5 relative z-10"
                      style={popStyle(120)}
                    >
                      <span className="w-14 sm:w-24 md:w-28 h-[1.5px] bg-[#2B1B14]/75 shrink-0" />
                      <h1 className="m-0">
                        <span className="sr-only">STYTELL — </span>
                        <span
                          className="text-2xl sm:text-4xl md:text-[46px] lg:text-[52px] text-[#2B1B14] leading-none drop-shadow-[0_1px_14px_rgba(246,238,228,0.55)] font-normal block"
                          style={{
                            fontFamily: "var(--font-alex-brush), 'Alex Brush', cursive",
                          }}
                        >
                          Where Art meets Attire...
                        </span>
                      </h1>
                    </div>

                    {/* Invisible Structural Spacer matching the z-[12] STYTELL wordmark band + generous gap below */}
                    <div
                      aria-hidden="true"
                      className="font-semibold uppercase leading-[0.86] tracking-[0.015em] select-none invisible pointer-events-none mb-8 sm:mb-14 md:mb-20"
                      style={{
                        fontFamily: "var(--font-playfair), 'Playfair Display', Georgia, serif",
                        fontSize: "clamp(60px, 15.8vw, 238px)",
                      }}
                    >
                      STYTELL
                    </div>

                    {/* Pill Outline CTA Button (Car 2) */}
                    <div style={popStyle(260)}>
                      <button
                        onClick={() => handleCta(slide.ctaAction)}
                        className="group min-h-[44px] px-7 sm:px-8 py-3 sm:py-3.5 rounded-full border border-[#2B1B14]/70 hover:border-[#2B1B14] bg-[#FBF4EC]/35 hover:bg-[#2B1B14] backdrop-blur-xs text-[#2B1B14] hover:text-[#FBF4EC] text-[11px] sm:text-xs font-medium tracking-[0.16em] uppercase transition-all duration-300 inline-flex items-center gap-3.5 cursor-pointer shadow-xs"
                      >
                        <span>{slide.ctaText}</span>
                        <ArrowRight className="w-4 h-4 text-[#2B1B14] group-hover:text-[#FBF4EC] group-hover:translate-x-1 transition-all duration-300" strokeWidth={1.6} />
                      </button>
                    </div>
                  </div>
                ) : (
                  /* SLIDES 2, 3, 4 — STAGGERED TRAIN POP-UP TYPOGRAPHY CARS */
                  <div className="max-w-[620px] w-full">
                    {/* EYEBROW / BADGE (Car 1) */}
                    <div className="inline-flex items-center gap-2.5 mb-5 sm:mb-6" style={popStyle(140)}>
                      <span className="w-6 h-px bg-[#C5A059]/80" />
                      <span className="text-[11px] sm:text-xs font-semibold tracking-[0.22em] uppercase text-[#D4AF37]/90 font-outfit">
                        {slide.badge}
                      </span>
                      <span className="w-6 h-px bg-[#C5A059]/80" />
                    </div>

                    {/* SIGNATURE TWO-LINE HEADLINE (Cars 2 & 3) */}
                    <h1 className="mb-4 sm:mb-5 tracking-tight leading-[1.04]">
                      <span
                        className="block text-4xl sm:text-5xl md:text-6xl lg:text-[68px] xl:text-[74px] font-serif font-light text-[#FBF4EC] drop-shadow-sm"
                        style={popStyle(210)}
                      >
                        {slide.titleLine1}
                      </span>
                      <span
                        className="block text-4xl sm:text-5xl md:text-6xl lg:text-[68px] xl:text-[74px] font-serif italic text-[#E8D2B7] font-normal drop-shadow-sm mt-0.5"
                        style={popStyle(285)}
                      >
                        {slide.titleLine2}
                      </span>
                    </h1>

                    {/* EDITORIAL NARRATIVE SUBTITLE (Car 4) */}
                    <p
                      className="text-sm sm:text-[15px] md:text-base leading-[1.65] text-[#D6C5B8] max-w-[460px] font-light mb-8 sm:mb-9 font-outfit"
                      style={popStyle(360)}
                    >
                      {slide.description}
                    </p>

                    {/* LUXURY PILL CTA BUTTON (Car 5) */}
                    <div className="flex items-center gap-4" style={popStyle(435)}>
                      <button
                        onClick={() => handleCta(slide.ctaAction)}
                        className="group px-7 sm:px-8 py-3.5 sm:py-4 rounded-full border border-[#C5A059]/75 hover:border-[#D4AF37] bg-black/20 hover:bg-[#C5A059]/15 backdrop-blur-xs text-[#FBF4EC] hover:text-white text-xs font-semibold tracking-[0.18em] uppercase transition-all duration-300 flex items-center gap-3 cursor-pointer shadow-sm hover:shadow-[0_0_20px_rgba(212,175,55,0.25)]"
                      >
                        <span>{slide.ctaText}</span>
                        <ArrowRight className="w-4 h-4 text-[#D4AF37] group-hover:translate-x-1 transition-transform duration-300" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* BOTTOM METRICS & PAGINATION BAR MATCHING IMAGE 6 (| 01 / 04) */}
        <div
          className={`pt-8 sm:pt-10 flex items-center justify-between gap-6 mt-6 ${
            currentIndex === 0 ? "" : "border-t border-[#C5A059]/20"
          }`}
        >
          {/* Left: Index Counter & 4 Timeline Segment Indicators */}
          <div className="flex items-center gap-5 sm:gap-7">
            {/* | 01 / 04 Counter from Image 6 */}
            <div
              className={`flex items-center gap-2.5 text-xs sm:text-sm tracking-widest font-mono ${
                currentIndex === 0 ? "text-[#4D3B2E]" : "text-[#D6C5B8]"
              }`}
            >
              <span
                className={`font-light text-base leading-none ${
                  currentIndex === 0 ? "text-[#6E5647]" : "text-[#C5A059]"
                }`}
              >
                |
              </span>
              <span
                className={`font-semibold ${
                  currentIndex === 0 ? "text-[#2B1B14]" : "text-[#FBF4EC]"
                }`}
              >
                0{currentIndex + 1}
              </span>
              <span className={currentIndex === 0 ? "text-[#6E5647]" : "text-[#8F8178]"}>/</span>
              <span className={currentIndex === 0 ? "text-[#6E5647]" : "text-[#8F8178]"}>04</span>
            </div>

            {/* 4 Interactive Segment Progress Bars (Fills smoothly across 7 seconds) */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              {CINEMATIC_HERO_SLIDES.map((slide, idx) => {
                const isActive = idx === currentIndex;
                const isPassed = idx < currentIndex;

                return (
                  <button
                    key={slide.id}
                    onClick={() => selectIndex(idx)}
                    aria-label={`Jump to slide ${idx + 1}: ${slide.titleLine1} ${slide.titleLine2}`}
                    className={`group relative h-1 sm:h-1.5 w-10 sm:w-14 rounded-full overflow-hidden cursor-pointer transition-all hover:h-2 ${
                      currentIndex === 0 ? "bg-[#2B1B14]/20" : "bg-[#3D281F]"
                    }`}
                  >
                    {/* Fill layer with hardware-accelerated 7s linear CSS animation */}
                    <div
                      key={`fill-${idx}-${currentIndex}`}
                      className={`absolute inset-0 rounded-full will-change-[width] ${
                        currentIndex === 0 ? "bg-[#2B1B14]" : "bg-[#C5A059]"
                      }`}
                      style={{
                        width: isActive
                          ? undefined
                          : isPassed
                          ? "100%"
                          : "0%",
                        animation: isActive ? "heroSlideProgress 7s linear forwards" : "none",
                        transition: !isActive ? "width 0.25s ease-out" : "none",
                      }}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
