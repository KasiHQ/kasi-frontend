import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ShieldCheck,
  SlidersHorizontal,
  NotePencil,
} from "@phosphor-icons/react";
import { HOME_COPY } from "../../../../content/home";

const INSTRUCT_PRESETS = [
  {
    id: "express",
    command: "Tell her Wuse 2 rider leaves in 25 mins for ₦2,650",
    kasiReply:
      "Our dispatch rider heads toward Wuse 2 in 25 minutes — delivery is ₦2,650, bringing your Chocolate Fudge Cake ×2 (₦550) and Samosa ×5 (₦500) total to ₦3,700. Ready for your Paystack link?",
    summary: "Cart: Fudge Cake ×2, Samosa ×5 (₦1,050) · Quoted Wuse 2 delivery (₦2,650)",
  },
  {
    id: "bonus",
    command: "Add 2 extra Samosas on the house since she's a regular",
    kasiReply:
      "Since this is your third order this month, we're packing 2 extra hot Samosas free in your box! Should we send to your Wuse address or will you pick up at Jabi?",
    summary: "Cart: Fudge Cake ×2, Samosa ×5 (+2 complimentary) · Awaiting delivery vs pickup",
  },
  {
    id: "pickup",
    command: "Offer Jabi pickup in 15 mins at ₦0 delivery fee",
    kasiReply:
      "If you want to swing by 14B Mike Akhigbe Way, Jabi, your box will be packed hot in 15 minutes with ₦0 delivery fee (total stays ₦1,050). Pickup or rider?",
    summary: "Cart: ₦1,050 · Jabi 15-min pickup (₦0 fee) offered",
  },
];

const FULFILMENT_PHASES = [
  {
    id: "Paid",
    label: "Paid",
    actionLabel: "Mark Prepared →",
    badgeStyle: "bg-[#CCF4E8] text-[#0B0F0C]",
    pingText: "Paystack charge.success verified (₦1,050). Order added to packing list.",
    time: "11:45 AM",
  },
  {
    id: "Prepared",
    label: "Prepared",
    actionLabel: "Mark Ready →",
    badgeStyle: "bg-[#E6F89C] text-[#0B0F0C]",
    pingText: "Sent to Temi on WhatsApp: “Your Samosa ×5 & Fudge Cake ×2 are freshly packed.”",
    time: "11:51 AM",
  },
  {
    id: "Ready",
    label: "Ready",
    actionLabel: "Confirm Picked up →",
    badgeStyle: "bg-[#1A7A4A] text-white",
    pingText: "Sent to Temi on WhatsApp: “Ready for pickup at 14B Mike Akhigbe Way, Jabi.”",
    time: "11:54 AM",
  },
  {
    id: "Picked up",
    label: "Picked up",
    actionLabel: "Reset demo ↻",
    badgeStyle: "bg-[#0B0F0C] text-[#DBF361]",
    pingText: "Sent to Temi on WhatsApp: “Order picked up. Receipt saved to your profile.”",
    time: "12:08 PM",
  },
];

