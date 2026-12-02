"use client";

import React, { useRef } from "react";
import { useStudio } from "@/context/StudioContext";
import { NotificationItem } from "@/types/studio";
import {
  X,
  Bell,
  Scissors,
  Truck,
  Sparkles,
  Clock,
  Layers,
  ChevronRight,
  ChevronDown
} from "lucide-react";

export const CustomerNotificationsModal: React.FC = () => {
  const {
    customerNotificationsOpen,
    setCustomerNotificationsOpen,
    notifications,
    markNotificationAsRead,
    setCustomerSection,
    setSelectedProductId
  } = useStudio();

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  if (!customerNotificationsOpen) return null;

  // Filter only notifications destined for customer
  const customerNotifications = notifications.filter((n) => n.audience === "customer");

  // Group into Today vs Yesterday / Earlier
  const isTodayNotif = (ts: string) => {
    const lower = ts.toLowerCase();
    return (
      lower.includes("just now") ||
      lower.includes("min") ||
      lower.includes("hour") ||
      lower.includes("today")
    );
  };

  const todayNotifications = customerNotifications.filter((n) => isTodayNotif(n.timestamp));
  const earlierNotifications = customerNotifications.filter((n) => !isTodayNotif(n.timestamp));

  const getNotificationIcon = (category: string) => {
    const lower = category.toLowerCase();
    if (lower.includes("custom") || lower.includes("quotation")) {
      return <Scissors className="w-[18px] h-[18px] text-[#7A4D3B]" strokeWidth={1.6} />;
    }
    if (lower.includes("courier") || lower.includes("shipped") || lower.includes("order") || lower.includes("delivery")) {
      return <Truck className="w-[18px] h-[18px] text-[#7A4D3B]" strokeWidth={1.6} />;
    }
    return <Sparkles className="w-[18px] h-[18px] text-[#7A4D3B]" strokeWidth={1.6} />;
  };

  const handleNotificationClick = (notif: NotificationItem) => {
    markNotificationAsRead(notif.id);
    const cat = notif.category.toLowerCase();
    setSelectedProductId(null);
    if (cat.includes("quotation") || cat.includes("custom") || cat.includes("advance")) {
      setCustomerSection("custom-orders");
      setCustomerNotificationsOpen(false);
    } else if (cat.includes("order") || cat.includes("shipped") || cat.includes("courier")) {
      setCustomerSection("orders");
      setCustomerNotificationsOpen(false);
    }
  };

  const formatDisplayTime = (ts: string) => {
    if (ts.toLowerCase() === "1 day ago") return "Yesterday";
    return ts;
  };

  const todayDateLabel = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric"
  });
  const yesterdayDate = new Date(Date.now() - 86400000).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric"
  });

  const renderCard = (notif: NotificationItem) => (
    <div
      key={notif.id}
      onClick={() => handleNotificationClick(notif)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleNotificationClick(notif);
        }
      }}
      className="p-4 rounded-2xl bg-[#FFFDFB] hover:bg-white border border-[#EDE0D2] hover:border-[#D9C3AE] shadow-[0_2px_10px_rgba(45,15,25,0.03)] transition-all cursor-pointer flex items-center justify-between gap-3.5 group"
    >
      <div className="flex items-start gap-3.5 min-w-0 flex-1">
        {/* Soft Peach Circular Icon Container */}
        <div className="w-11 h-11 rounded-full bg-[#F6EAE0] flex items-center justify-center shrink-0 mt-0.5">
          {getNotificationIcon(notif.category)}
        </div>

        {/* Title, Description & Timestamp */}
        <div className="flex-1 min-w-0">
          <h4 className="font-serif text-[15px] text-[#231217] font-normal leading-snug">
            {notif.title}
          </h4>
          <p className="text-[12px] text-[#6B575B] leading-relaxed mt-0.5">
            {notif.shortDescription}
          </p>
          <div className="text-[11px] text-[#8E7A7D] flex items-center gap-1.5 mt-1.5 font-sans">
            <Clock className="w-3 h-3 text-[#9B8588]" strokeWidth={1.7} />
            <span>{formatDisplayTime(notif.timestamp)}</span>
          </div>
        </div>
      </div>

      {/* Right Chevron */}
      <ChevronRight
        className="w-4 h-4 text-[#7A6467] group-hover:translate-x-0.5 transition-transform shrink-0"
        strokeWidth={1.7}
      />
    </div>
  );

  return (
    <div
      onClick={() => setCustomerNotificationsOpen(false)}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A0D11]/55 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#FAF3EB] w-full max-w-[540px] rounded-[24px] border border-[#E8D8C6] shadow-[0_24px_65px_rgba(24,8,12,0.4)] overflow-hidden flex flex-col max-h-[82vh] animate-fadeIn"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-[#FCF8F3] border-b border-[#EADCCF] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <Bell className="w-[18px] h-[18px] text-[#3A2227]" strokeWidth={1.7} />
            <h3 className="font-serif text-[19px] text-[#231217] font-normal">
              Atelier Notifications
            </h3>
          </div>

          <button
            type="button"
            aria-label="Close notifications"
            onClick={() => setCustomerNotificationsOpen(false)}
            className="p-1.5 rounded-full text-[#3A2227] hover:bg-[#EFE3D5] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.8} />
          </button>
        </div>

        {/* Scrollable Grouped Body */}
        <div ref={scrollContainerRef} className="px-6 py-5 overflow-y-auto space-y-5 flex-1">
          {customerNotifications.length === 0 ? (
            <div className="text-center py-16 text-xs text-[#7A6467]">
              <Layers className="w-8 h-8 mx-auto mb-2 text-[#D9C6B4]" />
              No notifications yet. You will receive updates on custom inquiries and shipments here.
            </div>
          ) : (
            <>
              {todayNotifications.length > 0 && (
                <div className="space-y-3">
                  <div className="font-serif text-[13px] text-[#3A2529] pb-2 border-b border-[#EADCCF]/80">
                    Today • {todayDateLabel}
                  </div>
                  <div className="space-y-3">
                    {todayNotifications.map(renderCard)}
                  </div>
                </div>
              )}

              {earlierNotifications.length > 0 && (
                <div className="space-y-3">
                  <div className="font-serif text-[13px] text-[#3A2529] pb-2 border-b border-[#EADCCF]/80">
                    Yesterday • {yesterdayDate}
                  </div>
                  <div className="space-y-3">
                    {earlierNotifications.map(renderCard)}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Bottom Scroll Prompt Footer */}
        <button
          type="button"
          onClick={() => {
            scrollContainerRef.current?.scrollBy({ top: 180, behavior: "smooth" });
          }}
          className="px-6 py-3 bg-[#FCF8F3] border-t border-[#EADCCF] flex items-center justify-center gap-1.5 text-[11.5px] text-[#6D595D] hover:text-[#231217] transition-colors cursor-pointer shrink-0"
        >
          <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.8} />
          <span>Scroll to view older notifications</span>
        </button>
      </div>
    </div>
  );
};
