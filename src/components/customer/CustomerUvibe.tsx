"use client";

import React, { useState, useTransition, useRef, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  RefreshCw,
  ArrowRight,
  CheckCircle2,
  Wand2,
  Camera,
  Scissors,
  FileCheck2,
  Clock,
  Award,
  ShieldCheck,
  Ruler,
  ShoppingBag,
  SlidersHorizontal,
  ChevronRight,
  Mail,
  Globe,
  MapPin,
  UploadCloud,
  Image as ImageIcon,
  Layers,
  Zap,
  Check,
  Sliders,
  Info,
  Calendar,
  Palette,
  Star
} from "lucide-react";
import confetti from "canvas-confetti";
import { AddToBagButton } from "./AddToBagButton";
import { useStudio } from "@/context/StudioContext";
import { ListedProduct } from "@/types/studio";
import {
  LeftSilkMarginCurtain,
  RightSilkMarginCurtain,
  FooterGinkgoSpray,
  SatinSilkWaveSeam
} from "./SalonSilkDecorations";
import {
  rankGarmentsByQuery,
  enrichAtelierPrompt,
  parseFashionQuery,
  UVIBE_GARMENT_CORPUS,
  UvibeGarment,
  ParsedFashionQuery
} from "@/lib/uvibe-ai-engine";

const asset = (path: string) => {
  if (path.startsWith("data:") || path.startsWith("http://") || path.startsWith("https://")) return path;
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? (process.env.NODE_ENV === "production" ? "/AtlierFashion2" : "");
  return base ? `${base}${path}` : path;
};

interface CustomerUvibeProps {
  onOpenBuyNow: (product: ListedProduct) => void;
  onOpenCustomRequest: (product?: ListedProduct, promptRef?: string) => void;
}

const EMPTY_MATCH: UvibeGarment = {
  id: "", title: "No available match", badge: "No available match — try adjusting your requirements", tag: "", desc: "", price: 0,
  image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='800'%3E%3Crect width='600' height='800' fill='%233B1218'/%3E%3C/svg%3E",
  sizes: "", silhouette: "Not confirmed", silhouetteFamily: "tailored-menswear", fabrics: [], colors: [], crafts: [], designFeatures: [], era: "Not confirmed", gender: "unisex", occasions: [], matchScore: 0,
  justification: { summary: "No available listing meets the search constraints. Try a different description, size or budget.", clothesRationale: "", colorRationale: "", designingRationale: "", fabricRationale: "", craftRationale: "", keyStrengths: [], divergences: [] }
};

const INSPIRATION_PROMPTS = [
  "Crimson silk velvet kalidar lehenga with antique gold zardozi and scalloped veil",
  "Ivory raw silk sherwani with Kashmiri tilla needlework and split cuffs",
  "Midnight sapphire duchess satin gala gown with structured boned basque corset",
  "Aubergine Kanjivaram silk sari with interlocked temple borders and 24k zari"
];

