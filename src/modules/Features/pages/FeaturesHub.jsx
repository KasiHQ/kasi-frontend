import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "@phosphor-icons/react";
import { NewNav } from "../../Landing/components/home/NewNav";
import { PartnerStrip } from "../../Landing/components/home/PartnerStrip";
import { GlobalFooter } from "../../../components/common/GlobalFooter";
import { Mascot } from "../../../components/Mascot";

const FEATURES_LIST = [
  {
    id: "sales-engine",
    title: "Sales Engine",
    code: "01",
    bg: "bg-[#E6F89C]",
    span: "lg:col-span-2",
    line: "Answers product questions, negotiates inside your 3-tier price limits, and locks orders into checkout.",
    href: "/features/sales-engine",
    image: "/images/products & store.png",
    specNote: "Starting price · Happy price · Floor lock",
  },
  {
    id: "fulfilment",
    title: "Fulfilment Center",
    code: "02",
    bg: "bg-white",
    span: "lg:col-span-1",
    line: "Every verified paid order in one packing list. Advancing an order pings the buyer on WhatsApp.",
    href: "/features/fulfilment",
    image: "/images/fulfilment & orders.png",
    specNote: "Paid → Prepared → Ready → Picked up",
  },
  {
    id: "delivery",
    title: "Delivery & Pricing",
    code: "03",
    bg: "bg-white",
    span: "lg:col-span-1",
    line: "Reads WhatsApp location pins, computes road distance, and quotes fees before payment.",
    href: "/features/delivery",
    image: "/images/dashboard.png",
    specNote: "Road km · ₦50 ceiling · ₦0 store pickup",
  },
  {
    id: "payments",
    title: "Payments & Checkout",
    code: "04",
    bg: "bg-[#CCF4E8]",
    span: "lg:col-span-1",
    line: "Sends Paystack checkout links inside the chat and advances orders strictly on verified webhooks.",
    href: "/features/payments",
    image: "/images/sales & finance.png",
    specNote: "Paystack verified · Direct bank split",
  },
  {
    id: "chats",
    title: "Chats & Control",
    code: "05",
    bg: "bg-white",
    span: "lg:col-span-1",
    line: "Watch live conversations, read a one-line summary, or whisper a quick instruction to Kasi.",
    href: "/features/chats",
    image: "/images/chats.png",
    specNote: "Live inbox · 1-line whisper · Manual mute",
  },
  {
    id: "customers",
    title: "Customers & CRM",
    code: "06",
    bg: "bg-[#FDE1D3]",
    span: "lg:col-span-1",
    line: "Saves names, phone numbers, addresses, and past orders automatically from incoming conversations.",
    href: "/features/customers",
    image: "/images/customer database.png",
    specNote: "New · Regular · VIP buyer segments",
  },
  {
    id: "analytics",
    title: "Analytics & Bookings",
    code: "07",
    bg: "bg-white",
    span: "lg:col-span-1",
    line: "Daily revenue, conversion rates, top-selling SKUs, plus calendar slot deposits for service shops.",
    href: "/features/analytics",
    image: "/images/analytics.png",
    specNote: "Takings · Conversion · Deposit slots",
  },
  {
    id: "platforms",
    title: "Platforms & Channels",
    code: "08",
    bg: "bg-[#ECEFE8]",
    span: "lg:col-span-1",
    line: "WhatsApp Cloud API, Instagram Direct, Messenger, and Telegram reading from one stock count.",
    href: "/platforms",
    image: "/images/platforms.png",
    specNote: "Meta Graph · Paystack · Telegram",
  },
];

export function FeaturesHub() {
  useEffect(() => {
    document.title = "Features | Kasi";
  }, []);

  return (
    <div className="min-h-screen bg-[#F4F6F1] text-[#0B0F0C] font-bloop selection:bg-[#DBF361] selection:text-[#0B0F0C] overflow-x-clip flex flex-col justify-between">
      <NewNav />

      <main className="flex-1 pt-32 sm:pt-40 pb-16">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Split Hero */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pb-12">
            <div className="lg:col-span-8">
              <span className="font-mono-labels text-xs uppercase tracking-wider text-[#4E5851] block mb-3">
                System Capabilities
              </span>
              <h1 className="font-display font-normal text-4xl sm:text-5xl lg:text-[60px] text-[#0B0F0C] tracking-[-0.036em] leading-[1.04]">
                Everything Kasi runs for your shop.
              </h1>
              <p className="mt-4 text-base sm:text-lg text-[#4E5851] max-w-xl leading-relaxed">
                One workspace for your catalog, social DMs, price rules, delivery fees, Paystack settlements, and packing queue.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link to="/signup" className="pill-btn-dark px-7 py-3.5 text-[15px]">
                  Start free
                </Link>
                <Link to="/how-it-works" className="pill-btn-pale px-6 py-3.5 text-[15px]">
                  See how it works
                </Link>
              </div>
            </div>

            <div className="lg:col-span-4 flex justify-center lg:justify-end">
              <Mascot
                pose="wave"
                size={200}
                alt="Kasi mascot"
                className="w-[165px] h-[165px] sm:w-[205px] sm:h-[205px]"
              />
            </div>
          </div>

          {/* Frameless Clean Rounded Product Screenshot (Zero fake browser URL/dot bars) */}
          <div className="my-8 sm:my-12 rounded-[36px] bg-[#ECEFE8] p-4 sm:p-7">
            <div className="rounded-[24px] overflow-hidden bg-white shadow-[0_18px_50px_-16px_rgba(11,15,12,0.12)]">
              <img
                src="/images/dashboard.png"
                alt="Kasi Merchant Workspace Overview"
                className="w-full h-auto object-cover object-left-top"
              />
            </div>
          </div>

          {/* Pastel + White Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-12">
            {FEATURES_LIST.map((feat) => (
              <Link
                key={feat.id}
                to={feat.href}
                className={`${feat.bg} rounded-[34px] p-7 sm:p-8 shadow-[0_8px_28px_-12px_rgba(11,15,12,0.05)] hover:-translate-y-1 transition-all flex flex-col justify-between group ${feat.span}`}
              >
                <div>
                  <span className="font-mono-labels text-xs text-[#4E5851] block mb-3">
                    {feat.code}
                  </span>

                  <h2 className="font-display font-medium text-2xl sm:text-[26px] text-[#0B0F0C] tracking-[-0.025em]">
                    {feat.title}
                  </h2>

                  <p className="mt-2.5 text-sm sm:text-[15px] text-[#0B0F0C]/75 leading-relaxed mb-6 max-w-lg">
                    {feat.line}
                  </p>

                  <div className="w-full h-40 rounded-[22px] overflow-hidden bg-white/80 shadow-xs mb-5">
                    <img
                      src={feat.image}
                      alt={`${feat.title} product view`}
                      loading="lazy"
                      className="w-full h-full object-cover object-left-top group-hover:scale-[1.02] transition-transform duration-500"
                    />
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between gap-2">
                  <span className="font-mono-labels text-[11px] text-[#0B0F0C]/65 truncate">
                    {feat.specNote}
                  </span>
                  <span className="w-9 h-9 rounded-full bg-white text-[#0B0F0C] flex items-center justify-center shrink-0 shadow-2xs group-hover:translate-x-0.5 transition-transform">
                    <ArrowRight size={14} weight="bold" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <PartnerStrip />
      </main>

      <GlobalFooter />
    </div>
  );
}

export default FeaturesHub;
