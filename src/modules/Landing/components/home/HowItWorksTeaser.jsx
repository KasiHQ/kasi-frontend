import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowRight, Check } from "@phosphor-icons/react";
import { HOME_COPY } from "../../../../content/home";
import { Mascot } from "../../../../components/Mascot";

const STEP_DETAILS = [
  {
    eyebrow: "Step 1 of 4",
    shortMeta: "Sign in to your channels",
    panelBg: "bg-[#CCF4E8]",
    mascotPose: "wave",
    cardTitle: "Channels · Connected",
    rows: [
      { text: "WhatsApp Business Cloud API linked", highlight: false },
      { text: "Instagram Direct & Messenger synced", highlight: false },
      { text: "Shared inventory counter active", highlight: true },
    ],
  },
  {
    eyebrow: "Step 2 of 4",
    shortMeta: "Your limits, on one page",
    panelBg: "bg-[#CCF4E8]",
    mascotPose: "thinking",
    cardTitle: "Rules · Sales Engine",
    rows: [
      { text: "Ankara two-piece · Quote ₦18,500", highlight: false },
      { text: "Negotiation floor · Never cross ₦16,500", highlight: false },
      { text: "Outside delivery radius? Flag owner", highlight: true },
    ],
  },
  {
    eyebrow: "Step 3 of 4",
    shortMeta: "Replies in seconds",
    panelBg: "bg-[#E6F89C]",
    mascotPose: "happy",
    cardTitle: "Checkout · Paystack Rail",
    rows: [
      { text: "Buyer asks size & delivery to Lekki", highlight: false },
      { text: "Road distance calculated & Paystack sent", highlight: false },
      { text: "Webhook verified · Order #8291 PAID", highlight: true },
    ],
  },
  {
    eyebrow: "Step 4 of 4",
    shortMeta: "You prepare & hand off",
    panelBg: "bg-[#FDE1D3]",
    mascotPose: "happy",
    cardTitle: "Queue · Fulfilment Center",
    rows: [
      { text: "Paid order lands in your packing list", highlight: false },
      { text: "Tap Prepared → WhatsApp ping sent", highlight: false },
      { text: "Handed to rider · Buyer updated", highlight: true },
    ],
  },
];

export function HowItWorksTeaser({ showCta = true }) {
  const copy = HOME_COPY["2.6"];
  const shouldReduceMotion = useReducedMotion();
  const [activeStep, setActiveStep] = useState(1);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (shouldReduceMotion || paused) return;
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % copy.steps.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [shouldReduceMotion, paused, copy.steps.length]);

  const currentStep = copy.steps[activeStep];
  const detail = STEP_DETAILS[activeStep];

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-[1320px] mx-auto font-bloop"
    >
      {/* Header */}
      <div className="max-w-2xl mb-14 sm:mb-16">
        <h2 className="font-display font-normal text-3xl sm:text-4xl lg:text-[48px] text-[#0B0F0C] tracking-[-0.032em] leading-[1.06]">
          {copy.heading}
        </h2>
        <p className="mt-3.5 text-base sm:text-[17px] text-[#4E5851] leading-relaxed">
          {copy.sub} Tap a step to see what happens in it.
        </p>
      </div>

      {/* Horizontal 4-Node Stepper (Bloop Signature) */}
      <div className="relative max-w-[1040px] mx-auto mb-12 sm:mb-14">
        {/* Background Track Line (Desktop) */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute top-[14px] left-[12.5%] right-[12.5%] h-[3px] bg-[#DCE1D8] rounded-full"
        >
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[#DBF361] to-[#8CE8C8]"
            animate={{
              width: `${(activeStep / (copy.steps.length - 1)) * 100}%`,
            }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-4 relative z-10">
          {copy.steps.map((step, index) => {
            const isCompleted = index < activeStep;
            const isActive = index === activeStep;

            return (
              <button
                key={step.step}
                type="button"
                onClick={() => setActiveStep(index)}
                className="flex flex-col items-center text-center group cursor-pointer focus-visible:outline-none"
              >
                {/* Node Circle */}
                <div className="relative flex items-center justify-center h-8 mb-3.5">
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute w-9 h-9 rounded-full bg-[#DBF361]/45 animate-pulse"
                    />
                  )}
                  <span
                    className={`relative w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                      isCompleted
                        ? "bg-[#0B0F0C] text-[#DBF361]"
                        : isActive
                        ? "bg-[#DBF361] ring-4 ring-[#DBF361]/35 scale-110"
                        : "bg-[#DCE1D8] group-hover:bg-[#C8D0C3]"
                    }`}
                  >
                    {isCompleted && <Check size={12} weight="bold" />}
                  </span>
                </div>

                <span
                  className={`font-display text-lg sm:text-xl tracking-tight transition-colors ${
                    isActive || isCompleted
                      ? "font-medium text-[#0B0F0C]"
                      : "font-normal text-[#0B0F0C]/65 group-hover:text-[#0B0F0C]"
                  }`}
                >
                  {step.title}
                </span>
                <span className="mt-1 text-xs text-[#4E5851] max-w-[160px]">
                  {STEP_DETAILS[index].shortMeta}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Rounded White Step Detail Panel Below */}
      <div className="rounded-[36px] sm:rounded-[40px] bg-white p-6 sm:p-10 lg:p-12 shadow-[0_16px_48px_-16px_rgba(11,15,12,0.06)]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeStep}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
          >
            {/* Left Copy */}
            <div className="lg:col-span-5 flex flex-col justify-center">
              <span className="font-mono-labels text-xs text-[#4E5851] mb-3">
                {detail.eyebrow}
              </span>

              <h3 className="font-display font-medium text-2xl sm:text-[32px] text-[#0B0F0C] tracking-[-0.025em] leading-[1.12]">
                {currentStep.title}
              </h3>

              <p className="mt-3.5 text-[15.5px] sm:text-base text-[#4E5851] leading-relaxed">
                {currentStep.desc}
              </p>

              {showCta && (
                <div className="mt-8">
                  <Link
                    to={copy.href}
                    className="pill-btn-pale px-6 py-3 text-sm inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A]"
                  >
                    <span>{copy.button.replace("→", "").trim()}</span>
                    <ArrowRight size={14} weight="bold" />
                  </Link>
                </div>
              )}
            </div>

            {/* Right Pastel Stage + Preview Card + Mascot */}
            <div className="lg:col-span-7">
              <div
                className={`relative rounded-[28px] sm:rounded-[32px] ${detail.panelBg} p-6 sm:p-8 min-h-[270px] flex items-center justify-between gap-4 overflow-hidden`}
              >
                <div className="bg-white rounded-[24px] p-5 sm:p-6 shadow-[0_10px_30px_rgba(11,15,12,0.05)] flex-1 max-w-[430px] z-10">
                  <span className="font-mono-labels text-[11px] text-[#4E5851] block mb-3.5">
                    {detail.cardTitle}
                  </span>
                  <div className="space-y-2.5">
                    {detail.rows.map((row) => (
                      <div
                        key={row.text}
                        className={`px-4 py-3 rounded-[14px] text-xs sm:text-[13.5px] font-medium ${
                          row.highlight
                            ? "bg-[#E6F89C] text-[#0B0F0C]"
                            : "bg-[#F4F6F1] text-[#0B0F0C]/85"
                        }`}
                      >
                        {row.text}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="hidden sm:flex items-end justify-center shrink-0 self-end -mb-4">
                  <Mascot
                    pose={detail.mascotPose}
                    size={136}
                    showShadow={false}
                    alt="Kasi mascot"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

export default HowItWorksTeaser;
