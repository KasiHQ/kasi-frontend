import React from "react";
import { Link } from "react-router-dom";
import { HOME_COPY } from "../../../../content/home";
import { Mascot } from "../../../../components/Mascot";

export function FinalCtaSection() {
  const copy = HOME_COPY["2.9"];

  return (
    <section className="py-12 sm:py-18 px-4 sm:px-6 lg:px-8 max-w-[1320px] mx-auto font-bloop">
      <div className="relative rounded-[38px] sm:rounded-[44px] bg-gradient-to-br from-[#E6F89C] via-[#DCF5BE] to-[#CCF4E8] p-8 sm:p-14 lg:p-16 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          <div className="lg:col-span-8">
            <h2 className="font-display font-normal text-3xl sm:text-4xl lg:text-[50px] text-[#0B0F0C] tracking-[-0.035em] leading-[1.06]">
              {copy.heading}
            </h2>
            <p className="mt-3.5 text-base sm:text-lg text-[#0B0F0C]/75 max-w-lg leading-relaxed">
              {copy.sub}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to={copy.hrefPrimary}
                className="pill-btn-dark px-7 py-3.5 text-[15px]"
              >
                {copy.ctaPrimary}
              </Link>
              <Link
                to={copy.hrefSecondary}
                className="px-6 py-3.5 rounded-full bg-white text-[#0B0F0C] font-medium text-[15px] shadow-[0_4px_14px_rgba(11,15,12,0.06)] hover:-translate-y-0.5 transition-all"
              >
                {copy.ctaSecondary}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4 flex justify-center lg:justify-end">
            <Mascot
              pose="pointing"
              size={180}
              alt="Kasi mascot pointing to get started"
              className="w-[148px] h-[148px] sm:w-[180px] sm:h-[180px]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default FinalCtaSection;
