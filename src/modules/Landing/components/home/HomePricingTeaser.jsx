import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check } from "@phosphor-icons/react";
import { PRICING_DATA } from "../../../../content/pricing";

const TIER_STYLES = [
  {
    bg: "bg-white text-[#0B0F0C] ring-1 ring-[#0B0F0C]/[0.06]",
    tagColor: "text-[#4E5851]",
    checkColor: "text-[#1A7A4A]",
    summary: "For solo shops automating everyday WhatsApp orders & payments.",
  },
  {
    bg: "bg-[#E6F89C] text-[#0B0F0C] ring-1 ring-[#0B0F0C]/[0.08]",
    tagColor: "text-[#0B0F0C]",
    checkColor: "text-[#0B0F0C]",
    summary: "For busy multi-channel brands selling across WhatsApp & Instagram.",
  },
  {
    bg: "bg-[#CCF4E8] text-[#0B0F0C] ring-1 ring-[#0B0F0C]/[0.06]",
    tagColor: "text-[#0B0F0C]",
    checkColor: "text-[#1A7A4A]",
    summary: "For high-volume teams with CRM intelligence & proactive re-engagement.",
  },
];

export function HomePricingTeaser() {
  const [activeTab, setActiveTab] = useState("product");
  const shouldReduceMotion = useReducedMotion();

  const plans =
    activeTab === "product" ? PRICING_DATA.productPlans : PRICING_DATA.servicePlans;

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-[1320px] mx-auto font-bloop">
      {/* Header + Product/Service Toggle */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
        <div className="max-w-xl">
          <span className="font-mono-labels text-xs uppercase tracking-wider text-[#4E5851] block mb-2.5">
            Flat Monthly Plans · 14-Day Free Trial
          </span>
          <h2 className="font-display font-normal text-3xl sm:text-4xl lg:text-[44px] text-[#0B0F0C] tracking-[-0.032em] leading-[1.08]">
            {PRICING_DATA.heading}
          </h2>
          <p className="mt-3 text-base sm:text-[17px] text-[#4E5851] leading-relaxed">
            {PRICING_DATA.sub}
          </p>
        </div>

        <div className="inline-flex items-center p-1.5 rounded-full bg-[#ECEFE8] self-start lg:self-auto shrink-0">
          {PRICING_DATA.tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                activeTab === tab.id
                  ? "bg-[#0B0F0C] text-white shadow-xs"
                  : "text-[#4E5851] hover:text-[#0B0F0C]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Concise 3-Column Short Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 items-stretch">
        {plans.map((plan, idx) => {
          const style = TIER_STYLES[idx % TIER_STYLES.length];
          const shortFeatures = plan.features.slice(0, 3);

          return (
            <motion.div
              key={plan.id}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.45,
                delay: shouldReduceMotion ? 0 : idx * 0.07,
              }}
              className={`rounded-[32px] p-7 sm:p-8 flex flex-col justify-between shadow-[0_14px_36px_-18px_rgba(11,15,12,0.08)] ${style.bg}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono-labels text-xs font-semibold tracking-wider uppercase ${style.tagColor}`}
                  >
                    {plan.name}
                  </span>

                  {plan.isPopular && (
                    <span className="font-mono-labels text-[10px] font-semibold uppercase tracking-wider bg-[#0B0F0C] text-[#DBF361] px-3 py-1 rounded-full">
                      Most Popular
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="font-display font-normal text-4xl sm:text-[44px] tracking-[-0.035em]">
                    {plan.price}
                  </span>
                  <span className="text-sm text-[#0B0F0C]/60">{plan.pricePeriod}</span>
                </div>

                <p className="mt-2.5 text-xs sm:text-[13px] text-[#0B0F0C]/70 leading-relaxed">
                  {style.summary}
                </p>

                <div className="mt-5 pt-5 border-t border-[#0B0F0C]/10 space-y-2.5">
                  {shortFeatures.map((feature, fIdx) => (
                    <div
                      key={fIdx}
                      className="flex items-start gap-2.5 text-xs sm:text-[13px] leading-snug"
                    >
                      <Check
                        size={14}
                        weight="bold"
                        className={`shrink-0 mt-0.5 ${style.checkColor}`}
                      />
                      <span className="text-[#0B0F0C]/85">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Bottom Middle "Know more" CTA */}
      <div className="mt-10 sm:mt-12 flex justify-center">
        <Link
          to="/pricing"
          className="pill-btn-dark px-8 py-3.5 text-sm inline-flex items-center gap-2 group"
        >
          <span>Know more</span>
          <ArrowRight
            size={14}
            weight="bold"
            className="transition-transform group-hover:translate-x-1"
          />
        </Link>
      </div>
    </section>
  );
}

export default HomePricingTeaser;
