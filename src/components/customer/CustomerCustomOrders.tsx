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
  Sparkles,
  Lock,
  ChevronRight,
  ChevronLeft
} from "lucide-react";

interface CustomerCustomOrdersProps {
  onOpenNewCommission: () => void;
}

export const CustomerCustomOrders: React.FC<CustomerCustomOrdersProps> = ({
  onOpenNewCommission
}) => {
  const { 
    customOrders, 
    customerAcceptQuotation, 
    customerDeclineQuotation, 
    customerPayAdvancePayment,
    setCustomerSection
  } = useStudio();

  // Tabs: "enquiries" (Your Custom Enquiries), "in-progress" (In Progress), "completed" (Completed Pieces)
  // "All Requests" is removed.
  const [activeTab, setActiveTab] = useState<"enquiries" | "in-progress" | "completed">("enquiries");
  const [selectedPayOrderId, setSelectedPayOrderId] = useState<string | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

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

  // Toggle order expansion
  const toggleExpand = (id: string) => {
    setExpandedOrderId(prev => prev === id ? null : id);
  };

  // Helper to get right-hand status badge text and style matching the photo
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

  // Helper to format date
  const getOrderDate = (order: CustomOrder) => {
    if (order.quotation?.sentDate) return order.quotation.sentDate;
    if (order.orderHistory && order.orderHistory.length > 0) {
      return order.orderHistory[0].timestamp.split(",")[0];
    }
    return "Oct 28, 2025";
  };

  // Helper for quotation subtitle badge
  const getQuotationPill = (order: CustomOrder) => {
    if (order.lifecycleStatus === "QUOTATION_SENT" || order.lifecycleStatus === "AWAITING_ADVANCE_PAYMENT" || order.lifecycleStatus === "CUSTOMER_ACCEPTED") {
      return "• Quotations Ready • 3";
    }
    if (order.lifecycleStatus === "INQUIRY_RECEIVED") {
      return "• 1 Quotation";
    }
    if (order.lifecycleStatus === "IN_PROGRESS" || order.lifecycleStatus === "ORDER_STARTED" || order.lifecycleStatus === "ADVANCE_PAYMENT_RECEIVED") {
      return "• In Progress";
    }
    if (order.lifecycleStatus === "COMPLETED") {
      return "• Completed Piece";
    }
    return "• Quotation Under Review";
  };

  const selectedPayOrder = customOrders.find((o) => o.id === selectedPayOrderId);

  return (
    <div className="space-y-7 pb-16">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E8D2B7]/60 pb-6">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#231820] font-light tracking-tight">
            Your Custom Enquiries
          </h1>
          <p className="text-xs sm:text-sm text-[#8F8178] mt-1.5 max-w-xl font-sans">
            This is the view for different product enquiries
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

      {/* Filter Tabs - "All Requests" Removed */}
      <div className="flex items-center gap-3 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setActiveTab("enquiries")}
          className={`px-5 py-2.5 rounded-full text-xs font-medium tracking-wide transition-all cursor-pointer ${
            activeTab === "enquiries"
              ? "bg-[#3A0E1E] text-white border border-[#D4AF37]/50 shadow-sm"
              : "bg-white text-[#8F8178] hover:text-[#231820] border border-[#E8D2B7]/70"
          }`}
        >
          Your Custom Enquiries ({enquiriesOrders.length})
        </button>

        <button
          onClick={() => setActiveTab("in-progress")}
          className={`px-5 py-2.5 rounded-full text-xs font-medium tracking-wide transition-all cursor-pointer ${
            activeTab === "in-progress"
              ? "bg-[#3A0E1E] text-white border border-[#D4AF37]/50 shadow-sm"
              : "bg-white text-[#8F8178] hover:text-[#231820] border border-[#E8D2B7]/70"
          }`}
        >
          In Progress ({inProgressOrders.length})
        </button>

        <button
          onClick={() => setActiveTab("completed")}
          className={`px-5 py-2.5 rounded-full text-xs font-medium tracking-wide transition-all cursor-pointer ${
            activeTab === "completed"
              ? "bg-[#3A0E1E] text-white border border-[#D4AF37]/50 shadow-sm"
              : "bg-white text-[#8F8178] hover:text-[#231820] border border-[#E8D2B7]/70"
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
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const isExpanded = expandedOrderId === order.id;
            const statusInfo = getStatusBadge(order.lifecycleStatus);
            const formattedDate = getOrderDate(order);
            const quotationPillText = getQuotationPill(order);

            const garmentImage = 
              order.baseProduct?.thumbnail || 
              order.newGarmentReference?.referenceImage || 
              "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800&auto=format&fit=crop&q=80";

            const garmentTitle = 
              order.baseProduct?.title || 
              order.newGarmentReference?.requestedDesign || 
              "Bespoke Garment Creation";

            const isAwaitingAdvance = 
              order.lifecycleStatus === "AWAITING_ADVANCE_PAYMENT" || 
              order.lifecycleStatus === "CUSTOMER_ACCEPTED";

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl sm:rounded-3xl border border-[#E8D2B7]/70 overflow-hidden shadow-xs hover:border-[#D4AF37]/70 transition-all duration-300"
              >
                {/* Main Row Matching User Design Card */}
                <div 
                  onClick={() => toggleExpand(order.id)}
                  className="p-4 sm:p-5 flex items-center justify-between gap-4 cursor-pointer hover:bg-[#FFFDFB] transition-colors"
                >
                  {/* Left: Thumbnail & Details */}
                  <div className="flex items-center gap-4 sm:gap-6 min-w-0">
                    <div className="w-20 h-24 sm:w-24 sm:h-28 rounded-xl sm:rounded-2xl overflow-hidden bg-[#FFF7F9] border border-[#E8D2B7]/60 shrink-0">
                      <img
                        src={garmentImage}
                        alt=""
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
                        toggleExpand(order.id);
                      }}
                      aria-label="Expand enquiry details"
                      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#3A0E1E] hover:bg-[#542333] text-white flex items-center justify-center transition-transform duration-300 shadow-xs cursor-pointer ${
                        isExpanded ? "rotate-90 bg-[#542333]" : ""
                      }`}
                    >
                      <ChevronRight className="w-4 h-4 text-[#E8D2B7]" />
                    </button>
                  </div>
                </div>

                {/* Expanded Specifications & Quotation Acceptance Drawer */}
                {isExpanded && (
                  <div className="border-t border-[#E8D2B7]/60 bg-[#FFFCF9] p-5 sm:p-7 space-y-6 animate-fadeIn">
                    {/* Top Bar Summary */}
                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs border-b border-[#E8D2B7]/50 pb-3">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs font-bold text-[#3A0E1E] bg-[#FFF7F9] px-2.5 py-1 rounded-md border border-[#E8D2B7]">
                          {order.orderNumber || order.id}
                        </span>
                        <span className="text-xs text-[#8F8178]">
                          Client: {order.customerName}
                        </span>
                        <span className="text-xs text-[#8F8178]">•</span>
                        <span className="text-xs font-medium text-[#231820]">
                          {order.inquiryType === "YOUR_LISTED_PRODUCT" ? "Alteration of Listed Piece" : "Bespoke New Commission"}
                        </span>
                      </div>
                      <span className="text-xs text-[#8F8178]">
                        Assigned Designer: <strong className="text-[#231820]">{order.designerName || "Atelier Master Couturier"}</strong>
                      </span>
                    </div>

                    {/* Specification Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      {order.requestedAlterations.requestedSize && (
                        <div className="p-3 bg-white rounded-xl border border-[#E8D2B7]/70">
                          <span className="text-[10px] text-[#8F8178] uppercase">Size</span>
                          <div className="font-medium text-[#231820] mt-0.5">{order.requestedAlterations.requestedSize}</div>
                        </div>
                      )}

                      {order.requestedAlterations.requestedColour && (
                        <div className="p-3 bg-white rounded-xl border border-[#E8D2B7]/70">
                          <span className="text-[10px] text-[#8F8178] uppercase">Requested Colour</span>
                          <div className="font-medium text-[#231820] mt-0.5">{order.requestedAlterations.requestedColour}</div>
                        </div>
                      )}

                      {order.requestedAlterations.requestedFabric && (
                        <div className="p-3 bg-white rounded-xl border border-[#E8D2B7]/70">
                          <span className="text-[10px] text-[#8F8178] uppercase">Fabric Preference</span>
                          <div className="font-medium text-[#231820] mt-0.5">{order.requestedAlterations.requestedFabric}</div>
                        </div>
                      )}

                      {order.baseProduct?.originalPrice && (
                        <div className="p-3 bg-white rounded-xl border border-[#E8D2B7]/70">
                          <span className="text-[10px] text-[#8F8178] uppercase">Base Product Price</span>
                          <div className="font-medium text-[#231820] mt-0.5">₹{order.baseProduct.originalPrice.toLocaleString("en-IN")}</div>
                        </div>
                      )}
                    </div>

                    {/* Measurements & Special Tailoring Notes */}
                    <div className="p-4 bg-white rounded-2xl border border-[#E8D2B7]/70 text-xs space-y-2">
                      <div className="font-semibold text-[#231820] uppercase tracking-wider text-[10px]">
                        Tailoring Measurements & Special Specifications
                      </div>
                      {order.requestedAlterations.measurements && (
                        <div className="flex flex-wrap gap-4 text-xs font-mono text-[#231820]">
                          {order.requestedAlterations.measurements.bust && <span>Bust: {order.requestedAlterations.measurements.bust}</span>}
                          {order.requestedAlterations.measurements.waist && <span>Waist: {order.requestedAlterations.measurements.waist}</span>}
                          {order.requestedAlterations.measurements.hips && <span>Hips: {order.requestedAlterations.measurements.hips}</span>}
                          {order.requestedAlterations.measurements.length && <span>Length: {order.requestedAlterations.measurements.length}</span>}
                        </div>
                      )}

                      {order.requestedAlterations.otherAlterations && (
                        <div className="text-[#8F8178] mt-1 italic">
                          &ldquo;{order.requestedAlterations.otherAlterations}&rdquo;
                        </div>
                      )}

                      {order.newGarmentReference?.alterationDetails && (
                        <div className="text-[#8F8178] mt-1">
                          {order.newGarmentReference.alterationDetails}
                        </div>
                      )}
                    </div>

                    {/* Official Couturier Quotation Box */}
                    {order.quotation && (
                      <div className="p-5 bg-gradient-to-r from-[#FFF7F9] to-white rounded-2xl border border-[#D4AF37]/50 space-y-4 shadow-xs">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#E8D2B7]/60 pb-3">
                          <div className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#3A0E1E]">
                              Official Couturier Quotation
                            </span>
                          </div>
                          <span className="text-[11px] text-[#8F8178]">
                            Valid for 7 calendar days
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                          <div>
                            <div className="text-[10px] text-[#8F8178] uppercase">Quoted Final Price</div>
                            <div className="font-serif text-2xl text-[#3A0E1E] font-light mt-0.5">
                              ₹{order.quotation.finalPrice.toLocaleString("en-IN")}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] text-[#8F8178] uppercase">Estimated Completion</div>
                            <div className="font-medium text-[#231820] mt-1 text-sm flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-[#C5A059]" />
                              <span>{order.quotation.estimatedCompletionDays} Days</span>
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] text-[#8F8178] uppercase">40% Escrow Advance Required</div>
                            <div className="font-medium text-emerald-800 mt-1 text-sm">
                              ₹{(order.quotation.finalPrice * 0.4).toLocaleString("en-IN")}
                            </div>
                          </div>
                        </div>

                        {order.quotation.customizationDetails && (
                          <div className="text-xs text-[#8F8178] italic bg-white/70 p-3 rounded-xl border border-[#E8D2B7]/60">
                            <strong>Designer Note:</strong> &ldquo;{order.quotation.customizationDetails}&rdquo;
                          </div>
                        )}

                        {/* Quotation Action Buttons */}
                        {order.lifecycleStatus === "QUOTATION_SENT" && (
                          <div className="pt-2 flex flex-wrap items-center gap-3">
                            <button
                              onClick={() => {
                                customerAcceptQuotation(order.id);
                                setSelectedPayOrderId(order.id);
                              }}
                              className="px-6 py-2.5 rounded-full bg-[#3A0E1E] hover:bg-[#542333] text-white text-xs font-semibold tracking-wider uppercase transition-all shadow-xs flex items-center gap-2 border border-[#D4AF37]/40 cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37]" />
                              <span>Accept Quotation & Pay Advance</span>
                            </button>
                            <button
                              onClick={() => customerDeclineQuotation(order.id)}
                              className="px-4 py-2.5 rounded-full bg-white hover:bg-[#FFF7F9] text-[#8F8178] hover:text-[#231820] border border-[#E8D2B7] text-xs font-medium tracking-wider uppercase transition-colors cursor-pointer"
                            >
                              Decline
                            </button>
                          </div>
                        )}

                        {/* Pay Advance if accepted but not yet paid */}
                        {isAwaitingAdvance && (
                          <div className="pt-2">
                            <button
                              onClick={() => setSelectedPayOrderId(order.id)}
                              className="px-6 py-3 rounded-full bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold tracking-widest uppercase transition-all shadow-md flex items-center gap-2 border border-emerald-500/30 cursor-pointer"
                            >
                              <CreditCard className="w-4 h-4 text-emerald-200" />
                              <span>Pay 40% Advance (₹{(order.quotation.finalPrice * 0.4).toLocaleString("en-IN")}) via Escrow</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* In Progress Status Bar */}
                    {(order.lifecycleStatus === "IN_PROGRESS" || order.lifecycleStatus === "ORDER_STARTED" || order.lifecycleStatus === "ADVANCE_PAYMENT_RECEIVED") && (
                      <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-200/80 space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-emerald-950 uppercase tracking-wider flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                            {order.lifecycleStatus === "IN_PROGRESS" ? "Artisan actively tailoring piece" : "Advance Paid — Ready for Production Start"}
                          </span>
                          <span className="text-emerald-800 font-medium">
                            {order.quotation?.estimatedCompletionDays ? `Target: ~${order.quotation.estimatedCompletionDays} Days` : "In Schedule"}
                          </span>
                        </div>

                        {/* Progress Tracker bar */}
                        <div className="w-full h-2 rounded-full bg-emerald-200/50 overflow-hidden">
                          <div 
                            className={`h-full bg-emerald-700 rounded-full transition-all duration-700 ${
                              order.lifecycleStatus === "IN_PROGRESS" ? "w-2/3" : "w-1/3"
                            }`} 
                          />
                        </div>

                        <div className="flex justify-between text-[10px] text-emerald-900">
                          <span>Quotation Approved</span>
                          <span>Advance In Escrow</span>
                          <span>Pattern & Embroidery</span>
                          <span>Final Finishing</span>
                        </div>
                      </div>
                    )}

                    {/* Completed Piece Status */}
                    {order.lifecycleStatus === "COMPLETED" && (
                      <div className="p-4 bg-emerald-950 text-white rounded-2xl flex items-center justify-between">
                        <div className="space-y-0.5 text-xs">
                          <div className="font-medium text-emerald-200 uppercase tracking-wider text-[10px]">
                            Crafting Concluded
                          </div>
                          <div className="font-serif text-lg text-white">
                            Garment Completed & Packaging for Insured Courier
                          </div>
                        </div>
                        <button
                          onClick={() => setCustomerSection("orders")}
                          className="px-4 py-2 rounded-full bg-[#E8D2B7] text-[#21171F] text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>Track Logistics</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Bar Matching User Screenshot */}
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
                You are paying the initial 40% advance deposit for Custom Order <span className="font-mono text-[#3A0E1E] font-semibold">{selectedPayOrder.orderNumber || selectedPayOrder.id}</span>.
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
                <span>Confirm & Pay 40% Advance (₹{(selectedPayOrder.quotation.finalPrice * 0.4).toLocaleString("en-IN")})</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
