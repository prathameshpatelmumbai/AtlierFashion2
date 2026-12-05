"use client";

import React, { useEffect, useState } from "react";
import { useStudio } from "@/context/StudioContext";
import { AltierLogo } from "@/components/common/AltierLogo";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  ExternalLink,
  Mail,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Truck,
  X,
} from "lucide-react";

const BASE_PATH =
  process.env.NEXT_PUBLIC_BASE_PATH ??
  (process.env.NODE_ENV === "production" ? "/AtlierFashion2" : "");

const asset = (path: string) => `${BASE_PATH}${path}`;

type FooterModalKey =
  | "help"
  | "returns"
  | "shipping"
  | "faqs"
  | "contact"
  | "story"
  | "sustainability"
  | "partner"
  | "press"
  | "careers"
  | "privacy"
  | "terms"
  | "social-instagram"
  | "social-pinterest"
  | "social-facebook"
  | "social-youtube"
  | "social-linkedin";

interface SiteFooterProps {
  onOpenCookieSettings?: () => void;
}

const FAQ_ITEMS = [
  {
    q: "How does bespoke sizing work on Custom Orders?",
    a: "Each bespoke piece is drafted to your exact measurements saved in your Client Profile, or fitted with our guided concierge measurement session. Complimentary minor alterations are included upon delivery.",
  },
  {
    q: "How does UVIBE AI style synthesis match my vision?",
    a: "Describe any silhouette, fabric, palette, or occasion in UVIBE (or upload an inspiration image in Visual Lens). STYTELL scores ready-to-wear atelier creations across fabric, tailoring, color harmony, and occasion before letting you commission custom modifications.",
  },
  {
    q: "What are the payment milestones for bespoke commissions?",
    a: "Ready-to-ship couture pieces checkout in full with escrow protection. Made-to-measure commissions split into a 50% advance once you approve the designer quotation, and remaining shipping/balance settlement once your completed garment passes atelier QC.",
  },
  {
    q: "Can I track production progress on custom garments?",
    a: "Yes. Visit Custom Orders > In Progress or Track Your Order to follow every stage from quotation selection, pattern drafting, artisan embroidery, and final white-glove dispatch.",
  },
];

const SOCIAL_CHANNELS: Record<
  "instagram" | "pinterest" | "facebook" | "youtube" | "linkedin",
  {
    label: string;
    handle: string;
    url: string;
    tagline: string;
    highlights: string[];
  }
> = {
  instagram: {
    label: "Instagram",
    handle: "@stytell.maison",
    url: "https://instagram.com",
    tagline: "Daily runway dispatches, handloom close-ups, and private trunk show previews.",
    highlights: ["Atelier Behind-the-Scenes Reels", "Bespoke Bridal Fittings", "Seasonal Capsule Drops"],
  },
  pinterest: {
    label: "Pinterest",
    handle: "pinterest.com/stytell",
    url: "https://pinterest.com",
    tagline: "Curated moodboards for silhouette references, zardozi motifs, and color palettes.",
    highlights: ["Evening Gown Lookbooks", "Ivory Tailoring Archives", "Save Boards for UVIBE"],
  },
  facebook: {
    label: "Facebook",
    handle: "fb.com/stytellmaison",
    url: "https://facebook.com",
    tagline: "Trunk show invitations, private salon dates, and collector community announcements.",
    highlights: ["Global Trunk Show Calendar", "Collector Reviews", "Seasonal Atelier Notes"],
  },
  youtube: {
    label: "YouTube",
    handle: "@StytellAtelier",
    url: "https://youtube.com",
    tagline: "Full-length craftsmanship documentaries, drape studies, and designer interviews.",
    highlights: ["Mastering Silk Drapery", "Artisan Profiles", "Runway Film Releases"],
  },
  linkedin: {
    label: "LinkedIn",
    handle: "linkedin.com/company/stytell",
    url: "https://linkedin.com",
    tagline: "Maison partnerships, sustainability reports, and careers across our design studios.",
    highlights: ["Designer Collective Onboarding", "Craft Supply Chain Impact", "Open Studio Roles"],
  },
};

