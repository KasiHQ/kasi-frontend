import React from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "@phosphor-icons/react";
import { HOME_COPY } from "../../../../content/home";
import { ProductShowcaseFrame } from "../../../../components/common/ProductShowcaseFrame";

const ROW_MEDIA = [
  {
    mobileSrc: "/images/chats-mobile.png",
    alt: "Kasi Live Chats with AI summary and Instruct Kasi",
    tone: "sage",
  },
  {
    mobileSrc: "/images/fulfilment-mobile.png",
    alt: "Kasi Orders and Fulfilment pipeline with phase tracker",
    tone: "mint",
  },
];

export function LiveProductProof() {
  const copy = HOME_COPY["2.4"];
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-[1320px] mx-auto font-bloop">
      <div className="space-y-16 sm:space-y-24">
        {copy.rows.map((row, index) => {
          const isEven = index % 2 === 1;
          const media = ROW_MEDIA[index] || ROW_MEDIA[0];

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

              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className={`lg:col-span-7 ${isEven ? "lg:order-1" : "lg:order-2"}`}
              >
                <ProductShowcaseFrame
                  desktopSrc={row.screenshot}
                  mobileSrc={media.mobileSrc}
                  alt={media.alt}
                  tone={media.tone}
                  variant="section"
                />
              </motion.div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default LiveProductProof;
