import React from "react";
import { Link } from "react-router-dom";
import { Check } from "@phosphor-icons/react";
import KasiLogo from "../../../components/common/KasiLogo";
import { Mascot } from "../../../components/Mascot";

export function AuthBrandPanel({ headline, subtitle }) {
  return (
    <div className="hidden lg:flex lg:w-[45%] xl:w-[42%] bg-[#F4F6F1] text-[#0B0F0C] p-12 flex-col justify-between relative overflow-hidden select-none border-r border-[#0B0F0C]/[0.06]">
      {/* Soft pastel lime-mint radial glow */}
      <div
        aria-hidden="true"
        className="absolute -bottom-16 -right-12 w-[420px] h-[420px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(219,243,97,0.52) 0%, rgba(190,242,226,0.55) 48%, rgba(244,246,241,0) 75%)",
          filter: "blur(24px)",
        }}
      />

      {/* Top Official Brand Mark */}
      <div className="relative z-10">
        <Link to="/" className="inline-flex items-center">
          <KasiLogo variant="full" size={32} />
        </Link>
      </div>

      {/* Center Copy +Mascot */}
      <div className="relative z-10 my-auto space-y-7">
        <div>
          <h2 className="font-display font-normal text-3xl xl:text-[40px] text-[#0B0F0C] tracking-[-0.03em] leading-[1.08]">
            {headline}
          </h2>
          <p className="mt-3.5 text-sm xl:text-[15px] text-[#4E5851] leading-relaxed max-w-sm">
            {subtitle}
          </p>
        </div>

        <div className="space-y-2.5">
          {[
            "WhatsApp, Instagram, Messenger & Telegram in one inbox",
            "Negotiates inside your price limits and never crosses floor",
            "Paystack checkout verified automatically via webhook",
          ].map((line) => (
            <div
              key={line}
              className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-white shadow-[0_2px_10px_rgba(11,15,12,0.04)] text-xs font-medium text-[#0B0F0C]"
            >
              <span className="w-5 h-5 rounded-full bg-[#DBF361] flex items-center justify-center shrink-0">
                <Check size={11} weight="bold" className="text-[#0B0F0C]" />
              </span>
              <span>{line}</span>
            </div>
          ))}
        </div>

        <div className="pt-2 flex items-center gap-4">
          <Mascot pose="wave" size={132} showShadow={false} alt="Kasi mascot" />
          <div className="rounded-full bg-[#0B0F0C] text-white px-4 py-2.5 text-xs shadow-md">
            <span className="text-[#DBF361] font-semibold">Replied in 3s</span> · Live 24/7
          </div>
        </div>
      </div>

      {/* Bottom Registry Note */}
      <div className="relative z-10 pt-5 border-t border-[#0B0F0C]/[0.08] flex items-center justify-between text-[11px] text-[#4E5851]">
        <span>Endogenous Technologies Ltd</span>
        <span>14-day free trial</span>
      </div>
    </div>
  );
}

export default AuthBrandPanel;