export function SiteFooter({ onOpenCookieSettings }: SiteFooterProps) {
  const {
    setCustomerSection,
    setActiveGender,
    setActiveCategoryFilter,
    setSelectedProductId,
    requestStudioAccess,
    showToast,
  } = useStudio();

  const [email, setEmail] = useState("");
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<FooterModalKey | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // Contact Concierge interactive form state
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactTopic, setContactTopic] = useState("Bespoke Commissioning");
  const [contactMessage, setContactMessage] = useState("");
  const [contactTicketId, setContactTicketId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("stytell_newsletter_email");
      if (saved) {
        setSubscribedEmail(saved);
        setEmail(saved);
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const navigateCustomer = (
    section: "discover" | "top-deals" | "catalog" | "uvibe" | "designers" | "orders" | "custom-orders" | "profile",
    opts?: { gender?: "women" | "men" | "kids"; scrollTargetId?: string }
  ) => {
    setSelectedProductId(null);
    if (opts?.gender) {
      setActiveGender(opts.gender);
      setActiveCategoryFilter("ALL");
    }
    setCustomerSection(section);

    if (opts?.scrollTargetId) {
      window.setTimeout(() => {
        const el = document.getElementById(opts.scrollTargetId!);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }, 120);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setEmailError("Please enter a valid email address.");
      return;
    }
    setEmailError(null);
    setSubscribedEmail(cleaned);
    try {
      window.localStorage.setItem("stytell_newsletter_email", cleaned);
    } catch {
      // Ignore storage access restrictions
    }
    showToast(`Subscribed ${cleaned} to the STYTELL Private Dispatch`);
  };

  const handleCopy = (value: string, label: string) => {
    navigator.clipboard?.writeText(value).catch(() => undefined);
    setCopiedText(value);
    showToast(`${label} copied: ${value}`);
    window.setTimeout(() => setCopiedText(null), 2000);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim()) || !contactMessage.trim()) {
      showToast("Please complete your name, valid email, and inquiry message.");
      return;
    }
    const ticket = `STY-${Math.floor(100000 + Math.random() * 900000)}`;
    setContactTicketId(ticket);
    showToast(`Concierge inquiry #${ticket} dispatched to our Client Relations Desk.`);
  };

  const socialPlatforms: Array<{
    key: "instagram" | "pinterest" | "facebook" | "youtube" | "linkedin";
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      key: "instagram",
      label: "STYTELL on Instagram",
      icon: (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <rect width="18" height="18" x="3" y="3" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      ),
    },
    {
      key: "pinterest",
      label: "STYTELL on Pinterest",
      icon: (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor">
          <path d="M12.2 3C7.4 3 4.8 6.2 4.8 9.4c0 1.6.9 3.6 2.3 4.2.2.1.4 0 .4-.2.1-.2.2-.8.3-1 0-.2 0-.3-.1-.5-.5-.6-.8-1.5-.8-2.5 0-2.6 2-5.1 5.3-5.1 2.9 0 4.8 1.9 4.8 4.6 0 3.1-1.6 5.2-3.6 5.2-1.1 0-2-.9-1.7-2.1.3-1.4 1-2.8 1-3.8 0-.9-.5-1.6-1.5-1.6-1.2 0-2.1 1.2-2.1 2.8 0 1 .3 1.7.3 1.7l-1.4 5.7c-.4 1.6-.1 3.6 0 3.8 0 .1.1.1.2 0 .1-.2 1.4-1.8 1.8-3.3l.7-2.7c.4.7 1.4 1.3 2.5 1.3 3.3 0 5.7-3 5.7-6.9C18.9 5.9 16 3 12.2 3z" />
        </svg>
      ),
    },
    {
      key: "facebook",
      label: "STYTELL on Facebook",
      icon: (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor">
          <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5H16.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1v2.1H7.7v3h2.5V21h3.3z" />
        </svg>
      ),
    },
    {
      key: "youtube",
      label: "STYTELL on YouTube",
      icon: (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor">
          <path d="M21.2 7.2a2.6 2.6 0 0 0-1.8-1.8C17.8 5 12 5 12 5s-5.8 0-7.4.4a2.6 2.6 0 0 0-1.8 1.8C2.4 8.8 2.4 12 2.4 12s0 3.2.4 4.8a2.6 2.6 0 0 0 1.8 1.8C6.2 19 12 19 12 19s5.8 0 7.4-.4a2.6 2.6 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10.1 15V9l5.2 3-5.2 3z" />
        </svg>
      ),
    },
    {
      key: "linkedin",
      label: "STYTELL on LinkedIn",
      icon: (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor">
          <path d="M6.5 8.5A1.75 1.75 0 1 1 6.5 5a1.75 1.75 0 0 1 0 3.5zM5 10h3v9H5v-9zm5.2 0h2.9v1.2h.1c.4-.8 1.4-1.5 2.9-1.5 3.1 0 3.7 2 3.7 4.7V19h-3v-4.1c0-1 0-2.2-1.4-2.2s-1.6 1.1-1.6 2.1V19h-3v-9z" />
        </svg>
      ),
    },
  ];

  const navLinkClass =
    "block text-left text-[13px] sm:text-[13.5px] leading-[1.35] font-sans transition-colors duration-200 hover:translate-x-0.5 cursor-pointer py-[3.5px]";

  return (
    <>
      <footer
        id="stytell-footer"
        className="relative w-full overflow-hidden border-t select-none lg:min-h-[700px] flex flex-col justify-between"
        style={{
          backgroundColor: "#EFE5DA",
          borderColor: "rgba(197, 155, 95, 0.25)",
          color: "#2B1B14",
        }}
      >
        {/* Sculpted Cream Silk & Ivory Tailoring Backdrop */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <img
            src={asset("/images/salon/footer-silk-backdrop.jpg")}
            alt="STYTELL Editorial Silk Drape"
            className="w-full h-full object-cover object-[76%_top] lg:object-top"
            draggable={false}
          />
          {/* Subtle left scrim on narrower viewports so column copy never competes with silk edge */}
          <div
            className="absolute inset-0 lg:hidden"
            style={{
              background:
                "linear-gradient(180deg, rgba(244,234,224,0.88) 0%, rgba(244,234,224,0.72) 62%, rgba(244,234,224,0.38) 100%)",
            }}
          />
        </div>

        {/* Main Content Canvas */}
        <div className="relative z-10 w-full flex-1 flex flex-col justify-between max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 pt-12 sm:pt-14 lg:pt-16 pb-6 sm:pb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-start">
            {/* LEFT BRAND + NEWSLETTER COLUMN (Cols 1-4) */}
            <div className="lg:col-span-4 space-y-4">
              <button
                type="button"
                onClick={() => navigateCustomer("discover")}
                className="inline-flex items-center gap-3 group text-left cursor-pointer"
                aria-label="STYTELL Home"
              >
                <AltierLogo variant="emblem" height={34} />
                <span
                  className="font-serif text-[21px] sm:text-[23px] tracking-[0.36em] uppercase transition-colors group-hover:opacity-80"
                  style={{ color: "#7B613F" }}
                >
                  STYTELL
                </span>
              </button>

              <div>
                <h2
                  className="font-serif italic text-[24px] sm:text-[27px] leading-[1.2] tracking-[0.01em]"
                  style={{ color: "#2B1B14" }}
                >
                  Where Art Meets Attire
                </h2>
                <div
                  className="w-11 h-[1.5px] mt-3.5"
                  style={{ backgroundColor: "#C59B5F" }}
                />
              </div>

              <p
                className="text-[13.5px] leading-[1.6] font-sans max-w-[330px]"
                style={{ color: "#43342B" }}
              >
                A curated fashion marketplace of timeless designs, contemporary labels, and
                artisanal craftsmanship from around the world.
              </p>

              {/* Newsletter Block */}
              <div className="pt-2">
                <p
                  className="text-[11px] font-sans font-bold tracking-[0.14em] uppercase"
                  style={{ color: "#2B1B14" }}
                >
                  JOIN OUR NEWSLETTER
                </p>
                <p
                  className="text-[12.5px] leading-[1.5] font-sans mt-1.5 max-w-[330px]"
                  style={{ color: "#4F3F36" }}
                >
                  Be the first to know about new collections, exclusive offers, and style
                  inspirations.
                </p>

                <form
                  onSubmit={handleNewsletterSubmit}
                  noValidate
                  className="mt-3.5 max-w-[385px]"
                >
                  <div
                    className="flex items-center rounded-full p-1 transition-all focus-within:ring-2 focus-within:ring-[#C59B5F]/50"
                    style={{
                      backgroundColor: "rgba(252, 249, 245, 0.94)",
                      border: "1px solid #DFCFC0",
                      boxShadow: "0 8px 20px -10px rgba(43, 27, 20, 0.14)",
                    }}
                  >
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (emailError) setEmailError(null);
                      }}
                      placeholder="Enter your email address"
                      aria-label="Enter your email address"
                      className="flex-1 min-w-0 bg-transparent px-4 py-2 text-[12.5px] font-sans outline-none placeholder:text-[#9D8D80]"
                      style={{ color: "#2B1B14" }}
                    />
                    <button
                      type="submit"
                      className="shrink-0 inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-[10.5px] font-sans font-semibold tracking-[0.14em] uppercase transition-all active:scale-[0.98] cursor-pointer"
                      style={{
                        backgroundColor: subscribedEmail && subscribedEmail === email.trim() ? "#3B5238" : "#4B3624",
                        color: "#FAF6F1",
                      }}
                    >
                      {subscribedEmail && subscribedEmail === email.trim() ? (
                        <>
                          SUBSCRIBED <Check className="w-3.5 h-3.5" />
                        </>
                      ) : (
                        <>
                          SUBSCRIBE <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                  {emailError && (
                    <p className="mt-1.5 pl-4 text-[11.5px] font-sans" style={{ color: "#7A1B2E" }}>
                      {emailError}
                    </p>
                  )}
                  {subscribedEmail && !emailError && (
                    <p className="mt-1.5 pl-4 text-[11.5px] font-sans flex items-center gap-1.5" style={{ color: "#3B5238" }}>
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      Private dispatch active for {subscribedEmail}
                    </p>
                  )}
                </form>
              </div>

              {/* 5 Social Buttons */}
              <div className="flex items-center gap-3 pt-2">
                {socialPlatforms.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    aria-label={s.label}
                    onClick={() => setActiveModal(`social-${s.key}`)}
                    className="w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
                    style={{
                      border: "1px solid rgba(114, 92, 74, 0.55)",
                      backgroundColor: "rgba(250, 246, 241, 0.58)",
                      color: "#3B2B22",
                    }}
                  >
                    {s.icon}
                  </button>
                ))}
              </div>
            </div>

            {/* NAVIGATION COLUMNS (Cols 5-9, cleanly separated from right woman showcase) */}
            <div
              className="lg:col-span-5 lg:pl-9 lg:border-l grid grid-cols-3 gap-6 sm:gap-8 pt-2"
              style={{ borderColor: "rgba(186, 165, 144, 0.55)" }}
            >
              {/* Shop */}
              <div>
                <h3 className="font-serif text-[20px] sm:text-[22px] leading-tight" style={{ color: "#2B1B14" }}>
                  Shop
                </h3>
                <div className="w-7 h-[1.5px] mt-2 mb-4" style={{ backgroundColor: "#C59B5F" }} />
                <ul className="space-y-1.5" style={{ color: "#36271F" }}>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateCustomer("discover", { scrollTargetId: "signature-collections" })}
                      className={navLinkClass}
                    >
                      New Arrivals
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateCustomer("catalog", { gender: "women" })}
                      className={navLinkClass}
                    >
                      Women
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateCustomer("catalog", { gender: "men" })}
                      className={navLinkClass}
                    >
                      Men
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateCustomer("catalog", { gender: "kids" })}
                      className={navLinkClass}
                    >
                      Kids
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateCustomer("top-deals")}
                      className={navLinkClass}
                    >
                      Top Deals
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateCustomer("custom-orders")}
                      className={navLinkClass}
                    >
                      Custom Orders
                    </button>
                  </li>
                </ul>
              </div>

              {/* Support */}
              <div>
                <h3 className="font-serif text-[20px] sm:text-[22px] leading-tight" style={{ color: "#2B1B14" }}>
                  Support
                </h3>
                <div className="w-7 h-[1.5px] mt-2 mb-4" style={{ backgroundColor: "#C59B5F" }} />
                <ul className="space-y-1.5" style={{ color: "#36271F" }}>
                  <li>
                    <button type="button" onClick={() => setActiveModal("help")} className={navLinkClass}>
                      Help Center
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateCustomer("orders")}
                      className={navLinkClass}
                    >
                      Track Your Order
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => setActiveModal("returns")} className={navLinkClass}>
                      Returns &amp; Exchanges
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => setActiveModal("shipping")} className={navLinkClass}>
                      Shipping Information
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => setActiveModal("faqs")} className={navLinkClass}>
                      FAQs
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => setActiveModal("contact")} className={navLinkClass}>
                      Contact Us
                    </button>
                  </li>
                </ul>
              </div>

              {/* About */}
              <div>
                <h3 className="font-serif text-[20px] sm:text-[22px] leading-tight" style={{ color: "#2B1B14" }}>
                  About
                </h3>
                <div className="w-7 h-[1.5px] mt-2 mb-4" style={{ backgroundColor: "#C59B5F" }} />
                <ul className="space-y-1.5" style={{ color: "#36271F" }}>
                  <li>
                    <button type="button" onClick={() => setActiveModal("story")} className={navLinkClass}>
                      Our Story
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => setActiveModal("sustainability")} className={navLinkClass}>
                      Sustainability
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        requestStudioAccess();
                      }}
                      className={navLinkClass}
                    >
                      Sell on STYTELL
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => setActiveModal("partner")} className={navLinkClass}>
                      Partner With Us
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => setActiveModal("press")} className={navLinkClass}>
                      Press &amp; Media
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => setActiveModal("careers")} className={navLinkClass}>
                      Careers
                    </button>
                  </li>
                </ul>
              </div>
            </div>

            {/* RIGHT EDITORIAL SHOWCASE CLEARANCE (Cols 10-12 leaves seated ivory-suit figure clear!) */}
            <div className="hidden lg:block lg:col-span-3 min-h-[260px]" aria-hidden="true" />
          </div>

          {/* BOTTOM LEGAL & COPYRIGHT ROW */}
          <div
            className="mt-12 lg:mt-16 pt-4 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] font-sans"
            style={{
              borderColor: "rgba(158, 132, 108, 0.48)",
              color: "#3F3027",
            }}
          >
            <p className="font-numerals tracking-wide">
              © 2025 STYTELL. All Rights Reserved.
            </p>
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => setActiveModal("privacy")}
                className="hover:underline underline-offset-4 cursor-pointer"
              >
                Privacy Policy
              </button>
              <span aria-hidden="true" style={{ color: "rgba(110, 88, 70, 0.55)" }}>
                |
              </span>
              <button
                type="button"
                onClick={() => setActiveModal("terms")}
                className="hover:underline underline-offset-4 cursor-pointer"
              >
                Terms of Service
              </button>
              <span aria-hidden="true" style={{ color: "rgba(110, 88, 70, 0.55)" }}>
                |
              </span>
              <button
                type="button"
                onClick={() => setActiveModal("shipping")}
                className="hover:underline underline-offset-4 cursor-pointer"
              >
                Shipping &amp; Delivery
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* ===================================================================== */}
      {/* INTERACTIVE FOOTER INFO / CONCIERGE / LEGAL / SOCIAL MODAL            */}
      {/* ===================================================================== */}
      <AnimatePresence>
        {activeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveModal(null)}
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              className="relative w-full max-w-[580px] max-h-[86vh] overflow-y-auto rounded-[18px] p-6 sm:p-8 shadow-2xl border"
              style={{
                backgroundColor: "#FAF5EE",
                borderColor: "#DFCFC0",
                color: "#2B1B14",
              }}
            >
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Close footer panel"
                className="absolute top-5 right-5 w-9 h-9 rounded-full flex items-center justify-center border transition-colors hover:bg-[#4B3624] hover:text-[#FAF5EE] cursor-pointer"
                style={{ borderColor: "#D6C4B2", color: "#4B3624" }}
              >
                <X className="w-4 h-4" />
              </button>

              {/* SOCIAL CHANNEL MODALS */}
              {activeModal.startsWith("social-") && (() => {
                const key = activeModal.replace("social-", "") as keyof typeof SOCIAL_CHANNELS;
                const channel = SOCIAL_CHANNELS[key];
                return (
                  <div className="space-y-5">
                    <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] font-semibold" style={{ color: "#8C6D46" }}>
                      <Sparkles className="w-3.5 h-3.5" /> STYTELL Official Channel
                    </div>
                    <h3 className="font-serif text-[28px] leading-tight">
                      STYTELL on {channel.label}
                    </h3>
                    <p className="text-[14px] leading-relaxed" style={{ color: "#4D3B31" }}>
                      {channel.tagline}
                    </p>
                    <div
                      className="rounded-xl p-4 border space-y-2.5"
                      style={{ backgroundColor: "#F3EAE0", borderColor: "#E1D0BE" }}
                    >
                      <p className="text-[11px] font-bold uppercase tracking-[0.15em]" style={{ color: "#6E543E" }}>
                        Featured Curations
                      </p>
                      <ul className="space-y-1.5 text-[13.5px]">
                        {channel.highlights.map((h) => (
                          <li key={h} className="flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 shrink-0" style={{ color: "#8C6D46" }} />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => handleCopy(channel.handle, `${channel.label} handle`)}
                        className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[12px] font-semibold border cursor-pointer transition-colors hover:bg-[#EFE4D7]"
                        style={{ borderColor: "#C59B5F", color: "#4B3624" }}
                      >
                        {copiedText === channel.handle ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {channel.handle}
                      </button>
                      <a
                        href={channel.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => showToast(`Opening STYTELL ${channel.label} (${channel.handle})`)}
                        className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.12em] transition-opacity hover:opacity-90"
                        style={{ backgroundColor: "#4B3624", color: "#FAF6F1" }}
                      >
                        Visit {channel.label} <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                );
              })()}

              {/* HELP CENTER */}
              {activeModal === "help" && (
                <div className="space-y-5">
                  <p className="text-[11px] uppercase tracking-[0.2em] font-semibold" style={{ color: "#8C6D46" }}>
                    STYTELL Client Concierge
                  </p>
                  <h3 className="font-serif text-[28px]">Help Center</h3>
                  <p className="text-[14px] leading-relaxed" style={{ color: "#4D3B31" }}>
                    Our private wardrobe specialists are available daily from 09:00 AM to 09:00 PM IST for sizing guidance, custom quotations, and white-glove shipping updates.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveModal(null);
                        navigateCustomer("orders");
                      }}
                      className="p-4 rounded-xl border text-left transition-colors hover:bg-[#F1E6D9] cursor-pointer"
                      style={{ borderColor: "#DFCFC0" }}
                    >
                      <Truck className="w-4 h-4 mb-2" style={{ color: "#8C6D46" }} />
                      <p className="font-serif text-[16px]">Track Existing Order</p>
                      <p className="text-[12px] mt-0.5" style={{ color: "#685549" }}>
                        View live atelier progress &amp; dispatch status
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveModal("contact")}
                      className="p-4 rounded-xl border text-left transition-colors hover:bg-[#F1E6D9] cursor-pointer"
                      style={{ borderColor: "#DFCFC0" }}
                    >
                      <MessageSquare className="w-4 h-4 mb-2" style={{ color: "#8C6D46" }} />
                      <p className="font-serif text-[16px]">Message Concierge</p>
                      <p className="text-[12px] mt-0.5" style={{ color: "#685549" }}>
                        Get a personal response within 2 hours
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveModal("faqs")}
                      className="p-4 rounded-xl border text-left transition-colors hover:bg-[#F1E6D9] cursor-pointer"
                      style={{ borderColor: "#DFCFC0" }}
                    >
                      <Sparkles className="w-4 h-4 mb-2" style={{ color: "#8C6D46" }} />
                      <p className="font-serif text-[16px]">Read Client FAQs</p>
                      <p className="text-[12px] mt-0.5" style={{ color: "#685549" }}>
                        Sizing, bespoke deposits &amp; alterations
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveModal(null);
                        navigateCustomer("uvibe");
                      }}
                      className="p-4 rounded-xl border text-left transition-colors hover:bg-[#F1E6D9] cursor-pointer"
                      style={{ borderColor: "#DFCFC0" }}
                    >
                      <ShieldCheck className="w-4 h-4 mb-2" style={{ color: "#8C6D46" }} />
                      <p className="font-serif text-[16px]">Try UVIBE Studio</p>
                      <p className="text-[12px] mt-0.5" style={{ color: "#685549" }}>
                        Match or commission your dream silhouette
                      </p>
                    </button>
                  </div>
                </div>
              )}

              {/* RETURNS & EXCHANGES */}
              {activeModal === "returns" && (
                <div className="space-y-4">
                  <p className="text-[11px] uppercase tracking-[0.2em] font-semibold" style={{ color: "#8C6D46" }}>
                    Atelier Guarantee
                  </p>
                  <h3 className="font-serif text-[28px]">Returns &amp; Exchanges</h3>
                  <ul className="space-y-3 text-[13.5px] leading-relaxed" style={{ color: "#43342B" }}>
                    <li>
                      <strong>Ready-to-Wear Pieces:</strong> Eligible for complimentary size exchange or refund within{" "}
                      <span className="font-numerals font-semibold">14</span> days of delivery when unworn with original atelier seals intact.
                    </li>
                    <li>
                      <strong>Made-to-Measure &amp; Bespoke Commissions:</strong> Every custom piece includes{" "}
                      <span className="font-numerals font-semibold">2</span> complimentary post-delivery master tailor adjustments arranged through insured courier pick-up.
                    </li>
                    <li>
                      <strong>Condition Inspection:</strong> Quality verification completes within 48 hours of return receipt.
                    </li>
                  </ul>
                  <div className="pt-2 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveModal(null);
                        navigateCustomer("orders");
                      }}
                      className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.12em] cursor-pointer"
                      style={{ backgroundColor: "#4B3624", color: "#FAF6F1" }}
                    >
                      Open My Orders <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveModal("contact")}
                      className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[12px] font-semibold border cursor-pointer"
                      style={{ borderColor: "#C59B5F", color: "#4B3624" }}
                    >
                      Request Alteration
                    </button>
                  </div>
                </div>
              )}

              {/* SHIPPING INFORMATION */}
              {activeModal === "shipping" && (
                <div className="space-y-4">
                  <p className="text-[11px] uppercase tracking-[0.2em] font-semibold" style={{ color: "#8C6D46" }}>
                    White-Glove Global Logistics
                  </p>
                  <h3 className="font-serif text-[28px]">Shipping &amp; Delivery</h3>
                  <div className="space-y-3 text-[13.5px] leading-relaxed" style={{ color: "#43342B" }}>
                    <div className="p-3.5 rounded-xl border" style={{ backgroundColor: "#F3EAE0", borderColor: "#E1D0BE" }}>
                      <p className="font-semibold">Complimentary Domestic Express (<span className="font-numerals">2–4</span> Business Days)</p>
                      <p className="text-[12.5px] mt-1">Delivered in cedar garment bags via signature-verified courier across major cities.</p>
                    </div>
                    <div className="p-3.5 rounded-xl border" style={{ backgroundColor: "#F3EAE0", borderColor: "#E1D0BE" }}>
                      <p className="font-semibold">Worldwide Couture Air Freight (<span className="font-numerals">5–9</span> Business Days)</p>
                      <p className="text-[12.5px] mt-1">Insured door-to-door DHL Express dispatch to 45+ countries with full real-time milestone tracking.</p>
                    </div>
                    <div className="p-3.5 rounded-xl border" style={{ backgroundColor: "#F3EAE0", borderColor: "#E1D0BE" }}>
                      <p className="font-semibold">Bespoke Commission Lead Time</p>
                      <p className="text-[12.5px] mt-1">Hand-embroidered ensembles ship within the quotation timeline (typically <span className="font-numerals">10–21</span> days) after QC approval.</p>
                    </div>
                  </div>
                </div>
              )}

              {/* INTERACTIVE FAQ ACCORDION */}
              {activeModal === "faqs" && (
                <div className="space-y-4">
                  <p className="text-[11px] uppercase tracking-[0.2em] font-semibold" style={{ color: "#8C6D46" }}>
                    Frequently Asked Questions
                  </p>
                  <h3 className="font-serif text-[28px]">FAQs</h3>
                  <div className="space-y-2.5 pt-1">
                    {FAQ_ITEMS.map((item, idx) => {
                      const isOpen = openFaqIdx === idx;
                      return (
                        <div
                          key={item.q}
                          className="rounded-xl border overflow-hidden"
                          style={{ borderColor: "#DFCFC0", backgroundColor: "#F5EDE4" }}
                        >
                          <button
                            type="button"
                            onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                            className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left text-[13.5px] font-semibold cursor-pointer"
                          >
                            <span>{item.q}</span>
                            <ChevronDown
                              className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
                            />
                          </button>
                          {isOpen && (
                            <div className="px-4 pb-3.5 text-[13px] leading-relaxed" style={{ color: "#4D3B31" }}>
                              {item.a}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* INTERACTIVE CONTACT US CONCIERGE FORM */}
              {activeModal === "contact" && (
                <div className="space-y-4">
                  <p className="text-[11px] uppercase tracking-[0.2em] font-semibold" style={{ color: "#8C6D46" }}>
                    Private Client Relations
                  </p>
                  <h3 className="font-serif text-[28px]">Contact Us</h3>
                  {contactTicketId ? (
                    <div className="p-5 rounded-xl border space-y-3" style={{ backgroundColor: "#F2E9DF", borderColor: "#C59B5F" }}>
                      <div className="flex items-center gap-2 text-[14px] font-semibold" style={{ color: "#3B5238" }}>
                        <CheckCircle2 className="w-5 h-5" /> Concierge Request Received (#{contactTicketId})
                      </div>
                      <p className="text-[13px] leading-relaxed" style={{ color: "#43342B" }}>
                        Thank you, {contactName}. Our atelier specialist will reply to <strong>{contactEmail}</strong> regarding <strong>{contactTopic}</strong> within 2 business hours.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setContactTicketId(null);
                          setContactMessage("");
                        }}
                        className="rounded-full px-4 py-2 text-[12px] font-semibold border cursor-pointer"
                        style={{ borderColor: "#C59B5F", color: "#4B3624" }}
                      >
                        Send Another Message
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleContactSubmit} className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="Your Full Name"
                          required
                          className="w-full rounded-xl px-3.5 py-2.5 text-[13px] border bg-white/80 outline-none focus:border-[#C59B5F]"
                          style={{ borderColor: "#D9C7B5" }}
                        />
                        <input
                          type="email"
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder="Email Address"
                          required
                          className="w-full rounded-xl px-3.5 py-2.5 text-[13px] border bg-white/80 outline-none focus:border-[#C59B5F]"
                          style={{ borderColor: "#D9C7B5" }}
                        />
                      </div>
                      <select
                        value={contactTopic}
                        onChange={(e) => setContactTopic(e.target.value)}
                        aria-label="Inquiry topic"
                        className="w-full rounded-xl px-3.5 py-2.5 text-[13px] border bg-white/80 outline-none focus:border-[#C59B5F]"
                        style={{ borderColor: "#D9C7B5" }}
                      >
                        <option>Bespoke Commissioning</option>
                        <option>Order &amp; Shipping Status</option>
                        <option>Designer House Partnership</option>
                        <option>Press &amp; Editorial Loan</option>
                      </select>
                      <textarea
                        rows={3}
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        placeholder="Share garment details, order reference, or questions..."
                        required
                        className="w-full rounded-xl px-3.5 py-2.5 text-[13px] border bg-white/80 outline-none focus:border-[#C59B5F]"
                        style={{ borderColor: "#D9C7B5" }}
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-[12px] font-semibold uppercase tracking-[0.12em] cursor-pointer"
                        style={{ backgroundColor: "#4B3624", color: "#FAF6F1" }}
                      >
                        Send to Concierge <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* OUR STORY */}
              {activeModal === "story" && (
                <div className="space-y-4">
                  <p className="text-[11px] uppercase tracking-[0.2em] font-semibold" style={{ color: "#8C6D46" }}>
                    The Maison
                  </p>
                  <h3 className="font-serif text-[28px]">Our Story</h3>
                  <p className="text-[14px] leading-relaxed" style={{ color: "#43342B" }}>
                    Founded at the intersection of heritage handcraft and contemporary tailoring, STYTELL unites independent master couturiers across Milan, New Delhi, Jaipur, and London into a single curated digital salon.
                  </p>
                  <p className="text-[14px] leading-relaxed" style={{ color: "#43342B" }}>
                    Through UVIBE visual synthesis and transparent custom commissioning, collectors discover timeless sculptural silhouettes and co-create heirloom pieces cut individually for their wardrobe.
                  </p>
                </div>
              )}

              {/* SUSTAINABILITY */}
              {activeModal === "sustainability" && (
                <div className="space-y-4">
                  <p className="text-[11px] uppercase tracking-[0.2em] font-semibold" style={{ color: "#8C6D46" }}>
                    Conscious Craft
                  </p>
                  <h3 className="font-serif text-[28px]">Sustainability</h3>
                  <ul className="space-y-2.5 text-[13.5px] leading-relaxed" style={{ color: "#43342B" }}>
                    <li>• <strong>Zero-Overproduction Tailoring:</strong> Made-to-measure orders cut only once commissioned, eliminating deadstock textile waste.</li>
                    <li>• <strong>Traceable Natural Fibers:</strong> Heritage Mulberry silk, organic raw linen, Chanderi weaves, and vegetable-dyed velvets sourced directly from artisan guilds.</li>
                    <li>• <strong>Fair Karigar &amp; Atelier Compensation:</strong> Every partner designer house pledges transparent artisan wage standards and archival pattern preservation.</li>
                  </ul>
                </div>
              )}

              {/* PARTNER WITH US */}
              {activeModal === "partner" && (
                <div className="space-y-4">
                  <p className="text-[11px] uppercase tracking-[0.2em] font-semibold" style={{ color: "#8C6D46" }}>
                    Atelier Collective
                  </p>
                  <h3 className="font-serif text-[28px]">Partner With Us</h3>
                  <p className="text-[14px] leading-relaxed" style={{ color: "#43342B" }}>
                    STYTELL collaborates with independent luxury houses, heritage textile looms, editorial stylists, and luxury bridal concierges worldwide.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveModal(null);
                        requestStudioAccess();
                      }}
                      className="rounded-full px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.12em] cursor-pointer"
                      style={{ backgroundColor: "#4B3624", color: "#FAF6F1" }}
                    >
                      Enter Designer Studio
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setContactTopic("Designer House Partnership");
                        setActiveModal("contact");
                      }}
                      className="rounded-full px-5 py-2.5 text-[12px] font-semibold border cursor-pointer"
                      style={{ borderColor: "#C59B5F", color: "#4B3624" }}
                    >
                      Submit Partnership Brief
                    </button>
                  </div>
                </div>
              )}

              {/* PRESS & MEDIA */}
              {activeModal === "press" && (
                <div className="space-y-4">
                  <p className="text-[11px] uppercase tracking-[0.2em] font-semibold" style={{ color: "#8C6D46" }}>
                    Editorial Desk
                  </p>
                  <h3 className="font-serif text-[28px]">Press &amp; Media</h3>
                  <p className="text-[14px] leading-relaxed" style={{ color: "#43342B" }}>
                    For high-resolution runway imagery, sample gown editorial pulls, and founder interviews, reach our global communications desk.
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleCopy("press@stytell.com", "Press email")}
                      className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[12.5px] font-semibold border cursor-pointer"
                      style={{ borderColor: "#C59B5F", color: "#4B3624" }}
                    >
                      <Mail className="w-3.5 h-3.5" /> press@stytell.com
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setContactTopic("Press & Editorial Loan");
                        setActiveModal("contact");
                      }}
                      className="rounded-full px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.12em] cursor-pointer"
                      style={{ backgroundColor: "#4B3624", color: "#FAF6F1" }}
                    >
                      Request Press Kit
                    </button>
                  </div>
                </div>
              )}

              {/* CAREERS */}
              {activeModal === "careers" && (
                <div className="space-y-4">
                  <p className="text-[11px] uppercase tracking-[0.2em] font-semibold" style={{ color: "#8C6D46" }}>
                    Join the House
                  </p>
                  <h3 className="font-serif text-[28px]">Careers at STYTELL</h3>
                  <div className="space-y-2.5 text-[13.5px]">
                    {[
                      { role: "Senior Atelier Pattern Director", loc: "New Delhi / Milan (Hybrid)" },
                      { role: "Couture Client Styling Concierge", loc: "Mumbai Flagship Salon" },
                      { role: "Visual AI & Fashion Curation Engineer", loc: "Remote / London" },
                    ].map((job) => (
                      <div
                        key={job.role}
                        className="flex items-center justify-between gap-3 p-3.5 rounded-xl border"
                        style={{ backgroundColor: "#F3EAE0", borderColor: "#E1D0BE" }}
                      >
                        <div>
                          <p className="font-semibold">{job.role}</p>
                          <p className="text-[12px]" style={{ color: "#685549" }}>{job.loc}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setContactMessage(`Application interest: ${job.role}`);
                            setActiveModal("contact");
                          }}
                          className="shrink-0 rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] cursor-pointer"
                          style={{ backgroundColor: "#4B3624", color: "#FAF6F1" }}
                        >
                          Apply
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* PRIVACY POLICY */}
              {activeModal === "privacy" && (
                <div className="space-y-4">
                  <p className="text-[11px] uppercase tracking-[0.2em] font-semibold" style={{ color: "#8C6D46" }}>
                    Data Stewardship
                  </p>
                  <h3 className="font-serif text-[28px]">Privacy Policy</h3>
                  <p className="text-[13.5px] leading-relaxed" style={{ color: "#43342B" }}>
                    STYTELL encrypts client body measurements, bespoke reference boards, and payment credentials end-to-end. Measurements are shared exclusively with the designer house executing your approved quotation.
                  </p>
                  {onOpenCookieSettings && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveModal(null);
                        onOpenCookieSettings();
                      }}
                      className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.12em] cursor-pointer"
                      style={{ backgroundColor: "#4B3624", color: "#FAF6F1" }}
                    >
                      Manage Cookie Preferences
                    </button>
                  )}
                </div>
              )}

              {/* TERMS OF SERVICE */}
              {activeModal === "terms" && (
                <div className="space-y-4">
                  <p className="text-[11px] uppercase tracking-[0.2em] font-semibold" style={{ color: "#8C6D46" }}>
                    Maison Governance
                  </p>
                  <h3 className="font-serif text-[28px]">Terms of Service</h3>
                  <p className="text-[13.5px] leading-relaxed" style={{ color: "#43342B" }}>
                    By commissioning or purchasing on STYTELL, you agree to transparent quotation acceptance, milestone escrow protection (<span className="font-numerals">50%</span> advance on custom orders, remaining shipping/settlement on completion), and authentic house provenance guarantees.
                  </p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
