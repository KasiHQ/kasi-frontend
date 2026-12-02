import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, House, ChatText, ShoppingBag } from "@phosphor-icons/react";
import { NewNav } from "../../modules/Landing/components/home/NewNav";
import { GlobalFooter } from "../common/GlobalFooter";
import { PlushSpotAvatar } from "../PlushSpotAvatar";

export function NotFound() {
  return (
    <div className="min-h-screen bg-[#F4F6F1] text-[#0B0F0C] flex flex-col justify-between font-bloop selection:bg-[#DBF361] selection:text-[#0B0F0C] overflow-x-clip">
      <NewNav />

      <main className="flex-1 flex items-center justify-center px-4 pt-32 pb-20">
        <div className="max-w-2xl w-full text-center">
          <div className="flex justify-center mb-4">
            <PlushSpotAvatar
              preset="lost-ghost"
              size={148}
              label="Lost page plush ghost"
            />
          </div>

          <span className="inline-block px-4 py-1.5 rounded-full bg-[#ECEFE8] font-mono-labels text-xs text-[#4E5851] uppercase tracking-wider mb-5">
            404 · Page Not Found
          </span>

          <h1 className="font-display font-normal text-4xl sm:text-5xl lg:text-[58px] text-[#0B0F0C] tracking-[-0.035em] leading-[1.05]">
            Lost in the chat?
          </h1>

          <p className="mt-4 text-base sm:text-lg text-[#4E5851] leading-relaxed max-w-md mx-auto">
            The page you were looking for doesn&apos;t exist or was moved. Let&apos;s get you back on track.
          </p>

          <div className="mt-9 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
            <Link
              to="/"
              className="p-6 bg-white rounded-[28px] shadow-[0_8px_24px_-12px_rgba(11,15,12,0.06)] hover:-translate-y-1 transition-all group flex flex-col justify-between"
            >
              <House size={22} className="text-[#1A7A4A] mb-4" />
              <div>
                <span className="font-display font-medium text-base text-[#0B0F0C] block">
                  Home
                </span>
                <span className="text-xs text-[#4E5851] block mt-0.5">Explore Kasi</span>
              </div>
              <ArrowRight
                size={14}
                className="text-[#0B0F0C] mt-4 group-hover:translate-x-1 transition-transform"
              />
            </Link>

            <Link
              to="/try"
              className="p-6 bg-[#E6F89C] rounded-[28px] hover:-translate-y-1 transition-all group flex flex-col justify-between"
            >
              <ChatText size={22} className="text-[#0B0F0C] mb-4" />
              <div>
                <span className="font-display font-medium text-base text-[#0B0F0C] block">
                  Try Demo
                </span>
                <span className="text-xs text-[#0B0F0C]/70 block mt-0.5">
                  Test live chat
                </span>
              </div>
              <ArrowRight
                size={14}
                className="text-[#0B0F0C] mt-4 group-hover:translate-x-1 transition-transform"
              />
            </Link>

            <Link
              to="/market"
              className="p-6 bg-[#CCF4E8] rounded-[28px] hover:-translate-y-1 transition-all group flex flex-col justify-between"
            >
              <ShoppingBag size={22} className="text-[#0B0F0C] mb-4" />
              <div>
                <span className="font-display font-medium text-base text-[#0B0F0C] block">
                  Market
                </span>
                <span className="text-xs text-[#0B0F0C]/70 block mt-0.5">
                  Browse sellers
                </span>
              </div>
              <ArrowRight
                size={14}
                className="text-[#0B0F0C] mt-4 group-hover:translate-x-1 transition-transform"
              />
            </Link>
          </div>

          <div className="mt-9">
            <Link to="/" className="pill-btn-dark px-8 py-3.5 text-sm">
              Take me to the homepage
            </Link>
          </div>
        </div>
      </main>

      <GlobalFooter />
    </div>
  );
}

export default NotFound;