function LiveChatsSheet({ shouldReduceMotion }) {
  const [selectedPresetIdx, setSelectedPresetIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (shouldReduceMotion || isHovered) return;
    const timer = setInterval(() => {
      setSelectedPresetIdx((prev) => (prev + 1) % INSTRUCT_PRESETS.length);
    }, 5600);
    return () => clearInterval(timer);
  }, [shouldReduceMotion, isHovered]);

  const preset = INSTRUCT_PRESETS[selectedPresetIdx];

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="rounded-[32px] bg-white p-5 sm:p-7 shadow-[0_16px_48px_-16px_rgba(11,15,12,0.08)]"
    >
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#0B0F0C]/[0.06]">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-full bg-[#CCF4E8] text-[#0B0F0C] font-mono-labels text-xs font-semibold flex items-center justify-center">
            FG
          </span>
          <div>
            <span className="text-xs sm:text-sm font-medium text-[#0B0F0C]">
              FGA · +234 805 ••• 0517
            </span>
            <span className="ml-2 px-2.5 py-0.5 rounded-full bg-[#F4F6F1] font-mono-labels text-[10px] text-[#1A7A4A]">
              WhatsApp
            </span>
          </div>
        </div>
        <span className="font-mono-labels text-[11px] text-[#4E5851] hidden sm:inline">
          Kay&apos;s Sweet Confections
        </span>
      </div>

      {/* One-line Summary */}
      <div className="mt-4 rounded-[20px] bg-[#F4F6F1] px-4 py-3 flex items-start gap-2.5">
        <NotePencil size={15} weight="bold" className="text-[#1A7A4A] shrink-0 mt-0.5" />
        <AnimatePresence mode="wait">
          <motion.p
            key={preset.summary}
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="text-xs text-[#0B0F0C] font-medium leading-snug"
          >
            {preset.summary}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Thread Messages */}
      <div className="mt-4 space-y-2.5">
        <div className="max-w-[85%] bg-[#F4F6F1] rounded-[18px] rounded-tl-xs px-4 py-3">
          <p className="text-xs text-[#0B0F0C] leading-relaxed">
            I need Chocolate Fudge Cake ×2 and Samosa ×5. How soon can I get it in Wuse 2?
          </p>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={preset.id}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="ml-auto max-w-[90%] bg-[#0B0F0C] text-white rounded-[18px] rounded-tr-xs px-4 py-3"
          >
            <p className="text-xs leading-relaxed text-white/92">{preset.kasiReply}</p>
            <span className="font-mono-labels text-[9.5px] text-[#DBF361] mt-1.5 block">
              KASI · FOLLOWING YOUR INSTRUCTION
            </span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Instruct Kasi Pill Selector */}
      <div className="mt-4 rounded-[24px] bg-[#ECEFE8] p-4">
        <span className="inline-flex items-center gap-1.5 font-mono-labels text-[10.5px] font-semibold uppercase tracking-wider text-[#0B0F0C] mb-2.5">
          <SlidersHorizontal size={12} weight="bold" />
          Instruct Kasi — tap an instruction
        </span>

        <div className="flex flex-col gap-1.5">
          {INSTRUCT_PRESETS.map((item, idx) => {
            const active = idx === selectedPresetIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedPresetIdx(idx)}
                className={`text-left text-xs px-4 py-2.5 rounded-full transition-all cursor-pointer ${
                  active
                    ? "bg-[#0B0F0C] text-white font-medium shadow-xs"
                    : "bg-white text-[#0B0F0C]/80 hover:bg-white/90"
                }`}
              >
                “{item.command}”
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function FulfilmentSheet({ shouldReduceMotion }) {
  const [phaseIdx, setPhaseIdx] = useState(1);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (shouldReduceMotion || isHovered) return;
    const timer = setInterval(() => {
      setPhaseIdx((prev) => (prev + 1) % FULFILMENT_PHASES.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [shouldReduceMotion, isHovered]);

  const currentPhase = FULFILMENT_PHASES[phaseIdx];

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="rounded-[32px] bg-white p-5 sm:p-7 shadow-[0_16px_48px_-16px_rgba(11,15,12,0.08)]"
    >
      <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#0B0F0C]/[0.06]">
        <span className="text-sm font-medium text-[#0B0F0C]">Orders &amp; Fulfilment</span>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#CCF4E8] text-[#0B0F0C] text-[10.5px] font-mono-labels font-medium">
          <ShieldCheck size={13} weight="fill" className="text-[#1A7A4A]" />
          Paystack Verified
        </span>
      </div>

      <div className="mt-4 rounded-[24px] bg-[#F4F6F1] p-5">
        <div className="flex flex-wrap items-start justify-between gap-2 pb-4 border-b border-[#0B0F0C]/[0.06]">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-medium text-lg text-[#0B0F0C]">Temi</span>
              <span className="px-2.5 py-0.5 rounded-full bg-white font-mono-labels text-[10px] text-[#4E5851]">
                Pickup · Jabi
              </span>
            </div>
            <span className="font-mono-labels text-[11px] text-[#4E5851] block mt-1">
              KAS-CART-32-43D9 · Samosa ×5, Chocolate Fudge Cake ×2
            </span>
          </div>

          <div className="text-right">
            <span className="font-mono-labels font-semibold text-base text-[#0B0F0C] block">
              ₦1,050
            </span>
            <span
              className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono-labels font-semibold ${currentPhase.badgeStyle}`}
            >
              {currentPhase.label}
            </span>
          </div>
        </div>

        {/* 4-Step Pill Phase Tracker */}
        <div className="mt-4 grid grid-cols-4 gap-1.5">
          {FULFILMENT_PHASES.map((phase, idx) => {
            const isDone = idx < phaseIdx;
            const isCurrent = idx === phaseIdx;
            return (
              <button
                key={phase.id}
                type="button"
                onClick={() => setPhaseIdx(idx)}
                className={`py-2 px-2 rounded-full text-center font-mono-labels text-[10px] sm:text-xs transition-all cursor-pointer ${
                  isCurrent
                    ? "bg-[#0B0F0C] text-white font-medium"
                    : isDone
                    ? "bg-[#DBF361] text-[#0B0F0C] font-medium"
                    : "bg-white text-[#4E5851]"
                }`}
              >
                <span className="inline-flex items-center justify-center gap-1">
                  {isDone && <Check size={10} weight="bold" />}
                  <span className="truncate">{phase.label}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 pt-3.5 border-t border-[#0B0F0C]/[0.06] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <span className="text-xs text-[#4E5851]">
            Advancing pings the buyer on WhatsApp automatically.
          </span>

          <button
            type="button"
            onClick={() => setPhaseIdx((prev) => (prev + 1) % FULFILMENT_PHASES.length)}
            className="pill-btn-dark px-4 py-2 text-xs cursor-pointer shrink-0"
          >
            {currentPhase.actionLabel}
          </button>
        </div>
      </div>

      {/* Outbound WhatsApp Status Pill */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentPhase.id}
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="mt-3.5 rounded-full bg-[#ECEFE8] px-4 py-2.5 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/logos/whatsapp.svg"
              alt="WhatsApp"
              className="w-4 h-4 object-contain shrink-0"
            />
            <p className="text-xs text-[#0B0F0C]/85 truncate">{currentPhase.pingText}</p>
          </div>
          <span className="font-mono-labels text-[10px] text-[#4E5851] shrink-0">
            {currentPhase.time}
          </span>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function LiveProductProof() {
  const copy = HOME_COPY["2.4"];
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-[1320px] mx-auto font-bloop">
      <div className="space-y-16 sm:space-y-24">
        {copy.rows.map((row, index) => {
          const isEven = index % 2 === 1;

          return (
            <div
              key={row.title}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center"
            >
              <div className={`lg:col-span-5 ${isEven ? "lg:order-2" : "lg:order-1"}`}>
                <span className="font-mono-labels text-xs text-[#4E5851] block mb-3">
                  0{index + 1} · LIVE CONTROL
                </span>

                <h3 className="font-display font-normal text-2xl sm:text-3xl lg:text-[38px] text-[#0B0F0C] tracking-[-0.03em] leading-[1.1]">
                  {row.title}
                </h3>

                <p className="mt-3.5 text-base sm:text-[17px] text-[#4E5851] leading-relaxed">
                  {row.caption}
                </p>

                <div className="mt-7">
                  <Link
                    to={row.href}
                    className="pill-btn-pale px-6 py-3 text-sm inline-flex items-center gap-2"
                  >
                    <span>Explore module</span>
                    <ArrowRight size={14} weight="bold" />
                  </Link>
                </div>
              </div>

              <div className={`lg:col-span-7 ${isEven ? "lg:order-1" : "lg:order-2"}`}>
                {index === 0 ? (
                  <LiveChatsSheet shouldReduceMotion={shouldReduceMotion} />
                ) : (
                  <FulfilmentSheet shouldReduceMotion={shouldReduceMotion} />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default LiveProductProof;
