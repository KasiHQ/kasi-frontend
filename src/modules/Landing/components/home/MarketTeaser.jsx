import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "@phosphor-icons/react";
import { HOME_COPY } from "../../../../content/home";

export function MarketTeaser() {
  const copy = HOME_COPY["2.8"];

  return (
    <section className="py-6 sm:py-10 px-4 sm:px-6 lg:px-8 max-w-[1320px] mx-auto font-bloop">
      <div className="rounded-[34px] bg-[#ECEFE8] px-7 py-8 sm:px-10 sm:py-9 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="max-w-xl">
          <h3 className="font-display font-medium text-xl sm:text-2xl text-[#0B0F0C] tracking-[-0.02em]">
            {copy.heading}
          </h3>
          <p className="mt-1.5 text-sm sm:text-[15px] text-[#4E5851] leading-relaxed">
            {copy.body}
          </p>
        </div>

        <Link
          to={copy.href}
          className="pill-btn-dark px-6 py-3.5 text-sm shrink-0 inline-flex items-center gap-2"
        >
          <span>{copy.button.replace("→", "").trim()}</span>
          <ArrowRight size={14} weight="bold" />
        </Link>
      </div>
    </section>
  );
}

export default MarketTeaser;
