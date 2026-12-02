import React from "react";
import { useReducedMotion } from "framer-motion";

const ROW_ONE = [
  { name: "WhatsApp", logo: "/logos/whatsapp.svg" },
  { name: "Instagram", logo: "/logos/instagram.svg" },
  { name: "Paystack", logo: "/logos/paystack.svg" },
  { name: "Telegram", logo: "/logos/telegram.svg" },
  { name: "Messenger", logo: "/logos/messenger.svg" },
  { name: "Meta", logo: "/logos/meta.svg" },
  { name: "OpenAI", logo: "/logos/openai.svg" },
];

const ROW_TWO = [
  { name: "Paystack", logo: "/logos/paystack.svg" },
  { name: "Meta", logo: "/logos/meta.svg" },
  { name: "WhatsApp", logo: "/logos/whatsapp.svg" },
  { name: "OpenAI", logo: "/logos/openai.svg" },
  { name: "Instagram", logo: "/logos/instagram.svg" },
  { name: "Telegram", logo: "/logos/telegram.svg" },
  { name: "Messenger", logo: "/logos/messenger.svg" },
];

function LogoPill({ item }) {
  return (
    <div className="inline-flex items-center gap-3 px-7 sm:px-9 py-3.5 sm:py-4 rounded-full bg-white shadow-[0_2px_10px_rgba(11,15,12,0.03)] shrink-0 select-none">
      <img
        src={item.logo}
        alt={item.name}
        width={22}
        height={22}
        className="w-5 h-5 sm:w-[22px] sm:h-[22px] object-contain shrink-0"
      />
      <span className="font-bloop text-sm sm:text-[15px] font-medium text-[#0B0F0C]/80 whitespace-nowrap">
        {item.name}
      </span>
    </div>
  );
}

export function PartnerStrip() {
  const shouldReduceMotion = useReducedMotion();

  const row1Loop = [...ROW_ONE, ...ROW_ONE, ...ROW_ONE];
  const row2Loop = [...ROW_TWO, ...ROW_TWO, ...ROW_TWO];

  return (
    <div className="w-full pt-10 sm:pt-14 pb-6">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-center font-bloop text-xs sm:text-sm font-normal text-[#4E5851] mb-5">
          Built on the official rails, inside the apps your customers already use
        </p>

        <div className="rounded-[34px] sm:rounded-[40px] bg-[#ECEFE8]/85 py-5 sm:py-7 overflow-hidden marquee-group mask-marquee-edges">
          {shouldReduceMotion ? (
            <div className="flex flex-wrap items-center justify-center gap-3 px-4">
              {ROW_ONE.map((item) => (
                <LogoPill key={item.name} item={item} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-3.5 sm:gap-4">
              {/* Row 1: Leftward infinite scroll */}
              <div className="animate-marquee-left gap-3.5 sm:gap-4 pr-3.5 sm:pr-4">
                {row1Loop.map((item, idx) => (
                  <LogoPill key={`r1-${item.name}-${idx}`} item={item} />
                ))}
              </div>

              {/* Row 2: Rightward infinite scroll */}
              <div className="animate-marquee-right gap-3.5 sm:gap-4 pr-3.5 sm:pr-4">
                {row2Loop.map((item, idx) => (
                  <LogoPill key={`r2-${item.name}-${idx}`} item={item} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default PartnerStrip;
