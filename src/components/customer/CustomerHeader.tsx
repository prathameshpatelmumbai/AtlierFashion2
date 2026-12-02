"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useStudio } from "@/context/StudioContext";
import {
  Bell,
  ShoppingCart,
  Search,
  User,
  LogOut,
  Sparkles,
  Wand2,
  ArrowRight,
  X,
  ChevronRight,
  Crown,
  ClipboardList,
  Truck,
  Heart,
  MapPin,
  CreditCard,
  HelpCircle
} from "lucide-react";
import { StytellLogo } from "@/components/common/AltierLogo";
import { LuxuryCartIcon } from "@/components/common/LuxuryCartIcon";
import { rankGarmentsByQuery } from "@/lib/uvibe-search";
import { parseFashionQuery } from "@/lib/uvibe-ai-engine";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? (process.env.NODE_ENV === "production" ? "/AtlierFashion2" : "");
const asset = (p: string) => {
  if (!p) return "";
  if (p.startsWith("http://") || p.startsWith("https://") || p.startsWith("data:")) return p;
  return `${BASE_PATH}${p.startsWith("/") ? "" : "/"}${p}`;
};

const CURATED_SYNTHESIS_PROMPTS = [
  "Crimson velvet kalidar lehenga with zardozi",
  "Burgundy cashmere architectural overcoat",
  "Emerald raw silk sherwani with bullion embroidery",
  "Organza silk pleated evening trench",
  "Gold brocade bridal saree with heritage border"
];

