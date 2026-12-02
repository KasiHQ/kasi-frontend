import React, { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { HOME_COPY } from "../../../../content/home";

function ScrollRevealWord({ word, index, total, isHighlight, scrollYProgress }) {
  const start = index / total;
  const end = (index + 1) / total;
  const opacity = useTransform(scrollYProgress, [start, end], [0.3, 1]);

  return (
    <motion.span
      style={{ opacity }}
      className={`inline-block mr-2.5 sm:mr-3 ${
        isHighlight ? "text-[#1A7A4A]" : "text-[#0B0F0C]"
      }`}
    >
      {word}
    </motion.span>
  );
}

export function PositioningBand() {
  const copy = HOME_COPY["2.2"];
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.85", "center 0.48"],
  });

  const fullHeading = `${copy.headingPart1} ${copy.headingPart2}`;
  const words = fullHeading.split(" ");
  const splitIndex = copy.headingPart1.split(" ").length;

  return (
    <section
      ref={containerRef}
      className="py-14 sm:py-22 px-4 sm:px-6 lg:px-8 max-w-[1320px] mx-auto font-bloop"
    >
      <div className="rounded-[38px] bg-white p-8 sm:p-14 lg:p-16 shadow-[0_12px_40px_-18px_rgba(11,15,12,0.05)] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-end">
        <div className="lg:col-span-8">
          <h2 className="font-display font-normal text-3xl sm:text-4xl lg:text-[50px] tracking-[-0.035em] leading-[1.08]">
            <span className="sr-only">{fullHeading}</span>
            <span aria-hidden="true">
              {words.map((word, i) => {
                const isHighlight = i >= splitIndex;
                if (shouldReduceMotion) {
                  return (
                    <span
                      key={i}
                      className={`inline-block mr-2.5 sm:mr-3 ${
                        isHighlight ? "text-[#1A7A4A]" : "text-[#0B0F0C]"
                      }`}
                    >
                      {word}
                    </span>
                  );
                }
                return (
                  <ScrollRevealWord
                    key={i}
                    word={word}
                    index={i}
                    total={words.length}
                    isHighlight={isHighlight}
                    scrollYProgress={scrollYProgress}
                  />
                );
              })}
            </span>
          </h2>
        </div>

        <div className="lg:col-span-4">
          <p className="text-sm sm:text-[16px] text-[#4E5851] leading-relaxed">
            {copy.body}
          </p>
        </div>
      </div>
    </section>
  );
}

export default PositioningBand;
