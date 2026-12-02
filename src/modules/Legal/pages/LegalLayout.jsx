import React from "react";
import { NewNav } from "../../Landing/components/home/NewNav";
import { GlobalFooter } from "../../../components/common/GlobalFooter";

const LegalLayout = ({ eyebrow, title, updated, children }) => (
  <div className="min-h-screen bg-[#F4F6F1] text-[#0B0F0C] font-bloop selection:bg-[#DBF361] selection:text-[#0B0F0C] flex flex-col justify-between overflow-x-clip">
    <NewNav />

    <main className="mx-auto max-w-[960px] w-full px-4 sm:px-6 pt-32 sm:pt-40 pb-20 flex-1">
      <div className="mb-10 max-w-3xl">
        <p className="mb-3 font-mono-labels text-xs font-medium uppercase tracking-wider text-[#4E5851]">
          {eyebrow}
        </p>
        <h1 className="font-display font-normal text-4xl sm:text-5xl text-[#0B0F0C] tracking-[-0.035em] leading-[1.06]">
          {title}
        </h1>
        <p className="mt-4 font-mono-labels text-xs text-[#4E5851]">
          Last updated: {updated}
        </p>
      </div>

      <article className="space-y-8 rounded-[36px] bg-white p-7 sm:p-12 shadow-[0_14px_44px_-18px_rgba(11,15,12,0.06)]">
        {children}
      </article>
    </main>

    <GlobalFooter />
  </div>
);

export const LegalSection = ({ title, children }) => (
  <section className="space-y-3">
    <h2 className="font-display font-medium text-xl text-[#0B0F0C] tracking-[-0.02em]">
      {title}
    </h2>
    <div className="space-y-3 text-sm sm:text-[15px] leading-7 text-[#4E5851]">
      {children}
    </div>
  </section>
);

export default LegalLayout;
