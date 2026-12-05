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
  ArrowRight,
  X,
  ChevronRight,
  Crown,
  ClipboardList,
  Truck,
  Heart,
  MapPin,
  CreditCard,
  HelpCircle,
  TrendingUp,
  Sparkles
} from "lucide-react";
import { StytellLogo } from "@/components/common/AltierLogo";
import { LuxuryCartIcon } from "@/components/common/LuxuryCartIcon";
import { CATALOG_PRODUCTS, CatalogProduct } from "@/data/catalogProducts";
import { POPULAR_PRODUCT_SEARCHES, searchCatalogProducts } from "@/lib/product-search";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? (process.env.NODE_ENV === "production" ? "/AtlierFashion2" : "");
const asset = (p: string) => {
  if (!p) return "";
  if (p.startsWith("http://") || p.startsWith("https://") || p.startsWith("data:")) return p;
  return `${BASE_PATH}${p.startsWith("/") ? "" : "/"}${p}`;
};

export const CustomerHeader: React.FC = () => {
  const {
    customerSection,
    setCustomerSection,
    heroSlideIndex,
    activeGender,
    setActiveGender,
    setActiveCategoryFilter,
    setActiveCollectionFilter,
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
    showToast
  } = useStudio();

  const [, setActiveTopNavItem] = useState<string>("home");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState<number>(-1);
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

  // Merge authoritative Catalog repository + any extra studio listings without duplicates
  const searchableProducts = useMemo<CatalogProduct[]>(() => {
    const existingIds = new Set(CATALOG_PRODUCTS.map((p) => p.id));
    const extras: CatalogProduct[] = (listedProducts || [])
      .filter((lp) => lp.status === "ACTIVE" && !existingIds.has(lp.id))
      .map((lp) => ({
        id: lp.id,
        title: lp.title,
        designer: lp.designerName,
        designerName: lp.designerName,
        brandName: lp.brandName,
        designerId: lp.designerId,
        isPro: true,
        collection: "Limited Editions",
        badge: lp.category || "ATELIER EDITION",
        category: lp.category,
        subcategory: lp.subcategory,
        tags: lp.tags,
        fabric: lp.materials || lp.category,
        price: lp.price,
        originalPrice: lp.originalPrice || lp.price,
        currency: lp.currency || "INR",
        image: lp.images?.[0] || "",
        images: lp.images || [],
        sizes: lp.sizes || ["M", "L"],
        gender: "women",
        fitType: lp.fitType || "Tailored",
        stretchability: lp.stretchability || "Standard",
        materials: lp.materials || "",
        lining: lp.lining || "",
        careInstructions: lp.careInstructions || "",
        shippingMode: lp.shippingMode || "Free Shipping",
        packageDimensions: lp.packageDimensions || "",
        packageWeight: lp.packageWeight || "",
        status: lp.status === "ACTIVE" ? "ACTIVE" : "DELISTED",
        availableStock: lp.availableStock,
        initialStock: lp.initialStock,
        isOneOfOne: lp.isOneOfOne,
        viewsCount: lp.viewsCount,
        orderCount: lp.orderCount,
        createdAt: lp.createdAt,
        description: lp.description || "",
        dossier: [],
      }));
    return [...CATALOG_PRODUCTS, ...extras];
  }, [listedProducts]);

  // Real-time accurate multi-field catalog search
  const searchResult = useMemo(() => {
    if (!customerSearchQuery || customerSearchQuery.trim().length < 1) return null;
    return searchCatalogProducts(customerSearchQuery.trim(), searchableProducts);
  }, [customerSearchQuery, searchableProducts]);

  const handleProductSearch = (
    overrideQuery?: string,
    opts?: { gender?: "men" | "women" | "kids"; category?: string }
  ) => {
    const query = (overrideQuery ?? customerSearchQuery).trim();
    setSelectedProductId(null);
    setOpenGenderDrawer(null);
    setActiveCollectionFilter(null);
    setActiveCategoryFilter(opts?.category ?? null);
    setCustomerSearchQuery(query);

    if (opts?.gender) {
      setActiveGender(opts.gender);
    } else if (query) {
      const res = searchCatalogProducts(query, searchableProducts);
      if (res.detectedGender) {
        setActiveGender(res.detectedGender);
      } else if (res.suggestedDepartments.length === 1) {
        setActiveGender(res.suggestedDepartments[0].gender);
      }
    }

    setCustomerSection("catalog");
    setSearchDropdownOpen(false);
    setHighlightedIdx(-1);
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
    ((customerSection === "discover" && heroSlideIndex !== 0) || customerSection === "top-deals") &&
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
        background: "rgba(255, 255, 255, 0.02)",
        WebkitBackdropFilter: "blur(8px) saturate(110%)",
        backdropFilter: "blur(8px) saturate(110%)",
        borderColor: isOverDarkHero ? "rgba(255, 255, 255, 0.14)" : "rgba(35, 24, 32, 0.08)"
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

        {/* Editorial Pill Search Bar matching reference */}
        <div ref={searchContainerRef} className="relative hidden sm:block flex-1 max-w-[210px] xl:max-w-[300px] ml-auto mr-2">
          <div className="relative flex items-center">
            <input
              type="text"
              value={customerSearchQuery}
              onFocus={() => setSearchDropdownOpen(true)}
              onChange={(e) => {
                setCustomerSearchQuery(e.target.value);
                setHighlightedIdx(-1);
                setSearchDropdownOpen(true);
              }}
              onKeyDown={(e) => {
                const topList = searchResult?.hits.slice(0, 5) || [];
                if (e.key === "ArrowDown" && topList.length > 0) {
                  e.preventDefault();
                  setSearchDropdownOpen(true);
                  setHighlightedIdx((prev) => (prev + 1) % topList.length);
                  return;
                }
                if (e.key === "ArrowUp" && topList.length > 0) {
                  e.preventDefault();
                  setSearchDropdownOpen(true);
                  setHighlightedIdx((prev) => (prev <= 0 ? topList.length - 1 : prev - 1));
                  return;
                }
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (highlightedIdx >= 0 && topList[highlightedIdx]) {
                    setSelectedProductId(topList[highlightedIdx].product.id);
                    setSearchDropdownOpen(false);
                    setHighlightedIdx(-1);
                  } else {
                    handleProductSearch();
                  }
                }
                if (e.key === "Escape") {
                  setSearchDropdownOpen(false);
                  setHighlightedIdx(-1);
                }
              }}
              placeholder="What are you looking for?"
              aria-label="Search products"
              className="w-full h-9 pl-4 sm:pl-5 pr-12 rounded-full bg-[#F7F4F0]/95 hover:bg-[#FAF8F5] focus:bg-white text-[12px] text-[#231820] placeholder:text-[#6E6762] border border-[#E5DDD3] focus:border-[#C5A059]/60 shadow-[0_2px_12px_rgba(0,0,0,0.08),inset_0_1px_1px_rgba(255,255,255,0.85)] focus:outline-none transition-all font-sans"
            />

            <div className="absolute right-3 flex items-center gap-1">
              {customerSearchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setCustomerSearchQuery("");
                    setHighlightedIdx(-1);
                  }}
                  className="p-1 text-[#7A716A] hover:text-[#231820] transition-colors cursor-pointer"
                  title="Clear search"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => handleProductSearch()}
                className="p-1 text-[#5A534E] hover:text-[#231820] rounded-full transition-colors cursor-pointer"
                title="Search products"
                aria-label="Search products"
              >
                <Search className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          {/* Standard Real-Time Catalog Search Dropdown */}
          {searchDropdownOpen && (
            <div
              role="listbox"
              aria-label="Product search results"
              className="absolute right-0 top-full mt-2 w-[380px] sm:w-[440px] rounded-2xl bg-[#FAF6F1] border border-[#DFCBB5] shadow-[0_20px_50px_-12px_rgba(32,16,20,0.24)] z-50 text-left overflow-hidden"
            >
              {/* Header Strip */}
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#EADBC9] bg-[#F3EAE0]">
                <div className="flex items-center gap-2 text-[10.5px] font-sans uppercase tracking-[0.14em] text-[#5B4535] font-semibold">
                  <Search className="w-3.5 h-3.5 text-[#8C6D46]" />
                  <span>{searchResult ? "Search Results" : "Popular Searches"}</span>
                </div>
                {searchResult ? (
                  <span className="font-numerals text-[11px] px-2.5 py-0.5 rounded-full bg-white text-[#3A0E1E] font-semibold border border-[#DFCBB5]">
                    {searchResult.totalCount} {searchResult.totalCount === 1 ? "item" : "items"}
                  </span>
                ) : (
                  <span className="text-[10.5px] font-sans text-[#7E6959]">
                    Press Enter to search catalog
                  </span>
                )}
              </div>

              {searchResult ? (
                searchResult.hits.length > 0 ? (
                  <div>
                    {/* Optional spelling notice when typo recovery matched */}
                    {searchResult.isFuzzyFallback && (
                      <div className="px-4 py-1.5 bg-[#FDF4E7] border-b border-[#EADBC9] text-[11px] font-sans text-[#6E5133]">
                        Showing closest spelling matches for “{searchResult.query}”
                      </div>
                    )}

                    {/* Quick matching department/category narrow pills */}
                    {(searchResult.suggestedDepartments.length > 1 || searchResult.suggestedCategories.length > 0) && (
                      <div className="flex flex-wrap items-center gap-1.5 px-3.5 py-2 border-b border-[#EFE3D5] bg-[#FAF6F1]">
                        {searchResult.suggestedDepartments.length > 1 &&
                          searchResult.suggestedDepartments.map((dept) => (
                            <button
                              key={dept.gender}
                              type="button"
                              onClick={() => handleProductSearch(searchResult.query, { gender: dept.gender })}
                              className="font-numerals text-[10.5px] px-2.5 py-1 rounded-full bg-white hover:bg-[#3A0E1E] hover:text-[#FAF6F1] text-[#3B2A20] border border-[#DECBB7] transition-colors cursor-pointer capitalize"
                            >
                              {dept.gender} ({dept.count})
                            </button>
                          ))}
                        {searchResult.suggestedCategories.slice(0, 3).map((cat) => (
                          <button
                            key={cat.category}
                            type="button"
                            onClick={() => handleProductSearch(searchResult.query, { category: cat.category })}
                            className="font-numerals text-[10.5px] px-2.5 py-1 rounded-full bg-white hover:bg-[#3A0E1E] hover:text-[#FAF6F1] text-[#5B4535] border border-[#DECBB7] transition-colors cursor-pointer"
                          >
                            {cat.category}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Ranked Real Product List */}
                    <div className="divide-y divide-[#EFE3D5] max-h-[340px] overflow-y-auto">
                      {searchResult.hits.slice(0, 5).map(({ product }, idx) => {
                        const isHighlighted = idx === highlightedIdx;
                        return (
                          <button
                            key={product.id}
                            type="button"
                            onClick={() => {
                              setSelectedProductId(product.id);
                              setSearchDropdownOpen(false);
                              setHighlightedIdx(-1);
                            }}
                            onMouseEnter={() => setHighlightedIdx(idx)}
                            className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                              isHighlighted ? "bg-[#F1E6D9]" : "hover:bg-[#F5ECE2]"
                            }`}
                          >
                            <img
                              src={asset(product.images?.[0] || product.image)}
                              alt={product.title}
                              className="w-11 h-14 rounded-lg object-cover object-top shrink-0 border border-[#DFCBB5] bg-white"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="text-[13px] font-serif font-semibold text-[#231820] truncate">
                                {product.title}
                              </div>
                              <div className="text-[11px] font-sans text-[#705D50] truncate mt-0.5">
                                {product.designer} • <span className="capitalize">{product.gender}</span> • {product.fabric}
                              </div>
                              <div className="font-numerals flex items-baseline gap-2 mt-1">
                                <span className="text-[12.5px] font-bold text-[#231820]">
                                  ₹{product.price.toLocaleString("en-IN")}
                                </span>
                                {product.originalPrice > product.price && (
                                  <span className="text-[11px] text-[#9A8A7E] line-through">
                                    ₹{product.originalPrice.toLocaleString("en-IN")}
                                  </span>
                                )}
                              </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-[#8C6D46] shrink-0" />
                          </button>
                        );
                      })}
                    </div>

                    {/* View All Results CTA */}
                    <button
                      type="button"
                      onClick={() => handleProductSearch()}
                      className="w-full py-2.5 px-4 bg-[#3A0E1E] hover:bg-[#52162B] text-[#FAF6F1] text-[11px] font-sans uppercase tracking-[0.14em] flex items-center justify-center gap-2 font-semibold transition-colors cursor-pointer"
                    >
                      <span className="font-numerals">
                        View All {searchResult.totalCount} Matching {searchResult.totalCount === 1 ? "Product" : "Products"}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="p-5 text-center space-y-3">
                    <p className="text-[13px] font-serif text-[#231820]">
                      No products found for “{searchResult.query}”
                    </p>
                    <p className="text-[11.5px] font-sans text-[#705D50]">
                      Try searching by garment name, fabric, designer, or browse popular items below:
                    </p>
                    <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                      {POPULAR_PRODUCT_SEARCHES.slice(0, 4).map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => handleProductSearch(term)}
                          className="text-[11px] px-3 py-1 rounded-full bg-white hover:bg-[#3A0E1E] hover:text-[#FAF6F1] text-[#3B2A20] border border-[#DECBB7] transition-colors cursor-pointer"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                )
              ) : (
                <div className="p-4 space-y-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    {POPULAR_PRODUCT_SEARCHES.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => handleProductSearch(term)}
                        className="inline-flex items-center gap-1.5 text-[11.5px] font-sans px-3 py-1.5 rounded-full bg-white hover:bg-[#3A0E1E] hover:text-[#FAF6F1] text-[#2B1B14] border border-[#DFCBB5] transition-colors cursor-pointer"
                      >
                        <TrendingUp className="w-3 h-3 opacity-60" />
                        <span>{term}</span>
                      </button>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-[#EADBC9] flex items-center justify-between gap-2 text-[11px] font-sans text-[#6E5B4E]">
                    <span>Browse department:</span>
                    <div className="flex items-center gap-1.5">
                      {(["women", "men", "kids"] as const).map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => handleProductSearch("", { gender: g })}
                          className="px-2.5 py-1 rounded-full bg-[#EFE4D7] hover:bg-[#3A0E1E] hover:text-[#FAF6F1] text-[#2B1B14] font-medium capitalize transition-colors cursor-pointer"
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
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
