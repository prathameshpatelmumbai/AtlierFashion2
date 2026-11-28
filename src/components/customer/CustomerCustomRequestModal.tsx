"use client";

import React, { useState, useRef } from "react";
import { useStudio } from "@/context/StudioContext";
import { ListedProduct } from "@/types/studio";
import { 
  X, 
  Sparkles, 
  Image as ImageIcon, 
  Layers, 
  Paperclip, 
  CheckCircle2, 
  ChevronRight, 
  Trash2, 
  RefreshCw,
  Shirt
} from "lucide-react";
import { PANTONE_LIBRARY, PantoneColor } from "@/data/pantoneLibrary";

interface CustomerCustomRequestModalProps {
  product: ListedProduct | null;
  onClose: () => void;
  onSuccess: () => void;
}

const LUXURY_FABRIC_OPTIONS = [
  "Select Fabric",
  "Pure Chanderi Silk",
  "Mulberry Silk",
  "Silk Velvet",
  "Pure Organza Silk",
  "Banarasi Katan Silk",
  "Raw Silk (Matka / Tussar)",
  "Tussar Georgette",
  "French Chantilly Lace",
  "Gold / Silver Silk Brocade",
  "Fine Cashmere Wool",
  "Tissue Silk",
  "Italian Cotton Poplin",
  "Heavy Crepe de Chine",
  "Linen Satin",
  "Other / Custom Fabric Request"
];

const CATEGORY_OPTIONS = [
  "Select Category",
  "Sherwanis & Bandhgalas",
  "Lehengas & Sets",
  "Sarees & Drapes",
  "Kurtas & Bundis",
  "Anarkalis & Gowns",
  "Indo-Western & Fusion",
  "Tuxedos & Bespoke Suits",
  "Bridal Trousseau",
  "Kids Haute Couture",
  "Other / Custom Silhouette"
];

const CURATED_PALETTES = [
  { id: "wine", hex: "#4A1220", name: "Cabernet Velvet / Wine" },
  { id: "ivory", hex: "#F7EFE6", name: "Ivory / Raw Cream" },
  { id: "rosegold", hex: "#E4C9B8", name: "Rose Gold Sheen" },
  { id: "taupe", hex: "#D0C1B5", name: "Antique Champagne" },
  { id: "navy", hex: "#152238", name: "Midnight Peony" }
];

const STANDARD_SIZES = [
  { label: "XS", desc: "Bust 32\" / Waist 26\"" },
  { label: "S", desc: "Bust 34\" / Waist 28\"" },
  { label: "M", desc: "Bust 36\" / Waist 30\"" },
  { label: "L", desc: "Bust 38\" / Waist 32\"" },
  { label: "XL", desc: "Bust 40\" / Waist 34\"" },
  { label: "XXL", desc: "Bust 42\" / Waist 36\"" }
];

