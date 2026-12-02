import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { WhatsappLogo, ArrowRight } from "@phosphor-icons/react";
import { NewNav } from "../../Landing/components/home/NewNav";
import { ChatStage } from "../../Landing/components/home/ChatStage";
import { GlobalFooter } from "../../../components/common/GlobalFooter";
import { ROUTES } from "../../../routes";
import { Mascot } from "../../../components/Mascot";

export function TryPage() {
  const [activeChannel, setActiveChannel] = useState("whatsapp");
  const route = ROUTES.TRY;

  useEffect(() => {
    document.title = route.metaTitle;
  }, [route.metaTitle]);

  const waNumber = import.meta.env.VITE_DEMO_WHATSAPP || "2348000000000";
  const waDemoLink = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    "Hi! Is the Ankara two-piece in size 14 still available?"
  )}`;

  return (
    <div className="min-h-screen bg-[#F4F6F1] text-[#0B0F0C] font-bloop selection:bg-[#DBF361] selection:text-[#0B0F0C] flex flex-col justify-between overflow-x-clip">
      <NewNav />

      <main className="flex-1 pt-32 sm:pt-40 pb-20 px-4 sm:px-6 lg:px-8 max-w-[1320px] mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6">
            <span className="font-mono-labels text-xs uppercase tracking-wider text-[#4E5851] block mb-3">
              Interactive Buyer Experience
            </span>
            <h1 className="font-display font-normal text-4xl sm:text-5xl lg:text-[56px] text-[#0B0F0C] tracking-[-0.035em] leading-[1.05]">
              {route.h1}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[#4E5851] leading-relaxed max-w-lg">
              {route.sub}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={waDemoLink}
                target="_blank"
                rel="noopener noreferrer"
                className="pill-btn-dark px-7 py-3.5 text-[15px] inline-flex items-center gap-2"
              >
                <WhatsappLogo size={18} weight="fill" className="text-[#25D366]" />
                <span>Chat the WhatsApp demo</span>
              </a>
              <Link to="/signup" className="pill-btn-pale px-6 py-3.5 text-[15px]">
                Start free
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Mascot pose="happy" size={180} alt="Kasi mascot" className="shrink-0" />
            <ChatStage
              activeChannel={activeChannel}
              onChannelChange={setActiveChannel}
              compact
            />
          </div>
        </div>

        {/* #book Walkthrough Card (linked from Homepage Final CTA) */}
        <section
          id="book"
          className="scroll-mt-28 mt-20 rounded-[38px] bg-[#E6F89C] p-8 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div className="lg:col-span-8">
            <span className="font-mono-labels text-xs uppercase tracking-wider text-[#0B0F0C]/65 block mb-2">
              1-on-1 Setup Walkthrough
            </span>
            <h2 className="font-display font-normal text-3xl sm:text-4xl text-[#0B0F0C] tracking-[-0.03em]">
              Want a live walkthrough for your shop?
            </h2>
            <p className="mt-3 text-base text-[#0B0F0C]/78 max-w-xl">
              Message our team with your product category and monthly DM volume, and we&apos;ll help connect your WhatsApp or Instagram live.
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-wrap lg:justify-end items-center gap-3">
            <Link
              to="/contact"
              className="pill-btn-dark px-7 py-3.5 text-sm inline-flex items-center gap-2"
            >
              <span>Book a walkthrough</span>
              <ArrowRight size={14} weight="bold" />
            </Link>
          </div>
        </section>
      </main>

      <GlobalFooter />
    </div>
  );
}

export default TryPage;
