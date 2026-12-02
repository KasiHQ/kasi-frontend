import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Mascot } from "../../../../components/Mascot";
import { PlushSpotAvatar } from "../../../../components/PlushSpotAvatar";

const FLOATING_ACTIVITY_CHIPS = [
  {
    label: "Asked owner first",
    bg: "bg-white text-[#0B0F0C]",
    dot: "bg-[#0B0F0C]/35",
    pos: "top-[10%] left-[26%]",
    delay: 0,
  },
  {
    label: "Delivery pin checked",
    bg: "bg-[#F8C6B0] text-[#0B0F0C]",
    dot: "bg-[#0B0F0C]",
    pos: "top-[18%] right-[12%]",
    delay: 0.4,
  },
  {
    label: "Saved VIP buyer",
    bg: "bg-[#7CE4CC] text-[#0B0F0C]",
    dot: "bg-[#0B0F0C]",
    pos: "top-[31%] left-[12%]",
    delay: 0.8,
  },
  {
    label: "Price agreed · ₦17,000",
    bg: "bg-[#DBF361] text-[#0B0F0C]",
    dot: "bg-[#0B0F0C]",
    pos: "top-[36%] left-[28%]",
    delay: 1.2,
  },
  {
    label: "Paystack verified",
    bg: "bg-[#DBF361] text-[#0B0F0C]",
    dot: "bg-[#0B0F0C]",
    pos: "top-[49%] right-[18%]",
    delay: 1.6,
  },
  {
    label: "Order packed & pinged",
    bg: "bg-[#7CE4CC] text-[#0B0F0C]",
    dot: "bg-[#0B0F0C]",
    pos: "top-[61%] left-[18%]",
    delay: 2.0,
  },
];

function CountUpNumber({ target, prefix = "", suffix = "" }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });
  const shouldReduceMotion = useReducedMotion();
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion || !isInView) return;

    const duration = 900;
    const start = performance.now();
    let rafId;

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, target, shouldReduceMotion]);

  const displayValue = shouldReduceMotion ? target : value;

  return (
    <span ref={ref}>
      {prefix}
      {displayValue.toLocaleString()}
      {suffix}
    </span>
  );
}

export function ActivityStatsSection() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-[1320px] mx-auto font-bloop">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Mascot Activity Stage with Colour-Coded Floating Chips */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="relative flex-1 min-h-[430px] sm:min-h-[490px] rounded-[36px] bg-[#ECEFE8]/85 p-6 sm:p-8 flex flex-col justify-end items-center overflow-hidden">
            {/* Soft top-down fade */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#ECEFE8] to-transparent z-10 pointer-events-none"
            />

            {/* Floating Colour-Coded Event Chips */}
            <div className="absolute inset-0 pointer-events-none">
              {FLOATING_ACTIVITY_CHIPS.map((chip) => (
                <motion.div
                  key={chip.label}
                  animate={
                    shouldReduceMotion
                      ? { y: 0 }
                      : { y: [0, -8, 0] }
                  }
                  transition={{
                    duration: 4.4,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: chip.delay,
                  }}
                  className={`absolute ${chip.pos} inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium shadow-[0_6px_18px_rgba(11,15,12,0.06)] ${chip.bg}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${chip.dot}`} />
                  <span>{chip.label}</span>
                </motion.div>
              ))}
            </div>

            {/* Mascot Standing at Base */}
            <div className="relative z-20 translate-y-3">
              <Mascot pose="idle" size={184} alt="Kasi mascot logging store events" />
            </div>
          </div>

          {/* Specialist Agent Roster Legend (max 3 lazy offscreen-pausing plush avatars) */}
          <div className="mt-4 px-2 flex flex-wrap items-center gap-3 sm:gap-4 text-xs text-[#4E5851]">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white shadow-[0_2px_8px_rgba(11,15,12,0.04)]">
              <PlushSpotAvatar preset="sales" size={26} label="Sales specialist avatar" />
              Sales &amp; Payment
            </span>
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white shadow-[0_2px_8px_rgba(11,15,12,0.04)]">
              <PlushSpotAvatar preset="fulfilment" size={26} label="Fulfilment specialist avatar" />
              Fulfilment &amp; CRM
            </span>
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white shadow-[0_2px_8px_rgba(11,15,12,0.04)]">
              <PlushSpotAvatar preset="crm" size={26} label="Delivery specialist avatar" />
              Delivery Pin
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-white border border-[#0B0F0C]/15" />
              Owner Control
            </span>
          </div>
        </div>

        {/* Right: 3 Stacked Pastel Cards with Real Existing Kasi Product Numbers */}
        <div className="lg:col-span-6 flex flex-col gap-5 justify-between">
          <div className="rounded-[32px] bg-[#E6F89C] p-8 sm:p-10 flex-1 flex flex-col justify-center">
            <div className="font-display font-normal text-4xl sm:text-[52px] text-[#0B0F0C] tracking-[-0.035em] leading-none">
              <CountUpNumber target={3} suffix=" sec" />
            </div>
            <p className="mt-3 text-sm sm:text-[15.5px] text-[#0B0F0C]/75">
              replies day or night on WhatsApp, Instagram and Telegram
            </p>
          </div>

          <div className="rounded-[32px] bg-[#CCF4E8] p-8 sm:p-10 flex-1 flex flex-col justify-center">
            <div className="font-display font-normal text-4xl sm:text-[52px] text-[#0B0F0C] tracking-[-0.035em] leading-none">
              <CountUpNumber target={4} suffix=" channels" />
            </div>
            <p className="mt-3 text-sm sm:text-[15.5px] text-[#0B0F0C]/75">
              connected to one shared product catalog and live inbox
            </p>
          </div>

          <div className="rounded-[32px] bg-[#FDE1D3] p-8 sm:p-10 flex-1 flex flex-col justify-center">
            <div className="font-display font-normal text-4xl sm:text-[52px] text-[#0B0F0C] tracking-[-0.035em] leading-none">
              <CountUpNumber target={14} suffix=" days" />
            </div>
            <p className="mt-3 text-sm sm:text-[15.5px] text-[#0B0F0C]/75">
              free trial on flat monthly plans starting from ₦15,000/month
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ActivityStatsSection;
