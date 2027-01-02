import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Check, Checks, LockKey, SealCheck, ArrowUpRight } from "@phosphor-icons/react";
import { CHANNEL_THEMES, CHANNEL_SEQUENCE } from "./channel-themes";
import { CHAT_SCRIPTS } from "./chat-scripts";
import KasiLogo from "../../../../components/common/KasiLogo";

function ReplyCounter({ seconds }) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    let current = 0;
    const interval = setInterval(() => {
      current += 1;
      setVal(current);
      if (current >= seconds) {
        clearInterval(interval);
      }
    }, Math.floor(350 / Math.max(seconds, 1)));
    return () => clearInterval(interval);
  }, [seconds]);

  return <span>{val}S</span>;
}

function TypingBubble({ isKasi, activeChannel }) {
  const isWa = activeChannel === "whatsapp";
  return (
    <motion.div
      initial={{ opacity: 0, y: 6, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.2 }}
      className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl shadow-[0_4px_12px_rgba(11,15,12,0.08)] ${
        isKasi
          ? isWa
            ? "self-end bg-[#D9FDD3] border border-[#25D366]/25 rounded-br-xs"
            : "self-end bg-[#0B0F0C] text-white rounded-br-xs"
          : "self-start bg-white border border-black/[0.06] text-[#0B0F0C] rounded-bl-xs"
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full animate-bounce [animation-delay:-0.3s] ${
          isKasi ? (isWa ? "bg-[#1A7A4A]" : "bg-[#DBF361]") : "bg-[#0B0F0C]/40"
        }`}
      />
      <span
        className={`w-1.5 h-1.5 rounded-full animate-bounce [animation-delay:-0.15s] ${
          isKasi ? (isWa ? "bg-[#1A7A4A]" : "bg-[#DBF361]") : "bg-[#0B0F0C]/40"
        }`}
      />
      <span
        className={`w-1.5 h-1.5 rounded-full animate-bounce ${
          isKasi ? (isWa ? "bg-[#1A7A4A]" : "bg-[#DBF361]") : "bg-[#0B0F0C]/40"
        }`}
      />
    </motion.div>
  );
}

function extractTime(label = "") {
  const parts = label.split("·");
  return parts.length > 1 ? parts[parts.length - 1].trim() : "11:42 PM";
}

const AVATAR_GRADIENTS = {
  whatsapp: "from-[#1A7A4A] to-[#0D5230]",
  instagram: "from-[#F58529] via-[#DD2A7B] to-[#8134AF]",
  telegram: "from-[#2AABEE] to-[#1B7FBD]",
};

const CANVAS_SURFACES = {
  whatsapp: {
    bg: "#EFEAE2",
    pattern: "radial-gradient(rgba(11, 15, 12, 0.055) 1px, transparent 1px)",
    outBubble1:
      "bg-gradient-to-b from-[#E3FDE0] to-[#D4F8CE] text-[#0B0F0C] border border-[#25D366]/20 shadow-[0_4px_12px_rgba(20,83,45,0.08),inset_0_1px_0_rgba(255,255,255,0.8)]",
    tickColor: "text-[#0284C7]",
  },
  instagram: {
    bg: "#F6F6F9",
    pattern: "radial-gradient(rgba(129, 52, 175, 0.045) 1px, transparent 1px)",
    outBubble1:
      "bg-gradient-to-br from-[#F3E8FF] via-[#FCE7F3] to-[#FFEDD5] text-[#0B0F0C] border border-[#DD2A7B]/15 shadow-[0_4px_12px_rgba(129,52,175,0.08),inset_0_1px_0_rgba(255,255,255,0.85)]",
    tickColor: "text-[#9333EA]",
  },
  telegram: {
    bg: "#E9F2F8",
    pattern: "radial-gradient(rgba(42, 171, 238, 0.065) 1px, transparent 1px)",
    outBubble1:
      "bg-gradient-to-b from-[#E3F7E8] to-[#D4F2DC] text-[#0B0F0C] border border-[#2AABEE]/20 shadow-[0_4px_12px_rgba(14,116,144,0.08),inset_0_1px_0_rgba(255,255,255,0.85)]",
    tickColor: "text-[#0284C7]",
  },
};

export function ChatStage({
  activeChannel,
  onChannelChange,
  onDemoActivityChange,
  isPausedExternal = false,
  compact = false,
}) {
  const shouldReduceMotion = useReducedMotion();
  const theme = CHANNEL_THEMES[activeChannel];
  const script = CHAT_SCRIPTS[activeChannel];
  const surface = CANVAS_SURFACES[activeChannel] || CANVAS_SURFACES.whatsapp;

  const [isHovered, setIsHovered] = useState(false);
  const [timelineStep, setTimelineStep] = useState(4);
  const [progress, setProgress] = useState(28);

  const isPaused = isHovered || isPausedExternal;

  useEffect(() => {
    if (shouldReduceMotion) return;

    const stepSchedule = [
      { step: 2, delay: 0 },
      { step: 3, delay: 400 },
      { step: 4, delay: 1100 },
      { step: 5, delay: 3300 },
      { step: 6, delay: 4200 },
      { step: 7, delay: 5600 },
      { step: 8, delay: 6600 },
      { step: 9, delay: 7400 },
    ];

    const cycleDuration = 10800;
    let elapsed = 0;
    const intervalMs = 50;

    const interval = setInterval(() => {
      if (isPaused) return;

      if (elapsed === 0) {
        setTimelineStep(2);
        setProgress(0);
      }
      elapsed += intervalMs;
      const pct = Math.min((elapsed / cycleDuration) * 100, 100);
      setProgress(pct);

      for (let i = stepSchedule.length - 1; i >= 0; i--) {
        if (elapsed >= stepSchedule[i].delay) {
          setTimelineStep(stepSchedule[i].step);
          break;
        }
      }

      if (elapsed >= cycleDuration) {
        clearInterval(interval);
        const currentIndex = CHANNEL_SEQUENCE.indexOf(activeChannel);
        const nextIndex = (currentIndex + 1) % CHANNEL_SEQUENCE.length;
        onChannelChange(CHANNEL_SEQUENCE[nextIndex]);
      }
    }, intervalMs);

    return () => clearInterval(interval);
  }, [activeChannel, isPaused, shouldReduceMotion, onChannelChange]);

  const effectiveStep = shouldReduceMotion ? 9 : timelineStep;
  const messagesToShow = [];
  if (effectiveStep >= 2) messagesToShow.push(script.messages[0]);
  if (effectiveStep >= 4) messagesToShow.push(script.messages[1]);
  if (effectiveStep >= 6) messagesToShow.push(script.messages[2]);
  if (effectiveStep >= 8) messagesToShow.push(script.messages[3]);

  const showKasiTyping1 = !shouldReduceMotion && effectiveStep === 3;
  const showCustomerTyping2 = !shouldReduceMotion && effectiveStep === 5;
  const showKasiTyping2 = !shouldReduceMotion && effectiveStep === 7;
  const showOrderCard = shouldReduceMotion || effectiveStep >= 9;
  const hasTypingDots = showKasiTyping1 || showCustomerTyping2 || showKasiTyping2;

  useEffect(() => {
    if (!onDemoActivityChange) return;
    onDemoActivityChange({
      step: effectiveStep,
      isTyping: hasTypingDots,
      repliedIn3sJustAppeared: !shouldReduceMotion && effectiveStep === 4,
    });
  }, [effectiveStep, hasTypingDots, shouldReduceMotion, onDemoActivityChange]);

  return (
    <div
      className="relative w-full max-w-[374px] select-none [perspective:1300px]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
    >
      <div className="sr-only" aria-live="polite">
        Example exchange on {theme.name}: Customer asks about availability; Kasi replies
        and confirms payment and delivery automatically.
      </div>

      {/* 3D Floor Contact Shadow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-5 left-7 right-7 h-9 rounded-full bg-[#0B0F0C]/22 blur-2xl"
      />

      {/* 3D Tilted Physical Smartphone Chassis */}
      <div
        className={`relative rounded-[44px] p-[7px] bg-gradient-to-b from-[#FFFFFF] via-[#E5EAE0] to-[#C9D2C4] shadow-[0_38px_80px_-18px_rgba(11,15,12,0.28),0_16px_32px_-12px_rgba(11,15,12,0.15),inset_0_2px_2px_rgba(255,255,255,0.95),inset_0_-2px_5px_rgba(11,15,12,0.14)] ring-1 ring-[#0B0F0C]/[0.1] transition-transform duration-500 ease-out ${
          shouldReduceMotion
            ? ""
            : "lg:[transform:rotateY(-6.5deg)_rotateX(2deg)_translateZ(0)] hover:[transform:rotateY(-1.5deg)_rotateX(0.5deg)_translateZ(6px)]"
        }`}
      >
        {/* Physical Metallic Hardware Side Buttons */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute -left-[2.5px] top-24 w-[2.5px] h-7 rounded-l-full bg-gradient-to-b from-[#D5DDD0] to-[#AAB4A4]"
        />
        <div
          aria-hidden="true"
          className="hidden sm:block absolute -left-[2.5px] top-36 w-[2.5px] h-11 rounded-l-full bg-gradient-to-b from-[#D5DDD0] to-[#AAB4A4]"
        />
        <div
          aria-hidden="true"
          className="hidden sm:block absolute -right-[2.5px] top-32 w-[2.5px] h-14 rounded-r-full bg-gradient-to-b from-[#D5DDD0] to-[#AAB4A4]"
        />

        {/* Subtle Glass Screen Rim & Inner Display */}
        <div
          className={`relative rounded-[37px] bg-white ring-1 ring-[#0B0F0C]/[0.09] overflow-hidden flex flex-col justify-between ${
            compact ? "min-h-[505px] sm:min-h-[542px]" : "min-h-[520px] sm:min-h-[556px]"
          }`}
        >
          {/* Specular diagonal glass sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-24 w-64 h-64 rounded-full bg-white/45 blur-2xl z-20"
          />

          {/* TOP CHROME: iOS Status Bar + Dynamic Island + Channel Switcher + Contact Thread Header */}
          <div className="relative z-10 bg-white/95 backdrop-blur-md border-b border-[#0B0F0C]/[0.07] px-3.5 pt-2.5 pb-3 space-y-2.5 shrink-0 shadow-[0_4px_14px_-6px_rgba(11,15,12,0.06)]">
            {/* iOS Status Bar + Dynamic Island */}
            <div aria-hidden="true" className="flex items-center justify-between px-2 text-[10.5px] font-semibold text-[#0B0F0C]">
              <span className="tabular-nums tracking-tight">9:41</span>
              <div className="h-[19px] px-3.5 rounded-full bg-[#0B0F0C] flex items-center justify-center gap-1.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.14)]">
                <span
                  className={`w-1.5 h-1.5 rounded-full transition-colors ${
                    hasTypingDots ? "bg-[#DBF361] animate-pulse" : "bg-[#25D366]"
                  }`}
                />
                <span className="w-2 h-2 rounded-full bg-[#1C2420] ring-1 ring-white/10" />
              </div>
              <div className="flex items-center gap-1">
                <span className="inline-flex items-end gap-[1.5px] h-2.5">
                  <span className="w-[2px] h-1 bg-[#0B0F0C] rounded-full" />
                  <span className="w-[2px] h-1.5 bg-[#0B0F0C] rounded-full" />
                  <span className="w-[2px] h-2 bg-[#0B0F0C] rounded-full" />
                  <span className="w-[2px] h-2.5 bg-[#0B0F0C] rounded-full" />
                </span>
                <div className="w-4 h-2.5 rounded-[3px] border border-[#0B0F0C]/50 p-[1.5px] flex items-center ml-0.5">
                  <div className="w-full h-full bg-[#0B0F0C] rounded-[1px]" />
                </div>
              </div>
            </div>

            {/* 3D Recessed Channel Switcher Segmented Bar */}
            <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-[#EEF1EC] shadow-[inset_0_1px_2px_rgba(11,15,12,0.08)]">
              {CHANNEL_SEQUENCE.map((cId) => {
                const cTheme = CHANNEL_THEMES[cId];
                const isActive = cId === activeChannel;
                return (
                  <button
                    key={cId}
                    type="button"
                    onClick={() => onChannelChange(cId)}
                    aria-label={`Switch demo to ${cTheme.name}`}
                    className={`relative flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                      isActive
                        ? "bg-white text-[#0B0F0C] shadow-[0_3px_8px_rgba(11,15,12,0.11),0_1px_1px_rgba(11,15,12,0.05)]"
                        : "text-[#4E5851] hover:text-[#0B0F0C]"
                    }`}
                  >
                    <img
                      src={cTheme.iconPath}
                      alt=""
                      className="w-3.5 h-3.5 object-contain shrink-0"
                    />
                    <span className="truncate">{cTheme.name}</span>
                    {isActive && (
                      <span className="absolute bottom-0 left-3 right-3 h-[2px] bg-black/8 rounded-full overflow-hidden">
                        <span
                          className="block h-full transition-all ease-linear"
                          style={{
                            width: `${shouldReduceMotion ? 100 : progress}%`,
                            backgroundColor: cTheme.pillDot,
                          }}
                        />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Realistic Contact & Live Auto Status Row */}
            <div className="flex items-center justify-between gap-2 px-1 pt-0.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative shrink-0">
                  <div
                    className={`w-9 h-9 rounded-full bg-gradient-to-br ${
                      AVATAR_GRADIENTS[activeChannel] || AVATAR_GRADIENTS.whatsapp
                    } text-white font-display text-xs font-bold flex items-center justify-center shadow-[0_4px_10px_rgba(11,15,12,0.18),inset_0_1px_1px_rgba(255,255,255,0.35)]`}
                  >
                    {script.customerInitial}
                  </div>
                  <span
                    className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-white"
                    style={{ backgroundColor: theme.pillDot }}
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1 text-[13px] font-semibold text-[#0B0F0C] leading-tight truncate">
                    <span className="truncate">{script.customerName}</span>
                    <SealCheck size={13} weight="fill" className="text-[#1A7A4A] shrink-0" />
                  </div>
                  <div className="font-mono-labels text-[9.5px] text-[#4E5851] uppercase truncate mt-0.5">
                    {script.contextPill}
                  </div>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EBF8EF] border border-[#1A7A4A]/20 shadow-[0_2px_6px_rgba(26,122,74,0.08)] font-mono-labels text-[10px] font-semibold text-[#1A7A4A] shrink-0">
                <span
                  className="w-1.5 h-1.5 rounded-full animate-pulse"
                  style={{ backgroundColor: theme.pillDot }}
                />
                Auto
              </span>
            </div>
          </div>

          {/* REALISTIC TEXTURED CONVERSATION CANVAS */}
          <div
            aria-hidden="true"
            className="relative flex-1 flex flex-col justify-between px-3.5 py-3 overflow-hidden transition-colors duration-300"
            style={{
              backgroundColor: surface.bg,
              backgroundImage: surface.pattern,
              backgroundSize: "18px 18px",
            }}
          >
            {/* Floating "Today · Encrypted" Chat Pill */}
            <div className="flex justify-center mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-white/85 backdrop-blur-xs border border-black/[0.05] shadow-[0_1px_3px_rgba(11,15,12,0.05)] font-mono-labels text-[9px] uppercase tracking-wider text-[#4E5851]">
                Today · {theme.name} Business
              </span>
            </div>

            <div className="flex-1 flex flex-col justify-end">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeChannel}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    shouldReduceMotion
                      ? undefined
                      : { opacity: 0, y: -10, transition: { duration: 0.22 } }
                  }
                  transition={{ duration: 0.26 }}
                  className="flex flex-col gap-2.5 w-full"
                >
                  {/* Msg 1: Customer Incoming 3D Bubble */}
                  {messagesToShow.length >= 1 && (
                    <motion.div
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex flex-col items-start max-w-[86%]"
                    >
                      <div className="relative bg-white text-[#0B0F0C] text-[12.5px] leading-snug px-3.5 py-2.5 rounded-2xl rounded-tl-xs border border-black/[0.05] shadow-[0_4px_12px_rgba(11,15,12,0.07),0_1px_2px_rgba(11,15,12,0.04)]">
                        <p>{script.messages[0].text}</p>
                        <span className="block text-right font-mono-labels text-[9px] text-[#4E5851]/80 mt-1">
                          {extractTime(script.messages[0].label)}
                        </span>
                      </div>
                    </motion.div>
                  )}

                  {showKasiTyping1 && (
                    <TypingBubble isKasi={true} activeChannel={activeChannel} />
                  )}

                  {/* Msg 2: Kasi Speed Chip + Authentic Channel Outgoing Bubble */}
                  {messagesToShow.length >= 2 && (
                    <motion.div
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex flex-col items-end self-end max-w-[89%]"
                    >
                      <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/92 backdrop-blur-xs border border-[#1A7A4A]/20 shadow-[0_2px_6px_rgba(11,15,12,0.06)] text-[9.5px] font-mono-labels font-semibold text-[#1A7A4A] mb-1">
                        <Check size={10} weight="bold" className="text-[#1A7A4A]" />
                        <span>
                          REPLIED IN{" "}
                          {shouldReduceMotion ? (
                            `${script.messages[1].replyTimeSec}S`
                          ) : (
                            <ReplyCounter seconds={script.messages[1].replyTimeSec || 3} />
                          )}
                        </span>
                      </div>
                      <div className="flex items-end gap-1.5 flex-row-reverse">
                        <div className="shrink-0 rounded-full shadow-[0_2px_6px_rgba(11,15,12,0.14)]">
                          <KasiLogo variant="avatar" size={20} />
                        </div>
                        <div
                          className={`text-[12.5px] leading-snug px-3.5 py-2.5 rounded-2xl rounded-tr-xs ${surface.outBubble1}`}
                        >
                          <p>{script.messages[1].text}</p>
                          <span className="flex items-center justify-end gap-1 font-mono-labels text-[9px] text-[#0B0F0C]/55 mt-1">
                            <span>{extractTime(script.messages[0].label)}</span>
                            <Checks size={12} weight="bold" className={surface.tickColor} />
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {showCustomerTyping2 && (
                    <TypingBubble isKasi={false} activeChannel={activeChannel} />
                  )}

                  {/* Msg 3: Customer Negotiation / Address */}
                  {messagesToShow.length >= 3 && (
                    <motion.div
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex flex-col items-start max-w-[86%]"
                    >
                      <div className="bg-white text-[#0B0F0C] text-[12.5px] leading-snug px-3.5 py-2.5 rounded-2xl rounded-tl-xs border border-black/[0.05] shadow-[0_4px_12px_rgba(11,15,12,0.07),0_1px_2px_rgba(11,15,12,0.04)]">
                        <p>{script.messages[2].text}</p>
                        <span className="block text-right font-mono-labels text-[9px] text-[#4E5851]/80 mt-1">
                          {extractTime(script.messages[2].label)}
                        </span>
                      </div>
                    </motion.div>
                  )}

                  {showKasiTyping2 && (
                    <TypingBubble isKasi={true} activeChannel={activeChannel} />
                  )}

                  {/* Msg 4: Kasi Final Close + Realistic Interactive Paystack Checkout Button */}
                  {messagesToShow.length >= 4 && (
                    <motion.div
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex flex-col items-end self-end max-w-[90%]"
                    >
                      <div className="bg-gradient-to-br from-[#13291D] via-[#0E1E15] to-[#09120D] text-white text-[12.5px] leading-snug p-3 rounded-2xl rounded-tr-xs shadow-[0_12px_26px_-8px_rgba(11,15,12,0.42),inset_0_1px_0_rgba(255,255,255,0.14)] border border-white/10 space-y-2">
                        <p>{script.messages[3].text}</p>

                        {/* Realistic Embedded Paystack Checkout Button Pill */}
                        <div className="rounded-xl bg-white/[0.1] border border-white/15 px-3 py-2 flex items-center justify-between gap-2 backdrop-blur-xs">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <LockKey size={13} weight="fill" className="text-[#DBF361] shrink-0" />
                            <span className="font-mono-labels text-[10px] text-white/90 truncate">
                              Paystack · {script.orderCard.amount}
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-[#DBF361] text-[#0B0F0C] font-mono-labels text-[9.5px] font-bold shrink-0">
                            Pay Now
                            <ArrowUpRight size={10} weight="bold" />
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-[9px] font-mono-labels text-white/60 pt-0.5">
                          <span>
                            KASI · {theme.name.toUpperCase()} ·{" "}
                            {shouldReduceMotion ? (
                              `${script.messages[3].replyTimeSec}S`
                            ) : (
                              <ReplyCounter seconds={script.messages[3].replyTimeSec || 2} />
                            )}
                          </span>
                          <Checks size={12} weight="bold" className="text-[#DBF361]" />
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* 3D Floating Verified Order Paid Card */}
                  {showOrderCard && (
                    <motion.div
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      className="mt-0.5 rounded-2xl bg-white/95 backdrop-blur-md p-3 flex items-center justify-between gap-2 border border-[#1A7A4A]/20 shadow-[0_10px_24px_-8px_rgba(11,15,12,0.16),inset_0_1px_0_rgba(255,255,255,0.9)]"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono-labels text-[9.5px] font-semibold text-[#1A7A4A] bg-[#EBF8EF] px-1.5 py-0.5 rounded">
                            {script.orderCard.orderNumber}
                          </span>
                          <span className="text-[12px] font-semibold text-[#0B0F0C] truncate">
                            {script.orderCard.title}
                          </span>
                        </div>
                        <p className="text-[10.5px] text-[#4E5851] truncate mt-0.5">
                          {script.orderCard.subtitle}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="font-mono-labels font-bold text-xs text-[#0B0F0C]">
                          {script.orderCard.amount}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-[#DBF361] text-[#0B0F0C] font-mono-labels text-[9.5px] font-bold shadow-[0_2px_6px_rgba(219,243,97,0.45)]">
                          {script.orderCard.stampText} ✓
                        </span>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Bottom iOS Home Indicator Strip */}
          <div aria-hidden="true" className="bg-white py-2 flex justify-center border-t border-black/[0.04] shrink-0">
            <div className="w-28 h-1 rounded-full bg-[#0B0F0C]/20" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChatStage;