export const CustomerCustomRequestModal: React.FC<CustomerCustomRequestModalProps> = ({
  product,
  onClose,
  onSuccess,
}) => {
  const { submitNewCustomizedOrder, submitExistingProductCustomization } = useStudio();
  const isAlteration = Boolean(product);

  // 1. Gender State ("men" | "women")
  const [gender, setGender] = useState<"men" | "women">("men");

  // 2. Category State
  const [category, setCategory] = useState<string>("Select Category");

  // 3. Garment Concept / Desired Design
  const [requestedDesign, setRequestedDesign] = useState<string>(
    product?.title || ""
  );

  // 4. Photo Upload State
  const [referenceImage, setReferenceImage] = useState<string>(
    product?.images?.[0] || ""
  );
  const [imageFileName, setImageFileName] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const attachmentInputRef = useRef<HTMLInputElement>(null);
  const [attachedFiles, setAttachedFiles] = useState<string[]>([]);

  // 5. Preferred Fabric
  const [bespokeFabric, setBespokeFabric] = useState<string>("Select Fabric");

  // 6. Colour Palette State
  const [selectedPaletteId, setSelectedPaletteId] = useState<string>("wine");
  const [showPantonePicker, setShowPantonePicker] = useState<boolean>(false);
  const [selectedPantone, setSelectedPantone] = useState<PantoneColor | null>(null);
  const [customColourText, setCustomColourText] = useState<string>("");

  // 7. Measurements State
  const [measurementMode, setMeasurementMode] = useState<"manual" | "standard">("manual");
  const [measurementUnit, setMeasurementUnit] = useState<"in" | "cm">("in");
  const [bust, setBust] = useState<string>("");
  const [waist, setWaist] = useState<string>("");
  const [hips, setHips] = useState<string>("");
  const [garmentLength, setGarmentLength] = useState<string>("");
  const [selectedStandardSize, setSelectedStandardSize] = useState<string>("M");

  // 8. Embroidery, Work & Design Specifics
  const [alterationDetails, setAlterationDetails] = useState<string>("");

  // 9. Notes on Timeline or Occasion
  const [customerNotes, setCustomerNotes] = useState<string>("");

  // Submission States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Photo Upload Handlers
  const handleFileProcess = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file (PNG, JPG, WebP).");
      return;
    }
    setImageFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setReferenceImage(String(e.target.result));
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileProcess(file);
  };

  const handleRemovePhoto = () => {
    setReferenceImage("");
    setImageFileName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleAttachmentSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachedFiles((prev) => [...prev, file.name]);
    }
  };

  // Compile full measurements string
  const compileMeasurementsString = () => {
    if (measurementMode === "standard") {
      return `Standard Size: ${selectedStandardSize}`;
    }
    const parts = [];
    if (bust) parts.push(`Bust: ${bust}${measurementUnit}`);
    if (waist) parts.push(`Waist: ${waist}${measurementUnit}`);
    if (hips) parts.push(`Hips: ${hips}${measurementUnit}`);
    if (garmentLength) parts.push(`Length: ${garmentLength}${measurementUnit}`);
    return parts.length > 0 ? parts.join(", ") : "Tailored to bespoke profile";
  };

  // Compile final color string
  const compileColourString = () => {
    if (selectedPantone) {
      return `${selectedPantone.name} (${selectedPantone.code})`;
    }
    const cur = CURATED_PALETTES.find((p) => p.id === selectedPaletteId);
    if (cur) return cur.name;
    return customColourText || "Bespoke Palette";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const finalMeasurements = compileMeasurementsString();
    const finalColour = compileColourString();
    const finalFabric = bespokeFabric !== "Select Fabric" ? bespokeFabric : "Pure Chanderi Silk";
    const finalCategory = category !== "Select Category" ? category : (gender === "men" ? "Sherwanis & Bandhgalas" : "Lehengas & Sets");

    setTimeout(() => {
      if (isAlteration && product) {
        submitExistingProductCustomization(product.id, {
          requestedSize: measurementMode === "standard" ? selectedStandardSize : "Custom Tailored",
          requestedColour: finalColour,
          requestedFabric: finalFabric,
          otherAlterations: `${gender.toUpperCase()} • ${finalCategory} • ${alterationDetails}`,
          measurements: {
            bust: bust ? `${bust}${measurementUnit}` : undefined,
            waist: waist ? `${waist}${measurementUnit}` : undefined,
            hips: hips ? `${hips}${measurementUnit}` : undefined,
            length: garmentLength ? `${garmentLength}${measurementUnit}` : undefined,
          },
          customerNotes,
        });
      } else {
        submitNewCustomizedOrder({
          referenceImage: referenceImage || "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800&auto=format&fit=crop&q=80",
          requestedDesign: requestedDesign || `${finalCategory} Haute Couture Creation`,
          measurements: finalMeasurements,
          colour: finalColour,
          fabric: finalFabric,
          alterationDetails: `[${gender.toUpperCase()} • ${finalCategory}] ${alterationDetails}`,
          customerNotes,
        });
      }

      setIsSubmitting(false);
      setSubmitted(true);

      setTimeout(() => {
        onSuccess();
      }, 1400);
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div 
        className="bg-[#FFFDFB] w-full max-w-3xl rounded-[28px] border border-[#E8D2B7]/80 shadow-2xl overflow-hidden my-auto relative animate-fadeIn"
        style={{ boxShadow: "0 25px 60px -15px rgba(35, 24, 32, 0.25)" }}
      >
        {/* MODAL HEADER */}
        <div className="px-6 sm:px-8 pt-6 pb-4 flex items-start justify-between border-b border-[#E8D2B7]/40">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[#C5A059] text-base leading-none">✦</span>
              <h2 className="font-serif text-xl sm:text-2xl text-[#231820] font-light tracking-tight">
                Commission New Bespoke Garment
              </h2>
            </div>
            <p className="text-xs text-[#7D6B60] font-sans">
              Tell us about your custom piece. Our designers will bring your vision to life.
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-full text-[#8F8178] hover:text-[#231820] hover:bg-[#F5EBE1]/50 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* MODAL BODY */}
        {submitted ? (
          <div className="p-10 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="font-serif text-2xl text-[#231820] font-light">
              Custom Inquiry Successfully Transmitted
            </h3>
            <p className="text-xs text-[#8F8178] max-w-md mx-auto leading-relaxed">
              Your bespoke specifications and reference images have been routed to the master atelier. Quotations and craft milestones will appear in your Custom Enquiries.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="px-6 sm:px-8 py-5 space-y-4">
            
            {/* ROW 1: GENDER & CATEGORY */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Gender */}
              <div>
                <label className="text-[10px] uppercase font-semibold text-[#231820] tracking-wider block mb-1.5">
                  Gender *
                </label>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setGender("men")}
                    className={`flex-1 py-2 px-4 rounded-full text-xs font-medium tracking-wide flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      gender === "men"
                        ? "bg-[#3A0E1E] text-white border border-[#3A0E1E] shadow-xs"
                        : "bg-white text-[#231820] border border-[#E8D2B7]/80 hover:bg-[#FFF9F5]"
                    }`}
                  >
                    <span>♂ Men</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setGender("women")}
                    className={`flex-1 py-2 px-4 rounded-full text-xs font-medium tracking-wide flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      gender === "women"
                        ? "bg-[#3A0E1E] text-white border border-[#3A0E1E] shadow-xs"
                        : "bg-white text-[#231820] border border-[#E8D2B7]/80 hover:bg-[#FFF9F5]"
                    }`}
                  >
                    <span>♀ Women</span>
                  </button>
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="text-[10px] uppercase font-semibold text-[#231820] tracking-wider block mb-1.5">
                  Category *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-[#8F8178]">
                    <Shirt className="w-3.5 h-3.5" />
                  </div>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    required
                    className="w-full pl-9 pr-8 py-2 bg-white rounded-xl border border-[#E8D2B7]/80 text-[#231820] text-xs outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059] transition-all cursor-pointer appearance-none font-sans"
                  >
                    {CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-3.5 flex items-center pointer-events-none text-[#8F8178]">
                    <span className="text-[10px]">▼</span>
                  </div>
                </div>
              </div>
            </div>

            {/* ROW 2: GARMENT CONCEPT / DESIRED DESIGN */}
            <div>
              <label className="text-[10px] uppercase font-semibold text-[#231820] tracking-wider block mb-1.5">
                Garment Concept / Desired Design *
              </label>
              <input
                type="text"
                required
                value={requestedDesign}
                onChange={(e) => setRequestedDesign(e.target.value)}
                placeholder="e.g. – Raw Silk Hand-Embroidered Anarkali with Net Dupatta"
                className="w-full px-3.5 py-2 bg-white rounded-xl border border-[#E8D2B7]/80 text-[#231820] text-xs outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059] transition-all font-sans"
              />
            </div>

            {/* ROW 3: INSPIRATION / REFERENCE IMAGE & PREFERRED FABRIC */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Reference Image */}
              <div>
                <label className="text-[10px] uppercase font-semibold text-[#231820] tracking-wider block mb-1.5">
                  Inspiration / Reference Image
                </label>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handlePhotoSelect}
                  className="hidden"
                />

                {referenceImage ? (
                  <div className="relative p-2.5 bg-white rounded-xl border border-[#E8D2B7]/80 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#FFF7F9] border border-[#E8D2B7] shrink-0">
                        <img
                          src={referenceImage}
                          alt="Preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-[#231820] truncate">
                          {imageFileName || "Reference Garment"}
                        </div>
                        <div className="text-[10px] text-emerald-700">Photo attached</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="p-1.5 rounded-md hover:bg-[#FFF7F9] text-[#8F8178] hover:text-[#231820] transition-colors"
                        title="Change"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="p-1.5 rounded-md hover:bg-rose-50 text-rose-600 transition-colors"
                        title="Remove"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border border-dashed border-[#E8D2B7] rounded-xl p-3 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-[#FFF9F5] transition-colors min-h-[72px]"
                  >
                    <div className="flex items-center gap-2 text-xs font-medium text-[#231820]">
                      <ImageIcon className="w-4 h-4 text-[#8F8178]" />
                      <span>Upload Reference Image</span>
                    </div>
                    <span className="text-[10px] text-[#8F8178] mt-0.5">
                      JPG, PNG up to 10MB
                    </span>
                  </div>
                )}
              </div>

              {/* Preferred Fabric */}
              <div>
                <label className="text-[10px] uppercase font-semibold text-[#231820] tracking-wider block mb-1.5">
                  Preferred Fabric *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-[#8F8178]">
                    <Layers className="w-3.5 h-3.5" />
                  </div>
                  <select
                    value={bespokeFabric}
                    onChange={(e) => setBespokeFabric(e.target.value)}
                    required
                    className="w-full pl-9 pr-8 py-2 bg-white rounded-xl border border-[#E8D2B7]/80 text-[#231820] text-xs outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059] transition-all cursor-pointer appearance-none font-sans"
                  >
                    {LUXURY_FABRIC_OPTIONS.map((fab) => (
                      <option key={fab} value={fab}>
                        {fab}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-3.5 flex items-center pointer-events-none text-[#8F8178]">
                    <span className="text-[10px]">▼</span>
                  </div>
                </div>
              </div>
            </div>

            {/* ROW 4: PREFERRED COLOUR PALETTE & MEASUREMENTS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Preferred Colour Palette */}
              <div>
                <label className="text-[10px] uppercase font-semibold text-[#231820] tracking-wider block mb-1.5">
                  Preferred Colour Palette *
                </label>
                
                {/* 5 Swatches + Plus Button */}
                <div className="flex items-center gap-2.5">
                  {CURATED_PALETTES.map((palette) => {
                    const isSelected = selectedPaletteId === palette.id && !selectedPantone;
                    return (
                      <button
                        key={palette.id}
                        type="button"
                        onClick={() => {
                          setSelectedPaletteId(palette.id);
                          setSelectedPantone(null);
                        }}
                        title={palette.name}
                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-black/10 transition-transform cursor-pointer relative ${
                          isSelected ? "ring-2 ring-offset-2 ring-[#3A0E1E] scale-105" : "hover:scale-105"
                        }`}
                        style={{ backgroundColor: palette.hex }}
                      />
                    );
                  })}

                  {/* Plus / Custom Button */}
                  <button
                    type="button"
                    onClick={() => setShowPantonePicker((prev) => !prev)}
                    title="Select custom or Pantone colour"
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-dashed border-[#8F8178] bg-white text-[#231820] flex items-center justify-center text-sm font-light hover:bg-[#FFF9F5] transition-colors cursor-pointer"
                  >
                    +
                  </button>
                </div>

                {/* Select from Pantone > Link */}
                <div className="mt-2">
                  <button
                    type="button"
                    onClick={() => setShowPantonePicker((prev) => !prev)}
                    className="text-xs text-[#231820] font-medium hover:text-[#C5A059] flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <span>Select from Pantone</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#8F8178]" />
                  </button>
                </div>

                {/* Inline Pantone Library Selector if open */}
                {showPantonePicker && (
                  <div className="mt-2 p-2.5 bg-white rounded-xl border border-[#E8D2B7] space-y-2 text-xs animate-fadeIn">
                    <div className="flex items-center justify-between text-[11px] text-[#8F8178]">
                      <span>Official Pantone TCX Library</span>
                      <button
                        type="button"
                        onClick={() => setShowPantonePicker(false)}
                        className="text-[#8F8178] hover:text-[#231820]"
                      >
                        ✕
                      </button>
                    </div>
                    <select
                      value={selectedPantone?.code || ""}
                      onChange={(e) => {
                        const found = PANTONE_LIBRARY.find((p) => p.code === e.target.value);
                        if (found) {
                          setSelectedPantone(found);
                          setSelectedPaletteId("");
                        }
                      }}
                      className="w-full px-2.5 py-1.5 bg-[#FFFDFB] rounded-lg border border-[#E8D2B7] text-xs text-[#231820] outline-none"
                    >
                      <option value="">Choose Pantone Shade...</option>
                      {PANTONE_LIBRARY.map((item) => (
                        <option key={item.code} value={item.code}>
                          {item.name} — {item.code}
                        </option>
                      ))}
                    </select>
                    {selectedPantone && (
                      <div className="flex items-center gap-2 text-[11px] text-[#231820]">
                        <span 
                          className="w-3.5 h-3.5 rounded-full border border-black/10 inline-block" 
                          style={{ backgroundColor: selectedPantone.hex }}
                        />
                        <span>Selected: <strong>{selectedPantone.name}</strong> ({selectedPantone.code})</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Measurements */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[10px] uppercase font-semibold text-[#231820] tracking-wider">
                    Measurements *
                  </label>

                  {/* Inches / CM Toggle */}
                  <div className="flex items-center gap-1 bg-[#F8EFE7] p-0.5 rounded-md">
                    <button
                      type="button"
                      onClick={() => setMeasurementUnit("in")}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold tracking-wider transition-colors cursor-pointer ${
                        measurementUnit === "in"
                          ? "bg-[#3A0E1E] text-white shadow-xs"
                          : "text-[#231820] hover:text-[#3A0E1E]"
                      }`}
                    >
                      INCHES
                    </button>
                    <button
                      type="button"
                      onClick={() => setMeasurementUnit("cm")}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold tracking-wider transition-colors cursor-pointer ${
                        measurementUnit === "cm"
                          ? "bg-[#3A0E1E] text-white shadow-xs"
                          : "text-[#231820] hover:text-[#3A0E1E]"
                      }`}
                    >
                      CM
                    </button>
                  </div>
                </div>

                {/* Sub-mode: Enter Measurements vs Pick Size */}
                <div className="flex items-center gap-2 mb-2">
                  <button
                    type="button"
                    onClick={() => setMeasurementMode("manual")}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      measurementMode === "manual"
                        ? "bg-[#3A0E1E] text-white shadow-xs"
                        : "bg-white text-[#231820] border border-[#E8D2B7]/80 hover:bg-[#FFF9F5]"
                    }`}
                  >
                    Enter Measurements
                  </button>
                  <button
                    type="button"
                    onClick={() => setMeasurementMode("standard")}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      measurementMode === "standard"
                        ? "bg-[#3A0E1E] text-white shadow-xs"
                        : "bg-white text-[#231820] border border-[#E8D2B7]/80 hover:bg-[#FFF9F5]"
                    }`}
                  >
                    Pick Size
                  </button>
                </div>

                {/* Enter Measurements 4-Inputs Grid */}
                {measurementMode === "manual" ? (
                  <div className="grid grid-cols-4 gap-2">
                    <div>
                      <span className="text-[10px] text-[#8F8178] block mb-0.5">Bust</span>
                      <input
                        type="number"
                        value={bust}
                        onChange={(e) => setBust(e.target.value)}
                        placeholder="e.g. 32"
                        className="w-full px-2 py-1.5 bg-white rounded-lg border border-[#E8D2B7]/80 text-[#231820] text-xs outline-none focus:border-[#C5A059] text-center"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-[#8F8178] block mb-0.5">Waist</span>
                      <input
                        type="number"
                        value={waist}
                        onChange={(e) => setWaist(e.target.value)}
                        placeholder="e.g. 28"
                        className="w-full px-2 py-1.5 bg-white rounded-lg border border-[#E8D2B7]/80 text-[#231820] text-xs outline-none focus:border-[#C5A059] text-center"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-[#8F8178] block mb-0.5">Hips</span>
                      <input
                        type="number"
                        value={hips}
                        onChange={(e) => setHips(e.target.value)}
                        placeholder="e.g. 36"
                        className="w-full px-2 py-1.5 bg-white rounded-lg border border-[#E8D2B7]/80 text-[#231820] text-xs outline-none focus:border-[#C5A059] text-center"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-[#8F8178] block mb-0.5">Length</span>
                      <input
                        type="number"
                        value={garmentLength}
                        onChange={(e) => setGarmentLength(e.target.value)}
                        placeholder="e.g. 58"
                        className="w-full px-2 py-1.5 bg-white rounded-lg border border-[#E8D2B7]/80 text-[#231820] text-xs outline-none focus:border-[#C5A059] text-center"
                      />
                    </div>
                  </div>
                ) : (
                  /* Pick Standard Size Grid */
                  <div className="grid grid-cols-6 gap-1.5">
                    {STANDARD_SIZES.map((size) => (
                      <button
                        key={size.label}
                        type="button"
                        onClick={() => setSelectedStandardSize(size.label)}
                        className={`py-1.5 rounded-lg text-xs font-semibold tracking-wider transition-all cursor-pointer ${
                          selectedStandardSize === size.label
                            ? "bg-[#3A0E1E] text-white shadow-xs"
                            : "bg-white text-[#231820] border border-[#E8D2B7] hover:bg-[#FFF7F9]"
                        }`}
                      >
                        {size.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* ROW 5: EMBROIDERY, WORK & DESIGN SPECIFICS */}
            <div>
              <label className="text-[10px] uppercase font-semibold text-[#231820] tracking-wider block mb-1.5">
                Embroidery, Work & Design Specifics
              </label>
              <div className="relative">
                <textarea
                  rows={2}
                  value={alterationDetails}
                  onChange={(e) => setAlterationDetails(e.target.value)}
                  placeholder="e.g. – Floral embroidery with delicate dabka, zari and sequins on sleeves..."
                  className="w-full px-3.5 py-2.5 pr-10 bg-white rounded-xl border border-[#E8D2B7]/80 text-[#231820] text-xs outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059] transition-all resize-none font-sans"
                />

                {/* Paperclip attachment icon inside textarea */}
                <input
                  type="file"
                  ref={attachmentInputRef}
                  onChange={handleAttachmentSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => attachmentInputRef.current?.click()}
                  title="Attach design sketch or reference document"
                  className="absolute right-3 bottom-3 p-1 text-[#8F8178] hover:text-[#231820] transition-colors cursor-pointer"
                >
                  <Paperclip className="w-4 h-4" />
                </button>
              </div>

              {attachedFiles.length > 0 && (
                <div className="mt-1 flex flex-wrap gap-2 text-[10px] text-[#8F8178]">
                  {attachedFiles.map((fn, idx) => (
                    <span key={idx} className="bg-[#FFF7F9] px-2 py-0.5 rounded border border-[#E8D2B7]">
                      📎 {fn}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* ROW 6: NOTES ON TIMELINE OR OCCASION */}
            <div>
              <label className="text-[10px] uppercase font-semibold text-[#231820] tracking-wider block mb-1.5">
                Notes on Timeline or Occasion
              </label>
              <input
                type="text"
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
                placeholder="e.g. – Needed for reception dinner, prefer delivery by 1st December..."
                className="w-full px-3.5 py-2 bg-white rounded-xl border border-[#E8D2B7]/80 text-[#231820] text-xs outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059] transition-all font-sans"
              />
            </div>

            {/* SUBMIT BUTTON */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-full bg-[#3A0E1E] hover:bg-[#542333] disabled:bg-[#8F8178] text-white text-xs font-semibold tracking-wider uppercase transition-all shadow-md flex items-center justify-center gap-2 border border-[#D4AF37]/40 cursor-pointer"
              >
                {isSubmitting ? (
                  <span>Transmitting Enquiry to Atelier...</span>
                ) : (
                  <>
                    <span className="text-[#D4AF37] text-sm">✦</span>
                    <span>Submit Custom Enquiry</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
