import React, { useState, useRef, useLayoutEffect } from "react";
import { Link } from "react-router-dom";
import { InstagramLogo, XLogo, LinkedinLogo, Copy, Check } from "@phosphor-icons/react";
import KasiLogo from "./KasiLogo";
import { Mascot } from "../Mascot";
import { PlushSpotAvatar } from "../PlushSpotAvatar";

export function GlobalFooter() {
  const [copied, setCopied] = useState(false);
  const wordmarkTextRef = useRef(null);
  const [wordmarkBox, setWordmarkBox] = useState("136 -10 695 378");

  useLayoutEffect(() => {
    const updateBBox = () => {
      const el = wordmarkTextRef.current;
      if (!el) return;
      try {
        const b = el.getBBox();
        if (b.width > 0 && b.height > 0) {
          // Strip font left/right side-bearings and empty descender space so 'k' & 'i' touch exact edges
          const leftTrim = b.width * 0.026;
          const rightTrim = b.width * 0.018;
          const topTrim = b.height * 0.05;
          const bottomTrim = b.height * 0.165;
          setWordmarkBox(
            `${(b.x + leftTrim).toFixed(1)} ${(b.y + topTrim).toFixed(1)} ${(b.width - leftTrim - rightTrim).toFixed(1)} ${(b.height - topTrim - bottomTrim).toFixed(1)}`
          );
        }
      } catch {
        // Fallback static box already matches Plus Jakarta Sans 700
      }
    };
    updateBBox();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(updateBBox);
    }
  }, []);

  const waNumber = import.meta.env.VITE_DEMO_WHATSAPP || "2348000000000";
  const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    "Hi Kasi, I'd like to chat with the live demo."
  )}`;

  const supportEmail = "support@usekasi.com";

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(supportEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${supportEmail}`;
    }
  };

  return (
    <footer className="bg-[#F4F6F1] px-3 sm:px-5 lg:px-7 pt-6 pb-4 sm:pb-6 font-bloop select-none">
      <div className="max-w-[1360px] mx-auto rounded-[36px] sm:rounded-[44px] bg-[#0B0F0C] text-white pt-14 sm:pt-20 pb-0 px-6 sm:px-12 lg:px-16 overflow-hidden relative">
        {/* Top Row: Left Brand + Email Copy Pill | Right 3 Columns (Product / Talk / Legal) */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 pb-12 sm:pb-16">
          {/* Brand + Email Copy Pill */}
          <div className="lg:col-span-5 flex flex-col items-start">
            <Link
              to="/"
              className="inline-flex items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DBF361]"
            >
              <KasiLogo variant="full" theme="dark" size={34} />
            </Link>

            <p className="mt-5 text-[15px] sm:text-base text-white/75 font-normal max-w-[340px] leading-relaxed">
              The operating system for businesses that sell on WhatsApp, Instagram, Messenger and Telegram.
            </p>

            {/* Bloop-style Email + Lime Copy Pill with Plush Support Avatar */}
            <div className="mt-7 inline-flex items-center gap-2.5 sm:gap-3.5 rounded-full bg-white/[0.08] pl-2 pr-1.5 py-1.5 max-w-full">
              <PlushSpotAvatar
                preset="footer"
                size={32}
                theme="dark"
                label="Kasi support avatar"
              />
              <a
                href={`mailto:${supportEmail}`}
                className="text-xs sm:text-sm text-white/90 hover:text-white font-normal truncate transition-colors"
              >
                {supportEmail}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#DBF361] text-[#0B0F0C] text-xs font-semibold hover:brightness-105 active:scale-96 transition-all cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {copied ? <Check size={13} weight="bold" /> : <Copy size={13} weight="bold" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>

            {/* Official Social Links */}
            <div className="mt-6 flex items-center gap-2.5">
              <a
                href="https://www.instagram.com/kasi.sales.os/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full bg-white/[0.07] hover:bg-white/[0.15] flex items-center justify-center text-white/75 hover:text-white transition-colors"
              >
                <InstagramLogo size={17} weight="regular" />
              </a>
              <a
                href="https://www.tiktok.com/@usekasi.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                className="w-9 h-9 rounded-full bg-white/[0.07] hover:bg-white/[0.15] flex items-center justify-center text-white/75 hover:text-white transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.12V9.42a6.34 6.34 0 0 0-.86-.06A6.34 6.34 0 0 0 3 15.7a6.34 6.34 0 0 0 10.82 4.48c1.37-1.37 2.06-3.21 2.06-5.18V8.37a8.27 8.27 0 0 0 4.71 1.48v-3.16z" />
                </svg>
              </a>
              <a
                href="https://x.com/hq_kasi"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Twitter / X"
                className="w-9 h-9 rounded-full bg-white/[0.07] hover:bg-white/[0.15] flex items-center justify-center text-white/75 hover:text-white transition-colors"
              >
                <XLogo size={15} weight="regular" />
              </a>
              <a
                href="https://www.linkedin.com/company/122863967/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="w-9 h-9 rounded-full bg-white/[0.07] hover:bg-white/[0.15] flex items-center justify-center text-white/75 hover:text-white transition-colors"
              >
                <LinkedinLogo size={17} weight="regular" />
              </a>
            </div>
          </div>

          {/* 3 Link Columns: Product / Talk / Legal */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 sm:gap-10 lg:pl-10">
            {/* Column 1: Product */}
            <div className="flex flex-col gap-3.5 text-[15px]">
              <span className="text-xs font-normal text-white/45 mb-1">Product</span>
              <Link to="/features" className="text-white/90 hover:text-[#DBF361] transition-colors">
                Features
              </Link>
              <Link to="/how-it-works" className="text-white/90 hover:text-[#DBF361] transition-colors">
                How it works
              </Link>
              <Link to="/market" className="text-white/90 hover:text-[#DBF361] transition-colors">
                Market
              </Link>
              <Link to="/pricing" className="text-white/90 hover:text-[#DBF361] transition-colors">
                Pricing
              </Link>
              <Link to="/platforms" className="text-white/90 hover:text-[#DBF361] transition-colors">
                Platforms
              </Link>
              <Link to="/about" className="text-white/90 hover:text-[#DBF361] transition-colors">
                About
              </Link>
              <a
                href="https://blog.usekasi.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/90 hover:text-[#DBF361] transition-colors"
              >
                Blog
              </a>
            </div>

            {/* Column 2: Talk */}
            <div className="flex flex-col gap-3.5 text-[15px]">
              <span className="text-xs font-normal text-white/45 mb-1">Talk</span>
              <Link to="/signup" className="text-white/90 hover:text-[#DBF361] transition-colors">
                Start free
              </Link>
              <Link to="/try" className="text-white/90 hover:text-[#DBF361] transition-colors">
                Try live demo
              </Link>
              <Link to="/#demo-video" className="text-white/90 hover:text-[#DBF361] transition-colors">
                Watch explainer
              </Link>
              <Link to="/contact" className="text-white/90 hover:text-[#DBF361] transition-colors">
                Contact
              </Link>
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/90 hover:text-[#DBF361] transition-colors"
              >
                WhatsApp us
              </a>
              <Link to="/login" className="text-white/90 hover:text-[#DBF361] transition-colors">
                Sign in
              </Link>
            </div>

            {/* Column 3: Legal */}
            <div className="flex flex-col gap-3.5 text-[15px]">
              <span className="text-xs font-normal text-white/45 mb-1">Legal</span>
              <Link to="/terms" className="text-white/90 hover:text-[#DBF361] transition-colors">
                Terms
              </Link>
              <Link to="/privacy" className="text-white/90 hover:text-[#DBF361] transition-colors">
                Privacy
              </Link>
              <Link to="/data-deletion" className="text-white/90 hover:text-[#DBF361] transition-colors">
                Data Deletion
              </Link>
            </div>
          </div>
        </div>

        {/* Official Sign-Off */}
        <div className="relative z-10 pt-4 pb-6 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/45">
          <p className="text-center sm:text-left leading-relaxed">
            Kasi is a product of Endogenous Technologies. Built in Nigeria, for the businesses that run on WhatsApp. © 2026 Endogenous Technologies Ltd.
          </p>
          <span className="font-mono-labels text-[11px] text-white/35 shrink-0">
            RC 9599224 · Abuja, Nigeria
          </span>
        </div>

        {/* Full-Width Thick White "kasi" Wordmark + Perched Animated Mascot */}
        <div className="relative z-0 -mx-6 sm:-mx-12 lg:-mx-16 mt-4 sm:mt-8 pt-10 sm:pt-14 select-none">
          <div className="relative w-full">
            {/* Small Mascot perched squarely on the top arch of the 's' */}
            <div className="absolute bottom-[51%] sm:bottom-[53%] right-[17.5%] sm:right-[18.2%] z-20 pointer-events-auto">
              <Mascot
                pose="wave"
                size={84}
                perched
                showShadow={false}
                alt="Kasi mascot perched on wordmark"
                className="w-[48px] h-[48px] sm:w-[74px] sm:h-[74px] lg:w-[92px] lg:h-[92px]"
              />
            </div>

            <svg
              viewBox={wordmarkBox}
              preserveAspectRatio="xMidYMax meet"
              aria-hidden="true"
              className="w-full h-auto block pointer-events-none overflow-visible"
            >
              <text
                ref={wordmarkTextRef}
                x="480"
                y="360"
                textAnchor="middle"
                fill="#F4F6F1"
                className="font-display font-bold"
                style={{ fontSize: "430px", letterSpacing: "-0.068em" }}
              >
                kasi
              </text>
            </svg>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default GlobalFooter;
