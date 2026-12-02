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
    alt: "STYTELL Exclusive Curation - Designer Wardrobe Collection",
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
    alt: "STYTELL Bespoke Commissions - Draped Silk Atelier Gown",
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
    alt: "STYTELL UVIBE - Neural AI Fashion Synthesis Studio",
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
  const [currentIndex, setCurrentIndex] = useState(0);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    setHeroSlideIndex(currentIndex);
    return () => setHeroSlideIndex(0);
  }, [currentIndex, setHeroSlideIndex]);

  // Navigate to next / previous
  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % CINEMATIC_HERO_SLIDES.length);
  }, []);

  const goToPrev = useCallback(() => {
    setCurrentIndex(
      (prev) => (prev - 1 + CINEMATIC_HERO_SLIDES.length) % CINEMATIC_HERO_SLIDES.length
    );
  }, []);

  const selectIndex = (index: number) => {
    setCurrentIndex(index);
  };

  // Rock-solid 7-second slide timer - always auto-transitions every 7000ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % CINEMATIC_HERO_SLIDES.length);
    }, SLIDE_DURATION);

    return () => clearTimeout(timer);
  }, [currentIndex]);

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

  return (
    <section
      aria-label="STYTELL Cinematic Haute Couture Hero Showcase"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={`relative w-full overflow-hidden ${
        currentIndex === 0 ? "bg-[#BBAE9E]" : "bg-[#20140D]"
      } select-none min-h-[590px] sm:min-h-[640px] md:min-h-[680px] lg:min-h-[750px] xl:min-h-[810px] flex items-center`}
      style={{
        backgroundColor: "#20140D",
      }}
    >
      <style>{`
        @keyframes heroSlideProgress {
          0% { width: 0%; }
          100% { width: 100%; }
        }
      `}</style>
      {/* 1. CINEMATIC BACKGROUND SLIDES (4 Studio Photos with Fast 0.35s Fade-In Transition) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {CINEMATIC_HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === currentIndex;
          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className="absolute inset-0 w-full h-full will-change-[opacity]"
              style={{
                opacity: isActive ? 1 : 0,
                // Fast fade in transition as explicitly requested
                transition: "opacity 0.35s cubic-bezier(0.2, 0, 0.2, 1)",
                zIndex: isActive ? 10 : 0,
              }}
            >
              <img
                src={asset(slide.image)}
                alt={slide.alt}
                loading={idx === 0 ? "eager" : "lazy"}
                className={`w-full h-full object-cover transform scale-100 will-change-transform ${
                  idx === 0 ? "object-[79%_bottom] lg:object-right-bottom" : "object-right md:object-center"
                }`}
              />

              {/* Seamless Studio Gradient Overlay: subtle floor grounding on sunlit limestone Slide 1, rich espresso gradient on Slides 2-4 */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    idx === 0
                      ? "linear-gradient(to top, rgba(43, 27, 20, 0.14) 0%, transparent 16%)"
                      : "linear-gradient(to right, #20140D 0%, rgba(32, 20, 13, 0.96) 24%, rgba(32, 20, 13, 0.72) 42%, rgba(32, 20, 13, 0.22) 68%, transparent 88%), linear-gradient(to top, #20140D 0%, rgba(32, 20, 13, 0.55) 12%, transparent 28%), linear-gradient(to bottom, rgba(32, 20, 13, 0.6) 0%, transparent 16%)",
                }}
              />
            </div>
          );
        })}
      </div>

      {/* 1B. SLIDE 1 BEHIND-MODEL MONUMENTAL WORDMARK LAYER (z-[12] sits behind model cutout z-[16]) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-[12] flex items-center"
        style={{
          opacity: currentIndex === 0 ? 1 : 0,
          transition: "opacity 0.35s cubic-bezier(0.2, 0, 0.2, 1)",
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

      {/* 1C. SLIDE 1 FOREGROUND MODEL CUTOUT LAYER (z-[16] renders seated model + stone block in front of STYTELL) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none overflow-hidden z-[16]"
        style={{
          opacity: currentIndex === 0 ? 1 : 0,
          transition: "opacity 0.35s cubic-bezier(0.2, 0, 0.2, 1)",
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
            return (
              <div
                key={slide.id}
                className="transition-all will-change-[opacity,transform]"
                style={{
                  opacity: isActive ? 1 : 0,
                  transform: isActive ? "translateY(0px)" : "translateY(8px)",
                  transition: "opacity 0.35s cubic-bezier(0.2, 0, 0.2, 1), transform 0.35s cubic-bezier(0.2, 0, 0.2, 1)",
                  position: isActive ? "relative" : "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  pointerEvents: isActive ? "auto" : "none",
                  zIndex: isActive ? 20 : 0,
                }}
              >
                {idx === 0 ? (
                  /* SLIDE 1 FOREGROUND LAYOUT — EXACT SPACING & LAYER ALIGNMENT MATCHING REFERENCE */
                  <div className="w-full pt-2 sm:pt-6 md:pt-8">
                    {/* Horizontal Espresso Rule + Calligraphy Tagline (high-contrast over sunlit limestone) */}
                    <div className="flex items-center gap-4 sm:gap-5 mb-2.5 sm:mb-3.5 relative z-10">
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

                    {/* Pill Outline CTA Button with generous breathing space below STYTELL */}
                    <div>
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
                  /* SLIDES 2, 3, 4 — UNCHANGED */
                  <div className="max-w-[620px] w-full">
                    {/* EYEBROW / BADGE MATCHING IMAGE 6 (— TIMELESS FASHION —) */}
                    <div className="inline-flex items-center gap-2.5 mb-5 sm:mb-6">
                      <span className="w-6 h-px bg-[#C5A059]/80" />
                      <span className="text-[11px] sm:text-xs font-semibold tracking-[0.22em] uppercase text-[#D4AF37]/90 font-outfit">
                        {slide.badge}
                      </span>
                      <span className="w-6 h-px bg-[#C5A059]/80" />
                    </div>

                    {/* SIGNATURE TWO-LINE HEADLINE MATCHING IMAGE 6 */}
                    {/* Line 1: Serif Light • Line 2: Italic Serif Flourish */}
                    <h1 className="mb-4 sm:mb-5 tracking-tight leading-[1.04]">
                      <span className="block text-4xl sm:text-5xl md:text-6xl lg:text-[68px] xl:text-[74px] font-serif font-light text-[#FBF4EC] drop-shadow-sm">
                        {slide.titleLine1}
                      </span>
                      <span className="block text-4xl sm:text-5xl md:text-6xl lg:text-[68px] xl:text-[74px] font-serif italic text-[#E8D2B7] font-normal drop-shadow-sm mt-0.5">
                        {slide.titleLine2}
                      </span>
                    </h1>

                    {/* EDITORIAL NARRATIVE SUBTITLE */}
                    <p className="text-sm sm:text-[15px] md:text-base leading-[1.65] text-[#D6C5B8] max-w-[460px] font-light mb-8 sm:mb-9 font-outfit">
                      {slide.description}
                    </p>

                    {/* LUXURY PILL CTA BUTTON MATCHING IMAGE 6 */}
                    <div className="flex items-center gap-4">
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