export const CustomerHeader: React.FC = () => {
  const {
    customerSection,
    setCustomerSection,
    activeGender,
    setActiveGender,
    openGenderDrawer,
    setOpenGenderDrawer,
    customerSearchQuery,
    setCustomerSearchQuery,
    setCustomerNotificationsOpen,
    requestStudioAccess,
    setSelectedProductId,
    cartCount,
    setCartOpen,
    customerProfile,
    logoutCustomer,
    listedProducts,
    setUvibePrompt,
    showToast
  } = useStudio();

  const [, setActiveTopNavItem] = useState<string>("home");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setSearchDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Real-time Text Synthesis ranking on the query
  const ranking = useMemo(() => {
    if (!customerSearchQuery || customerSearchQuery.trim().length < 2) return null;
    return rankGarmentsByQuery(customerSearchQuery.trim(), {}, listedProducts);
  }, [customerSearchQuery, listedProducts]);

  // Real-time fashion attribute parsing (silhouettes, fabrics, colors, crafts)
  const parsed = useMemo(() => {
    if (!customerSearchQuery || customerSearchQuery.trim().length < 2) return null;
    return parseFashionQuery(customerSearchQuery.trim());
  }, [customerSearchQuery]);

  const handleTriggerSynthesis = (overridePrompt?: string) => {
    const query = (overridePrompt ?? customerSearchQuery).trim();
    if (!query) {
      setCustomerSection("uvibe");
      setSelectedProductId(null);
      setSearchDropdownOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setCustomerSearchQuery(query);
    setUvibePrompt(query);
    setSelectedProductId(null);
    setCustomerSection("uvibe");
    setSearchDropdownOpen(false);
    showToast(`✨ Synthesizing "${query}" in UVIBE Studio...`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNavClick = (section: typeof customerSection, navId: string = "home") => {
    setActiveTopNavItem(navId);
    setSelectedProductId(null);
    setOpenGenderDrawer(null);
    setCustomerSection(section);
  };

  const handleGenderTrainClick = (gender: "men" | "women" | "kids") => {
    setActiveGender(gender);
    setOpenGenderDrawer((prev) => (prev === gender ? null : gender));
  };

  const isHomeActive = customerSection === "discover";
  const isOverDarkHero =
    (customerSection === "discover" || customerSection === "top-deals") &&
    !isScrolled &&
    !openGenderDrawer;

  const secondaryNavItems = [
    {
      id: "top-deals",
      label: "TOP DEALS",
      onClick: () => {
        handleNavClick("top-deals", "top-deals");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    {
      id: "custom-orders",
      label: "CUSTOM ORDERS",
      onClick: () => {
        handleNavClick("custom-orders", "custom-orders");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    {
      id: "uvibe",
      label: "UVIBE",
      onClick: () => {
        handleNavClick("uvibe", "uvibe");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  ];

  const navItems = [
    {
      id: "home",
      label: "HOME",
      onClick: () => {
        handleNavClick("discover", "home");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    ...secondaryNavItems
  ];

  return (
    <header
      className="fixed top-0 left-0 right-0 w-full z-50 border-b transition-all duration-300"
      style={{
        background: isOverDarkHero
          ? "linear-gradient(135deg, rgba(255, 255, 255, 0.16) 0%, rgba(232, 234, 238, 0.10) 50%, rgba(255, 255, 255, 0.15) 100%)"
          : "linear-gradient(135deg, rgba(255, 255, 255, 0.72) 0%, rgba(235, 236, 240, 0.66) 50%, rgba(255, 255, 255, 0.74) 100%)",
        WebkitBackdropFilter: isOverDarkHero ? "blur(7px) saturate(115%)" : "blur(9px) saturate(120%)",
        backdropFilter: isOverDarkHero ? "blur(7px) saturate(115%)" : "blur(9px) saturate(120%)",
        borderColor: isOverDarkHero ? "rgba(255, 255, 255, 0.22)" : "rgba(35, 24, 32, 0.10)",
        boxShadow: isOverDarkHero ? "none" : "0 4px 20px rgba(0, 0, 0, 0.05)"
      }}
    >
      <div className="h-[58px] max-w-[1240px] mx-auto px-5 sm:px-8 flex items-center justify-between gap-4">
        {/* Left Brand Logo: STYTELL Luxury Horizontal Lockup with proper breathing room */}
        <div className="flex items-center gap-5 sm:gap-6 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick("discover", "home")}
            className={`flex items-center cursor-pointer group shrink-0 text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E8D2B7] transition-all duration-300 ${
              isOverDarkHero ? "" : "brightness-[0.72] contrast-125"
            }`}
            title="STYTELL Maison Privée"
          >
            <StytellLogo height={34} variant="horizontal" theme={isOverDarkHero ? "dark" : "light"} />
          </button>

          {/* Luxury Editorial Hairline Divider */}
          <div
            className={`hidden lg:block h-4 w-px transition-colors duration-300 ${
              isOverDarkHero ? "bg-white/25" : "bg-[#231820]/20"
            }`}
            aria-hidden="true"
          />
        </div>

        {/* Navigation Links: HOME -> Animated Train (MEN | WOMEN | KIDS |) -> TOP DEALS, CUSTOM ORDERS, UVIBE */}
        <nav className="hidden lg:flex items-center h-full shrink-0">
          {/* HOME Button with active underline */}
          <button
            type="button"
            onClick={() => {
              handleNavClick("discover", "home");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className={`relative h-full flex items-center uppercase text-[10px] tracking-[0.16em] transition-colors cursor-pointer font-sans shrink-0 ${
              isHomeActive
                ? isOverDarkHero
                  ? "text-white font-semibold"
                  : "text-[#231820] font-semibold"
                : isOverDarkHero
                  ? "text-white/75 hover:text-white font-medium"
                  : "text-[#231820]/70 hover:text-[#231820] font-medium"
            }`}
          >
            <span>HOME</span>
            {isHomeActive && (
              <motion.span
                layoutId="headerActiveUnderline"
                className={`absolute bottom-2.5 left-0 right-0 h-[1.5px] ${
                  isOverDarkHero ? "bg-white" : "bg-[#231820]"
                }`}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              />
            )}
          </button>

          {/* Left-to-Right Train Animation for MEN | WOMEN | KIDS | */}
          <AnimatePresence initial={false}>
            {isHomeActive && (
              <motion.div
                key="home-gender-train"
                initial={{ maxWidth: 0, opacity: 0, x: -24 }}
                animate={{ maxWidth: 250, opacity: 1, x: 0 }}
                exit={{ maxWidth: 0, opacity: 0, x: -24 }}
                transition={{
                  maxWidth: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
                  opacity: { duration: 0.3, ease: "easeInOut" },
                  x: { duration: 0.48, ease: [0.22, 1, 0.36, 1] }
                }}
                className="overflow-hidden flex items-center h-full whitespace-nowrap shrink-0"
              >
                <div className="flex items-center gap-3 pl-5 xl:pl-6 pr-1 h-full">
                  {(["men", "women", "kids"] as const).map((g, idx) => {
                    const isGenderSelected = activeGender === g || openGenderDrawer === g;
                    return (
                      <React.Fragment key={g}>
                        <motion.button
                          type="button"
                          initial={{ opacity: 0, x: -12 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -12 }}
                          transition={{
                            duration: 0.26,
                            delay: 0.04 + idx * 0.055,
                            ease: [0.22, 1, 0.36, 1]
                          }}
                          onClick={() => handleGenderTrainClick(g)}
                          className={`relative h-full flex items-center uppercase text-[10px] tracking-[0.16em] transition-colors cursor-pointer font-sans ${
                            isGenderSelected
                              ? isOverDarkHero
                                ? "text-white font-semibold"
                                : "text-[#231820] font-semibold"
                              : isOverDarkHero
                                ? "text-white/75 hover:text-white font-medium"
                                : "text-[#231820]/70 hover:text-[#231820] font-medium"
                          }`}
                        >
                          <span>{g.toUpperCase()}</span>
                          {openGenderDrawer === g && (
                            <span
                              className={`absolute bottom-2.5 left-0 right-0 h-[1.5px] ${
                                isOverDarkHero ? "bg-white/90" : "bg-[#231820]"
                              }`}
                            />
                          )}
                        </motion.button>
                        <span
                          className={`text-[10px] select-none ${
                            isOverDarkHero ? "text-white/35" : "text-[#231820]/25"
                          }`}
                        >
                          |
                        </span>
                      </React.Fragment>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Secondary Nav Items: TOP DEALS, CUSTOM ORDERS, UVIBE */}
          <div className="flex items-center gap-5 xl:gap-7 h-full pl-5 xl:pl-6">
            {secondaryNavItems.map((item) => {
              const isActive = customerSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className={`relative h-full flex items-center uppercase text-[10px] tracking-[0.16em] transition-colors cursor-pointer font-sans whitespace-nowrap ${
                    isActive
                      ? isOverDarkHero
                        ? "text-white font-semibold"
                        : "text-[#231820] font-semibold"
                      : isOverDarkHero
                        ? "text-white/75 hover:text-white font-medium"
                        : "text-[#231820]/70 hover:text-[#231820] font-medium"
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="headerActiveUnderline"
                      className={`absolute bottom-2.5 left-0 right-0 h-[1.5px] ${
                        isOverDarkHero ? "bg-white" : "bg-[#231820]"
                      }`}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Text Synthesis Rectangular Search Bar */}
        <div ref={searchContainerRef} className="relative hidden sm:block flex-1 max-w-[200px] xl:max-w-[300px] ml-auto mr-2">
          <div className="relative flex items-center">
            <input
              type="text"
              value={customerSearchQuery}
              onFocus={() => setSearchDropdownOpen(true)}
              onChange={(e) => {
                setCustomerSearchQuery(e.target.value);
                setSearchDropdownOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleTriggerSynthesis();
                }
                if (e.key === "Escape") {
                  setSearchDropdownOpen(false);
                }
              }}
              placeholder="Search designers, silhouettes, etc."
              className={`w-full h-8 pl-3 pr-16 text-[11px] focus:outline-none transition-colors rounded-[2px] border font-sans ${
                isOverDarkHero
                  ? "bg-white/10 hover:bg-white/15 focus:bg-white/20 text-white placeholder:text-white/65 border-white/25 focus:border-white/60"
                  : "bg-black/[0.04] hover:bg-black/[0.06] focus:bg-white/90 text-[#231820] placeholder:text-[#231820]/50 border-[#231820]/15 focus:border-[#231820]/45"
              }`}
            />

            <div className="absolute right-1.5 flex items-center gap-1">
              {customerSearchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setCustomerSearchQuery("");
                  }}
                  className={`p-1 transition-colors cursor-pointer ${
                    isOverDarkHero ? "text-white/60 hover:text-white" : "text-[#231820]/50 hover:text-[#231820]"
                  }`}
                  title="Clear search"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
              <button
                type="button"
                onClick={() => handleTriggerSynthesis()}
                className={`p-1 rounded transition-colors cursor-pointer ${
                  isOverDarkHero
                    ? "text-white/85 hover:text-white hover:bg-white/10"
                    : "text-[#231820]/75 hover:text-[#231820] hover:bg-black/5"
                }`}
                title="Synthesize query in UVIBE"
                aria-label="Synthesize query"
              >
                <Search className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Text Synthesis Real-Time Dropdown */}
          {searchDropdownOpen && (
            <div className="absolute right-0 top-full mt-2 w-[390px] sm:w-[430px] rounded-xl bg-[#240812] border border-[#C59347]/40 shadow-[0_12px_45px_rgba(0,0,0,0.85),0_0_25px_rgba(197,147,71,0.25)] py-2 z-50 text-left backdrop-blur-md overflow-hidden">
              {/* Header Badge */}
              <div className="flex items-center justify-between px-3.5 py-2 border-b border-[#C59347]/20 bg-[#1A050D]">
                <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#C59347] font-semibold">
                  <Wand2 className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Text Synthesis Engine</span>
                </div>
                {ranking?.overallConfidence ? (
                  <span className="text-[9.5px] font-mono px-2 py-0.5 rounded-[2px] bg-[#3B1218] text-[#F7E7CE] font-bold border border-[#C59347]/30">
                    Match {ranking.overallConfidence}%
                  </span>
                ) : (
                  <span className="text-[9px] font-mono text-[#E8D2B7]/60">
                    Press Enter to Synthesize
                  </span>
                )}
              </div>

              {/* Parsed Attributes Strip if detected */}
              {parsed && (parsed.detectedSilhouettes.length > 0 || parsed.detectedFabrics.length > 0 || parsed.detectedColors.length > 0 || parsed.detectedCrafts.length > 0) && (
                <div className="flex flex-wrap items-center gap-1 px-3.5 py-1.5 border-b border-[#C59347]/15 bg-[#2B0A15]/80">
                  <span className="text-[9px] font-mono uppercase tracking-wider text-[#C59347]/70 mr-1">Parsed:</span>
                  {parsed.detectedSilhouettes.map((c: string) => (
                    <span key={c} className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#3B1218] text-[#FAF4ED] border border-[#C59347]/30">
                      {c}
                    </span>
                  ))}
                  {parsed.detectedFabrics.map((f: string) => (
                    <span key={f} className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#3B1218] text-[#FAF4ED] border border-[#C59347]/30">
                      {f}
                    </span>
                  ))}
                  {parsed.detectedColors.map((col: string) => (
                    <span key={col} className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#3B1218] text-[#FAF4ED] border border-[#C59347]/30">
                      {col}
                    </span>
                  ))}
                  {parsed.detectedCrafts.map((cr: string) => (
                    <span key={cr} className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#3B1218] text-[#FAF4ED] border border-[#C59347]/30">
                      {cr}
                    </span>
                  ))}
                </div>
              )}

              {/* If ranking has topMatch */}
              {ranking?.topMatch ? (
                <div className="p-3 border-b border-[#C59347]/15 space-y-2">
                  <div className="text-[9.5px] font-mono uppercase tracking-wider text-[#E8D2B7]/70 flex items-center justify-between">
                    <span>Top Synthesized Match</span>
                    <span className="text-[#C59347] font-semibold">{ranking.topMatch.matchScore}% Neural Match</span>
                  </div>

                  <div
                    onClick={() => {
                      if (ranking.topMatch?.id) {
                        setSelectedProductId(ranking.topMatch.id);
                        setSearchDropdownOpen(false);
                      } else {
                        handleTriggerSynthesis();
                      }
                    }}
                    className="flex items-center gap-3 p-2 rounded-lg bg-[#320C18]/90 hover:bg-[#3D101E] border border-[#C59347]/25 transition-all cursor-pointer group"
                  >
                    <img
                      src={asset(ranking.topMatch.image)}
                      alt={ranking.topMatch.title}
                      className="w-12 h-16 rounded object-cover object-top border border-[#C59347]/30 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-[12px] font-serif font-bold text-[#FAF4ED] truncate group-hover:text-[#E8D2B7] transition-colors">
                        {ranking.topMatch.title}
                      </div>
                      <div className="text-[10px] text-[#C59347] font-mono truncate">
                        {ranking.topMatch.silhouette} • {ranking.topMatch.fabrics?.join(", ") || "Artisan weave"}
                      </div>
                      <div className="text-[11px] font-mono text-[#FAF4ED]/90 mt-1 font-semibold">
                        ₹{ranking.topMatch.price.toLocaleString("en-IN")}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#C59347]/70 group-hover:text-[#FAF4ED] transition-colors shrink-0" />
                  </div>

                  {/* Secondary matches preview */}
                  {ranking.similarSuggestions.length > 0 && (
                    <div className="pt-1 space-y-1.5">
                      <div className="text-[9px] font-mono uppercase tracking-wider text-[#E8D2B7]/60">
                        Related Neural Recommendations
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {ranking.similarSuggestions.slice(0, 2).map((item) => (
                          <div
                            key={item.id}
                            onClick={() => {
                              setSelectedProductId(item.id);
                              setSearchDropdownOpen(false);
                            }}
                            className="flex items-center gap-2 p-1.5 rounded bg-[#2B0A15]/80 hover:bg-[#3A0F1D] border border-[#C59347]/20 transition-all cursor-pointer group"
                          >
                            <img
                              src={asset(item.image)}
                              alt={item.title}
                              className="w-8 h-10 rounded object-cover object-top shrink-0 border border-[#C59347]/20"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="text-[10px] font-sans font-medium text-[#FAF4ED] truncate group-hover:text-[#E8D2B7]">
                                {item.title}
                              </div>
                              <div className="text-[9px] font-mono text-[#C59347]">
                                ₹{item.price.toLocaleString("en-IN")}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* Curated Synthesis Prompts when empty or no matches */
                <div className="p-3.5 space-y-2.5">
                  <div className="text-[9.5px] font-mono uppercase tracking-wider text-[#C59347] font-semibold flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3 text-[#D4AF37]" />
                    <span>Curated Natural Text Prompts</span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {CURATED_SYNTHESIS_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => handleTriggerSynthesis(prompt)}
                        className="text-left text-[11px] font-sans text-[#FAF4ED]/85 hover:text-[#FAF4ED] hover:bg-[#380E1C] px-2.5 py-1.5 rounded border border-[#C59347]/15 hover:border-[#C59347]/50 transition-all cursor-pointer flex items-center justify-between group"
                      >
                        <span className="truncate">{prompt}</span>
                        <ArrowRight className="w-3 h-3 text-[#C59347]/50 group-hover:text-[#D4AF37] group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Direct UVIBE Synthesis CTA */}
              <button
                type="button"
                onClick={() => handleTriggerSynthesis()}
                className="w-full py-2.5 px-3.5 bg-[#3B1218] hover:bg-[#4E1821] text-[#FAF4ED] text-[10px] uppercase tracking-[0.16em] flex items-center justify-center gap-2 border-t border-[#C59347]/20 font-semibold transition-colors cursor-pointer"
              >
                <Wand2 className="w-3.5 h-3.5 text-[#E2B43B]" />
                <span>
                  {customerSearchQuery ? `Synthesize "${customerSearchQuery}" in UVIBE` : "Open Text Synthesis Studio"}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#E2B43B]" />
              </button>
            </div>
          )}
        </div>

        {/* Right Utility Controls: Bell, Bag, User Profile, Rectangular STUDIO Button */}
        <div className="flex items-center gap-3.5 shrink-0">
          <button
            aria-label="Notifications"
            onClick={() => setCustomerNotificationsOpen(true)}
            className={`p-1 transition-colors relative flex items-center justify-center cursor-pointer ${
              isOverDarkHero ? "text-white/90 hover:text-white" : "text-[#231820]/85 hover:text-[#231820]"
            }`}
            type="button"
            title="Salon Notifications"
          >
            <Bell className="w-[16px] h-[16px]" strokeWidth={1.6} />
          </button>

          <button
            aria-label="Shopping Cart"
            onClick={() => setCartOpen(true)}
            className={`p-1 transition-colors relative flex items-center justify-center cursor-pointer ${
              isOverDarkHero ? "text-white/90 hover:text-white" : "text-[#231820]/85 hover:text-[#231820]"
            }`}
            type="button"
            title="Shopping Cart"
          >
            <LuxuryCartIcon className="w-[17px] h-[17px]" strokeWidth={1.65} />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1.5 min-w-[14px] h-[14px] px-0.5 rounded-full bg-[#C8A463] text-[#231820] text-[8px] flex items-center justify-center font-bold font-sans">
                {cartCount}
              </span>
            )}
          </button>

          {/* User Profile & Customer Session Dropdown */}
          <div className="relative" ref={userMenuRef}>
            <button
              aria-label="User Profile"
              aria-expanded={userMenuOpen}
              onClick={() => setUserMenuOpen((prev) => !prev)}
              className={`p-1 transition-colors flex items-center justify-center cursor-pointer ${
                isOverDarkHero ? "text-white/90 hover:text-white" : "text-[#231820]/85 hover:text-[#231820]"
              }`}
              type="button"
              title="Customer Profile & Session"
            >
              <User className="w-[16px] h-[16px]" strokeWidth={1.6} />
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 top-10 w-[292px] sm:w-[304px] rounded-2xl bg-[#FCF5EE] border border-[#E8D7C5] shadow-[0_20px_50px_rgba(28,10,16,0.32)] z-50 text-left overflow-visible animate-fadeIn">
                {/* Pointer Arrow pointing up at Profile Button */}
                <span
                  aria-hidden="true"
                  className="absolute -top-2 right-2.5 w-3.5 h-3.5 rotate-45 bg-[#FCF5EE] border-t border-l border-[#E8D7C5]"
                />

                {/* Top Customer Identity Header */}
                <div className="relative z-10 px-5 pt-5 pb-4 flex items-center gap-3.5 border-b border-[#EDE0D2] bg-[#FCF5EE] rounded-t-2xl">
                  <div className="w-14 h-14 rounded-full overflow-hidden border border-[#DECBB8] bg-[#EFE3D5] shrink-0 shadow-xs">
                    <img
                      src={asset("/images/login/signin-editorial-bg.jpg")}
                      alt={customerProfile.customerName}
                      className="w-full h-full object-cover object-[42%_10%] scale-125"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div
                      className="text-[17px] text-[#231217] font-normal leading-tight truncate"
                      style={{ fontFamily: "var(--font-playfair), 'Playfair Display', Georgia, serif" }}
                    >
                      {customerProfile.customerName}
                    </div>
                    <div className="text-[11.5px] text-[#7A6669] truncate mt-0.5 font-sans">
                      {customerProfile.email}
                    </div>
                    <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F5E2CE] text-[#7A4E33] text-[9.5px] font-semibold uppercase tracking-[0.08em]">
                      <Crown className="w-3 h-3 text-[#D68B45]" strokeWidth={2} />
                      <span>STYTELL MEMBER</span>
                    </div>
                  </div>
                </div>

                {/* Vertical Profile Navigation List */}
                <div className="py-1.5 px-2 space-y-0.5 bg-[#FCF5EE]">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProductId(null);
                      setCustomerSection("profile");
                      setUserMenuOpen(false);
                    }}
                    className="w-full px-3 py-2.5 rounded-xl text-[13px] font-medium text-[#2A181D] hover:bg-[#F3E6D8]/75 hover:text-[#4A1021] flex items-center gap-3.5 transition-colors cursor-pointer"
                  >
                    <User className="w-4 h-4 text-[#6B4A4E] shrink-0" strokeWidth={1.7} />
                    <span>View Profile</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProductId(null);
                      setCustomerSection("orders");
                      setUserMenuOpen(false);
                    }}
                    className="w-full px-3 py-2.5 rounded-xl text-[13px] font-medium text-[#2A181D] hover:bg-[#F3E6D8]/75 hover:text-[#4A1021] flex items-center gap-3.5 transition-colors cursor-pointer"
                  >
                    <ClipboardList className="w-4 h-4 text-[#6B4A4E] shrink-0" strokeWidth={1.7} />
                    <span>My Orders</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProductId(null);
                      setCustomerSection("orders");
                      setUserMenuOpen(false);
                      showToast("Viewing live insured courier delivery tracking.");
                    }}
                    className="w-full px-3 py-2.5 rounded-xl text-[13px] font-medium text-[#2A181D] hover:bg-[#F3E6D8]/75 hover:text-[#4A1021] flex items-center gap-3.5 transition-colors cursor-pointer"
                  >
                    <Truck className="w-4 h-4 text-[#6B4A4E] shrink-0" strokeWidth={1.7} />
                    <span>Track Delivery</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProductId(null);
                      setCustomerSection("top-deals");
                      setUserMenuOpen(false);
                      showToast("Opening curated pieces & saved wishlist.");
                    }}
                    className="w-full px-3 py-2.5 rounded-xl text-[13px] font-medium text-[#2A181D] hover:bg-[#F3E6D8]/75 hover:text-[#4A1021] flex items-center gap-3.5 transition-colors cursor-pointer"
                  >
                    <Heart className="w-4 h-4 text-[#6B4A4E] shrink-0" strokeWidth={1.7} />
                    <span>My Wishlist</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProductId(null);
                      setCustomerSection("profile");
                      setUserMenuOpen(false);
                      showToast("Manage your saved delivery addresses.");
                    }}
                    className="w-full px-3 py-2.5 rounded-xl text-[13px] font-medium text-[#2A181D] hover:bg-[#F3E6D8]/75 hover:text-[#4A1021] flex items-center gap-3.5 transition-colors cursor-pointer"
                  >
                    <MapPin className="w-4 h-4 text-[#6B4A4E] shrink-0" strokeWidth={1.7} />
                    <span>My Addresses</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProductId(null);
                      setCustomerSection("profile");
                      setUserMenuOpen(false);
                      showToast("Opening payment & escrow preferences.");
                    }}
                    className="w-full px-3 py-2.5 rounded-xl text-[13px] font-medium text-[#2A181D] hover:bg-[#F3E6D8]/75 hover:text-[#4A1021] flex items-center gap-3.5 transition-colors cursor-pointer"
                  >
                    <CreditCard className="w-4 h-4 text-[#6B4A4E] shrink-0" strokeWidth={1.7} />
                    <span>Payment Methods</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      setCustomerNotificationsOpen(true);
                    }}
                    className="w-full px-3 py-2.5 rounded-xl text-[13px] font-medium text-[#2A181D] hover:bg-[#F3E6D8]/75 hover:text-[#4A1021] flex items-center gap-3.5 transition-colors cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4 text-[#6B4A4E] shrink-0" strokeWidth={1.7} />
                    <span>Help &amp; Support</span>
                  </button>
                </div>

                {/* Sign Out Link */}
                <div className="px-2 py-1.5 border-t border-[#EDE0D2] bg-[#FCF5EE]">
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      logoutCustomer();
                    }}
                    className="w-full px-3 py-2.5 rounded-xl text-[13px] font-medium text-[#7B1E2E] hover:bg-[#F8E7E7] flex items-center gap-3.5 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 text-[#7B1E2E] shrink-0" strokeWidth={1.7} />
                    <span>Sign Out</span>
                  </button>
                </div>

                {/* Bottom Soft-Peach Promo Recommendation Banner */}
                <div className="px-3 pb-3 pt-1 bg-[#FCF5EE] rounded-b-2xl">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProductId(null);
                      setCustomerSection("uvibe");
                      setUserMenuOpen(false);
                    }}
                    className="w-full rounded-xl bg-gradient-to-r from-[#F6E4D1] via-[#F2DEC9] to-[#EBD4BF] hover:brightness-[0.98] p-3 flex items-center justify-between gap-2.5 text-left transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Sparkles className="w-5 h-5 text-[#E59348] fill-[#F4B172]/60 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#231217] leading-tight">
                          Stay in style!
                        </div>
                        <div className="text-[10.5px] text-[#6A565A] leading-snug mt-0.5 truncate">
                          Get personalised recommendations
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#5A2D28] group-hover:translate-x-0.5 transition-transform shrink-0" strokeWidth={1.8} />
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={requestStudioAccess}
            className={`px-3.5 py-1.5 bg-transparent rounded-[2px] text-[10px] font-sans font-medium uppercase tracking-[0.2em] transition-colors duration-300 cursor-pointer flex items-center gap-1.5 border ${
              isOverDarkHero
                ? "text-white border-white/45 hover:bg-white hover:text-[#231820]"
                : "text-[#231820] border-[#231820]/30 hover:bg-[#231820] hover:text-white"
            }`}
            title="Protected Couturier Studio (Passkey Required)"
          >
            <span>STUDIO</span>
          </button>
        </div>
      </div>
      <nav
        aria-label="Mobile storefront navigation"
        className={`lg:hidden border-t ${
          isOverDarkHero ? "border-white/15" : "border-[#231820]/10"
        }`}
      >
        <div className="flex items-center justify-around gap-2 px-3">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              aria-current={(item.id === "home" ? customerSection === "discover" : customerSection === item.id) ? "page" : undefined}
              className={`min-h-11 px-2 text-[9px] uppercase tracking-wider border-b border-transparent ${
                isOverDarkHero
                  ? "text-white/80 aria-[current=page]:text-white aria-[current=page]:border-white"
                  : "text-[#231820]/75 aria-[current=page]:text-[#231820] aria-[current=page]:border-[#231820]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Mobile Left-to-Right Train for MEN | WOMEN | KIDS */}
        <AnimatePresence initial={false}>
          {isHomeActive && (
            <motion.div
              initial={{ height: 0, opacity: 0, x: -24 }}
              animate={{ height: "auto", opacity: 1, x: 0 }}
              exit={{ height: 0, opacity: 0, x: -24 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className={`overflow-hidden border-t ${
                isOverDarkHero
                  ? "border-white/10 bg-white/10"
                  : "border-[#231820]/10 bg-black/[0.03]"
              }`}
            >
              <div className="flex items-center justify-center gap-4 py-2 px-4 text-[9px] tracking-[0.2em] uppercase">
                {(["men", "women", "kids"] as const).map((g, idx) => (
                  <React.Fragment key={g}>
                    <button
                      type="button"
                      onClick={() => handleGenderTrainClick(g)}
                      className={`transition-colors cursor-pointer ${
                        activeGender === g || openGenderDrawer === g
                          ? isOverDarkHero
                            ? "text-white font-semibold"
                            : "text-[#231820] font-semibold"
                          : isOverDarkHero
                            ? "text-white/75 hover:text-white"
                            : "text-[#231820]/70 hover:text-[#231820]"
                      }`}
                    >
                      {g.toUpperCase()}
                    </button>
                    {idx < 2 && (
                      <span className={isOverDarkHero ? "text-white/30" : "text-[#231820]/25"}>
                        |
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
};
