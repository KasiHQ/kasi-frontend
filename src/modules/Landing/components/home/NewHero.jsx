import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { Play, CheckCircle, Lightning } from "@phosphor-icons/react";
import { RotatingChannelHeadline } from "./RotatingChannelHeadline";
import { ChatStage } from "./ChatStage";
import { PartnerStrip } from "./PartnerStrip";
import { Mascot } from "../../../../components/Mascot";

export function NewHero() {
  const [activeChannel, setActiveChannel] = useState("whatsapp");
  const [isHeroOffscreen, setIsHeroOffscreen] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const heroRef = useRef(null);

  useEffect(() => {
    const handleVisibility = () => {
      setIsTabHidden(document.visibilityState === "hidden");
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  useEffect(() => {
    if (!heroRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsHeroOffscreen(!entry.isIntersecting);
      },
      { threshold: 0.08 }
    );
    observer.observe(heroRef.current);
    return () => observer.disconnect();
  }, []);

  const isPaused = isTabHidden || isHeroOffscreen;

  return (
    <section
      ref={heroRef}
      className={`relative pt-28 sm:pt-34 lg:pt-38 pb-8 overflow-x-clip bg-[#F4F6F1] ${
        isPaused ? "is-paused" : ""
      }`}
    >
      <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* LEFT COLUMN: Minimal Airy Copy (5 cols) */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex flex-col justify-center"
          >
            <div className="min-h-[118px] sm:min-h-[150px] lg:min-h-[185px] flex items-center">
              <RotatingChannelHeadline activeChannel={activeChannel} />
            </div>

            <p className="mt-5 font-bloop font-normal text-[16px] sm:text-[17.5px] leading-[1.58] text-[#4E5851] max-w-[460px]">
              Kasi answers every customer, negotiates within your rules, takes Paystack payment, and queues the order for delivery.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/signup"
                className="pill-btn-dark px-7 py-3.5 text-[15px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A] focus-visible:ring-offset-2"
              >
                Start free
              </Link>
              <a
                href="#demo-video"
                onClick={(e) => {
                  e.preventDefault();
                  document
                    .getElementById("demo-video")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className="pill-btn-pale px-6 py-3.5 text-[15px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A]"
              >
                <Play size={14} weight="fill" className="text-[#1A7A4A]" />
                <span>Watch explainer video</span>
              </a>
            </div>

            <p className="mt-7 font-mono-labels text-[11px] tracking-wider uppercase text-[#4E5851]/85">
              Works on WhatsApp, Instagram, Messenger &amp; Telegram
            </p>
          </motion.div>

          {/* RIGHT COLUMN: Mascot in Soft Pastel Glow + Floating Dark Chips + Overlapping ChatStage (7 cols) */}
          <div className="lg:col-span-7 relative flex flex-col lg:block items-center min-h-[480px] sm:min-h-[540px] lg:min-h-[575px]">
            {/* Soft radial lime-to-mint pastel glow behind mascot */}
            <div
              aria-hidden="true"
              className="absolute top-2 left-1/2 lg:left-[30%] -translate-x-1/2 w-[320px] h-[320px] sm:w-[440px] sm:h-[440px] rounded-full pointer-events-none"
              style={{
                background:
                  "radial-gradient(circle, rgba(219,243,97,0.48) 0%, rgba(188,242,226,0.52) 44%, rgba(244,246,241,0) 74%)",
                filter: "blur(26px)",
              }}
            />

            {/* Floating Dark Status Chip 1 (Top Right of Mascot) */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.88, y: 14 }}
              animate={
                shouldReduceMotion
                  ? { opacity: 1, scale: 1, y: 0 }
                  : { opacity: 1, scale: 1, y: [0, -6, 0] }
              }
              transition={{
                opacity: { duration: 0.45, delay: 0.2 },
                scale: { type: "spring", stiffness: 280, damping: 20, delay: 0.2 },
                y: { duration: 4.8, repeat: Infinity, ease: "easeInOut", delay: 0.4 },
              }}
              className="relative lg:absolute lg:top-2 lg:right-6 z-20 mb-3 lg:mb-0 self-end sm:self-center inline-flex items-center gap-3 rounded-full bg-[#0B0F0C] text-white p-2 pr-5 shadow-[0_18px_40px_-10px_rgba(11,15,12,0.25)]"
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#DBF361] to-[#9BE8C5] text-[#0B0F0C] flex items-center justify-center shrink-0">
                <CheckCircle size={18} weight="bold" />
              </div>
              <div className="leading-tight">
                <div className="text-[13px] font-medium text-white">
                  Payment received · ₦18,500
                </div>
                <div className="text-[11px] text-white/60">
                  just now · Paystack verified
                </div>
              </div>
            </motion.div>

            {/* Floating Dark Status Chip 2 (Upper Left of Mascot) */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.88, y: 14 }}
              animate={
                shouldReduceMotion
                  ? { opacity: 1, scale: 1, y: 0 }
                  : { opacity: 1, scale: 1, y: [0, 5, 0] }
              }
              transition={{
                opacity: { duration: 0.45, delay: 0.35 },
                scale: { type: "spring", stiffness: 280, damping: 20, delay: 0.35 },
                y: { duration: 5.4, repeat: Infinity, ease: "easeInOut", delay: 0.9 },
              }}
              className="relative lg:absolute lg:top-[58px] lg:left-[8%] z-20 mb-2 lg:mb-0 self-start sm:self-center inline-flex items-center gap-3 rounded-full bg-[#0B0F0C] text-white p-2 pr-5 shadow-[0_18px_40px_-10px_rgba(11,15,12,0.25)]"
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#DBF361] to-[#9BE8C5] text-[#0B0F0C] flex items-center justify-center shrink-0">
                <Lightning size={17} weight="fill" />
              </div>
              <div className="leading-tight">
                <div className="text-[13px] font-medium text-white">Replied in 3s</div>
                <div className="text-[11px] text-white/60">
                  negotiated inside your floor
                </div>
              </div>
            </motion.div>

            {/* Main 3D Animated Kasi Mascot */}
            <div className="relative lg:absolute lg:left-[4%] lg:bottom-6 z-10 my-2 lg:my-0">
              <Mascot
                pose="idle"
                size={330}
                waveOnMount
                alt="Kasi 3D mascot"
                className="w-[240px] h-[240px] sm:w-[290px] sm:h-[290px] lg:w-[335px] lg:h-[335px]"
              />
            </div>

            {/* Overlapping Bottom-Right Live Chat Card (Preserved ChatStage) */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative lg:absolute lg:right-0 lg:bottom-0 z-30 w-full lg:w-auto flex justify-center lg:justify-end mt-2 lg:mt-0 pointer-events-none"
            >
              <div className="w-full max-w-[390px] pointer-events-auto">
                <ChatStage
                  activeChannel={activeChannel}
                  onChannelChange={setActiveChannel}
                  isPausedExternal={isPaused}
                  compact
                />
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Dual-Row Counter-Scrolling Official Partner Marquee */}
      <PartnerStrip />
    </section>
  );
}

export default NewHero;
