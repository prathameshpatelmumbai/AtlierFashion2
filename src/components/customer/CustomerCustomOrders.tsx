"use client";

import React, { useState } from "react";
import { useStudio } from "@/context/StudioContext";
import { CustomOrder } from "@/types/studio";
import {
  Scissors,
  Clock,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Calendar,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Lock,
  ChevronRight,
  ChevronLeft,
  MapPin,
  Check,
  Image as ImageIcon,
  BadgeCheck,
  Star,
  X,
  Hourglass,
  Package,
  Truck
} from "lucide-react";

interface CustomerCustomOrdersProps {
  onOpenNewCommission: () => void;
}

const BASE_PATH =
  process.env.NEXT_PUBLIC_BASE_PATH ??
  (process.env.NODE_ENV === "production" ? "/AtlierFashion2" : "");
const assetPath = (path: string) =>
  /^https?:\/\//.test(path)
    ? path
    : path.startsWith(`${BASE_PATH}/`) && BASE_PATH
    ? path
    : `${BASE_PATH}${path}`;

interface DesignerQuoteOption {
  id: string;
  atelierName: string;
  designerName: string;
  initial: string;
  city: string;
  price: number;
  deliveryDays: number;
  isRecommended?: boolean;
  includes: string[];
  rating: string;
  experienceYears: number;
  specialty: string;
  bio: string;
}

// Helper to map colour description string to rich swatch CSS
function getSwatchStyle(colourName?: string): React.CSSProperties {
  const c = (colourName || "Midnight Blue").toLowerCase();
  if (c.includes("midnight") || c.includes("navy") || c.includes("blue")) {
    return {
      background: "radial-gradient(circle at 35% 35%, #23407A 0%, #0A1533 65%, #040917 100%)",
    };
  }
  if (c.includes("rose") || c.includes("gold") || c.includes("champagne")) {
    return {
      background: "radial-gradient(circle at 35% 35%, #F2D7B6 0%, #C68B6B 65%, #8F5642 100%)",
    };
  }
  if (c.includes("ivory") || c.includes("white") || c.includes("cream") || c.includes("ecru")) {
    return {
      background: "radial-gradient(circle at 35% 35%, #FFFFFF 0%, #EFE6D5 70%, #D9CBB5 100%)",
    };
  }
  if (c.includes("wine") || c.includes("maroon") || c.includes("crimson") || c.includes("burgundy") || c.includes("red")) {
    return {
      background: "radial-gradient(circle at 35% 35%, #8C233A 0%, #541424 65%, #290710 100%)",
    };
  }
  if (c.includes("emerald") || c.includes("green")) {
    return {
      background: "radial-gradient(circle at 35% 35%, #1E6B52 0%, #0D3F2E 65%, #062118 100%)",
    };
  }
  if (c.includes("black") || c.includes("charcoal") || c.includes("onyx")) {
    return {
      background: "radial-gradient(circle at 35% 35%, #4A4A4F 0%, #1C1C20 65%, #09090B 100%)",
    };
  }
  return {
    background: "radial-gradient(circle at 35% 35%, #3B496B 0%, #131B2E 70%, #080C17 100%)",
  };
}

// Helper to map fabric name to subtle woven texture CSS
function getFabricSwatchStyle(fabricName?: string): React.CSSProperties {
  const f = (fabricName || "Raw Silk").toLowerCase();
  if (f.includes("ivory") || f.includes("tissue") || f.includes("organza")) {
    return {
      backgroundColor: "#E5D7C6",
      backgroundImage:
        "repeating-linear-gradient(45deg, rgba(130,100,70,0.12) 0px, rgba(130,100,70,0.12) 1px, transparent 1px, transparent 3px), repeating-linear-gradient(-45deg, rgba(130,100,70,0.12) 0px, rgba(130,100,70,0.12) 1px, transparent 1px, transparent 3px)",
    };
  }
  if (f.includes("velvet")) {
    return {
      backgroundColor: "#1F2A3E",
      backgroundImage:
        "radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)",
      backgroundSize: "3px 3px",
    };
  }
  return {
    backgroundColor: "#2C3545",
    backgroundImage:
      "repeating-linear-gradient(45deg, rgba(255,255,255,0.1) 0px, rgba(255,255,255,0.1) 1px, transparent 1px, transparent 3px), repeating-linear-gradient(-45deg, rgba(0,0,0,0.2) 0px, rgba(0,0,0,0.2) 1px, transparent 1px, transparent 3px)",
  };
}

// Extract crisp concise labels for the 3 summary pills
function getShortFabricLabel(order: CustomOrder): string {
  const raw = order.requestedAlterations?.requestedFabric || order.newGarmentReference?.fabric || "Raw Silk";
  if (raw.toLowerCase().includes("raw silk")) return "Raw Silk";
  if (raw.toLowerCase().includes("velvet")) return "Silk Velvet";
  if (raw.toLowerCase().includes("duchesse")) return "Duchesse Silk";
  if (raw.toLowerCase().includes("tissue")) return "Tissue Silk";
  return raw.split(" with ")[0].slice(0, 22);
}

function getShortColourLabel(order: CustomOrder): string {
  const raw = order.requestedAlterations?.requestedColour || order.newGarmentReference?.colour || "Midnight Blue";
  if (raw.toLowerCase().includes("midnight")) return "Midnight Blue";
  if (raw.toLowerCase().includes("rose gold")) return "Rose Gold";
  if (raw.toLowerCase().includes("ivory")) return "Duchesse Ivory";
  return raw.split("&")[0].trim().slice(0, 22);
}

// Generate Top 3 Atelier Quotations for comparison anchored around the order's actual quote
function getTopQuotations(order: CustomOrder): DesignerQuoteOption[] {
  const basePrice = order.quotation?.finalPrice || order.baseProduct?.originalPrice || 35000;
  const baseDays = order.quotation?.estimatedCompletionDays || 12;
  const fabricShort = getShortFabricLabel(order);
  const fabricFeature = fabricShort.toLowerCase().includes("velvet")
    ? "Premium Velvet Fabric"
    : `Premium ${fabricShort}`;

  const round500 = (n: number) => Math.round(n / 500) * 500;
  const quote1Price = basePrice;
  const quote2Price = round500(basePrice * 1.07);
  const quote3Price = round500(basePrice * 1.09);

  return [
    {
      id: `${order.id}-quote-1`,
      atelierName: order.brandName && order.brandName !== "Rohit Balaji Haute Couture" ? order.brandName : "Ravya Atelier",
      designerName: order.designerName || "Ravya Kapoor",
      initial: (order.brandName && order.brandName !== "Rohit Balaji Haute Couture" ? order.brandName : "Ravya Atelier").charAt(0).toUpperCase(),
      city: "New Delhi",
      price: quote1Price,
      deliveryDays: baseDays,
      isRecommended: true,
      includes: [
        fabricFeature,
        "Gold Detailing",
        "Custom Fitting",
      ],
      rating: "4.9",
      experienceYears: 14,
      specialty: "Royal Bandhgalas, Sherwanis & Hand-Zardozi Couture",
      bio: "Renowned Delhi heritage atelier celebrated for architectural tailoring, fine silk sourcing, and heritage hand-embroidery.",
    },
    {
      id: `${order.id}-quote-2`,
      atelierName: "Ananya Couture",
      designerName: "Ananya Deshmukh",
      initial: "A",
      city: "Mumbai",
      price: quote2Price,
      deliveryDays: baseDays + 2,
      includes: [
        fabricFeature,
        "Handcrafted Detailing",
        "Custom Fitting",
      ],
      rating: "4.8",
      experienceYears: 11,
      specialty: "Contemporary Bridal & Menswear Occasion Silhouettes",
      bio: "Mumbai flagship salon blending timeless Indian textile mastery with sleek modern structure and bespoke canvas draping.",
    },
    {
      id: `${order.id}-quote-3`,
      atelierName: "Sartorial Studio",
      designerName: "Vikramaditya Sen",
      initial: "S",
      city: "Delhi",
      price: quote3Price,
      deliveryDays: baseDays + 3,
      includes: [
        fabricFeature,
        "Gold Embroidery",
        "Custom Fitting",
      ],
      rating: "4.8",
      experienceYears: 16,
      specialty: "Bespoke Ceremonial Tailoring & Fine Silk Drapes",
      bio: "Boutique bespoke tailoring house dedicated to razor-sharp proportions, heirloom bullion threadwork, and white-glove fittings.",
    },
  ];
}

