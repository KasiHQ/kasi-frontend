import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Check } from "@phosphor-icons/react";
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

function TypingBubble({ isKasi }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.2 }}
      className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-full ${
        isKasi
          ? "self-end bg-[#0B0F0C] text-white"
          : "self-start bg-[#F1F3EE] text-[#0B0F0C]"
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full animate-bounce [animation-delay:-0.3s] ${
          isKasi ? "bg-[#DBF361]" : "bg-[#0B0F0C]/40"
        }`}
      />
      <span
        className={`w-1.5 h-1.5 rounded-full animate-bounce [animation-delay:-0.15s] ${
          isKasi ? "bg-[#DBF361]" : "bg-[#0B0F0C]/40"
        }`}
      />
      <span
        className={`w-1.5 h-1.5 rounded-full animate-bounce ${
          isKasi ? "bg-[#DBF361]" : "bg-[#0B0F0C]/40"
        }`}
      />
    </motion.div>
  );
}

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

  const [isHovered, setIsHovered] = useState(false);
  // Start with first buyer + Kasi reply visible immediately on load so the phone screen feels alive right away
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
      className="relative w-full max-w-[368px] select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
    >
      <div className="sr-only" aria-live="polite">
        Example exchange on {theme.name}: Customer asks about availability; Kasi replies
        and confirms payment and delivery automatically.
      </div>

      {/* Tall Phone-Proportioned Messaging Card (buttons stay exposed to AT, only visual transcript is aria-hidden) */}
      <div
        className={`rounded-[36px] bg-white p-4 sm:p-5 shadow-[0_28px_70px_-16px_rgba(11,15,12,0.14)] ring-1 ring-[#0B0F0C]/[0.05] flex flex-col justify-between ${
          compact ? "min-h-[485px] sm:min-h-[525px]" : "min-h-[500px] sm:min-h-[540px]"
        }`}
      >
        {/* Top Phone Header: Channel Tabs + Active Buyer Thread Bar */}
        <div className="space-y-3 pb-3.5 border-b border-[#0B0F0C]/[0.06]">
          {/* Channel Switcher Segmented Bar */}
          <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-[#F4F6F1]">
            {CHANNEL_SEQUENCE.map((cId) => {
              const cTheme = CHANNEL_THEMES[cId];
              const isActive = cId === activeChannel;
              return (
                <button
                  key={cId}
                  type="button"
                  onClick={() => onChannelChange(cId)}
                  aria-label={`Switch demo to ${cTheme.name}`}
                  className={`relative flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                    isActive
                      ? "bg-white text-[#0B0F0C] shadow-2xs"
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

          {/* Contact & Channel Status Row */}
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#ECEFE8] text-[#0B0F0C] font-mono-labels text-xs font-semibold flex items-center justify-center shrink-0">
                {script.customerInitial}
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-[#0B0F0C] leading-tight truncate">
                  {script.customerName}
                </div>
                <div className="font-mono-labels text-[10px] text-[#4E5851] uppercase truncate">
                  {script.contextPill}
                </div>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F4F6F1] font-mono-labels text-[10px] text-[#1A7A4A] shrink-0">
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: theme.pillDot }}
              />
              Auto
            </span>
          </div>
        </div>

        {/* Tall Conversation Stream */}
        <div aria-hidden="true" className="flex-1 flex flex-col justify-end pt-4 overflow-hidden">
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
              className="flex flex-col gap-3 w-full"
            >
              {/* Msg 1: Customer */}
              {messagesToShow.length >= 1 && (
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-start max-w-[86%]"
                >
                  <div className="bg-[#F2F4EF] text-[#0B0F0C] text-[13px] leading-snug px-3.5 py-2.5 rounded-[20px] rounded-bl-xs">
                    {script.messages[0].text}
                  </div>
                  <span className="font-mono-labels text-[9.5px] text-[#4E5851] mt-1 pl-1 uppercase">
                    {script.messages[0].label}
                  </span>
                </motion.div>
              )}

              {showKasiTyping1 && <TypingBubble isKasi={true} />}

              {/* Msg 2: Kasi Speed Chip + Reply */}
              {messagesToShow.length >= 2 && (
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-end self-end max-w-[88%]"
                >
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F4F6F1] text-[10px] font-mono-labels text-[#4E5851] mb-1">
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
                    <KasiLogo variant="avatar" size={20} />
                    <div className="bg-[#ECEFE8] text-[#0B0F0C] text-[13px] leading-snug px-3.5 py-2.5 rounded-[20px] rounded-br-xs">
                      {script.messages[1].text}
                    </div>
                  </div>
                </motion.div>
              )}

              {showCustomerTyping2 && <TypingBubble isKasi={false} />}

              {/* Msg 3: Customer Negotiation / Address */}
              {messagesToShow.length >= 3 && (
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-start max-w-[86%]"
                >
                  <div className="bg-[#F2F4EF] text-[#0B0F0C] text-[13px] leading-snug px-3.5 py-2.5 rounded-[20px] rounded-bl-xs">
                    {script.messages[2].text}
                  </div>
                  <span className="font-mono-labels text-[9.5px] text-[#4E5851] mt-1 pl-1 uppercase">
                    {script.messages[2].label}
                  </span>
                </motion.div>
              )}

              {showKasiTyping2 && <TypingBubble isKasi={true} />}

              {/* Msg 4: Kasi Final Close */}
              {messagesToShow.length >= 4 && (
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-end self-end max-w-[88%]"
                >
                  <div className="bg-[#0B0F0C] text-white text-[13px] leading-snug px-3.5 py-2.5 rounded-[20px] rounded-br-xs">
                    {script.messages[3].text}
                  </div>
                  <span className="font-mono-labels text-[9.5px] text-[#4E5851] mt-1 pr-1 uppercase">
                    KASI · {theme.name.toUpperCase()} ·{" "}
                    {shouldReduceMotion ? (
                      `${script.messages[3].replyTimeSec}S`
                    ) : (
                      <ReplyCounter seconds={script.messages[3].replyTimeSec || 2} />
                    )}
                  </span>
                </motion.div>
              )}

              {/* Order Paid Card */}
              {showOrderCard && (
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className="mt-1 rounded-[22px] bg-[#F4F6F1] p-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono-labels text-[10px] text-[#4E5851]">
                        {script.orderCard.orderNumber}
                      </span>
                      <span className="text-[12px] font-semibold text-[#0B0F0C] truncate">
                        {script.orderCard.title}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#4E5851] truncate mt-0.5">
                      {script.orderCard.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono-labels font-semibold text-xs text-[#0B0F0C]">
                      {script.orderCard.amount}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#DBF361] text-[#0B0F0C] font-mono-labels text-[10px] font-semibold">
                      {script.orderCard.stampText}
                    </span>
                  </div>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default ChatStage;
