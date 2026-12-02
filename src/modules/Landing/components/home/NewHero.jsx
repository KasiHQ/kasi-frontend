import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { Play } from "@phosphor-icons/react";
import { RotatingChannelHeadline } from "./RotatingChannelHeadline";
import { ChatStage } from "./ChatStage";
import { PartnerStrip } from "./PartnerStrip";
import { Mascot } from "../../../../components/Mascot";

export function NewHero() {
  const [activeChannel, setActiveChannel] = useState("whatsapp");
  const [isChatTyping, setIsChatTyping] = useState(false);
  const [happyTrigger, setHappyTrigger] = useState(0);
  const [glanceTrigger, setGlanceTrigger] = useState(0);
  const [isHeroOffscreen, setIsHeroOffscreen] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const heroRef = useRef(null);
  const prevStepRef = useRef(4);

  const handleChannelChange = useCallback((nextChannel) => {
    setActiveChannel((prev) => {
      if (prev !== nextChannel) {
        setGlanceTrigger((c) => c + 1);
      }
      return nextChannel;
    });
  }, []);

  const handleDemoActivityChange = useCallback(({ step, isTyping }) => {
    setIsChatTyping(isTyping);
    // When timeline transitions from typing (step 3) into "REPLIED IN 3S" (step 4), trigger happy hop
    if (prevStepRef.current === 3 && step === 4) {
      setHappyTrigger((c) => c + 1);
    }
    prevStepRef.current = step;
  }, []);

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
      className={`relative pt-28 sm:pt-34 lg:pt-36 pb-8 overflow-x-clip bg-[#F4F6F1] ${
        isPaused ? "is-paused" : ""
      }`}
    >
      <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-6 items-center">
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

          {/* RIGHT COLUMN: Mascot in Soft Pastel Glow + Tall Phone-Proportioned Live ChatStage (7 cols) */}
          <div className="lg:col-span-7 relative flex flex-col sm:flex-row items-center justify-center lg:justify-end gap-4 lg:gap-0 min-h-[480px] sm:min-h-[545px]">
            {/* Soft radial lime-to-mint pastel glow behind mascot */}
            <div
              aria-hidden="true"
              className="absolute top-1/2 left-1/2 sm:left-[28%] -translate-x-1/2 -translate-y-1/2 w-[320px] h-[320px] sm:w-[440px] sm:h-[440px] rounded-full pointer-events-none"
              style={{
                background:
                  "radial-gradient(circle, rgba(219,243,97,0.48) 0%, rgba(188,242,226,0.52) 45%, rgba(244,246,241,0) 75%)",
                filter: "blur(26px)",
              }}
            />

            {/* Main 3D Animated Kasi Mascot tucked cleanly beside the tall phone chat */}
            <div className="relative lg:mr-[-36px] lg:self-end lg:mb-6 z-20 shrink-0">
              <Mascot
                pose="idle"
                state={!isPaused && isChatTyping ? "working" : undefined}
                lookBias={!isPaused && isChatTyping ? { x: 0.78, y: 0.06 } : null}
                happyTrigger={happyTrigger}
                glanceTrigger={glanceTrigger}
                glanceDirection={{ x: 0.85, y: -0.06 }}
                size={340}
                priority
                waveOnMount
                alt="Kasi 3D mascot"
                className="w-[240px] h-[240px] sm:w-[285px] sm:h-[285px] lg:w-[340px] lg:h-[340px]"
              />
            </div>

            {/* Tall Phone-Like Chat Card */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-30 w-full max-w-[368px] shrink-0"
            >
              <ChatStage
                activeChannel={activeChannel}
                onChannelChange={handleChannelChange}
                onDemoActivityChange={handleDemoActivityChange}
                isPausedExternal={isPaused}
                compact
              />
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