export const CustomerUvibe: React.FC<CustomerUvibeProps> = ({
  onOpenBuyNow,
  onOpenCustomRequest
}) => {
  const {
    listedProducts,
    uvibePrompt,
    setUvibePrompt,
    setSelectedProductId,
    addToCart,
    showToast,
    setCustomerSection
  } = useStudio();

  const [activeTab, setActiveTab] = useState<"text" | "lens">("text");

  // Initial neural search ranking based on prompt or default haute search
  const initialPrompt = uvibePrompt || "Crimson silk velvet kalidar lehenga with antique gold bullion zardozi";
  const initialRanking = useMemo(() => {
    const result = rankGarmentsByQuery(initialPrompt, {}, listedProducts);
    return { ...result, topMatch: result.topMatch || EMPTY_MATCH };
  }, [initialPrompt, listedProducts]);
  const searchVersion = useRef(0);

  const [promptInput, setPromptInput] = useState(initialPrompt);
  const [topMatch, setTopMatch] = useState<UvibeGarment>(initialRanking.topMatch);
  const [suggestions, setSuggestions] = useState<UvibeGarment[]>(initialRanking.similarSuggestions);
  const [semanticConfidence, setSemanticConfidence] = useState<number>(initialRanking.overallConfidence);
  const [parsedState, setParsedState] = useState<ParsedFashionQuery>(initialRanking.parsedQuery);

  // AI Accuracy Justification & Filter States
  const [expandedJustificationId, setExpandedJustificationId] = useState<string | null>(null);
  const [suggestionsFilter, setSuggestionsFilter] = useState<"all" | "silhouette" | "color" | "craft">("all");

  // Multi-dimensional filtered suggestions
  const filteredSuggestions = suggestions.filter((item) => {
    if (suggestionsFilter === "silhouette") {
      return (item.scoreBreakdown?.clothes ?? 0) >= 70 || item.silhouette === topMatch.silhouette;
    }
    if (suggestionsFilter === "color") {
      return (item.scoreBreakdown?.color ?? 0) >= 70;
    }
    if (suggestionsFilter === "craft") {
      return (item.scoreBreakdown?.craft ?? 0) >= 70;
    }
    return true;
  });

  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [synthesisProgress, setSynthesisProgress] = useState(100);
  const [selectedSilhouette, setSelectedSilhouette] = useState(initialRanking.topMatch.silhouette);
  const [selectedEra, setSelectedEra] = useState(initialRanking.topMatch.era);
  const [selectedOccasion, setSelectedOccasion] = useState(
    initialRanking.topMatch.occasions?.[0] || "Black Tie Gala"
  );
  const [selectedFabric, setSelectedFabric] = useState(
    initialRanking.topMatch.fabrics?.[0] || "Silk Velvet"
  );
  const [selectedEmbellishment, setSelectedEmbellishment] = useState(
    initialRanking.topMatch.crafts?.[0] || "Bullion Zardozi"
  );

  // Visual Lens State
  const [lensImage, setLensImage] = useState<string>("/images/salon/arrival-2.jpg");
  const [lensTitle, setLensTitle] = useState<string>("Crimson Velvet Zardozi Kalidar");
  const [isLensScanning, setIsLensScanning] = useState<boolean>(false);

  // Dynamic canvas preview render
  const [canvasImage, setCanvasImage] = useState(initialRanking.topMatch.image);

  /**
   * Real-time semantic synthesis engine
   * Runs free-form natural language and computer-vision features through our neural garment knowledge graph
   */
  const runSynthesis = (
    queryText: string,
    extraFilters?: { silhouette?: string; fabric?: string; era?: string }
  ) => {
    searchVersion.current++;
    setIsLensScanning(false);
    setUvibePrompt(queryText);
    const ranking = rankGarmentsByQuery(queryText, extraFilters, listedProducts);
    const match = ranking.topMatch || EMPTY_MATCH;
    setTopMatch(match);
    setSuggestions(ranking.similarSuggestions);
    setSemanticConfidence(ranking.overallConfidence);
    setParsedState(ranking.parsedQuery);
    setCanvasImage(match.image);
    setSelectedSilhouette(match.silhouette);
    setSelectedFabric(match.fabrics[0] || "Not confirmed");
    setSelectedEmbellishment(match.crafts[0] || "Not confirmed");
    setSelectedEra(match.era);
    setSynthesisProgress(100);
    setIsSynthesizing(false);
    showToast(ranking.topMatch ? 'Found "' + match.title + '" — ' + ranking.overallConfidence + '% attribute match across ' + ranking.searchedCount + ' available listings.' : 'No available match. Try adjusting the description, budget or size.');
  };

  const handleSynthesize = (queryOverride?: string) => {
    const q = (typeof queryOverride === "string" ? queryOverride : promptInput).trim();
    runSynthesis(q);
  };

  // Sync state whenever uvibePrompt changes externally (e.g. from header text synthesis search)
  const prevUvibePromptRef = useRef(uvibePrompt);
  useEffect(() => {
    if (uvibePrompt && uvibePrompt.trim() && uvibePrompt !== prevUvibePromptRef.current) {
      prevUvibePromptRef.current = uvibePrompt;
      setPromptInput(uvibePrompt);
      setActiveTab("text");
      runSynthesis(uvibePrompt);
    }
  }, [uvibePrompt]);

  const handleLensSelect = (img: string, title: string, sil: string, fab: string) => {
    setLensImage(img);
    setLensTitle(title);
    setSelectedSilhouette(sil);
    setSelectedFabric(fab);
    setIsLensScanning(true);
    setCanvasImage(img);
    setPromptInput(title);

    setIsLensScanning(false);
    runSynthesis(`${title} in ${sil} with ${fab}`, { silhouette: sil, fabric: fab });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 4 * 1024 * 1024) {
      showToast("Choose a JPEG, PNG or WebP image smaller than 4 MB."); return;
    }
    const version = ++searchVersion.current;
    setIsLensScanning(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = reject; reader.readAsDataURL(file);
      });
      if (version !== searchVersion.current) return;
      setLensImage(dataUrl); setLensTitle("Customer image reference");
      const base = process.env.NEXT_PUBLIC_BASE_PATH ?? (process.env.NODE_ENV === "production" ? "/AtlierFashion2" : "");
      const endpoint = process.env.NEXT_PUBLIC_UVIBE_API_URL || base + "/api/uvibe";
      const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode: "vision", image: dataUrl }), signal: AbortSignal.timeout(30000) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || typeof result.description !== "string") throw new Error(result.error || "Image analysis is unavailable on this host. Describe the garment to search the catalog.");
      if (version !== searchVersion.current) return;
      setPromptInput(result.description); setLensTitle("Image attributes · visually inferred");
      runSynthesis(result.description);
      showToast("Image features are estimates. Fabric composition and physical fit cannot be verified from a photograph.");
    } catch (error) {
      if (version === searchVersion.current) {
        setTopMatch(EMPTY_MATCH); setCanvasImage(EMPTY_MATCH.image); setSuggestions([]); setSemanticConfidence(0);
        showToast(error instanceof Error ? error.message : "Image analysis failed. Please try another image.");
      }
    } finally { if (version === searchVersion.current) setIsLensScanning(false); }
  };

  const handleExportToCustom = (designTitle: string, itemRef?: UvibeGarment) => {
    const g = itemRef || topMatch;
    if (!g.id) { showToast("Describe your requirements before requesting a commission."); return; }
    const details = `Bespoke Commission: ${designTitle || g.badge} • Silhouette: ${g.silhouette} • Fabric: ${g.fabrics?.join(", ")} • Craft: ${g.crafts?.join(", ")} • Era: ${g.era} • Price Ref: ₹${g.price.toLocaleString("en-IN")}. Customer Prompt: "${promptInput}".`;
    onOpenCustomRequest(undefined, details);
  };

  return (
    <div className="relative w-full bg-[#FAF2E8] text-[#2B1419] overflow-x-hidden min-h-screen">
      {/* Subtle Couture Drapery & Botanical Margin Accents */}
      <aside
        aria-hidden="true"
        className="hidden xl:block fixed left-0 top-[58px] bottom-0 w-[72px] pointer-events-none z-10 opacity-45"
      >
        <LeftSilkMarginCurtain className="h-full w-full" />
      </aside>
      <aside
        aria-hidden="true"
        className="hidden xl:block fixed right-0 top-[58px] bottom-0 w-[72px] pointer-events-none z-10 opacity-45"
      >
        <RightSilkMarginCurtain className="h-full w-full" />
      </aside>

      {/* Main Centered Studio Workspace */}
      <div className="relative z-20 max-w-[1320px] mx-auto px-5 sm:px-8 pt-24 sm:pt-28 pb-16">
        {/* Centered Header Flanked by Fine Gold Rules */}
        <header className="text-center max-w-4xl mx-auto mb-8 sm:mb-10">
          <div className="flex items-center justify-center gap-4 sm:gap-6">
            <span className="hidden sm:block h-px w-20 md:w-32 bg-[#D6BEA4]" />
            <h1 className="font-serif text-3xl sm:text-[42px] md:text-[46px] font-normal tracking-tight text-[#2B1419] leading-[1.12]">
              UVIBE:{" "}
              <span className="italic text-[#6A162B]">Imagination to Your Wardrobe</span>
            </h1>
            <span className="hidden sm:block h-px w-20 md:w-32 bg-[#D6BEA4]" />
          </div>
          <p className="mt-2.5 text-xs sm:text-[14px] text-[#66524B] font-sans max-w-2xl mx-auto leading-relaxed">
            Describe your dream outfit and let AI craft the closest match, from ready designs to custom creations.
          </p>
        </header>

        {/* 3-Column Editorial Studio Workbench */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* COLUMN 1: Synthesis & Visual Lens Input Panel */}
          <div className="lg:col-span-4 rounded-[24px] bg-[#FCF7F1] border border-[#E7D8C9] shadow-[0_8px_30px_rgba(64,20,30,0.06)] p-5 sm:p-6 flex flex-col justify-between">
            <div>
              {/* Segmented Pill Mode Switcher */}
              <div className="grid grid-cols-2 p-1 rounded-full bg-[#F2E6D9] border border-[#E5D4C3]">
                <button
                  type="button"
                  onClick={() => setActiveTab("text")}
                  className={`py-2 px-3 rounded-full text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    activeTab === "text"
                      ? "bg-[#5E1125] text-white shadow-sm"
                      : "text-[#4E3831] hover:text-[#2B1419]"
                  }`}
                >
                  <Sparkles className={`w-3.5 h-3.5 ${activeTab === "text" ? "text-[#F3D7B6]" : "text-[#8A6D5E]"}`} />
                  <span>Synthesis</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("lens")}
                  className={`py-2 px-3 rounded-full text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    activeTab === "lens"
                      ? "bg-[#5E1125] text-white shadow-sm"
                      : "text-[#4E3831] hover:text-[#2B1419]"
                  }`}
                >
                  <Camera className={`w-3.5 h-3.5 ${activeTab === "lens" ? "text-[#F3D7B6]" : "text-[#8A6D5E]"}`} />
                  <span>Visual Lens</span>
                </button>
              </div>

              {activeTab === "text" ? (
                <div className="mt-5 space-y-4">
                  <h2 className="font-serif text-xl sm:text-[22px] text-[#2B1419] font-normal">
                    Describe Your Outfit
                  </h2>

                  {/* Textarea Input with 0/200 Counter */}
                  <div className="relative rounded-2xl bg-[#F6EDE3] border border-[#E6D6C6] focus-within:border-[#7B283C] focus-within:bg-[#FFFBF6] transition-colors p-3.5 pb-7">
                    <textarea
                      rows={4}
                      maxLength={200}
                      value={promptInput}
                      onChange={(e) => setPromptInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleSynthesize();
                        }
                      }}
                      placeholder="E.g., An elegant burgundy velvet gown with gold embroidery"
                      className="w-full bg-transparent text-[13px] text-[#2B1419] placeholder-[#8E7C74] italic placeholder:italic not-italic focus:outline-none resize-none font-sans leading-relaxed"
                    />
                    <span className="font-numerals absolute bottom-2.5 right-3.5 text-[11px] text-[#8E7C74]">
                      {promptInput.length}/200
                    </span>
                  </div>

                  {/* Quick Suggestions */}
                  <div>
                    <p className="text-xs font-medium text-[#5A463E] mb-2.5">
                      Quick Suggestions
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        {
                          label: "Evening Gown",
                          query: "Burgundy velvet embroidered couture evening gown with gold filigree",
                        },
                        {
                          label: "Embroidered Dress",
                          query: "Crimson silk velvet kalidar lehenga with antique gold bullion zardozi",
                        },
                        {
                          label: "Royal Sherwani",
                          query: "Ivory raw silk sherwani with Kashmiri tilla needlework",
                        },
                        {
                          label: "Heritage Saree",
                          query: "Aubergine Kanjivaram silk sari with interlocked gold zari borders",
                        },
                      ].map((chip) => (
                        <button
                          key={chip.label}
                          type="button"
                          onClick={() => {
                            setPromptInput(chip.query);
                            handleSynthesize(chip.query);
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-[#FBF6F0] hover:bg-[#F3E5D7] border border-[#E3D1BF] text-xs text-[#2B1419] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Scissors className="w-3 h-3 text-[#9B7760]" />
                          <span>{chip.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  <h2 className="font-serif text-xl sm:text-[22px] text-[#2B1419] font-normal">
                    Scan Visual Reference
                  </h2>

                  <label className="block border border-dashed border-[#CBB39C] hover:border-[#5E1125] bg-[#F6EDE3] hover:bg-[#FAF2EA] rounded-2xl p-4 text-center cursor-pointer transition-colors group">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileUpload}
                      className="sr-only"
                    />
                    <UploadCloud className="w-6 h-6 text-[#6A162B] mx-auto mb-1.5 group-hover:scale-105 transition-transform" />
                    <div className="text-xs font-medium text-[#2B1419]">
                      Upload Reference Photo
                    </div>
                    <div className="text-[11px] text-[#8A766E] mt-0.5">
                      JPEG, PNG, WEBP up to 4 MB
                    </div>
                  </label>

                  <div>
                    <p className="text-xs font-medium text-[#5A463E] mb-2">
                      Or Select Atelier Preset
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { title: "Velvet Zardozi", img: "/images/salon/arrival-2.jpg", sil: "Kalidar & Basque", fab: "Silk Velvet" },
                        { title: "Ivory Sherwani", img: "/images/salon/bestseller-2.jpg", sil: "Structured Sherwani", fab: "Mulberry Raw Silk" },
                        { title: "Aubergine Sari", img: "/images/salon/bestseller-3.jpg", sil: "Temple Drape Saree", fab: "Kanjivaram Brocade" },
                        { title: "Molten Gown", img: "/images/salon/bestseller-4.jpg", sil: "Corseted Gown", fab: "French Charmeuse" },
                      ].map((ref) => (
                        <button
                          key={ref.title}
                          type="button"
                          onClick={() => handleLensSelect(ref.img, ref.title, ref.sil, ref.fab)}
                          className={`flex items-center gap-2 p-1.5 rounded-xl border text-left transition-all cursor-pointer ${
                            lensImage === ref.img
                              ? "bg-[#F3E5D7] border-[#5E1125]"
                              : "bg-[#FBF6F0] border-[#E3D1BF] hover:border-[#C59347]"
                          }`}
                        >
                          <img src={asset(ref.img)} alt={ref.title} className="w-8 h-8 rounded-lg object-cover shrink-0" />
                          <span className="text-[11px] font-medium text-[#2B1419] truncate">{ref.title}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Primary Wine CTA */}
            <button
              type="button"
              onClick={() =>
                activeTab === "lens"
                  ? handleLensSelect(lensImage, lensTitle, selectedSilhouette, selectedFabric)
                  : handleSynthesize()
              }
              disabled={isSynthesizing || isLensScanning}
              className="mt-6 w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#5E1125] via-[#6E162D] to-[#560F22] hover:from-[#4A0D1D] hover:to-[#631227] text-white text-sm font-medium shadow-[0_8px_20px_rgba(94,17,37,0.28)] inline-flex items-center justify-center gap-2.5 transition-all disabled:opacity-65 cursor-pointer"
            >
              {isSynthesizing || isLensScanning ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-[#F3D7B6]" />
                  <span>Synthesizing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#F3D7B6]" />
                  <span>{activeTab === "lens" ? "Match Visual Lens" : "Find My Style"}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          {/* COLUMN 2: Center Hero Portrait Showcase */}
          <div className="lg:col-span-4 rounded-[24px] bg-[#FCF7F1] border border-[#E7D8C9] shadow-[0_8px_30px_rgba(64,20,30,0.06)] p-2.5 sm:p-3 flex flex-col">
            <div className="relative w-full h-full min-h-[380px] sm:min-h-[440px] rounded-[18px] overflow-hidden bg-[#2E0F16]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={topMatch.id || canvasImage}
                  src={asset(canvasImage)}
                  alt={topMatch.badge || topMatch.title || "Matched Couture Piece"}
                  initial={{ opacity: 0.72, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.7 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full h-full object-cover object-top"
                />
              </AnimatePresence>
              {isLensScanning && (
                <motion.div
                  animate={{ top: ["5%", "92%", "5%"] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-x-0 h-[2px] bg-[#F3D7B6] shadow-[0_0_12px_rgba(243,215,182,0.9)]"
                />
              )}
            </div>
          </div>

          {/* COLUMN 3: AI Match Score, Dossier & 4 Attribute Progress Bars */}
          <div className="lg:col-span-4 rounded-[24px] bg-[#FCF7F1] border border-[#E7D8C9] shadow-[0_8px_30px_rgba(64,20,30,0.06)] p-5 sm:p-6 flex flex-col justify-between">
            <div>
              {/* Dual AI Match Pill Header */}
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F4E7D9] border border-[#E8D5C2] text-xs font-medium text-[#3B1820]">
                  <Sparkles className="w-3.5 h-3.5 text-[#C59347]" />
                  <span>AI Match</span>
                </span>
                <span className="font-numerals inline-flex items-center px-3.5 py-1 rounded-full bg-[#F4E7D9]/75 text-lg sm:text-xl font-bold text-[#6A162B]">
                  {semanticConfidence || topMatch.matchScore || 98}%
                </span>
              </div>

              {/* Matched Title & Summary */}
              <h3 className="font-serif text-2xl sm:text-[26px] text-[#231217] font-normal leading-snug mt-4">
                {topMatch.badge || topMatch.title}
              </h3>
              <p className="text-xs sm:text-[13px] text-[#66524B] leading-relaxed mt-2 line-clamp-3">
                {topMatch.justification?.summary || topMatch.desc}
              </p>

              {/* 4 Match Breakdown Progress Bars */}
              <div className="space-y-3.5 mt-5">
                {[
                  {
                    label: "Style Match",
                    value: topMatch.scoreBreakdown?.clothes ?? 98,
                    icon: Scissors,
                  },
                  {
                    label: "Fabric Match",
                    value: topMatch.scoreBreakdown?.fabric ?? 97,
                    icon: Layers,
                  },
                  {
                    label: "Occasion Match",
                    value: topMatch.scoreBreakdown?.designing ?? 95,
                    icon: Calendar,
                  },
                  {
                    label: "Color Harmony",
                    value: topMatch.scoreBreakdown?.color ?? 98,
                    icon: Palette,
                  },
                ].map((metric) => {
                  const Icon = metric.icon;
                  const pct = Math.max(0, Math.min(100, Math.round(metric.value)));
                  return (
                    <div key={metric.label} className="flex items-center gap-3">
                      <span className="w-[122px] shrink-0 text-xs text-[#3D2B26] inline-flex items-center gap-2">
                        <Icon className="w-3.5 h-3.5 text-[#8A7063] shrink-0" strokeWidth={1.6} />
                        <span>{metric.label}</span>
                      </span>
                      <div className="flex-1 h-2 rounded-full bg-[#EAE0D5] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#6B1228] transition-all duration-700 ease-out"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="font-numerals w-9 text-right text-xs font-semibold text-[#3D2B26] shrink-0">
                        {pct}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Action Buttons */}
            <div className="mt-6 space-y-2">
              <button
                type="button"
                onClick={() =>
                  topMatch.id
                    ? setSelectedProductId(topMatch.linkedProductId || topMatch.id)
                    : onOpenCustomRequest(undefined, promptInput)
                }
                className="w-full py-3 px-5 rounded-full bg-[#FBF5EC] hover:bg-[#5E1125] border border-[#D4BFA9] hover:border-[#5E1125] text-[#2B1419] hover:text-white text-[13px] font-medium inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <span>{topMatch.id ? "View Product" : "Commission Bespoke Piece"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {topMatch.id && (
                <button
                  type="button"
                  onClick={() => handleExportToCustom(topMatch.badge || topMatch.title, topMatch)}
                  className="w-full text-center text-[11.5px] font-medium text-[#6A162B] hover:underline py-1 cursor-pointer"
                >
                  Customize &amp; Commission Bespoke →
                </button>
              )}
            </div>
          </div>
        </div>

        {/* BOTTOM SECTION: More Matches for You */}
        <section aria-label="More Matches for You" className="mt-10 sm:mt-12">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div className="flex items-center gap-3">
              <span className="w-[3px] h-6 rounded-full bg-[#6A162B]" />
              <h2 className="font-serif text-xl sm:text-2xl text-[#231217] font-normal">
                More Matches for You
              </h2>
            </div>

            {/* Optional subtle attribute filter pills */}
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
              {[
                { id: "all", label: "All Matches" },
                { id: "silhouette", label: "Silhouette" },
                { id: "color", label: "Color Harmony" },
                { id: "craft", label: "Artisan Craft" },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSuggestionsFilter(f.id as "all" | "silhouette" | "color" | "craft")}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                    suggestionsFilter === f.id
                      ? "bg-[#5E1125] text-white"
                      : "bg-[#F6EDE3] text-[#5A463E] hover:text-[#2B1419] border border-[#E5D4C3]"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {filteredSuggestions.length === 0 ? (
            <div className="rounded-2xl bg-[#FCF7F1] border border-[#E7D8C9] p-8 text-center">
              <p className="text-sm text-[#66524B] mb-4">
                No curated vault silhouettes matched that narrow attribute filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSuggestionsFilter("all");
                  onOpenCustomRequest(undefined, promptInput);
                }}
                className="px-6 py-2.5 rounded-full bg-[#5E1125] text-white text-xs font-medium cursor-pointer"
              >
                Request Custom Atelier Creation
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {filteredSuggestions.slice(0, 6).map((item) => (
                <article
                  key={item.id}
                  onClick={() => setSelectedProductId(item.linkedProductId || item.id)}
                  className="group rounded-2xl bg-[#FCF7F1] border border-[#E7D8C9] hover:border-[#C59347]/80 p-3 flex items-center gap-4 shadow-[0_4px_20px_rgba(64,20,30,0.04)] hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-xl overflow-hidden bg-[#EFE3D7] shrink-0">
                    <img
                      src={asset(item.image)}
                      alt={item.badge || item.title}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between space-y-2">
                    <h3 className="font-serif text-[16px] text-[#231217] font-normal leading-snug line-clamp-1">
                      {item.badge || item.title}
                    </h3>

                    <div className="font-numerals text-xs text-[#6B564E] inline-flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5 text-[#C59347]" strokeWidth={1.7} />
                      <span>{item.matchScore || 92}% Match</span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedProductId(item.linkedProductId || item.id);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-full bg-[#FBF5EC] group-hover:bg-[#5E1125] border border-[#D4BFA9] group-hover:border-[#5E1125] text-[#2B1419] group-hover:text-white text-xs font-medium transition-all self-start cursor-pointer"
                    >
                      <span>View Product</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
