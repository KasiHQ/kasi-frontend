import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Mascot } from "../../../../components/Mascot";
import { PlushSpotAvatar } from "../../../../components/PlushSpotAvatar";

const FLOATING_ACTIVITY_CHIPS = [
  {
    label: "Asked owner first",
    bg: "bg-white text-[#0B0F0C]",
    dot: "bg-[#0B0F0C]/40",
    ashTint: "#8D968F",
    laneX: -96,
    burstY: -286,
    delay: 0,
    staticPos: "top-[12%] left-[18%]",
  },
  {
    label: "Delivery pin checked",
    bg: "bg-[#F8C6B0] text-[#0B0F0C]",
    dot: "bg-[#0B0F0C]",
    ashTint: "#DF9270",
    laneX: 92,
    burstY: -268,
    delay: 1.05,
    staticPos: "top-[18%] right-[12%]",
  },
  {
    label: "Saved VIP buyer",
    bg: "bg-[#7CE4CC] text-[#0B0F0C]",
    dot: "bg-[#0B0F0C]",
    ashTint: "#46BFA3",
    laneX: -108,
    burstY: -248,
    delay: 2.1,
    staticPos: "top-[32%] left-[12%]",
  },
  {
    label: "Price agreed · ₦17,000",
    bg: "bg-[#DBF361] text-[#0B0F0C]",
    dot: "bg-[#0B0F0C]",
    ashTint: "#B3CE32",
    laneX: 38,
    burstY: -296,
    delay: 3.15,
    staticPos: "top-[36%] right-[22%]",
  },
  {
    label: "Paystack verified",
    bg: "bg-[#DBF361] text-[#0B0F0C]",
    dot: "bg-[#0B0F0C]",
    ashTint: "#B3CE32",
    laneX: 102,
    burstY: -254,
    delay: 4.2,
    staticPos: "top-[50%] right-[14%]",
  },
  {
    label: "Order packed & pinged",
    bg: "bg-[#7CE4CC] text-[#0B0F0C]",
    dot: "bg-[#0B0F0C]",
    ashTint: "#46BFA3",
    laneX: -54,
    burstY: -278,
    delay: 5.25,
    staticPos: "top-[54%] left-[16%]",
  },
];

// Deterministic ash/spark scatter vectors when each bubble bursts near the top
const ASH_PARTICLES = [
  { dx: -38, dy: -24, size: 5, dark: true },
  { dx: -22, dy: -36, size: 4, dark: false },
  { dx: -8, dy: -28, size: 3.5, dark: true },
  { dx: 12, dy: -38, size: 5, dark: false },
  { dx: 28, dy: -26, size: 4, dark: true },
  { dx: 42, dy: -14, size: 3.5, dark: false },
  { dx: -30, dy: -8, size: 4, dark: false },
  { dx: 22, dy: -6, size: 3.5, dark: true },
  { dx: 0, dy: -44, size: 3, dark: true },
];

const CYCLE_SECONDS = 6.3;

function BubbleBurstChip({ chip }) {
  const midX = chip.laneX * 0.55;
  const peakX = chip.laneX;
  const endX = chip.laneX * 0.9;

  return (
    <div className="absolute bottom-[96px] left-1/2 -translate-x-1/2 pointer-events-none">
      {/* Rising Bubble Pill that springs from behind the mascot, floats up, and disintegrates */}
      <motion.div
        initial={{ opacity: 0, scale: 0.28, x: 0, y: 18 }}
        animate={{
          x: [0, midX, peakX, endX, endX],
          y: [18, -58, chip.burstY * 0.72, chip.burstY, chip.burstY - 16],
          scale: [0.28, 1.06, 1, 1.12, 0.82],
          opacity: [0, 1, 1, 0, 0],
          filter: [
            "blur(2px)",
            "blur(0px)",
            "blur(0px)",
            "blur(6px)",
            "blur(10px)",
          ],
        }}
        transition={{
          duration: CYCLE_SECONDS,
          times: [0, 0.14, 0.68, 0.81, 1],
          ease: ["backOut", "easeOut", "easeIn", "linear"],
          repeat: Infinity,
          delay: chip.delay,
        }}
        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium whitespace-nowrap shadow-[0_8px_22px_rgba(11,15,12,0.08)] will-change-transform ${chip.bg}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${chip.dot}`} />
        <span>{chip.label}</span>
      </motion.div>

      {/* Ash / Ember Flecks bursting outward right as the bubble pops at the top */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2"
        style={{
          transform: `translate(${endX}px, ${chip.burstY}px)`,
        }}
      >
        {ASH_PARTICLES.map((p, idx) => (
          <motion.span
            key={idx}
            initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
            animate={{
              opacity: [0, 0, 0.9, 0.55, 0],
              scale: [0, 0, 1.2, 0.75, 0.1],
              x: [0, 0, p.dx * 0.55, p.dx, p.dx * 1.18],
              y: [0, 0, p.dy * 0.55, p.dy, p.dy - 14],
              rotate: [0, 0, 45, 110, 160],
            }}
            transition={{
              duration: CYCLE_SECONDS,
              times: [0, 0.73, 0.79, 0.88, 0.97],
              ease: "easeOut",
              repeat: Infinity,
              delay: chip.delay,
            }}
            className="absolute rounded-full block will-change-transform"
            style={{
              width: p.size,
              height: p.size,
              backgroundColor: p.dark ? "#464F49" : chip.ashTint,
            }}
          />
        ))}
      </div>
    </div>
  );
}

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
        {/* Left: Mascot Activity Stage with Rising Bubble-to-Ash Event Chips */}
        <div className="lg:col-span-6 flex flex-col">
          <div
            data-testid="activity-bubble-stage"
            className="relative flex-1 min-h-[440px] sm:min-h-[500px] rounded-[36px] bg-[#ECEFE8]/85 p-6 sm:p-8 flex flex-col justify-end items-center overflow-hidden"
          >
            {/* Soft top fade so bursting ash particles dissolve seamlessly into the ceiling */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#ECEFE8] to-transparent z-20 pointer-events-none"
            />

            {/* Z-10 Behind Mascot: Continuous Stream of Event Bubbles Springing Up & Bursting */}
            <div className="absolute inset-0 z-10 pointer-events-none">
              {shouldReduceMotion
                ? FLOATING_ACTIVITY_CHIPS.map((chip) => (
                    <div
                      key={chip.label}
                      className={`absolute ${chip.staticPos} inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium shadow-[0_6px_18px_rgba(11,15,12,0.06)] ${chip.bg}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${chip.dot}`} />
                      <span>{chip.label}</span>
                    </div>
                  ))
                : FLOATING_ACTIVITY_CHIPS.map((chip) => (
                    <BubbleBurstChip key={chip.label} chip={chip} />
                  ))}
            </div>

            {/* Z-20 Foreground: Mascot Standing at Base (bubbles spring out from right behind it) */}
            <div className="relative z-20 translate-y-2">
              <Mascot pose="idle" size={184} alt="Kasi mascot logging store events" />
            </div>
          </div>

          {/* Specialist Agent Roster Legend */}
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
