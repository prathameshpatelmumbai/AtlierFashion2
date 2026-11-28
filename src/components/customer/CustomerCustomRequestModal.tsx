"use client";

import React, { useState, useRef } from "react";
import { useStudio } from "@/context/StudioContext";
import { ListedProduct } from "@/types/studio";
import { 
  X, 
  Scissors, 
  Ruler, 
  Sparkles, 
  Image as ImageIcon, 
  CheckCircle2, 
  ArrowRight,
  Lock,
  UploadCloud,
  Trash2,
  RefreshCw,
  Palette
} from "lucide-react";
import { PANTONE_LIBRARY } from "@/data/pantoneLibrary";

interface CustomerCustomRequestModalProps {
  product: ListedProduct | null;
  onClose: () => void;
  onSuccess: () => void;
}

const LUXURY_FABRIC_OPTIONS = [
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
  onSuccess
}) => {
  const { 
    submitExistingProductCustomization, 
    submitNewCustomizedOrder,
    setCustomerSection,
    setSelectedProductId
  } = useStudio();

  // Mode: if product is provided, "alteration", else "bespoke"
  const isAlteration = Boolean(product);

  // Common Form State
  const [requestedDesign, setRequestedDesign] = useState("");
  
  // 1. Photo Upload State (No URL)
  const [referenceImage, setReferenceImage] = useState<string>("");
  const [imageFileName, setImageFileName] = useState<string>("");
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 2. Preferred Fabric Dropdown State
  const [bespokeFabric, setBespokeFabric] = useState<string>("Pure Chanderi Silk");
  const [customFabricText, setCustomFabricText] = useState<string>("");

  // 3. Preferred Colour Palette (Pantone) State
  const [selectedPantoneCode, setSelectedPantoneCode] = useState<string>("19-3832 TCX");
  const [customColourText, setCustomColourText] = useState<string>("");

  // 4. Measurements State (Default: Manually enter size)
  const [measurementMode, setMeasurementMode] = useState<"manual" | "standard">("manual");
  const [measurementUnit, setMeasurementUnit] = useState<"in" | "cm">("in");
  const [bust, setBust] = useState<string>("36");
  const [waist, setWaist] = useState<string>("30");
  const [hips, setHips] = useState<string>("40");
  const [garmentLength, setGarmentLength] = useState<string>("56");
  const [selectedStandardSize, setSelectedStandardSize] = useState<string>("M");

  // 5. Embroidery, Work & Design Specifics
  const [alterationDetails, setAlterationDetails] = useState<string>(
    "Floor-length panelled silhouette with delicate dabka zardozi embroidery on sleeve cuffs and scalloped hem."
  );

  // 6. Notes on Timeline or Occasion
  const [customerNotes, setCustomerNotes] = useState<string>("");

  // Submission States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Active Pantone Object
  const currentPantone = PANTONE_LIBRARY.find((p) => p.code === selectedPantoneCode) || PANTONE_LIBRARY[0];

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

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileProcess(file);
  };

  const handleRemovePhoto = () => {
    setReferenceImage("");
    setImageFileName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Compile full measurements string
  const compileMeasurementsString = () => {
    if (measurementMode === "standard") {
      return `Standard Size: ${selectedStandardSize}`;
    }
    return `Bust: ${bust || "0"}${measurementUnit}, Waist: ${waist || "0"}${measurementUnit}, Hips: ${hips || "0"}${measurementUnit}, Length: ${garmentLength || "0"}${measurementUnit}`;
  };

  // Compile final fabric string
  const compileFabricString = () => {
    if (bespokeFabric === "Other / Custom Fabric Request") {
      return customFabricText ? `Custom: ${customFabricText}` : "Bespoke Custom Fabric";
    }
    return bespokeFabric;
  };

  // Compile final color string
  const compileColourString = () => {
    if (selectedPantoneCode === "custom") {
      return customColourText ? `Custom: ${customColourText}` : "Bespoke Custom Colourway";
    }
    return `${currentPantone.name} (PANTONE ${currentPantone.code})`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const finalMeasurements = compileMeasurementsString();
    const finalColour = compileColourString();
    const finalFabric = compileFabricString();

    setTimeout(() => {
      if (isAlteration && product) {
        submitExistingProductCustomization(product.id, {
          requestedSize: measurementMode === "standard" ? selectedStandardSize : "Custom Tailored",
          requestedColour: finalColour,
          requestedFabric: finalFabric,
          otherAlterations: alterationDetails,
          measurements: {
            bust: bust ? `${bust}${measurementUnit}` : undefined,
            waist: waist ? `${waist}${measurementUnit}` : undefined,
            hips: hips ? `${hips}${measurementUnit}` : undefined,
            length: garmentLength ? `${garmentLength}${measurementUnit}` : undefined
          },
          customerNotes
        });
      } else {
        submitNewCustomizedOrder({
          referenceImage: referenceImage || "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800&auto=format&fit=crop&q=80",
          requestedDesign: requestedDesign || "Bespoke Haute Couture Commission",
          measurements: finalMeasurements,
          colour: finalColour,
          fabric: finalFabric,
          alterationDetails,
          customerNotes
        });
      }

      setIsSubmitting(false);
      setSubmitted(true);
      onSuccess();
    }, 700);
  };

  const handleGoToCustomOrders = () => {
    onClose();
    setSelectedProductId(null);
    setCustomerSection("custom-orders");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-xs">
      <div className="bg-[#FFF7F9] w-full max-w-2xl rounded-3xl border border-[#D4AF37]/50 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 bg-white border-b border-[#E8D2B7] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#FAF0F2] flex items-center justify-center border border-[#E8D2B7]">
              <Scissors className="w-4 h-4 text-[#3A0E1E]" />
            </div>
            <div>
              <h3 className="font-serif text-lg text-[#231820] leading-none">
                {submitted 
                  ? "Custom Inquiry Submitted" 
                  : isAlteration 
                    ? "Request Custom Fit & Alterations" 
                    : "Commission New Bespoke Garment"}
              </h3>
              <p className="text-[10px] text-[#8F8178] font-sans mt-0.5">
                Maison Privée Haute Couture Atelier Specification Dossier
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-[#8F8178] hover:text-[#231820] hover:bg-[#FFF7F9] transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-xs">
          {submitted ? (
            /* Submission Confirmation Screen */
            <div className="text-center py-8 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-800 mx-auto flex items-center justify-center shadow-inner">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-[#C5A059]">
                  Inquiry Dispatched to Couturier
                </span>
                <h4 className="font-serif text-2xl text-[#231820] mt-1">
                  Custom Request Received
                </h4>
                <p className="text-xs text-[#8F8178] max-w-md mx-auto mt-2">
                  The atelier artisan is reviewing your specifications and will formulate a personalized quotation detailing exact pricing, material requirements, and production timeline.
                </p>
              </div>

              <div className="p-4 bg-white rounded-2xl border border-[#E8D2B7] max-w-md mx-auto text-left text-xs space-y-2 shadow-xs">
                <div className="flex items-center gap-2 text-[#3A0E1E] font-medium">
                  <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                  <span>Next Step: Designer Quotation</span>
                </div>
                <p className="text-[#8F8178] leading-relaxed">
                  You will receive a notification once the designer sends the quotation. You can then review and accept it with an initial 40% advance payment to commence creation.
                </p>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={handleGoToCustomOrders}
                  className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#3A0E1E] hover:bg-[#542333] text-white text-xs font-semibold tracking-wider uppercase flex items-center justify-center gap-2 border border-[#D4AF37]/40 shadow-sm cursor-pointer"
                >
                  <span>Track in Custom Orders</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#D4AF37]" />
                </button>
                <button
                  onClick={onClose}
                  className="w-full sm:w-auto px-6 py-3 rounded-full bg-white hover:bg-[#FFF7F9] text-[#231820] border border-[#E8D2B7] text-xs font-medium uppercase tracking-wider cursor-pointer"
                >
                  Close Window
                </button>
              </div>
            </div>
          ) : (
            /* The Custom Inquiry Form */
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Product Reference Card if Alteration Mode */}
              {isAlteration && product && (
                <div className="p-3.5 bg-white rounded-2xl border border-[#E8D2B7] flex items-center gap-3.5 shadow-2xs">
                  <img
                    src={product.images?.[0] || "/images/salon/arrival-1.jpg"}
                    alt=""
                    className="w-16 h-20 rounded-xl object-cover shrink-0 border border-[#E8D2B7]"
                  />
                  <div className="flex-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase tracking-widest text-[#C5A059] font-semibold">
                        {product.brandName}
                      </span>
                      <span className="flex items-center gap-1 text-[10px] text-[#8F8178]">
                        <Lock className="w-3 h-3 text-[#8F8178]" /> Original Piece Locked
                      </span>
                    </div>
                    <div className="font-serif text-base text-[#231820] font-light mt-0.5">
                      {product.title}
                    </div>
                    <div className="text-[#8F8178] mt-1 font-mono text-[11px]">
                      Original Listed Price: <span className="font-semibold text-[#231820]">₹{product.price.toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* FIELD 1: GARMENT CONCEPT / DESIRED DESIGN */}
              <div>
                <label className="text-[10px] uppercase font-semibold text-[#231820] tracking-wider block mb-1">
                  Garment Concept / Desired Design *
                </label>
                <input
                  type="text"
                  placeholder="e.g., Raw Silk Hand-Embroidered Anarkali with Net Dupatta"
                  value={requestedDesign}
                  onChange={(e) => setRequestedDesign(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-white rounded-xl border border-[#E8D2B7] text-[#231820] text-xs outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059] transition-all"
                />
              </div>

              {/* FIELD 2: INSPIRATION / REFERENCE IMAGE (Photo upload only, no URL) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[10px] uppercase font-semibold text-[#231820] tracking-wider">
                    Inspiration / Reference Image
                  </label>
                  <span className="text-[10px] text-[#8F8178] font-mono">
                    Upload photo from device
                  </span>
                </div>

                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handlePhotoSelect}
                  className="hidden"
                />

                {referenceImage ? (
                  /* Uploaded Photo Preview Card */
                  <div className="p-3 bg-white rounded-2xl border border-[#C5A059]/40 flex items-center justify-between gap-3 shadow-xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={referenceImage}
                        alt="Uploaded inspiration"
                        className="w-14 h-16 rounded-xl object-cover object-top border border-[#E8D2B7] shrink-0 shadow-xs"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[#3A0E1E] font-medium text-[11px]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span className="truncate">Reference Photo Attached</span>
                        </div>
                        <div className="text-[10px] text-[#8F8178] font-mono truncate mt-0.5">
                          {imageFileName || "Uploaded moodboard image"}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-2.5 py-1.5 rounded-lg bg-[#FAF0F2] hover:bg-[#F3E2E6] text-[#3A0E1E] text-[10px] font-semibold border border-[#E8D2B7] transition-colors cursor-pointer"
                      >
                        Change
                      </button>
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600 border border-rose-200 transition-colors cursor-pointer"
                        title="Remove photo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Clean Drag & Drop / Click Upload Box */
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-all bg-white hover:bg-[#FFFDFB] ${
                      isDragging
                        ? "border-[#3A0E1E] bg-[#FAF0F2]"
                        : "border-[#E8D2B7] hover:border-[#C5A059]"
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-[#FAF0F2] text-[#3A0E1E] flex items-center justify-center mx-auto mb-2 border border-[#E8D2B7]/60">
                      <UploadCloud className="w-5 h-5 text-[#C5A059]" />
                    </div>
                    <div className="text-[11px] font-medium text-[#231820]">
                      Click to upload reference photo or drag and drop
                    </div>
                    <div className="text-[10px] text-[#8F8178] font-mono mt-0.5">
                      PNG, JPG, or WebP up to 10 MB
                    </div>
                  </div>
                )}
              </div>

              {/* FIELD 3 & 4: PREFERRED FABRIC & PANTONE COLOUR PALETTE DROPDOWNS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* PREFERRED FABRIC (Dropdown) */}
                <div>
                  <label className="text-[10px] uppercase font-semibold text-[#231820] tracking-wider block mb-1">
                    Preferred Fabric
                  </label>
                  <select
                    value={bespokeFabric}
                    onChange={(e) => setBespokeFabric(e.target.value)}
                    className="w-full px-3 py-2.5 bg-white rounded-xl border border-[#E8D2B7] text-[#231820] text-xs outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059] transition-all cursor-pointer font-sans"
                  >
                    {LUXURY_FABRIC_OPTIONS.map((fab) => (
                      <option key={fab} value={fab}>
                        {fab}
                      </option>
                    ))}
                  </select>

                  {bespokeFabric === "Other / Custom Fabric Request" && (
                    <input
                      type="text"
                      placeholder="Specify custom fabric or weave..."
                      value={customFabricText}
                      onChange={(e) => setCustomFabricText(e.target.value)}
                      className="w-full mt-2 px-3 py-1.5 bg-white rounded-lg border border-[#E8D2B7] text-xs outline-none"
                    />
                  )}
                </div>

                {/* PREFERRED COLOUR PALETTE (Pantone Palette) */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[10px] uppercase font-semibold text-[#231820] tracking-wider">
                      Preferred Colour Palette
                    </label>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#FAF0F2] text-[#865040] font-semibold border border-[#E8D2B7]">
                      PANTONE TCX
                    </span>
                  </div>

                  <div className="relative">
                    <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-[#E8D2B7] focus-within:border-[#C5A059] focus-within:ring-1 focus-within:ring-[#C5A059]">
                      {selectedPantoneCode !== "custom" && (
                        <span
                          className="w-4 h-4 rounded-full border border-black/20 shrink-0 shadow-2xs"
                          style={{ backgroundColor: currentPantone.hex }}
                        />
                      )}
                      <select
                        value={selectedPantoneCode}
                        onChange={(e) => setSelectedPantoneCode(e.target.value)}
                        className="w-full bg-transparent text-[#231820] text-xs outline-none cursor-pointer truncate font-sans"
                      >
                        {PANTONE_LIBRARY.map((p) => (
                          <option key={p.code} value={p.code}>
                            {p.name} — {p.code}
                          </option>
                        ))}
                        <option value="custom">Other / Custom Mixed Palette</option>
                      </select>
                    </div>
                  </div>

                  {selectedPantoneCode === "custom" && (
                    <input
                      type="text"
                      placeholder="Describe custom shade, mix, or reference..."
                      value={customColourText}
                      onChange={(e) => setCustomColourText(e.target.value)}
                      className="w-full mt-2 px-3 py-1.5 bg-white rounded-lg border border-[#E8D2B7] text-xs outline-none"
                    />
                  )}
                </div>
              </div>

              {/* FIELD 5: MEASUREMENTS (Default: Manually enter size / Alternative: Pick size) */}
              <div className="p-4 bg-white rounded-2xl border border-[#E8D2B7] space-y-3.5 shadow-2xs">
                {/* Mode Segmented Controls */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E8D2B7]/60 pb-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#231820]">
                    <Ruler className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Measurements & Silhouette Dimensions *</span>
                  </div>

                  {/* Mode Tabs: Manually Enter Size (Default) vs Pick Standard Size */}
                  <div className="flex items-center bg-[#FAF0F2] p-0.5 rounded-lg border border-[#E8D2B7] self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={() => setMeasurementMode("manual")}
                      className={`px-3 py-1 rounded-md text-[10px] font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                        measurementMode === "manual"
                          ? "bg-[#3A0E1E] text-white shadow-xs"
                          : "text-[#8F8178] hover:text-[#231820]"
                      }`}
                    >
                      Manually Enter Size
                    </button>
                    <button
                      type="button"
                      onClick={() => setMeasurementMode("standard")}
                      className={`px-3 py-1 rounded-md text-[10px] font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                        measurementMode === "standard"
                          ? "bg-[#3A0E1E] text-white shadow-xs"
                          : "text-[#8F8178] hover:text-[#231820]"
                      }`}
                    >
                      Pick Standard Size
                    </button>
                  </div>
                </div>

                {/* Sub-view 1: MANUALLY ENTER SIZE (Default) */}
                {measurementMode === "manual" && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-[#8F8178] uppercase tracking-wider font-semibold">
                        Fill in specific body measurements
                      </span>
                      {/* Unit Selector: Inches vs Centimeters */}
                      <div className="flex items-center gap-1 bg-[#FAF7F2] p-0.5 rounded border border-[#E8D2B7]">
                        <button
                          type="button"
                          onClick={() => setMeasurementUnit("in")}
                          className={`px-2 py-0.5 rounded text-[9.5px] font-mono font-semibold uppercase transition-colors cursor-pointer ${
                            measurementUnit === "in"
                              ? "bg-[#C5A059] text-white"
                              : "text-[#8F8178] hover:text-[#231820]"
                          }`}
                        >
                          Inches (in)
                        </button>
                        <button
                          type="button"
                          onClick={() => setMeasurementUnit("cm")}
                          className={`px-2 py-0.5 rounded text-[9.5px] font-mono font-semibold uppercase transition-colors cursor-pointer ${
                            measurementUnit === "cm"
                              ? "bg-[#C5A059] text-white"
                              : "text-[#8F8178] hover:text-[#231820]"
                          }`}
                        >
                          Centimeters (cm)
                        </button>
                      </div>
                    </div>

                    {/* 4 Separate Fields in a Row: Bust, Waist, Hips, Length */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                      <div>
                        <label className="text-[10px] font-semibold text-[#3A0E1E] uppercase tracking-wide block mb-1">
                          Bust ({measurementUnit})
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          placeholder={measurementUnit === "in" ? "36" : "91"}
                          value={bust}
                          onChange={(e) => setBust(e.target.value)}
                          className="w-full px-3 py-2 bg-[#FAF7F2] rounded-xl border border-[#E8D2B7] text-xs text-[#231820] font-mono font-semibold outline-none focus:border-[#C5A059]"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold text-[#3A0E1E] uppercase tracking-wide block mb-1">
                          Waist ({measurementUnit})
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          placeholder={measurementUnit === "in" ? "30" : "76"}
                          value={waist}
                          onChange={(e) => setWaist(e.target.value)}
                          className="w-full px-3 py-2 bg-[#FAF7F2] rounded-xl border border-[#E8D2B7] text-xs text-[#231820] font-mono font-semibold outline-none focus:border-[#C5A059]"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold text-[#3A0E1E] uppercase tracking-wide block mb-1">
                          Hips ({measurementUnit})
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          placeholder={measurementUnit === "in" ? "40" : "102"}
                          value={hips}
                          onChange={(e) => setHips(e.target.value)}
                          className="w-full px-3 py-2 bg-[#FAF7F2] rounded-xl border border-[#E8D2B7] text-xs text-[#231820] font-mono font-semibold outline-none focus:border-[#C5A059]"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold text-[#3A0E1E] uppercase tracking-wide block mb-1">
                          Length ({measurementUnit})
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          placeholder={measurementUnit === "in" ? "56" : "142"}
                          value={garmentLength}
                          onChange={(e) => setGarmentLength(e.target.value)}
                          className="w-full px-3 py-2 bg-[#FAF7F2] rounded-xl border border-[#E8D2B7] text-xs text-[#231820] font-mono font-semibold outline-none focus:border-[#C5A059]"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Sub-view 2: PICK STANDARD SIZE */}
                {measurementMode === "standard" && (
                  <div className="space-y-2 pt-1">
                    <span className="text-[10px] text-[#8F8178] uppercase tracking-wider font-semibold block">
                      Select your salon benchmark size
                    </span>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {STANDARD_SIZES.map((sz) => (
                        <button
                          key={sz.label}
                          type="button"
                          onClick={() => setSelectedStandardSize(sz.label)}
                          className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                            selectedStandardSize === sz.label
                              ? "bg-[#3A0E1E] text-white border-[#3A0E1E] shadow-sm ring-1 ring-[#C5A059]"
                              : "bg-[#FAF7F2] text-[#231820] border-[#E8D2B7] hover:border-[#C5A059]"
                          }`}
                        >
                          <div className="font-bold text-xs">{sz.label}</div>
                          <div className={`text-[8.5px] truncate mt-0.5 ${selectedStandardSize === sz.label ? "text-[#E8D2B7]" : "text-[#8F8178]"}`}>
                            {sz.desc}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* FIELD 6: EMBROIDERY, WORK & DESIGN SPECIFICS */}
              <div>
                <label className="text-[10px] uppercase font-semibold text-[#231820] tracking-wider block mb-1">
                  Embroidery, Work & Design Specifics
                </label>
                <textarea
                  rows={3}
                  value={alterationDetails}
                  onChange={(e) => setAlterationDetails(e.target.value)}
                  placeholder="e.g., Floor-length panelled silhouette with delicate dabka zardozi embroidery on sleeve cuffs, scalloped hem, neckline detailing..."
                  className="w-full px-3.5 py-2.5 bg-white rounded-xl border border-[#E8D2B7] text-[#231820] text-xs outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059] transition-all resize-none font-sans leading-relaxed"
                />
              </div>

              {/* FIELD 7: NOTES ON TIMELINE OR OCCASION */}
              <div>
                <label className="text-[10px] uppercase font-semibold text-[#231820] tracking-wider block mb-1">
                  Notes on Timeline or Occasion
                </label>
                <input
                  type="text"
                  placeholder="e.g., Needed for reception dinner, prefer delivery by mid-December."
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white rounded-xl border border-[#E8D2B7] text-[#231820] text-xs outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059] transition-all font-sans"
                />
              </div>

              {/* SUBMIT BUTTON */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-full bg-[#3A0E1E] hover:bg-[#542333] disabled:bg-[#8F8178] text-white text-xs font-semibold tracking-widest uppercase transition-all shadow-md flex items-center justify-center gap-2 border border-[#D4AF37]/40 cursor-pointer"
                >
                  {isSubmitting ? (
                    <span>Submitting Inquiry to Atelier...</span>
                  ) : (
                    <>
                      <Scissors className="w-4 h-4 text-[#D4AF37]" />
                      <span>Submit Custom Inquiry for Quotation</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