export const CustomerCustomOrders: React.FC<CustomerCustomOrdersProps> = ({
  onOpenNewCommission
}) => {
  const {
    customOrders,
    customerAcceptQuotation,
    customerDeclineQuotation,
    customerPayAdvancePayment,
    setCustomerSection,
    showToast
  } = useStudio();

  // Tabs: "enquiries" (Your Custom Enquiries), "in-progress" (In Progress), "completed" (Completed Pieces)
  const [activeTab, setActiveTab] = useState<"enquiries" | "in-progress" | "completed">("enquiries");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [selectedPayOrderId, setSelectedPayOrderId] = useState<string | null>(null);
  const [profilePreviewQuote, setProfilePreviewQuote] = useState<DesignerQuoteOption | null>(null);
  const [previewRefImage, setPreviewRefImage] = useState<{ src: string; title: string } | null>(null);
  const [paidShippingIds, setPaidShippingIds] = useState<Record<string, boolean>>({});

  // Groupings for counts
  const enquiriesOrders = customOrders.filter((order) => {
    return (
      order.lifecycleStatus === "INQUIRY_RECEIVED" ||
      order.lifecycleStatus === "QUOTATION_SENT" ||
      order.lifecycleStatus === "CUSTOMER_ACCEPTED" ||
      order.lifecycleStatus === "AWAITING_ADVANCE_PAYMENT"
    );
  });

  const inProgressOrders = customOrders.filter((order) => {
    return (
      order.lifecycleStatus === "IN_PROGRESS" ||
      order.lifecycleStatus === "ORDER_STARTED" ||
      order.lifecycleStatus === "ADVANCE_PAYMENT_RECEIVED"
    );
  });

  const completedOrders = customOrders.filter((order) => {
    return order.lifecycleStatus === "COMPLETED";
  });

  // Filter orders according to activeTab
  const filteredOrders =
    activeTab === "enquiries"
      ? enquiriesOrders
      : activeTab === "in-progress"
      ? inProgressOrders
      : completedOrders;

  const openEnquiryDetail = (id: string) => {
    setSelectedOrderId(id);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Helper to get right-hand status badge text and style
  const getStatusBadge = (status: CustomOrder["lifecycleStatus"]) => {
    switch (status) {
      case "QUOTATION_SENT":
      case "CUSTOMER_ACCEPTED":
      case "AWAITING_ADVANCE_PAYMENT":
        return {
          label: "Ready",
          className: "bg-[#F5EBE1] text-[#7A5B3E] border border-[#E5D7CA]"
        };
      case "INQUIRY_RECEIVED":
        return {
          label: "Awaiting More",
          className: "bg-[#FDF0E2] text-[#9A602B] border border-[#F4DEC7]"
        };
      case "IN_PROGRESS":
      case "ORDER_STARTED":
      case "ADVANCE_PAYMENT_RECEIVED":
        return {
          label: "In Progress",
          className: "bg-[#F1ECE7] text-[#6E645A] border border-[#DDD5CC]"
        };
      case "COMPLETED":
        return {
          label: "Completed",
          className: "bg-[#EAF5EC] text-[#2E7D32] border border-[#CDE5CF]"
        };
      case "CUSTOMER_DECLINED":
        return {
          label: "Declined",
          className: "bg-gray-100 text-gray-600 border border-gray-200"
        };
      default:
        return {
          label: "Review",
          className: "bg-[#F5EBE1] text-[#7A5B3E] border border-[#E5D7CA]"
        };
    }
  };

  // Helper to format date & time
  const getOrderDate = (order: CustomOrder) => {
    if (order.quotation?.sentDate) return order.quotation.sentDate;
    if (order.orderHistory && order.orderHistory.length > 0) {
      return order.orderHistory[0].timestamp.split(",")[0];
    }
    return "Oct 28, 2025";
  };

  const getOrderTime = (order: CustomOrder) => {
    if (order.orderHistory && order.orderHistory.length > 0) {
      const parts = order.orderHistory[0].timestamp.split(",");
      if (parts[1]) return parts[1].trim();
    }
    return "2:30 PM";
  };

  // Helper for quotation subtitle badge
  const getQuotationPill = (order: CustomOrder) => {
    if (order.lifecycleStatus === "QUOTATION_SENT" || order.lifecycleStatus === "AWAITING_ADVANCE_PAYMENT" || order.lifecycleStatus === "CUSTOMER_ACCEPTED") {
      return "• Quotations Ready • 3";
    }
    if (order.lifecycleStatus === "INQUIRY_RECEIVED") {
      return "• Quotations Ready • 3";
    }
    if (order.lifecycleStatus === "IN_PROGRESS" || order.lifecycleStatus === "ORDER_STARTED" || order.lifecycleStatus === "ADVANCE_PAYMENT_RECEIVED") {
      return "• In Progress";
    }
    if (order.lifecycleStatus === "COMPLETED") {
      return "• Completed Piece";
    }
    return "• Quotation Under Review";
  };

  const selectedOrder = customOrders.find((o) => o.id === selectedOrderId) || null;
  const selectedPayOrder = customOrders.find((o) => o.id === selectedPayOrderId) || null;

  const handleSelectQuotation = (order: CustomOrder, quote: DesignerQuoteOption) => {
    customerAcceptQuotation(order.id, {
      designerName: quote.designerName,
      brandName: quote.atelierName,
      finalPrice: quote.price,
      estimatedCompletionDays: quote.deliveryDays,
      customizationDetails: `${quote.includes.join(", ")}. Craftsmanship by ${quote.atelierName} (${quote.city}).`
    });
    setSelectedPayOrderId(order.id);
  };

  // =========================================================
  // DETAIL INTERFACE (SHOWN WHEN CLICKING THE > ARROW)
  // =========================================================
  if (selectedOrder) {
    const garmentImage = assetPath(
      selectedOrder.baseProduct?.thumbnail ||
        selectedOrder.newGarmentReference?.referenceImage ||
        "/images/salon/arrival-1.jpg"
    );

    const garmentTitle =
      selectedOrder.baseProduct?.title ||
      selectedOrder.newGarmentReference?.requestedDesign ||
      "Bespoke Garment Creation";

    const formattedDate = getOrderDate(selectedOrder);
    const formattedTime = getOrderTime(selectedOrder);
    const shortFabric = getShortFabricLabel(selectedOrder);
    const shortColour = getShortColourLabel(selectedOrder);
    const sizeText = selectedOrder.requestedAlterations?.requestedSize
      ? (selectedOrder.requestedAlterations.requestedSize.toLowerCase().includes("custom") ? "Custom" : selectedOrder.requestedAlterations.requestedSize)
      : "Custom";

    const detailsSummary =
      selectedOrder.customerNotes ||
      selectedOrder.requestedAlterations?.otherAlterations ||
      selectedOrder.newGarmentReference?.alterationDetails ||
      "Bespoke custom silhouette tailored to your measurements and fabric preferences.";

    const topQuotes = getTopQuotations(selectedOrder);
    const isProductionActive =
      selectedOrder.lifecycleStatus === "ADVANCE_PAYMENT_RECEIVED" ||
      selectedOrder.lifecycleStatus === "ORDER_STARTED" ||
      selectedOrder.lifecycleStatus === "IN_PROGRESS" ||
      selectedOrder.lifecycleStatus === "COMPLETED";

    const isAwaitingAdvance =
      selectedOrder.lifecycleStatus === "AWAITING_ADVANCE_PAYMENT" ||
      selectedOrder.lifecycleStatus === "CUSTOMER_ACCEPTED";

    return (
      <div className="space-y-7 pb-16 animate-fadeIn">
        {/* Back to My Enquiries */}
        <div>
          <button
            type="button"
            onClick={() => setSelectedOrderId(null)}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#231820] hover:text-[#541424] transition-colors cursor-pointer group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            <span>Back to My Enquiries</span>
          </button>
        </div>

        {/* Top Summary Section: Image + Requirements + Enquiry Details Box */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left: Garment Thumbnail */}
          <div className="lg:col-span-3">
            <div className="w-full aspect-[4/3] sm:aspect-[5/4] rounded-2xl overflow-hidden bg-[#F7EFE6] border border-[#E8D2B7]/70 shadow-xs">
              <img
                src={garmentImage}
                alt={garmentTitle}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Center: Title, Enquiry Pill, Date, Your Custom Requirements */}
          <div className="lg:col-span-6 space-y-4">
            <div>
              <h1 className="font-serif text-2xl sm:text-3xl text-[#231820] font-normal leading-tight">
                {garmentTitle}
              </h1>
              <div className="flex flex-wrap items-center gap-3 mt-3">
                <span className="px-3.5 py-1 rounded-full bg-[#F5EBE1] text-[#7A5B3E] text-xs font-medium border border-[#E8D2B7]/60">
                  Enquiry #{selectedOrder.orderNumber || selectedOrder.id}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs text-[#6E645A]">
                  <Calendar className="w-3.5 h-3.5 text-[#8F8178]" />
                  <span>{formattedDate} • {formattedTime}</span>
                </span>
              </div>
            </div>

            <div className="border-t border-[#E8D2B7]/60 pt-4">
              <h2 className="text-sm font-semibold text-[#231820] mb-3.5">
                Your Custom Requirements
              </h2>

              <div className="flex flex-wrap items-center gap-6 sm:gap-9">
                {/* Size Requirement */}
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#FAF2EB] border border-[#E8D2B7]/70 flex items-center justify-center shrink-0 text-[#4A3B40]">
                    <svg viewBox="0 0 24 24" className="w-4 h-4 stroke-current fill-none" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 6a2 2 0 1 0-2-2c0 1.1 2 1.8 2 3v1" />
                      <path d="M3 17.5 12 10l9 7.5a1.2 1.2 0 0 1-.8 2.1H3.8A1.2 1.2 0 0 1 3 17.5Z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-[#231820]">Size</div>
                    <div className="text-xs text-[#6E645A]">{sizeText}</div>
                  </div>
                </div>

                {/* Fabric Preference */}
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-full border border-[#D8C5B4] shadow-xs shrink-0"
                    style={getFabricSwatchStyle(shortFabric)}
                    aria-hidden="true"
                  />
                  <div>
                    <div className="text-xs font-medium text-[#231820]">Fabric Preference</div>
                    <div className="text-xs text-[#6E645A]">{shortFabric}</div>
                  </div>
                </div>

                {/* Colour Preference */}
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-full border border-[#D8C5B4] shadow-xs shrink-0"
                    style={getSwatchStyle(shortColour)}
                    aria-hidden="true"
                  />
                  <div>
                    <div className="text-xs font-medium text-[#231820]">Colour</div>
                    <div className="text-xs text-[#6E645A]">{shortColour}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Enquiry Details Card */}
          <div className="lg:col-span-3">
            <div className="bg-[#FAF2EB]/90 border border-[#E8D2B7]/80 rounded-2xl p-5 flex flex-col justify-between min-h-[172px] shadow-xs">
              <div>
                <h2 className="text-sm font-semibold text-[#231820] mb-2">
                  Enquiry Details
                </h2>
                <p className="text-xs text-[#4A3B40] leading-relaxed">
                  {detailsSummary}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#E8D2B7]/60">
                <button
                  type="button"
                  onClick={() => setPreviewRefImage({ src: garmentImage, title: garmentTitle })}
                  className="inline-flex items-center gap-2 text-xs font-medium text-[#231820] hover:text-[#541424] transition-colors cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4 text-[#6E645A]" />
                  <span>Reference Image (1)</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Active Production Banner when Advance Paid / In Progress / Completed */}
        {isProductionActive && (
          <div className="p-5 bg-white rounded-2xl border border-[#D4AF37]/60 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                <div>
                  <div className="text-sm font-semibold text-[#231820]">
                    {selectedOrder.lifecycleStatus === "COMPLETED"
                      ? "Garment Completed & Packaged"
                      : selectedOrder.lifecycleStatus === "IN_PROGRESS"
                      ? "Artisan Actively Tailoring Your Piece"
                      : "Advance Paid — Ready for Production Start"}
                  </div>
                  <div className="text-xs text-[#6E645A]">
                    Assigned Atelier: <strong className="text-[#231820]">{selectedOrder.brandName || selectedOrder.designerName || "Master Atelier"}</strong>
                    {selectedOrder.quotation?.finalPrice && ` • Agreed Total: ₹${selectedOrder.quotation.finalPrice.toLocaleString("en-IN")}`}
                  </div>
                </div>
              </div>
              {selectedOrder.lifecycleStatus === "COMPLETED" && (
                <button
                  type="button"
                  onClick={() => setCustomerSection("orders")}
                  className="px-4 py-2 rounded-full bg-[#3A0E1E] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer self-start"
                >
                  <span>Track Logistics</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="w-full h-2 rounded-full bg-emerald-100 overflow-hidden">
              <div
                className={`h-full bg-emerald-700 rounded-full transition-all duration-700 ${
                  selectedOrder.lifecycleStatus === "COMPLETED"
                    ? "w-full"
                    : selectedOrder.lifecycleStatus === "IN_PROGRESS"
                    ? "w-2/3"
                    : "w-1/3"
                }`}
              />
            </div>

            <div className="flex justify-between text-[11px] text-[#6E645A]">
              <span className="font-medium text-emerald-800">Quotation Approved</span>
              <span className="font-medium text-emerald-800">40% Escrow Paid</span>
              <span className={selectedOrder.lifecycleStatus === "IN_PROGRESS" || selectedOrder.lifecycleStatus === "COMPLETED" ? "font-medium text-emerald-800" : ""}>
                Pattern &amp; Embroidery
              </span>
              <span className={selectedOrder.lifecycleStatus === "COMPLETED" ? "font-medium text-emerald-800" : ""}>
                Final Finishing
              </span>
            </div>
          </div>
        )}

        {/* Top 3 Quotations Comparison Grid */}
        <div className="border-t border-[#E8D2B7]/60 pt-7">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[#D4AF37] fill-[#D4AF37]" />
            <h2 className="font-serif text-2xl sm:text-[26px] text-[#231820] font-normal">
              Top 3 Quotations
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#6E645A] mt-1">
            Compare quotes from our top designers and choose the best option for your bespoke piece.
          </p>

          {/* Awaiting advance reminder banner if already accepted one quote */}
          {isAwaitingAdvance && selectedOrder.quotation && (
            <div className="mt-5 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="text-xs text-emerald-950">
                You selected <strong>{selectedOrder.brandName || "Atelier"}</strong> at{" "}
                <strong>₹{selectedOrder.quotation.finalPrice.toLocaleString("en-IN")}</strong>. Complete the 40% escrow deposit to begin tailoring.
              </div>
              <button
                type="button"
                onClick={() => setSelectedPayOrderId(selectedOrder.id)}
                className="px-5 py-2.5 rounded-full bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer shrink-0"
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Pay 40% Advance (₹{Math.round(selectedOrder.quotation.finalPrice * 0.4).toLocaleString("en-IN")})</span>
              </button>
            </div>
          )}

          {/* 3-Column Comparison Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 mt-7">
            {topQuotes.map((quote) => {
              const isSelectedQuote =
                (isAwaitingAdvance || isProductionActive) &&
                (selectedOrder.brandName === quote.atelierName || quote.isRecommended && !selectedOrder.brandName);

              return (
                <div
                  key={quote.id}
                  className={`relative bg-white rounded-2xl p-5 sm:p-6 pt-7 flex flex-col justify-between transition-all duration-200 ${
                    quote.isRecommended
                      ? "border border-[#C9A86A] shadow-[0_6px_26px_rgba(58,14,30,0.06)]"
                      : "border border-[#E8D2B7]/80 shadow-xs hover:border-[#C9A86A]/80"
                  }`}
                >
                  {/* Recommended Floating Badge */}
                  {quote.isRecommended && (
                    <div className="absolute -top-3.5 left-5 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#541424] text-white text-[11px] font-medium shadow-sm">
                      <Star className="w-3 h-3 fill-white text-white" />
                      <span>Recommended</span>
                    </div>
                  )}

                  <div>
                    {/* Card Top: Monogram + Atelier Name + Location + View Profile */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-full bg-[#3A0E1E] text-[#E8D2B7] font-serif text-lg flex items-center justify-center shrink-0">
                          {quote.initial}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <h3 className="text-sm font-semibold text-[#231820] truncate">
                              {quote.atelierName}
                            </h3>
                            <BadgeCheck className="w-4 h-4 text-white fill-[#541424] shrink-0" />
                          </div>
                          <div className="flex items-center gap-1 text-xs text-[#6E645A] mt-0.5">
                            <MapPin className="w-3 h-3 shrink-0" />
                            <span className="truncate">{quote.city}</span>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setProfilePreviewQuote(quote)}
                        className="px-3 py-1.5 rounded-full bg-[#FAF2EB] hover:bg-[#F3E5D8] border border-[#E8D2B7] text-[11px] font-medium text-[#231820] inline-flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
                      >
                        <span>View Profile</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Centered Price & Estimated Delivery */}
                    <div className="text-center py-5">
                      <div className="font-serif text-3xl font-semibold text-[#231820] tracking-tight">
                        ₹{quote.price.toLocaleString("en-IN")}
                      </div>
                      <div className="inline-flex items-center justify-center gap-1.5 text-xs text-[#6E645A] mt-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#8F8178]" />
                        <span>Est. Delivery: {quote.deliveryDays} Days</span>
                      </div>
                    </div>

                    {/* Includes List */}
                    <div className="border-t border-[#E8D2B7]/60 pt-4 pb-5">
                      <div className="text-xs font-semibold text-[#231820] mb-3">
                        Includes
                      </div>
                      <ul className="space-y-2">
                        {quote.includes.map((item) => (
                          <li key={item} className="flex items-center gap-2 text-xs text-[#4A3B40]">
                            <Check className="w-3.5 h-3.5 text-[#C5A059] shrink-0" strokeWidth={2.4} />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Select This Quotation Button */}
                  <button
                    type="button"
                    disabled={isProductionActive}
                    onClick={() => {
                      if (isAwaitingAdvance && isSelectedQuote) {
                        setSelectedPayOrderId(selectedOrder.id);
                      } else {
                        handleSelectQuotation(selectedOrder, quote);
                      }
                    }}
                    className={`w-full py-3 rounded-full text-xs font-medium flex items-center justify-center gap-2 transition-all shadow-xs ${
                      isProductionActive
                        ? isSelectedQuote
                          ? "bg-emerald-800 text-white cursor-default"
                          : "bg-[#F5EBE1] text-[#8F8178] cursor-not-allowed"
                        : "bg-[#541424] hover:bg-[#3A0E1E] text-white cursor-pointer"
                    }`}
                  >
                    {isProductionActive ? (
                      isSelectedQuote ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Selected Quotation</span>
                        </>
                      ) : (
                        <span>Not Selected</span>
                      )
                    ) : isAwaitingAdvance && isSelectedQuote ? (
                      <>
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>Pay 40% Escrow Advance</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    ) : (
                      <>
                        <span>Select This Quotation</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {!isProductionActive && selectedOrder.lifecycleStatus === "QUOTATION_SENT" && (
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  customerDeclineQuotation(selectedOrder.id);
                  setSelectedOrderId(null);
                }}
                className="px-4 py-2 rounded-full text-xs text-[#8F8178] hover:text-[#541424] hover:bg-white border border-transparent hover:border-[#E8D2B7] transition-all cursor-pointer"
              >
                Decline All Quotations
              </button>
            </div>
          )}
        </div>

        {/* Designer Profile Quick-View Modal */}
        {profilePreviewQuote && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="bg-[#FFFDFB] w-full max-w-md rounded-3xl border border-[#D4AF37]/50 shadow-2xl overflow-hidden">
              <div className="px-6 py-4 bg-[#3A0E1E] text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                  <h3 className="font-serif text-lg font-normal">Atelier Profile</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setProfilePreviewQuote(null)}
                  className="p-1 rounded-full text-white/75 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-[#3A0E1E] text-[#E8D2B7] font-serif text-2xl flex items-center justify-center shrink-0">
                    {profilePreviewQuote.initial}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-serif text-xl text-[#231820]">{profilePreviewQuote.atelierName}</h4>
                      <BadgeCheck className="w-4 h-4 text-white fill-[#541424]" />
                    </div>
                    <div className="text-xs text-[#6E645A] flex items-center gap-2 mt-0.5">
                      <span>{profilePreviewQuote.designerName}</span>
                      <span>•</span>
                      <span>{profilePreviewQuote.city}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-[#FAF2EB] border border-[#E8D2B7]/60">
                    <div className="font-serif text-lg text-[#231820]">{profilePreviewQuote.rating} ★</div>
                    <div className="text-[10px] text-[#6E645A] uppercase">Client Rating</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAF2EB] border border-[#E8D2B7]/60">
                    <div className="font-serif text-lg text-[#231820]">{profilePreviewQuote.experienceYears} Yrs</div>
                    <div className="text-[10px] text-[#6E645A] uppercase">Heritage</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAF2EB] border border-[#E8D2B7]/60">
                    <div className="font-serif text-lg text-[#231820]">{profilePreviewQuote.deliveryDays} Days</div>
                    <div className="text-[10px] text-[#6E645A] uppercase">Lead Time</div>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="font-semibold text-[#231820] uppercase tracking-wider text-[10px]">Specialty</div>
                  <p className="text-[#4A3B40] font-medium">{profilePreviewQuote.specialty}</p>
                  <p className="text-[#6E645A] leading-relaxed">{profilePreviewQuote.bio}</p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const q = profilePreviewQuote;
                    setProfilePreviewQuote(null);
                    if (!isProductionActive) {
                      handleSelectQuotation(selectedOrder, q);
                    }
                  }}
                  className="w-full py-3 rounded-full bg-[#541424] hover:bg-[#3A0E1E] text-white text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>
                    {isProductionActive
                      ? "Close Profile"
                      : `Select Quotation — ₹${profilePreviewQuote.price.toLocaleString("en-IN")}`}
                  </span>
                  {!isProductionActive && <ArrowRight className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Reference Image Lightbox Modal */}
        {previewRefImage && (
          <div
            onClick={() => setPreviewRefImage(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-lg w-full overflow-hidden border border-[#E8D2B7] shadow-2xl"
            >
              <div className="px-5 py-3.5 border-b border-[#E8D2B7]/60 flex items-center justify-between">
                <span className="font-serif text-base text-[#231820] truncate pr-4">
                  Reference Image — {previewRefImage.title}
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewRefImage(null)}
                  className="p-1 rounded-full text-[#6E645A] hover:text-[#231820] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 bg-[#FAF2EB] flex items-center justify-center">
                <img
                  src={previewRefImage.src}
                  alt={previewRefImage.title}
                  className="max-h-[70vh] w-auto rounded-2xl object-contain"
                />
              </div>
            </div>
          </div>
        )}

        {/* Advance Payment Modal */}
        {selectedPayOrder && selectedPayOrder.quotation && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="bg-[#FFF7F9] w-full max-w-lg rounded-3xl border border-[#D4AF37]/50 shadow-2xl overflow-hidden">
              <div className="px-6 py-4 bg-white border-b border-[#E8D2B7] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                  <h3 className="font-serif text-lg text-[#231820]">
                    Atelier Escrow Advance Payment
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedPayOrderId(null)}
                  className="p-1 rounded-full text-[#8F8178] hover:text-[#231820] cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="p-6 space-y-6">
                <div className="text-xs text-[#8F8178]">
                  You are paying the initial 40% advance deposit for Custom Order <span className="font-mono text-[#3A0E1E] font-semibold">{selectedPayOrder.orderNumber || selectedPayOrder.id}</span> with <strong className="text-[#231820]">{selectedPayOrder.brandName || "Atelier"}</strong>.
                </div>

                {/* Amount Breakdown */}
                <div className="p-4 bg-white rounded-2xl border border-[#E8D2B7] space-y-2 text-xs">
                  <div className="flex justify-between text-[#8F8178]">
                    <span>Total Agreed Garment Price</span>
                    <span className="font-medium text-[#231820]">₹{selectedPayOrder.quotation.finalPrice.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-[#8F8178]">
                    <span>Advance Payment (40%)</span>
                    <span className="font-medium text-emerald-800">
                      ₹{(selectedPayOrder.quotation.finalPrice * 0.4).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#8F8178]">
                    <span>Balance Payable Upon Final Completion (60%)</span>
                    <span className="font-medium text-[#8F8178]">
                      ₹{(selectedPayOrder.quotation.finalPrice * 0.6).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#E8D2B7] flex justify-between font-serif text-lg text-[#3A0E1E]">
                    <span>Payable Now</span>
                    <span>₹{(selectedPayOrder.quotation.finalPrice * 0.4).toLocaleString("en-IN")}</span>
                  </div>
                </div>

                {/* Escrow Guarantee Box */}
                <div className="p-3 bg-amber-50/80 rounded-xl border border-amber-200 text-[11px] text-amber-900 flex items-start gap-2">
                  <Lock className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                  <span>
                    <strong>Escrow Protection:</strong> The advance is held in third-party escrow.
                    The atelier artisan receives production unlock and starts sourcing fabrics, but funds are only released according to contract milestones.
                  </span>
                </div>

                {/* Confirm CTA */}
                <button
                  onClick={() => {
                    customerPayAdvancePayment(selectedPayOrder.id);
                    setSelectedPayOrderId(null);
                  }}
                  className="w-full py-4 rounded-full bg-[#3A0E1E] hover:bg-[#542333] text-white text-xs font-semibold tracking-widest uppercase transition-all shadow-md flex items-center justify-center gap-2 border border-[#D4AF37]/40 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Confirm &amp; Pay 40% Advance (₹{(selectedPayOrder.quotation.finalPrice * 0.4).toLocaleString("en-IN")})</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================
  // LIST VIEW ("Your Custom Enquiries")
  // =========================================================
  return (
    <div className="space-y-6 pt-12 sm:pt-2 pb-16">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1">
        <div>
          <h1 className="font-serif text-3xl sm:text-[42px] text-[#3A0E1E] font-light tracking-tight leading-tight">
            {activeTab === "completed" ? "Completed Pieces" : "Custom Enquiries"}
          </h1>
          <p className="text-xs sm:text-sm text-[#4E3D37] mt-1 max-w-xl font-sans">
            {activeTab === "completed"
              ? "Your custom pieces are ready. Complete the final payment for shipping."
              : "Track your custom orders and their progress."}
          </p>
        </div>

        <button
          onClick={onOpenNewCommission}
          className="px-6 py-3 rounded-full bg-[#3A0E1E] hover:bg-[#542333] text-white text-xs font-semibold tracking-wider uppercase transition-all shadow-md flex items-center justify-center gap-2 self-start sm:self-auto border border-[#D4AF37]/40 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#D4AF37]" />
          <span>New Bespoke Request</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2.5 sm:gap-3 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setActiveTab("enquiries")}
          className={`px-4 sm:px-5 py-2.5 rounded-full text-xs font-medium tracking-wide transition-all cursor-pointer font-numerals whitespace-nowrap shrink-0 ${
            activeTab === "enquiries"
              ? "bg-[#4A1120] text-white shadow-sm"
              : "bg-[#FAF6F0] text-[#4E3D37] hover:text-[#231820] border border-[#E5D7C9]"
          }`}
        >
          Your Custom Enquiries ({enquiriesOrders.length})
        </button>

        <button
          onClick={() => setActiveTab("in-progress")}
          className={`px-4 sm:px-5 py-2.5 rounded-full text-xs font-medium tracking-wide transition-all cursor-pointer font-numerals whitespace-nowrap shrink-0 ${
            activeTab === "in-progress"
              ? "bg-[#4A1120] text-white shadow-sm"
              : "bg-[#FAF6F0] text-[#4E3D37] hover:text-[#231820] border border-[#E5D7C9]"
          }`}
        >
          In Progress ({inProgressOrders.length})
        </button>

        <button
          onClick={() => setActiveTab("completed")}
          className={`px-4 sm:px-5 py-2.5 rounded-full text-xs font-medium tracking-wide transition-all cursor-pointer font-numerals whitespace-nowrap shrink-0 ${
            activeTab === "completed"
              ? "bg-[#4A1120] text-white shadow-sm"
              : "bg-[#FAF6F0] text-[#4E3D37] hover:text-[#231820] border border-[#E5D7C9]"
          }`}
        >
          Completed Pieces ({completedOrders.length})
        </button>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-[#E8D2B7]/70 p-8 shadow-xs">
          <Scissors className="w-10 h-10 text-[#C5A059] mx-auto mb-3 stroke-1" />
          <h3 className="font-serif text-2xl text-[#231820] font-light">No custom enquiries in this view</h3>
          <p className="text-xs text-[#8F8178] max-w-sm mx-auto mt-2 mb-6">
            You do not currently have any active enquiries under this category.
          </p>
          <button
            onClick={onOpenNewCommission}
            className="px-6 py-2.5 rounded-full bg-[#3A0E1E] text-white text-xs font-medium uppercase tracking-wider border border-[#D4AF37]/40 cursor-pointer"
          >
            Commission Bespoke Garment
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredOrders.map((order) => {
            const statusInfo = getStatusBadge(order.lifecycleStatus);
            const formattedDate = getOrderDate(order);
            const formattedTime = getOrderTime(order);
            const quotationPillText = getQuotationPill(order);

            const garmentImage = assetPath(
              order.baseProduct?.thumbnail ||
                order.newGarmentReference?.referenceImage ||
                "/images/salon/arrival-1.jpg"
            );

            const garmentTitle =
              order.baseProduct?.title ||
              order.newGarmentReference?.requestedDesign ||
              "Bespoke Garment Creation";

            if (activeTab === "in-progress") {
              const totalPrice = order.quotation?.finalPrice || order.baseProduct?.originalPrice || 52000;
              const paidAmount = order.advancePaymentAmount || Math.round(totalPrice * 0.5);
              const deliveryDays = order.quotation?.estimatedCompletionDays || 14;
              const atelierTitle = order.brandName || order.designerName || "STYTELL Atelier";
              const atelierInitial = atelierTitle.charAt(0).toUpperCase();
              const cityLabel = order.customerCity?.split(",")[0] || "New Delhi";
              const isActivelyCrafting =
                order.lifecycleStatus === "IN_PROGRESS" || order.lifecycleStatus === "ORDER_STARTED";

              const paymentEvent = [...(order.orderHistory || [])]
                .reverse()
                .find((h) => h.stage.toLowerCase().includes("payment"));
              const paymentTimestamp =
                paymentEvent?.timestamp.replace(",", " •") || `${formattedDate} • 11:24 AM`;

              const steps = [
                { num: 1, line1: "Quotation", line2: "Selected", state: "done" as const },
                {
                  num: 2,
                  line1: paidAmount < totalPrice ? "Payment" : "Escrow",
                  line2: paidAmount < totalPrice ? "Pending" : "Confirmed",
                  state: isActivelyCrafting ? ("done" as const) : ("active" as const),
                },
                {
                  num: 3,
                  line1: "In",
                  line2: "Production",
                  state: isActivelyCrafting ? ("active" as const) : ("pending" as const),
                },
                { num: 4, line1: "Ready to", line2: "Ship", state: "pending" as const },
              ];

              return (
                <div
                  key={order.id}
                  onClick={() => openEnquiryDetail(order.id)}
                  className="bg-white rounded-2xl sm:rounded-[26px] border border-[#E5D4C3] p-5 sm:p-7 shadow-[0_4px_24px_rgba(45,15,25,0.04)] hover:border-[#C5A059]/75 transition-all duration-300 cursor-pointer"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-center">
                    {/* LEFT COLUMN: Product Thumbnail + Meta + Atelier + Quotation Details */}
                    <div className="lg:col-span-6 flex flex-col sm:flex-row gap-5 items-stretch lg:border-r lg:border-[#EFE4D8] lg:pr-7">
                      {/* Image Box with Floating Cream In-Progress Pill */}
                      <div className="relative w-full sm:w-52 md:w-56 aspect-[4/4.4] rounded-2xl overflow-hidden bg-[#F7EEE5] border border-[#EDE0D3] shrink-0">
                        <img
                          src={garmentImage}
                          alt={garmentTitle}
                          className="w-full h-full object-cover object-top"
                        />
                        <span className="font-numerals absolute top-3 left-3 inline-flex items-center gap-1.5 bg-[#FDE6CF]/95 text-[#3A170D] text-[11px] font-semibold px-3 py-1 rounded-full shadow-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#4A1120]" />
                          In Progress
                        </span>
                      </div>

                      {/* Details Stack */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between space-y-3.5">
                        <div>
                          <h3 className="font-serif text-lg sm:text-[21px] text-[#231820] font-normal leading-snug line-clamp-2">
                            {garmentTitle}
                          </h3>
                          <p className="font-numerals text-[11.5px] sm:text-xs text-[#6E5C54] mt-1">
                            Enquiry #{order.orderNumber || order.id} • {formattedDate} • {formattedTime}
                          </p>
                        </div>

                        <div className="border-t border-[#F0E5DA]" />

                        {/* Atelier Attribution */}
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#4A1120] text-[#F7E8D8] font-serif text-lg flex items-center justify-center shrink-0">
                            {atelierInitial}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-serif text-[15px] text-[#231820] truncate">
                                {atelierTitle}
                              </span>
                              <span
                                className="w-4 h-4 rounded-full bg-[#4A1120] text-white inline-flex items-center justify-center shrink-0"
                                title="Verified Maison Atelier"
                              >
                                <Check className="w-2.5 h-2.5" strokeWidth={3} />
                              </span>
                            </div>
                            <div className="flex items-center gap-1 text-[11.5px] text-[#7A6860] mt-0.5">
                              <MapPin className="w-3 h-3 shrink-0" />
                              <span>{cityLabel}</span>
                            </div>
                          </div>
                        </div>

                        {/* Warm Peach Quotation Details Summary Box */}
                        <div className="bg-[#FCEFE4] border border-[#F3DFCD] rounded-xl px-4 py-3">
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <div className="text-[11px] font-medium text-[#5A463E]">
                                Quotation Details
                              </div>
                              <div className="font-numerals text-lg sm:text-[21px] font-bold text-[#3A121C] leading-tight mt-0.5">
                                ₹{totalPrice.toLocaleString("en-IN")}
                              </div>
                            </div>
                            <div className="w-px h-9 bg-[#E6CFC0] shrink-0" />
                            <div className="text-left">
                              <div className="text-[11px] text-[#6E5950]">Estimated Delivery</div>
                              <div className="font-numerals text-xs font-semibold text-[#2B1B14] mt-0.5">
                                {deliveryDays} Days
                              </div>
                            </div>
                          </div>
                          <div className="mt-2 pt-1.5 border-t border-[#EEDBC9]/70 text-center">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openEnquiryDetail(order.id);
                              }}
                              className="text-[11.5px] font-medium text-[#3A121C] hover:underline inline-flex items-center gap-1 cursor-pointer"
                            >
                              <span>View Quotation</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* RIGHT COLUMN: 4-Stage Stepper + Payment Escrow Card + Status + Track CTA */}
                    <div className="lg:col-span-6 flex flex-col justify-between space-y-5">
                      {/* 4-Step Horizontal Production Stepper */}
                      <div className="relative px-2 pt-1">
                        <div className="grid grid-cols-4 relative">
                          {steps.map((step, sIdx) => {
                            const prevDone = sIdx > 0 && steps[sIdx - 1].state === "done";
                            const nextActiveOrDone =
                              sIdx < steps.length - 1 &&
                              (step.state === "done" || step.state === "active");

                            return (
                              <div key={step.num} className="relative flex flex-col items-center text-center">
                                {/* Left connecting segment */}
                                {sIdx > 0 && (
                                  <span
                                    className={`absolute top-[14px] right-1/2 w-1/2 h-[1.5px] ${
                                      prevDone ? "bg-[#4A1120]" : "bg-[#E2DBD4]"
                                    }`}
                                  />
                                )}
                                {/* Right connecting segment */}
                                {sIdx < steps.length - 1 && (
                                  <span
                                    className={`absolute top-[14px] left-1/2 w-1/2 h-[1.5px] ${
                                      nextActiveOrDone ? "bg-[#4A1120]/75" : "bg-[#E2DBD4]"
                                    }`}
                                  />
                                )}

                                {/* Step Node Circle */}
                                <div className="relative z-10 flex items-center justify-center mb-2">
                                  {step.state === "done" ? (
                                    <span className="w-7 h-7 rounded-full bg-[#4A1120] text-white flex items-center justify-center shadow-xs">
                                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                                    </span>
                                  ) : step.state === "active" ? (
                                    <span className="w-7 h-7 rounded-full bg-[#4A1120] text-white ring-2 ring-white outline outline-2 outline-[#4A1120] flex items-center justify-center shadow-xs">
                                      <span className="w-1.5 h-2.5 rounded-full bg-[#FAF2E8]" />
                                    </span>
                                  ) : (
                                    <span className="font-numerals w-7 h-7 rounded-full bg-[#E6E0DA] text-[#6E635C] text-xs font-medium flex items-center justify-center">
                                      {step.num}
                                    </span>
                                  )}
                                </div>

                                <span
                                  className={`text-[11px] leading-tight ${
                                    step.state === "active"
                                      ? "font-semibold text-[#231820]"
                                      : step.state === "done"
                                      ? "font-medium text-[#3A2B24]"
                                      : "text-[#6E5F57]"
                                  }`}
                                >
                                  {step.line1}
                                  <br />
                                  {step.line2}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Payment Confirmation Highlight Bar */}
                      <div className="bg-[#FCEFE4] border border-[#F3DFCD] rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="flex items-center gap-3">
                          <CreditCard className="w-5 h-5 text-[#4A1120] shrink-0" strokeWidth={1.6} />
                          <div>
                            <div className="text-[12.5px] sm:text-[13px] font-medium text-[#231820]">
                              {paidAmount < totalPrice ? "Half Payment Received" : "Advance Escrow Received"}
                            </div>
                            <div className="font-numerals text-[11px] sm:text-[11.5px] text-[#6B5850]">
                              ₹{paidAmount.toLocaleString("en-IN")} of ₹{totalPrice.toLocaleString("en-IN")}
                            </div>
                          </div>
                        </div>

                        <div className="hidden sm:block w-px h-8 bg-[#E6CFC0]" />

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="w-4 h-4 rounded-full bg-[#87A86A] text-white inline-flex items-center justify-center shrink-0">
                            <Check className="w-2.5 h-2.5" strokeWidth={3} />
                          </span>
                          <span className="font-numerals text-[11px] sm:text-[11.5px] text-[#3B2B24]">
                            {paymentTimestamp}
                          </span>
                        </div>
                      </div>

                      {/* Concierge Status Note & Wide Pill Outline CTA */}
                      <div className="space-y-4 text-center pt-1">
                        <p className="text-xs text-[#4A3830] leading-relaxed">
                          <Hourglass className="w-3.5 h-3.5 text-[#8C705E] inline mr-1.5 -mt-0.5" />
                          <span className="font-medium text-[#231820]">
                            {isActivelyCrafting
                              ? "Your bespoke piece is actively in atelier production."
                              : "Your order is now with the designer."}
                          </span>
                          <br />
                          <span className="text-[#6B5A53]">
                            {isActivelyCrafting
                              ? "We'll notify you as each crafting milestone is completed."
                              : "We'll notify you once the piece is in production."}
                          </span>
                        </p>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEnquiryDetail(order.id);
                          }}
                          className="w-full max-w-[300px] mx-auto py-2.5 px-6 rounded-full border border-[#8E766E] hover:border-[#3A0E1E] hover:bg-[#3A0E1E] text-[#2B191C] hover:text-white text-[13px] font-medium transition-all duration-200 inline-flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <span>Track Progress</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            }

            if (activeTab === "completed") {
              const totalPrice = order.quotation?.finalPrice || order.baseProduct?.originalPrice || 48000;
              const advancePaid = order.advancePaymentAmount || Math.round(totalPrice * 0.5);
              const advancePct = Math.round((advancePaid / Math.max(1, totalPrice)) * 100);
              const shippingFee = 1000;
              const atelierTitle = order.brandName || order.designerName || "STYTELL Atelier";
              const atelierInitial = atelierTitle.charAt(0).toUpperCase();
              const cityLabel = order.customerCity?.split(",")[0] || "Mumbai";
              const isShippingPaid = !!paidShippingIds[order.id];

              const completedSteps = [
                { num: 1, line1: "Quotation", line2: "Selected", state: "done" as const },
                { num: 2, line1: "Payment", line2: "Completed", state: "done" as const },
                {
                  num: 3,
                  line1: "Product",
                  line2: "Ready",
                  state: isShippingPaid ? ("done" as const) : ("active" as const),
                },
                {
                  num: 4,
                  line1: isShippingPaid ? "Dispatch" : "Shipment",
                  line2: isShippingPaid ? "Scheduled" : "Pending",
                  state: isShippingPaid ? ("active" as const) : ("pending" as const),
                },
              ];

              return (
                <div
                  key={order.id}
                  onClick={() => openEnquiryDetail(order.id)}
                  className="bg-white rounded-2xl sm:rounded-[26px] border border-[#E5D4C3] p-5 sm:p-7 shadow-[0_4px_24px_rgba(45,15,25,0.04)] hover:border-[#C5A059]/75 transition-all duration-300 cursor-pointer"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-center">
                    {/* LEFT COLUMN: Garment Preview + Metadata + Order Summary */}
                    <div className="lg:col-span-6 lg:border-r lg:border-[#EFE4D8] lg:pr-7 flex flex-col justify-between space-y-5">
                      <div className="flex flex-col sm:flex-row gap-5 items-stretch">
                        <div className="relative w-full sm:w-48 md:w-52 aspect-[4/4.2] rounded-2xl overflow-hidden bg-[#F7EEE5] border border-[#EDE0D3] shrink-0">
                          <img
                            src={garmentImage}
                            alt={garmentTitle}
                            className="w-full h-full object-cover object-top"
                          />
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col justify-between space-y-3">
                          <div>
                            <h3 className="font-serif text-lg sm:text-[21px] text-[#231820] font-normal leading-snug line-clamp-2">
                              {garmentTitle}
                            </h3>
                            <p className="font-numerals text-[11.5px] sm:text-xs text-[#6E5C54] mt-1">
                              Enquiry #{order.orderNumber || order.id} • {formattedDate}
                            </p>
                          </div>

                          <div className="border-t border-[#F0E5DA]" />

                          {/* Atelier Attribution */}
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-[#4A1120] text-[#F7E8D8] font-serif text-lg flex items-center justify-center shrink-0">
                              {atelierInitial}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="font-serif text-[15px] text-[#231820] truncate">
                                  {atelierTitle}
                                </span>
                                <span
                                  className="w-4 h-4 rounded-full bg-[#4A1120] text-white inline-flex items-center justify-center shrink-0"
                                  title="Verified Maison Atelier"
                                >
                                  <Check className="w-2.5 h-2.5" strokeWidth={3} />
                                </span>
                              </div>
                              <div className="flex items-center gap-1 text-[11.5px] text-[#7A6860] mt-0.5">
                                <MapPin className="w-3 h-3 shrink-0" />
                                <span>{cityLabel}</span>
                              </div>
                            </div>
                          </div>

                          <div className="pt-0.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openEnquiryDetail(order.id);
                              }}
                              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#D8C5B4] hover:border-[#4A1120] hover:bg-[#4A1120] text-[#3A121C] hover:text-white text-xs font-medium transition-colors cursor-pointer"
                            >
                              <span>View Quotation</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Order Summary 3-Metric Strip */}
                      <div className="border-t border-[#F0E5DA] pt-4">
                        <h4 className="font-serif text-[15px] sm:text-base text-[#231820] font-normal mb-2.5">
                          Order Summary
                        </h4>
                        <div className="grid grid-cols-3 divide-x divide-[#EADDD0]">
                          <div className="pr-2 sm:pr-3">
                            <div className="text-[11px] text-[#6E5C54]">Quotation Amount</div>
                            <div className="font-numerals text-base sm:text-lg font-bold text-[#231820] mt-0.5">
                              ₹{totalPrice.toLocaleString("en-IN")}
                            </div>
                          </div>
                          <div className="px-2.5 sm:px-4">
                            <div className="text-[11px] text-[#6E5C54]">
                              Advance Paid ({advancePct}%)
                            </div>
                            <div className="font-numerals text-base sm:text-lg font-bold text-[#231820] mt-0.5">
                              ₹{advancePaid.toLocaleString("en-IN")}
                            </div>
                          </div>
                          <div className="pl-2.5 sm:pl-4">
                            <div className="text-[11px] text-[#6E5C54]">Remaining for Shipping</div>
                            <div className="font-numerals text-base sm:text-lg font-bold text-[#231820] mt-0.5">
                              ₹{shippingFee.toLocaleString("en-IN")}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* RIGHT COLUMN: 4-Stage Ready Stepper + Celebration Check + Shipping Payment Box */}
                    <div className="lg:col-span-6 flex flex-col justify-between space-y-5">
                      {/* 4-Step Horizontal Completion Stepper */}
                      <div className="relative px-2 pt-1">
                        <div className="grid grid-cols-4 relative">
                          {completedSteps.map((step, sIdx) => {
                            const prevDone = sIdx > 0 && completedSteps[sIdx - 1].state === "done";
                            const nextActiveOrDone =
                              sIdx < completedSteps.length - 1 &&
                              (step.state === "done" || step.state === "active");

                            return (
                              <div key={step.num} className="relative flex flex-col items-center text-center">
                                {sIdx > 0 && (
                                  <span
                                    className={`absolute top-[14px] right-1/2 w-1/2 h-[1.5px] ${
                                      prevDone ? "bg-[#4A1120]" : "bg-[#E2DBD4]"
                                    }`}
                                  />
                                )}
                                {sIdx < completedSteps.length - 1 && (
                                  <span
                                    className={`absolute top-[14px] left-1/2 w-1/2 h-[1.5px] ${
                                      nextActiveOrDone ? "bg-[#4A1120]/75" : "bg-[#E2DBD4]"
                                    }`}
                                  />
                                )}

                                <div className="relative z-10 flex items-center justify-center mb-2">
                                  {step.state === "done" ? (
                                    <span className="w-7 h-7 rounded-full bg-[#4A1120] text-white flex items-center justify-center shadow-xs">
                                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                                    </span>
                                  ) : step.state === "active" ? (
                                    <span className="w-7 h-7 rounded-full bg-[#4A1120] text-white ring-2 ring-white outline outline-2 outline-[#4A1120] shadow-[0_0_16px_rgba(212,175,55,0.4)] flex items-center justify-center">
                                      <Package className="w-3.5 h-3.5 text-[#FAF2E8]" />
                                    </span>
                                  ) : (
                                    <span className="w-7 h-7 rounded-full bg-[#FAF6F0] border border-[#D4C5B6] text-[#6E635C] flex items-center justify-center">
                                      <Truck className="w-3.5 h-3.5" />
                                    </span>
                                  )}
                                </div>

                                <span
                                  className={`text-[11px] leading-tight ${
                                    step.state === "active"
                                      ? "font-semibold text-[#231820]"
                                      : step.state === "done"
                                      ? "font-medium text-[#3A2B24]"
                                      : "text-[#6E5F57]"
                                  }`}
                                >
                                  {step.line1}
                                  <br />
                                  {step.line2}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Centered Gold Seal + Your Piece is Ready */}
                      <div className="text-center space-y-2 py-1">
                        <div className="w-11 h-11 rounded-full border-[1.5px] border-[#D4AF37] bg-[#FFFDF8] flex items-center justify-center mx-auto shadow-xs">
                          <Check className="w-5 h-5 text-[#C59B38]" strokeWidth={2.2} />
                        </div>
                        <h4 className="font-serif text-xl sm:text-[23px] text-[#231820] font-normal">
                          {isShippingPaid ? "Shipment Scheduled!" : "Your Piece is Ready!"}
                        </h4>
                        <p className="text-xs sm:text-[12.5px] text-[#6B5A53] leading-relaxed max-w-md mx-auto">
                          {isShippingPaid
                            ? "Final shipping settlement is complete. Your insured white-glove courier dispatch is underway."
                            : "Your custom piece has been prepared and is ready for shipment. Please complete the full payment for shipping to dispatch your order."}
                        </p>
                      </div>

                      {/* Warm Peach Shipping Charges & Full Payment Banner */}
                      <div className="bg-[#FCEFE4] border border-[#F3DFCD] rounded-2xl px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <Truck className="w-6 h-6 text-[#3A170D] shrink-0" strokeWidth={1.6} />
                          <div>
                            <div className="text-[11.5px] text-[#5A463E]">Shipping Charges</div>
                            <div className="font-numerals text-base sm:text-lg font-bold text-[#231820] mt-0.5">
                              ₹{shippingFee.toLocaleString("en-IN")}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!isShippingPaid) {
                                setPaidShippingIds((prev) => ({ ...prev, [order.id]: true }));
                                showToast(
                                  `Shipping payment of ₹${shippingFee.toLocaleString("en-IN")} confirmed! Dispatch scheduled.`
                                );
                              } else {
                                openEnquiryDetail(order.id);
                              }
                            }}
                            className={`w-full sm:w-auto px-6 py-2.5 rounded-full text-xs sm:text-[13px] font-medium tracking-wide transition-all shadow-sm inline-flex items-center justify-center gap-2 cursor-pointer ${
                              isShippingPaid
                                ? "bg-[#2E7D32] hover:bg-[#256628] text-white"
                                : "bg-[#4A1120] hover:bg-[#5E182B] text-white"
                            }`}
                          >
                            <span>{isShippingPaid ? "Shipping Paid" : "Make Full Payment"}</span>
                            {isShippingPaid ? <Check className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                          </button>
                          <span className="text-[10px] text-[#6B5A53]">
                            Secure &amp; Encrypted Payment
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={order.id}
                onClick={() => openEnquiryDetail(order.id)}
                className="bg-white rounded-2xl sm:rounded-3xl border border-[#E8D2B7]/70 overflow-hidden shadow-xs hover:border-[#D4AF37]/70 hover:bg-[#FFFDFB] transition-all duration-300 cursor-pointer"
              >
                <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
                  {/* Left: Thumbnail & Details */}
                  <div className="flex items-center gap-4 sm:gap-6 min-w-0">
                    <div className="w-20 h-24 sm:w-24 sm:h-28 rounded-xl sm:rounded-2xl overflow-hidden bg-[#FFF7F9] border border-[#E8D2B7]/60 shrink-0">
                      <img
                        src={garmentImage}
                        alt={garmentTitle}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 space-y-1">
                      <h3 className="font-serif text-base sm:text-lg md:text-xl text-[#231820] font-light leading-snug truncate sm:whitespace-normal">
                        {garmentTitle}
                      </h3>
                      <div className="text-xs text-[#8F8178] font-sans">
                        Enquiry #{order.orderNumber || order.id} • {formattedDate}
                      </div>
                      <div className="pt-1">
                        <span className="inline-block px-3 py-0.5 rounded-full text-[11px] font-medium bg-[#FFF7EE] text-[#8C6D3B] border border-[#E8D2B7]/60">
                          {quotationPillText}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Status Pill & Circular Arrow Button */}
                  <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                    <span className={`px-3.5 py-1 sm:px-4 sm:py-1.5 rounded-full text-xs font-medium tracking-wide ${statusInfo.className}`}>
                      {statusInfo.label}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEnquiryDetail(order.id);
                      }}
                      aria-label={`View quotations for ${garmentTitle}`}
                      className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#3A0E1E] hover:bg-[#542333] text-white flex items-center justify-center transition-transform duration-200 hover:scale-105 shadow-xs cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4 text-[#E8D2B7]" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Bar */}
      <div className="flex items-center justify-center gap-3 pt-6 pb-2">
        <button
          type="button"
          aria-label="Previous page"
          className="w-8 h-8 rounded-full border border-[#E8D2B7]/80 bg-white hover:bg-[#FFF7F9] text-[#8F8178] flex items-center justify-center text-xs transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          aria-label="Page 1"
          className="w-8 h-8 rounded-full bg-[#3A0E1E] text-white flex items-center justify-center text-xs font-semibold shadow-xs"
        >
          1
        </button>

        <button
          type="button"
          aria-label="Next page"
          className="w-8 h-8 rounded-full border border-[#E8D2B7]/80 bg-white hover:bg-[#FFF7F9] text-[#8F8178] flex items-center justify-center text-xs transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
