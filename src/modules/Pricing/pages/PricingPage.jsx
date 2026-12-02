import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Check, ShieldCheck } from "@phosphor-icons/react";
import { NewNav } from "../../Landing/components/home/NewNav";
import { BloopFaqSection } from "../../Landing/components/home/BloopFaqSection";
import { GlobalFooter } from "../../../components/common/GlobalFooter";
import { PRICING_DATA } from "../../../content/pricing";
import { PlushSpotAvatar } from "../../../components/PlushSpotAvatar";

const TIER_STYLES = [
  {
    bg: "bg-white text-[#0B0F0C]",
    btn: "pill-btn-pale text-[#0B0F0C]",
    tagColor: "text-[#4E5851]",
    checkColor: "text-[#1A7A4A]",
  },
  {
    bg: "bg-[#E6F89C] text-[#0B0F0C]",
    btn: "pill-btn-dark text-white",
    tagColor: "text-[#0B0F0C]",
    checkColor: "text-[#0B0F0C]",
  },
  {
    bg: "bg-[#CCF4E8] text-[#0B0F0C]",
    btn: "pill-btn-dark text-white",
    tagColor: "text-[#0B0F0C]",
    checkColor: "text-[#1A7A4A]",
  },
];

export function PricingPage() {
  const [activeTab, setActiveTab] = useState("product");

  useEffect(() => {
    document.title = "Pricing | Kasi";
  }, []);

  const plans =
    activeTab === "product" ? PRICING_DATA.productPlans : PRICING_DATA.servicePlans;

  const formattedPricingFaqs = PRICING_DATA.faq.map((item) => ({
    q: item.q,
    checks: ["Checked Paystack settlement rails", "Verified billing policy"],
    a: item.a,
    sources: ["Source · Pricing & Billing"],
  }));

  return (
    <div className="min-h-screen bg-[#F4F6F1] text-[#0B0F0C] font-bloop selection:bg-[#DBF361] selection:text-[#0B0F0C] flex flex-col justify-between overflow-x-clip">
      <NewNav />

      <main className="flex-1 pt-32 sm:pt-40 pb-12">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header + Pill Segmented Switch */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10">
            <div className="max-w-2xl">
              <span className="font-mono-labels text-xs uppercase tracking-wider text-[#4E5851] block mb-3">
                Flat Monthly Plans · 14-Day Free Trial
              </span>
              <h1 className="font-display font-normal text-4xl sm:text-5xl lg:text-[56px] text-[#0B0F0C] tracking-[-0.035em] leading-[1.05]">
                {PRICING_DATA.heading}
              </h1>
              <p className="mt-4 text-base sm:text-lg text-[#4E5851] leading-relaxed">
                {PRICING_DATA.sub}
              </p>
            </div>

            <div className="inline-flex items-center p-1.5 rounded-full bg-[#ECEFE8] self-start lg:self-auto shrink-0">
              {PRICING_DATA.tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-6 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer ${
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

          {/* 3-Column Bloop Pastel Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch mt-4">
            {plans.map((plan, idx) => {
              const style = TIER_STYLES[idx % TIER_STYLES.length];
              const isPopular = plan.isPopular;

              return (
                <div
                  key={plan.id}
                  className={`rounded-[36px] p-8 sm:p-9 flex flex-col justify-between relative overflow-hidden shadow-[0_12px_36px_-16px_rgba(11,15,12,0.06)] ${style.bg}`}
                >
                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono-labels text-xs font-semibold tracking-wider uppercase ${style.tagColor}`}
                      >
                        {plan.name}
                      </span>

                      {isPopular && (
                        <span className="font-mono-labels text-[10px] font-semibold uppercase tracking-wider bg-[#0B0F0C] text-[#DBF361] px-3 py-1 rounded-full">
                          Most Popular
                        </span>
                      )}
                    </div>

                    <div className="mt-5 mb-7 flex items-baseline gap-1.5">
                      <span className="font-display font-normal text-4xl sm:text-[48px] tracking-[-0.035em]">
                        {plan.price}
                      </span>
                      <span className="text-sm text-[#0B0F0C]/60">
                        {plan.pricePeriod}
                      </span>
                    </div>

                    <Link
                      to="/signup"
                      className={`w-full py-3.5 rounded-full text-center font-medium text-sm transition-all block mb-8 ${style.btn}`}
                    >
                      Start 14-day free trial
                    </Link>

                    <div className="space-y-3 pt-6 border-t border-[#0B0F0C]/10">
                      {plan.features.map((feature, fIdx) => (
                        <div
                          key={fIdx}
                          className="flex items-start gap-2.5 text-xs sm:text-[13.5px] leading-relaxed"
                        >
                          <Check
                            size={15}
                            weight="bold"
                            className={`shrink-0 mt-0.5 ${style.checkColor}`}
                          />
                          <span className="text-[#0B0F0C]/82">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {isPopular && (
                    <div className="hidden xl:block absolute -bottom-3 right-2 opacity-95 pointer-events-none">
                      <PlushSpotAvatar
                        preset="cta-crown"
                        size={96}
                        interactive={false}
                        label="Growth plan assistant"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Settlement Card */}
          <div className="mt-10 p-7 sm:p-9 rounded-[34px] bg-white shadow-[0_8px_28px_-14px_rgba(11,15,12,0.05)] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-11 h-11 rounded-full bg-[#CCF4E8] flex items-center justify-center shrink-0">
                <ShieldCheck size={22} weight="fill" className="text-[#1A7A4A]" />
              </div>
              <div>
                <h2 className="font-display font-medium text-lg sm:text-xl text-[#0B0F0C]">
                  Direct Paystack bank settlements · 2% transaction processing
                </h2>
                <p className="text-sm text-[#4E5851] mt-0.5">
                  Buyer payments settle straight to your linked Nigerian bank account via Paystack subaccount split.
                </p>
              </div>
            </div>

            <Link to="/signup" className="pill-btn-dark px-7 py-3.5 text-sm shrink-0">
              Create your store
            </Link>
          </div>
        </div>

        {/* Interactive Chat FAQ */}
        <BloopFaqSection customFaqs={formattedPricingFaqs} />
      </main>

      <GlobalFooter />
    </div>
  );
}

export default PricingPage;
