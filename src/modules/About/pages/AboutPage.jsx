import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Buildings } from "@phosphor-icons/react";
import { NewNav } from "../../Landing/components/home/NewNav";
import { GlobalFooter } from "../../../components/common/GlobalFooter";
import { ABOUT_COPY } from "../../../content/about";
import { Mascot } from "../../../components/Mascot";

export function AboutPage() {
  useEffect(() => {
    document.title = "About Endogenous Technologies Limited";
  }, []);

  const narrativeCards = [
    {
      label: "01 · Origin From Within",
      bg: "bg-[#E6F89C]",
      body: ABOUT_COPY.mission,
    },
    {
      label: "02 · Our First System",
      bg: "bg-[#CCF4E8]",
      body: ABOUT_COPY.product,
      hasLinks: true,
    },
    {
      label: "03 · The Horizon",
      bg: "bg-[#FDE1D3]",
      body: ABOUT_COPY.future,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F4F6F1] text-[#0B0F0C] font-bloop selection:bg-[#DBF361] selection:text-[#0B0F0C] overflow-x-clip flex flex-col justify-between">
      <NewNav />

      <main className="flex-1 pt-32 sm:pt-40 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1240px] mx-auto">
          {/* Header & Thesis Statement */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pb-12">
            <div className="lg:col-span-8">
              <span className="font-mono-labels text-xs uppercase tracking-wider text-[#4E5851] block mb-3">
                {ABOUT_COPY.company}
              </span>

              <h1 className="font-display font-normal text-4xl sm:text-5xl lg:text-[62px] text-[#0B0F0C] tracking-[-0.036em] leading-[1.04]">
                {ABOUT_COPY.thesisTitle}
              </h1>

              <p className="mt-5 text-lg sm:text-[22px] text-[#4E5851] leading-relaxed max-w-2xl">
                {ABOUT_COPY.thesisDefinition}
              </p>
            </div>

            <div className="lg:col-span-4 flex justify-center lg:justify-end">
              <Mascot pose="idle" size={190} alt="Kasi mascot" />
            </div>
          </div>

          {/* 3 Pastel Narrative Blocks */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
            {narrativeCards.map((card) => (
              <div
                key={card.label}
                className={`${card.bg} rounded-[36px] p-8 sm:p-9 flex flex-col justify-between`}
              >
                <div>
                  <span className="font-mono-labels text-xs uppercase tracking-wider text-[#0B0F0C]/60 block mb-4">
                    {card.label}
                  </span>
                  <p className="text-[15.5px] sm:text-base text-[#0B0F0C]/88 leading-relaxed">
                    {card.body}
                  </p>
                </div>

                {card.hasLinks && (
                  <div className="mt-7 flex flex-wrap items-center gap-2.5">
                    <Link
                      to="/"
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-[#0B0F0C] text-xs font-medium shadow-2xs hover:-translate-y-0.5 transition-all"
                    >
                      <span>Explore Kasi</span>
                      <ArrowRight size={13} weight="bold" />
                    </Link>
                    <Link
                      to="/how-it-works"
                      className="px-4 py-2.5 rounded-full text-xs font-medium text-[#0B0F0C]/75 hover:text-[#0B0F0C]"
                    >
                      How it works
                    </Link>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Leadership / Founders */}
          <div id="leadership" className="mt-20 sm:mt-24">
            <div className="mb-10">
              <span className="font-mono-labels text-xs uppercase tracking-wider text-[#4E5851] block mb-2">
                Leadership
              </span>
              <h2 className="font-display font-normal text-3xl sm:text-4xl text-[#0B0F0C] tracking-[-0.03em]">
                The founders behind Endogenous.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
              {ABOUT_COPY.founders.map((founder) => (
                <div
                  key={founder.name}
                  className="bg-white rounded-[36px] p-5 sm:p-6 shadow-[0_12px_40px_-16px_rgba(11,15,12,0.06)] flex flex-col"
                >
                  <div className="w-full aspect-[4/4] rounded-[26px] bg-[#ECEFE8] overflow-hidden">
                    <img
                      src={founder.image}
                      alt={founder.name}
                      className="w-full h-full object-cover object-top"
                      loading="lazy"
                    />
                  </div>
                  <div className="px-2 pt-6 pb-2 flex-1 flex flex-col">
                    <h3 className="font-display font-medium text-2xl text-[#0B0F0C] tracking-[-0.02em]">
                      {founder.name}
                    </h3>
                    <span className="font-mono-labels text-xs font-semibold text-[#1A7A4A] mt-1 mb-3.5 block">
                      {founder.role}
                    </span>
                    <p className="text-sm sm:text-[15px] text-[#4E5851] leading-relaxed">
                      {founder.bio}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Company Registry Pill Bar */}
          <div className="mt-14 rounded-full bg-[#ECEFE8] px-6 py-4 flex flex-wrap items-center justify-between gap-4 font-mono-labels text-xs text-[#4E5851]">
            <span className="inline-flex items-center gap-2 text-[#0B0F0C] font-medium">
              <Buildings size={16} className="text-[#1A7A4A]" />
              {ABOUT_COPY.company}
            </span>
            <span>{ABOUT_COPY.meta.headquarters}</span>
            <span>
              {ABOUT_COPY.meta.founded} · {ABOUT_COPY.meta.registration}
            </span>
          </div>
        </div>
      </main>

      <GlobalFooter />
    </div>
  );
}

export default AboutPage;
