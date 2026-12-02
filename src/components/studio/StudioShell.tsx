"use client";

import React, { useState, useEffect } from "react";
import { useStudio } from "@/context/StudioContext";
import { ListedProduct } from "@/types/studio";

// Designer Components
import { GlobalHeader } from "@/components/navigation/GlobalHeader";
import { StudioOverview } from "@/components/studio/StudioOverview";
import { ListNewProductForm } from "@/components/studio/ListNewProductForm";
import { ListedProductsView } from "@/components/studio/ListedProductsView";
import { SoldProductsView } from "@/components/studio/SoldProductsView";
import { DraftsView } from "@/components/studio/DraftsView";
import { BoostedView } from "@/components/studio/BoostedView";
import { AtelierPantoneStudioView } from "@/components/studio/AtelierPantoneStudioView";
import { BoostModal } from "@/components/studio/BoostModal";
import { CustomOrdersView } from "@/components/custom-orders/CustomOrdersView";
import { OrdersLogisticsView } from "@/components/logistics/OrdersLogisticsView";
import { SalesInsightsView } from "@/components/insights/SalesInsightsView";
import { ProfileView } from "@/components/profile/ProfileView";

// Customer Components
import { CustomerHeader } from "@/components/customer/CustomerHeader";
import { CustomerDiscover } from "@/components/customer/CustomerDiscover";
import { CustomerTopDeals } from "@/components/customer/CustomerTopDeals";
import { CustomerCatalog } from "@/components/customer/CustomerCatalog";
import { CustomerUvibe } from "@/components/customer/CustomerUvibe";
import { CustomerCartDrawer } from "@/components/customer/CustomerCartDrawer";
import { CustomerProductDetail } from "@/components/customer/CustomerProductDetail";
import { CustomerBuyNowModal } from "@/components/customer/CustomerBuyNowModal";
import { CustomerCustomRequestModal } from "@/components/customer/CustomerCustomRequestModal";
import { CustomerCustomOrders } from "@/components/customer/CustomerCustomOrders";
import { CustomerOrders } from "@/components/customer/CustomerOrders";
import { CustomerDesigners } from "@/components/customer/CustomerDesigners";
import { CustomerProfile } from "@/components/customer/CustomerProfile";
import { CustomerLogin } from "@/components/customer/CustomerLogin";
import { AltierLogo } from "@/components/common/AltierLogo";
import { CustomerNotificationsModal } from "@/components/customer/CustomerNotificationsModal";
import { AiChatbot } from "@/components/chat/AiChatbot";
import { CookieConsentBanner } from "@/components/security/CookieConsentBanner";
import { VaultPasskeyModal } from "@/components/security/VaultPasskeyModal";
import { SecurityFirewallBadge } from "@/components/security/SecurityFirewallBadge";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

