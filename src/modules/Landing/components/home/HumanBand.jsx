import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { HOME_COPY } from "../../../../content/home";
import { DesignedPlaceholder } from "../../../../components/common/DesignedPlaceholder";

const STORY_HEADLINES = [
  "How Lush Looks stopped losing midnight buyers on WhatsApp",
  "Negotiating gadget orders inside floor prices before buyers bounce",
  "Skincare consultations and bundle checkouts answered in seconds",
];

const AGENT_ROLES = [
  "Sales & Checkout",
  "Price Floor Engine",
  "Catalog & Payments",
];

export function HumanBand() {
  const copy = HOME_COPY["2.7"];
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-[1320px] mx-auto font-bloop">
      <div className="max-w-2xl mb-10 sm:mb-14">
        <p className="text-lg sm:text-[21px] text-[#0B0F0C]/85 font-normal leading-relaxed">
          Merchants told us what changed after they switched Kasi on across their WhatsApp and Instagram shops.
        </p>
      </div>

      {/* 3-Column Bloop-Style Merchant Story Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-7 sm:gap-8">
        {copy.testimonials.map((item, idx) => (
          <motion.article
            key={item.name}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.45,
              delay: shouldReduceMotion ? 0 : idx * 0.08,
            }}
            className="flex flex-col group"
          >
            <div className="w-full aspect-[16/11] rounded-[28px] overflow-hidden bg-[#ECEFE8] mb-5 relative">
              {item.image ? (
                <img
                  src={item.image}
                  alt={`${item.name} — ${item.business}, ${item.city}`}
                  loading="lazy"
                  className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                    if (e.currentTarget.nextElementSibling) {
                      e.currentTarget.nextElementSibling.style.display = "block";
                    }
                  }}
                />
              ) : null}
              <div
                style={{ display: item.image ? "none" : "block" }}
                className="w-full h-full"
              >
                <DesignedPlaceholder
                  aspect="16/11"
                  caption={`${item.name} — ${item.business}`}
                  className="w-full h-full"
                />
              </div>
            </div>

            <div className="text-xs text-[#4E5851] font-normal">
              {item.business} ({item.city}) · {AGENT_ROLES[idx]}
            </div>

            <h3 className="mt-2 font-display font-medium text-xl sm:text-[22px] text-[#0B0F0C] tracking-[-0.02em] leading-[1.22]">
              {STORY_HEADLINES[idx]}
            </h3>

            <p className="mt-2.5 text-sm text-[#4E5851] leading-relaxed">
              “{item.quote}” — <span className="text-[#0B0F0C] font-medium">{item.name}</span>
            </p>
          </motion.article>
        ))}
      </div>
    </section>
  );
}

export default HumanBand;
