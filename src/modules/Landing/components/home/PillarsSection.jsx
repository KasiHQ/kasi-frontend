import React from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check } from "@phosphor-icons/react";
import { HOME_COPY } from "../../../../content/home";
import { Mascot } from "../../../../components/Mascot";

const CARD_CONFIGS = [
  {
    bgClass: "bg-[#E6F89C]",
    pose: "headset",
    proofNumber: "3s",
    proofSub: "reply speed day or night, inside your price floor",
  },
  {
    bgClass: "bg-[#CCF4E8]",
    pose: "holding-box",
    proofNumber: "4 steps",
    proofSub: "from paid to delivered in one list",
  },
  {
    bgClass: "bg-[#FDE1D3]",
    pose: "holding-card",
    proofNumber: "100%",
    proofSub: "of buyer chats saved to your customer list",
  },
];

export function PillarsSection() {
  const copy = HOME_COPY["2.3"];
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-[1320px] mx-auto font-bloop">
      <div className="max-w-2xl mb-10 sm:mb-14">
        <h2 className="font-display font-normal text-3xl sm:text-4xl lg:text-[46px] text-[#0B0F0C] tracking-[-0.032em] leading-[1.08]">
          {copy.heading}
        </h2>
        <p className="mt-3 text-base sm:text-[17px] text-[#4E5851] leading-relaxed">
          {copy.sub}
        </p>
      </div>

      {/* Three Pastel Capability Cards (Bloop Signature Trio) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
        {copy.pillars.map((pillar, index) => {
          const cfg = CARD_CONFIGS[index];
          const verb = pillar.tag.replace("IT ", "").toLowerCase();
          const title = `It ${verb}`;

          return (
            <motion.article
              key={pillar.tag}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.5,
                delay: shouldReduceMotion ? 0 : index * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`relative rounded-[36px] ${cfg.bgClass} p-7 sm:p-9 min-h-[480px] sm:min-h-[520px] flex flex-col justify-between overflow-hidden group`}
            >
              <div className="relative z-10">
                <h3 className="font-display font-medium text-[28px] sm:text-[32px] text-[#0B0F0C] tracking-[-0.025em] leading-[1.12]">
                  {title}
                </h3>

                <p className="mt-3.5 text-[15px] sm:text-[16px] text-[#0B0F0C]/78 leading-relaxed max-w-[300px]">
                  {pillar.body}
                </p>

                {/* Real Kasi Proof Point */}
                <div className="mt-7">
                  <div className="font-display font-normal text-[38px] sm:text-[44px] text-[#0B0F0C] tracking-[-0.03em] leading-none">
                    {cfg.proofNumber}
                  </div>
                  <div className="mt-1.5 text-xs sm:text-[13px] text-[#0B0F0C]/65">
                    {cfg.proofSub}
                  </div>
                </div>

                {/* Middle Card Mini White Fulfilment Widget (mirrors Bloop's mini calendar card) */}
                {index === 1 && (
                  <div className="mt-6 rounded-[24px] bg-white p-4 shadow-[0_8px_24px_rgba(11,15,12,0.04)] max-w-[260px]">
                    <div className="grid grid-cols-4 gap-1.5 text-center font-mono-labels text-[10px] text-[#4E5851] mb-2">
                      <span>PAID</span>
                      <span>PACK</span>
                      <span>RIDE</span>
                      <span>DONE</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5 mb-3">
                      <div className="h-7 rounded-lg bg-[#ECEFE8] flex items-center justify-center text-[#0B0F0C]/60">
                        <Check size={12} weight="bold" />
                      </div>
                      <div className="h-7 rounded-lg bg-[#DBF361] flex items-center justify-center text-[#0B0F0C]">
                        <Check size={12} weight="bold" />
                      </div>
                      <div className="h-7 rounded-lg bg-[#F4F6F1]" />
                      <div className="h-7 rounded-lg bg-[#F4F6F1]" />
                    </div>
                    <p className="text-[12px] text-[#0B0F0C]/80 leading-snug">
                      Pinging Temi on WhatsApp as Order #1042 moves…
                    </p>
                  </div>
                )}
              </div>

              {/* Bottom Row: White Pill CTA + Peeking Mascot */}
              <div className="relative z-10 pt-10 flex items-end justify-between gap-2">
                <Link
                  to={pillar.href}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white text-[#0B0F0C] text-[13.5px] font-medium shadow-[0_4px_14px_rgba(11,15,12,0.05)] hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(11,15,12,0.09)] transition-all group/btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B0F0C]"
                >
                  <span>{pillar.cta}</span>
                  <ArrowRight
                    size={14}
                    weight="bold"
                    className="group-hover/btn:translate-x-1 transition-transform"
                  />
                </Link>
              </div>

              {/* Peeking 3D Mascot in Bottom-Right Corner */}
              <div className="absolute -bottom-5 -right-3 sm:-right-2 z-0 transition-transform duration-300 group-hover:-translate-y-2">
                <Mascot
                  pose={cfg.pose}
                  size={152}
                  peek
                  showShadow={false}
                  alt={`Kasi mascot — ${title}`}
                  className="w-[132px] h-[132px] sm:w-[152px] sm:h-[152px]"
                />
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}

export default PillarsSection;
