"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Lock,
  Eye,
  EyeOff,
  Mail,
  Smartphone,
  ArrowRight,
  Check,
  User
} from "lucide-react";
import confetti from "canvas-confetti";
import { useStudio } from "@/context/StudioContext";

const BASE_PATH =
  process.env.NEXT_PUBLIC_BASE_PATH ??
  (process.env.NODE_ENV === "production" ? "/AtlierFashion2" : "");
const asset = (path: string) => `${BASE_PATH}${path}`;

export const CustomerLogin: React.FC = () => {
  const {
    loginCustomer,
    requestStudioAccess,
    setIsCookieModalOpen,
    showToast
  } = useStudio();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [authMethod, setAuthMethod] = useState<"email" | "phone">("email");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showForgotHelp, setShowForgotHelp] = useState(false);

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 50,
        spread: 58,
        origin: { y: 0.65 },
        colors: ["#C59347", "#FAF4ED", "#4A1021", "#D4AF37"]
      });
    } catch {
      // Safe fallback
    }
  };

  const completeLogin = (customerEmail: string, customerName: string, tier = "VIP Grand Customer") => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      triggerConfetti();
      loginCustomer({
        email: customerEmail,
        name: customerName,
        tier
      });
    }, 450);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (mode === "signup" && !fullName.trim()) {
      showToast("Please enter your full name.");
      return;
    }

    if (authMethod === "email") {
      if (!email.trim()) {
        showToast("Please enter your email address.");
        return;
      }
      if (!password.trim()) {
        showToast("Please enter your password.");
        return;
      }
      const derivedName =
        mode === "signup" && fullName.trim()
          ? fullName.trim()
          : email
              .split("@")[0]
              .replace(/[._-]/g, " ")
              .replace(/\b\w/g, (c) => c.toUpperCase());

      completeLogin(email.trim(), derivedName);
    } else {
      if (!phone.trim()) {
        showToast("Please enter your phone number.");
        return;
      }
      if (!password.trim()) {
        showToast("Please enter your password.");
        return;
      }
      const derivedName =
        mode === "signup" && fullName.trim() ? fullName.trim() : "Mariana Voss";
      completeLogin(`${phone.trim().replace(/\s+/g, "")}@stytell.client`, derivedName);
    }
  };

  const handleSocialContinue = (provider: "Google" | "Apple" | "Email") => {
    if (provider === "Email" && !email.trim()) {
      completeLogin("mariana.voss@maisonprivee.com", "Mariana Voss", "VIP Grand Customer");
      return;
    }
    completeLogin(
      email.trim() || "mariana.voss@maisonprivee.com",
      "Mariana Voss",
      "VIP Grand Customer"
    );
  };

  return (
    <div className="min-h-screen w-full relative flex items-center overflow-hidden bg-[#2C1A14]">
      {/* Full-Bleed Architectural Fashion Editorial Background */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <img
          src={asset("/images/login/signin-editorial-bg.jpg")}
          alt="STYTELL Couture Editorial"
          className="w-full h-full object-cover object-[38%_center] lg:object-center"
        />
        {/* Subtle Warm Scrim for crisp white headline contrast on left edge */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to right, rgba(36, 18, 12, 0.36) 0%, rgba(36, 18, 12, 0.16) 24%, rgba(36, 18, 12, 0.04) 48%, rgba(36, 18, 12, 0.08) 100%)"
          }}
        />
      </div>

      {/* Main Content Grid */}
      <main className="relative z-10 w-full max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-10 py-10 sm:py-12 flex flex-col lg:flex-row items-center lg:items-center justify-between gap-8 lg:gap-10">
        {/* Left Editorial Brand Welcome Copy (matching exact positioning & typography) */}
        <div className="w-full lg:w-auto text-center lg:text-left lg:self-center lg:-mt-8 select-none">
          <div className="inline-block text-center lg:text-left">
            <p
              className="text-2xl sm:text-[30px] lg:text-[34px] text-white/95 font-normal leading-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]"
              style={{ fontFamily: "var(--font-playfair), 'Playfair Display', Georgia, serif" }}
            >
              Welcome to
            </p>
            <h2
              className="text-4xl sm:text-[46px] lg:text-[50px] text-white font-normal tracking-[0.12em] uppercase leading-none mt-1.5 drop-shadow-[0_2px_14px_rgba(0,0,0,0.35)]"
              style={{ fontFamily: "var(--font-playfair), 'Playfair Display', Georgia, serif" }}
            >
              STYTELL
            </h2>
            <p className="font-outfit text-[11px] sm:text-xs text-white/90 tracking-[0.28em] uppercase mt-4 font-light drop-shadow-xs">
              FIND IT. FEEL IT.
            </p>
            <div className="w-16 h-[1.5px] bg-gradient-to-r from-white/90 to-transparent mt-3.5 mx-auto lg:mx-0" />
          </div>
        </div>

        {/* Right Floating Frosted Silk Sign-In Card */}
        <div className="w-full max-w-[440px] lg:max-w-[465px] shrink-0">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative overflow-hidden rounded-[26px] bg-[#FAF2E8]/94 backdrop-blur-xl border border-[#EAD7C2] px-6 sm:px-9 py-8 sm:py-9 shadow-[0_24px_65px_rgba(32,14,10,0.28),inset_0_0_0_1px_rgba(255,255,255,0.65)]"
          >
            {/* Subtle Organic Contour Linework Background inside Card */}
            <svg
              aria-hidden="true"
              viewBox="0 0 460 560"
              className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
              preserveAspectRatio="none"
            >
              <path
                d="M270,-20 C330,80 410,120 480,180"
                fill="none"
                stroke="#E2CBB1"
                strokeWidth="1.2"
              />
              <path
                d="M-30,190 C60,210 80,290 -20,360"
                fill="none"
                stroke="#E2CBB1"
                strokeWidth="1.1"
              />
              <path
                d="M360,420 C420,460 440,520 390,590"
                fill="none"
                stroke="#E2CBB1"
                strokeWidth="1.1"
              />
            </svg>

            <div className="relative z-10">
              {/* Top Monogram with Flanking Gold Hairlines */}
              <div className="flex items-center justify-center gap-3.5">
                <span className="flex-1 max-w-[78px] h-px bg-[#D7BA92]/75" />
                <div className="flex items-center justify-center" aria-hidden="true">
                  <svg
                    viewBox="0 0 36 38"
                    className="w-7 h-7 text-[#C4995E]"
                    fill="none"
                  >
                    <text
                      x="6"
                      y="27"
                      fontFamily="Playfair Display, Georgia, serif"
                      fontSize="26"
                      fontWeight="500"
                      fill="currentColor"
                    >
                      S
                    </text>
                    <text
                      x="15"
                      y="32"
                      fontFamily="Playfair Display, Georgia, serif"
                      fontSize="26"
                      fontWeight="500"
                      fill="currentColor"
                      opacity="0.88"
                    >
                      T
                    </text>
                  </svg>
                </div>
                <span className="flex-1 max-w-[78px] h-px bg-[#D7BA92]/75" />
              </div>

              {/* Card Title & Subtitle */}
              <div className="text-center mt-2">
                <h1
                  className="text-[32px] sm:text-[36px] text-[#221116] font-normal leading-tight"
                  style={{ fontFamily: "var(--font-playfair), 'Playfair Display', Georgia, serif" }}
                >
                  {mode === "signin" ? "Sign In" : "Create Account"}
                </h1>
                <p className="text-[13px] text-[#6D595D] mt-1 font-sans">
                  Continue your style journey with STYTELL
                </p>
              </div>

              {/* 2-Segment Toggle: Email Address | Phone Number */}
              <div className="rounded-full bg-[#EFE3D5]/95 border border-[#E3D2C0] p-1 flex items-center mt-6">
                <button
                  type="button"
                  onClick={() => setAuthMethod("email")}
                  className={`flex-1 py-2.5 px-3 rounded-full text-xs font-medium flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    authMethod === "email"
                      ? "bg-[#4A1021] text-white shadow-xs"
                      : "text-[#3A252A] hover:text-[#221116]"
                  }`}
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span>Email Address</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMethod("phone")}
                  className={`flex-1 py-2.5 px-3 rounded-full text-xs font-medium flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    authMethod === "phone"
                      ? "bg-[#4A1021] text-white shadow-xs"
                      : "text-[#3A252A] hover:text-[#221116]"
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5 shrink-0" />
                  <span>Phone Number</span>
                </button>
              </div>

              {/* Sign-In / Sign-Up Form */}
              <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                <AnimatePresence initial={false}>
                  {mode === "signup" && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="h-12 rounded-full bg-[#F5ECE1]/90 border border-[#E2D1C0] focus-within:border-[#4A1021]/65 focus-within:bg-white transition-all flex items-center px-4 gap-3 mb-3.5">
                        <User className="w-4 h-4 text-[#52383D] shrink-0" strokeWidth={1.7} />
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Enter your full name"
                          aria-label="Full name"
                          className="w-full bg-transparent text-[13px] text-[#221116] placeholder:text-[#8E7C7E] outline-none font-sans"
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Primary Email / Phone Pill Input */}
                <div className="h-12 rounded-full bg-[#F5ECE1]/90 border border-[#E2D1C0] focus-within:border-[#4A1021]/65 focus-within:bg-white transition-all flex items-center px-4 gap-3">
                  {authMethod === "email" ? (
                    <>
                      <Mail className="w-4 h-4 text-[#52383D] shrink-0" strokeWidth={1.7} />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email address"
                        aria-label="Email address"
                        className="w-full bg-transparent text-[13px] text-[#221116] placeholder:text-[#8E7C7E] outline-none font-sans"
                      />
                    </>
                  ) : (
                    <>
                      <Smartphone className="w-4 h-4 text-[#52383D] shrink-0" strokeWidth={1.7} />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Enter your phone number"
                        aria-label="Phone number"
                        className="w-full bg-transparent text-[13px] text-[#221116] placeholder:text-[#8E7C7E] outline-none font-sans"
                      />
                    </>
                  )}
                </div>

                {/* Password Pill Input */}
                <div className="h-12 rounded-full bg-[#F5ECE1]/90 border border-[#E2D1C0] focus-within:border-[#4A1021]/65 focus-within:bg-white transition-all flex items-center px-4 gap-3">
                  <Lock className="w-4 h-4 text-[#52383D] shrink-0" strokeWidth={1.7} />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    aria-label="Password"
                    className="w-full bg-transparent text-[13px] text-[#221116] placeholder:text-[#8E7C7E] outline-none font-sans"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="p-1 text-[#52383D] hover:text-[#221116] transition-colors cursor-pointer shrink-0"
                  >
                    {showPassword ? (
                      <Eye className="w-4 h-4" strokeWidth={1.7} />
                    ) : (
                      <EyeOff className="w-4 h-4" strokeWidth={1.7} />
                    )}
                  </button>
                </div>

                {/* Remember Me & Forgot Password Row */}
                <div className="flex items-center justify-between px-1 pt-0.5">
                  <button
                    type="button"
                    onClick={() => setRememberMe((r) => !r)}
                    className="inline-flex items-center gap-2 text-xs text-[#3A2529] cursor-pointer select-none"
                  >
                    <span
                      className={`w-4 h-4 rounded-[4px] flex items-center justify-center transition-colors ${
                        rememberMe
                          ? "bg-[#4A1021] text-white"
                          : "bg-white border border-[#CBB7A4]"
                      }`}
                    >
                      {rememberMe && <Check className="w-3 h-3" strokeWidth={3} />}
                    </span>
                    <span>Remember me</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowForgotHelp((f) => !f)}
                    className="text-xs font-medium text-[#541424] hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>

                {/* Concierge Recovery Hint */}
                {showForgotHelp && (
                  <div className="p-3 rounded-xl bg-[#F2E5D7] border border-[#DFC9B1] text-[11px] text-[#3A2529] leading-relaxed">
                    Use any social option below (<strong>Continue with Google / Apple / Email</strong>) for instant VIP entry, or enter any email and passkey to authenticate.
                  </div>
                )}

                {/* Primary Sign In CTA Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-12 rounded-full bg-[#4A1021] hover:bg-[#380A18] text-white text-sm font-medium flex items-center justify-center gap-2.5 shadow-[0_8px_22px_rgba(74,16,33,0.28)] transition-all cursor-pointer mt-2"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Signing In...</span>
                    </>
                  ) : (
                    <>
                      <span>{mode === "signin" ? "Sign In" : "Create Account"}</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={1.8} />
                    </>
                  )}
                </button>
              </form>

              {/* OR Divider */}
              <div className="relative my-5 flex items-center justify-center">
                <span className="flex-1 h-px bg-[#E3D2C0]" />
                <span className="px-3 text-[11px] uppercase tracking-wider text-[#7A676A] font-sans">
                  OR
                </span>
                <span className="flex-1 h-px bg-[#E3D2C0]" />
              </div>

              {/* 3 Social Pill Buttons */}
              <div className="flex flex-wrap sm:grid sm:grid-cols-3 gap-1.5 justify-center">
                <button
                  type="button"
                  onClick={() => handleSocialContinue("Google")}
                  className="h-9 rounded-full bg-[#FAF1E6] hover:bg-[#F2E3D3] border border-[#E2D1C0] px-3 sm:px-1.5 flex items-center justify-center gap-1 text-[10px] sm:text-[9.5px] tracking-[-0.01em] font-medium text-[#221116] transition-all cursor-pointer whitespace-nowrap"
                >
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSocialContinue("Apple")}
                  className="h-9 rounded-full bg-[#FAF1E6] hover:bg-[#F2E3D3] border border-[#E2D1C0] px-3 sm:px-1.5 flex items-center justify-center gap-1 text-[10px] sm:text-[9.5px] tracking-[-0.01em] font-medium text-[#221116] transition-all cursor-pointer whitespace-nowrap"
                >
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true">
                    <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43Zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45Z" />
                  </svg>
                  <span>Continue with Apple</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSocialContinue("Email")}
                  className="h-9 rounded-full bg-[#FAF1E6] hover:bg-[#F2E3D3] border border-[#E2D1C0] px-3 sm:px-1.5 flex items-center justify-center gap-1 text-[10px] sm:text-[9.5px] tracking-[-0.01em] font-medium text-[#221116] transition-all cursor-pointer whitespace-nowrap"
                >
                  <Mail className="w-3.5 h-3.5 text-[#221116] shrink-0" strokeWidth={1.8} />
                  <span>Continue with Email</span>
                </button>
              </div>

              {/* Bottom Create Account Link */}
              <div className="mt-6 text-center text-xs">
                <span className="text-[#6D595D]">
                  {mode === "signin" ? "New to STYTELL?" : "Already have an account?"}
                </span>{" "}
                <button
                  type="button"
                  onClick={() => setMode((m) => (m === "signin" ? "signup" : "signin"))}
                  className="font-medium text-[#4A1021] underline underline-offset-4 hover:text-[#2D0813] inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>{mode === "signin" ? "Create an Account" : "Sign In"}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Whisper-quiet utility links at bottom-left corner without disturbing the editorial canvas */}
      <div className="absolute bottom-3 left-6 z-20 flex items-center gap-3 text-[10px] uppercase tracking-[0.16em] text-white/65">
        <button
          type="button"
          onClick={() => handleSocialContinue("Email")}
          className="hover:text-white transition-colors cursor-pointer"
        >
          Guest Access
        </button>
        <span aria-hidden="true">•</span>
        <button
          type="button"
          onClick={requestStudioAccess}
          className="hover:text-white transition-colors cursor-pointer"
        >
          Couturier Studio
        </button>
        <span aria-hidden="true">•</span>
        <button
          type="button"
          onClick={() => setIsCookieModalOpen(true)}
          className="hover:text-white transition-colors cursor-pointer"
        >
          Privacy
        </button>
      </div>
    </div>
  );
};