export function StudioShell() {
  const { 
    portalMode,
    setPortalMode,
    isCustomerAuthenticated,
    isVaultModalOpen,
    setIsVaultModalOpen,
    isCookieModalOpen,
    setIsCookieModalOpen,
    activeSection, 
    activeStudioTab, 
    customerSection,
    selectedProductId,
    setSelectedProductId,
    toastMessage,
    showToast
  } = useStudio();

  // Scroll window to top whenever customerSection or view changes (e.g., navigating to Catalog)
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [customerSection, selectedProductId, activeSection, activeStudioTab]);

  // Customer Modals State
  const [buyNowProduct, setBuyNowProduct] = useState<ListedProduct | null>(null);
  const [customRequestProduct, setCustomRequestProduct] = useState<ListedProduct | null>(null);
  const [isCustomRequestModalOpen, setIsCustomRequestModalOpen] = useState(false);

  const handleOpenBuyNow = (product: ListedProduct) => {
    setBuyNowProduct(product);
  };

  const handleOpenCustomRequest = (product?: ListedProduct) => {
    setCustomRequestProduct(product || null);
    setIsCustomRequestModalOpen(true);
  };

  // Render Studio Subtabs (Designer)
  const renderStudioContent = () => {
    switch (activeStudioTab) {
      case "overview":
        return <ListedProductsView />;
      case "list-new":
        return <ListNewProductForm />;
      case "listed":
        return <ListedProductsView />;
      case "sold":
        return <SoldProductsView />;
      case "drafts":
        return <DraftsView />;
      case "boosted":
        return <BoostedView />;
      case "pantone":
        return <AtelierPantoneStudioView />;
      default:
        return <ListedProductsView />;
    }
  };

  // Render Main Hub Views (Designer)
  const renderDesignerSection = () => {
    switch (activeSection) {
      case "studio":
        return renderStudioContent();
      case "custom-orders":
        return <CustomOrdersView />;
      case "orders-logistics":
        return <OrdersLogisticsView />;
      case "sales-insights":
        return <SalesInsightsView />;
      case "profile":
        return <ProfileView />;
      default:
        return renderStudioContent();
    }
  };

  // Render Customer Section
  const renderCustomerSection = () => {
    if (selectedProductId) {
      return (
        <CustomerProductDetail
          productId={selectedProductId}
          onOpenBuyNow={handleOpenBuyNow}
          onOpenCustomRequest={handleOpenCustomRequest}
          onBack={() => setSelectedProductId(null)}
        />
      );
    }

    switch (customerSection) {
      case "discover":
        return (
          <CustomerDiscover
            onOpenBuyNow={handleOpenBuyNow}
            onOpenCustomRequest={handleOpenCustomRequest}
          />
        );
      case "top-deals":
        return (
          <CustomerTopDeals
            onOpenBuyNow={handleOpenBuyNow}
            onOpenCustomRequest={handleOpenCustomRequest}
          />
        );
      case "catalog":
        return (
          <CustomerCatalog
            onOpenBuyNow={handleOpenBuyNow}
            onOpenCustomRequest={handleOpenCustomRequest}
          />
        );
      case "uvibe":
        return (
          <CustomerUvibe
            onOpenBuyNow={handleOpenBuyNow}
            onOpenCustomRequest={handleOpenCustomRequest}
          />
        );
      case "designers":
        return (
          <CustomerDesigners
            onOpenCustomRequest={handleOpenCustomRequest}
            onOpenBuyNow={handleOpenBuyNow}
          />
        );
      case "custom-orders":
        return (
          <CustomerCustomOrders
            onOpenNewCommission={() => handleOpenCustomRequest()}
          />
        );
      case "orders":
        return <CustomerOrders />;
      case "profile":
        return <CustomerProfile />;
      default:
        return (
          <CustomerDiscover
            onOpenBuyNow={handleOpenBuyNow}
            onOpenCustomRequest={handleOpenCustomRequest}
          />
        );
    }
  };

  // Customer Login Gate: If in Customer Mode and NOT authenticated, show luxurious Customer Login
  if (portalMode === "customer" && !isCustomerAuthenticated) {
    return (
      <div className="min-h-screen bg-[#240912]">
        <CustomerLogin />

        {/* Global Security Suite (Active on Login Gate) */}
        <CookieConsentBanner
          forceOpen={isCookieModalOpen}
          onClose={() => setIsCookieModalOpen(false)}
        />
        <VaultPasskeyModal
          isOpen={isVaultModalOpen}
          onClose={() => setIsVaultModalOpen(false)}
          onSuccess={() => {
            setIsVaultModalOpen(false);
            setPortalMode("designer");
          }}
        />
        <SecurityFirewallBadge
          onOpenCookieSettings={() => setIsCookieModalOpen(true)}
        />

        {/* Toast Container */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-full bg-[#1A050E] border border-[#C59347]/60 text-[#FAF4ED] shadow-[0_0_20px_rgba(197,147,71,0.3)] flex items-center gap-2.5 text-xs font-medium"
            >
              <CheckCircle2 className="w-4 h-4 text-[#C59347]" />
              <span>{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#231820]">
      {/* Dynamic Header according to Portal Mode */}
      {portalMode === "designer" ? (
        <GlobalHeader />
      ) : (
        <CustomerHeader />
      )}

      {/* Main Viewport */}
      <main className={`flex-1 w-full mx-auto transition-all ${
        portalMode === "customer" && (customerSection === "discover" || customerSection === "catalog" || customerSection === "top-deals") && selectedProductId === null
          ? "w-full p-0 m-0 max-w-none"
          : portalMode === "customer" && (customerSection === "uvibe" || selectedProductId !== null)
            ? "max-w-[1520px] px-4 sm:px-6 lg:px-8 pt-24 pb-8"
            : portalMode === "customer"
              ? "max-w-7xl px-4 sm:px-6 lg:px-8 pt-24 pb-10"
              : "max-w-7xl px-4 sm:px-6 lg:px-8 py-8 md:py-10"
      }`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={
              portalMode === "designer"
                ? activeSection === "studio"
                  ? activeStudioTab
                  : activeSection
                : selectedProductId || customerSection
            }
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            {portalMode === "designer" ? renderDesignerSection() : renderCustomerSection()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Designer Promotion Boost Modal */}
      {portalMode === "designer" && <BoostModal />}

      {/* Customer Modals */}
      {portalMode === "customer" && (
        <>
          {/* Buy Now Modal */}
          <CustomerBuyNowModal
            product={buyNowProduct}
            onClose={() => setBuyNowProduct(null)}
            onSuccess={() => {
              // Order created
            }}
          />

          {/* Custom Request Modal */}
          {isCustomRequestModalOpen && (
            <CustomerCustomRequestModal
              product={customRequestProduct}
              onClose={() => {
                setIsCustomRequestModalOpen(false);
                setCustomRequestProduct(null);
              }}
              onSuccess={() => {
                // Inquiry submitted
              }}
            />
          )}

          {/* Customer Notifications Drawer / Modal */}
          <CustomerNotificationsModal />

          {/* Atelier Private Bag Cart Drawer */}
          <CustomerCartDrawer />
        </>
      )}

      {/* Global Toast Feedback Notification with Golden Shimmer Border */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-24 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#231820] text-white text-xs shadow-xl border border-[#D4AF37]/60"
          >
            <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" />
            <span className="font-medium text-[#F6DFC4]">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* RAG-Powered AI Chatbot (Available for both Customer & Designer portals) */}
      <AiChatbot />

      {/* Global Security Suite (Active across all views) */}
      <CookieConsentBanner
        forceOpen={isCookieModalOpen}
        onClose={() => setIsCookieModalOpen(false)}
      />
      <VaultPasskeyModal
        isOpen={isVaultModalOpen}
        onClose={() => setIsVaultModalOpen(false)}
        onSuccess={() => {
          setIsVaultModalOpen(false);
          setPortalMode("designer");
        }}
      />
      <SecurityFirewallBadge
        onOpenCookieSettings={() => setIsCookieModalOpen(true)}
      />

      {/* STYTELL Curated Footer (Hidden on customer discover where dedicated gold foil footer renders) */}
      {!(portalMode === "customer" && customerSection === "discover" && selectedProductId === null) && (
        <footer className={`w-full bg-[#3a0e1e] border-t border-[#d5c2c5]/20 py-8 text-white/90 ${customerSection === "catalog" ? "mt-0" : "mt-16"}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
              <AltierLogo height={32} variant="horizontal" theme="dark" />
              <span className="hidden sm:inline text-white/20">•</span>
              <span className="text-xs text-white/60 tracking-wider">
                {portalMode === "designer"
                  ? "Haute Couture Designer Collective & Atelier"
                  : "Curated Haute Couture & Bespoke Commissioning Boutique"}
              </span>
            </div>
            <div className="text-[11px] tracking-widest uppercase text-white/50">
              © 2026 STYTELL. ALL RIGHTS RESERVED.
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
