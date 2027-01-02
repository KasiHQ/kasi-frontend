import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Check, Checks, SealCheck } from '@phosphor-icons/react';
import { TypingDots } from './TypingDots';
import { LocationPin } from './LocationPin';
import { PriceBand } from './PriceBand';
import { PaySheet } from './PaySheet';
import { JOURNEY_SCRIPT } from '../../../../content/journey-script';

export const PhoneChat = ({
  stageNumber = 1,
  isFull = true,
  className = '',
}) => {
  const script = JOURNEY_SCRIPT;
  const chatScrollRef = useRef(null);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTo({
        top: chatScrollRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [stageNumber]);

  return (
    <div
      className={`w-full max-w-[380px] h-[412px] md:h-[438px] max-h-[calc(100svh-232px)] mx-auto rounded-[34px] p-[6px] bg-gradient-to-b from-[#FFFFFF] via-[#E4E9DF] to-[#C6D0C0] shadow-[0_28px_60px_-14px_rgba(11,15,12,0.24),0_10px_24px_-8px_rgba(11,15,12,0.12),inset_0_2px_2px_rgba(255,255,255,0.95),inset_0_-2px_4px_rgba(11,15,12,0.14)] ring-1 ring-[#141C17]/12 relative select-none flex flex-col ${className}`}
    >
      {/* Hardware Side Buttons */}
      <div
        aria-hidden="true"
        className="hidden sm:block absolute -left-[2px] top-20 w-[2px] h-7 rounded-l-full bg-[#B4BEB0]"
      />
      <div
        aria-hidden="true"
        className="hidden sm:block absolute -left-[2px] top-30 w-[2px] h-10 rounded-l-full bg-[#B4BEB0]"
      />
      <div
        aria-hidden="true"
        className="hidden sm:block absolute -right-[2px] top-26 w-[2px] h-12 rounded-r-full bg-[#B4BEB0]"
      />

      {/* Inner Glass Screen */}
      <div className="w-full h-full rounded-[28px] bg-white ring-1 ring-black/[0.08] overflow-hidden flex flex-col justify-between relative">
        {/* Authentic iOS Top Bar + WhatsApp Business Emerald Header */}
        <div className="bg-gradient-to-r from-[#0B3D26] via-[#0F4D30] to-[#145C3A] text-white px-3.5 pt-2 pb-2.5 shrink-0 shadow-[0_4px_12px_rgba(11,15,12,0.14)] relative z-10">
          {/* Status Strip + Dynamic Island */}
          <div className="flex items-center justify-between px-1 mb-2 text-[10px] font-semibold text-white/90">
            <span className="tabular-nums">9:41</span>
            <div className="h-4 px-3 rounded-full bg-black/75 flex items-center gap-1.5 ring-1 ring-white/10">
              <span className="w-1.5 h-1.5 rounded-full bg-[#25D366]" />
              <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
            </div>
            <div className="flex items-center gap-1">
              <span className="inline-flex items-end gap-[1px] h-2">
                <span className="w-[1.5px] h-1 bg-white/90 rounded-full" />
                <span className="w-[1.5px] h-1.5 bg-white/90 rounded-full" />
                <span className="w-[1.5px] h-2 bg-white/90 rounded-full" />
              </span>
              <div className="w-3.5 h-2 rounded-[2px] border border-white/70 p-[1px]">
                <div className="w-full h-full bg-[#DBF361] rounded-[1px]" />
              </div>
            </div>
          </div>

          {/* Merchant Thread Header */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative w-8 h-8 rounded-full bg-white p-1.5 shadow-sm shrink-0">
                <img
                  src="/logos/whatsapp.svg"
                  alt="WhatsApp"
                  className="w-full h-full object-contain"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#25D366] ring-2 ring-[#0E4A2E]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <span className="text-white text-xs font-semibold truncate">
                    {script.vendorName}
                  </span>
                  <SealCheck size={12} weight="fill" className="text-[#DBF361] shrink-0" />
                </div>
                <span className="text-white/70 text-[9.5px] font-mono block truncate">
                  WhatsApp Business · Online
                </span>
              </div>
            </div>

            <div className="w-6 h-6 rounded-lg bg-white/15 backdrop-blur-xs border border-white/20 flex items-center justify-center p-1 shrink-0">
              <img
                src="/kasi.png"
                alt="Kasi"
                className="w-full h-full object-contain rounded-xs"
              />
            </div>
          </div>
        </div>

        {/* Realistic WhatsApp Chat Wallpaper + 3D Message Stream */}
        <div
          ref={chatScrollRef}
          className="flex-1 px-3 py-2.5 space-y-2.5 overflow-y-auto min-h-0 flex flex-col justify-start scrollbar-hide"
          style={{
            backgroundColor: '#EFEAE2',
            backgroundImage: 'radial-gradient(rgba(20, 28, 23, 0.055) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        >
          <div className="flex justify-center">
            <span className="px-2.5 py-0.5 rounded-full bg-white/85 backdrop-blur-xs border border-black/[0.05] shadow-2xs font-mono text-[8.5px] uppercase tracking-wider text-[#141C17]/65">
              Today · End-to-end verified
            </span>
          </div>

          {!isFull && (
            <AnimatePresence mode="wait">
              {stageNumber === 1 && (
                <motion.div
                  key="landing-phone-1"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="my-auto space-y-2.5"
                >
                  <div className="rounded-2xl bg-white/95 border border-black/[0.06] shadow-[0_8px_20px_-8px_rgba(11,15,12,0.12)] p-3.5 text-center space-y-2">
                    <div className="flex items-center justify-center gap-2.5">
                      {['/logos/whatsapp.svg', '/logos/instagram.svg', '/logos/telegram.svg'].map((src) => (
                        <div
                          key={src}
                          className="w-9 h-9 rounded-xl bg-[#F6F8F3] border border-[#141C17]/10 shadow-2xs flex items-center justify-center p-2"
                        >
                          <img src={src} alt="Channel" className="w-full h-full object-contain" />
                        </div>
                      ))}
                    </div>
                    <p className="text-xs font-semibold text-[#141C17]">
                      Storefront channels linked
                    </p>
                    <p className="text-[11px] text-[#141C17]/65 leading-relaxed">
                      Customers message your existing WhatsApp number or Instagram handle.
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#D9FDD3] border border-[#25D366]/25 shadow-2xs px-3 py-2 flex items-center justify-between text-[11px] text-[#0D6E42] font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle size={14} weight="fill" />
                      Auto-reply active
                    </span>
                    <span className="font-mono text-[10px]">24/7</span>
                  </div>
                </motion.div>
              )}

              {stageNumber === 2 && (
                <motion.div
                  key="landing-phone-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-2.5 my-auto"
                >
                  <div className="rounded-xl bg-white/90 border border-[#0D6E42]/20 shadow-2xs px-3 py-2 flex items-center gap-2 text-[11px] text-[#0D6E42] font-semibold">
                    <Check size={13} weight="bold" className="shrink-0" />
                    <span>Catalog &amp; floor prices loaded</span>
                  </div>

                  <div className="self-end ml-auto max-w-[85%] bg-white border border-black/[0.06] shadow-[0_3px_10px_rgba(11,15,12,0.07)] rounded-2xl rounded-tr-xs p-2.5 text-left">
                    <p className="text-xs text-[#141C17] leading-relaxed">
                      {script.landing.act3_sells.customer}
                    </p>
                    <span className="font-mono text-[8.5px] text-[#141C17]/50 mt-1 block text-right">
                      {script.customer.name.toUpperCase()} · 11:42 AM
                    </span>
                  </div>

                  <div className="self-start">
                    <TypingDots />
                  </div>
                </motion.div>
              )}

              {stageNumber >= 3 && (
                <motion.div
                  key="landing-phone-34"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-2"
                >
                  <div className="self-end ml-auto max-w-[85%] bg-white border border-black/[0.06] shadow-[0_3px_10px_rgba(11,15,12,0.07)] rounded-2xl rounded-tr-xs p-2.5 text-left">
                    <p className="text-xs text-[#141C17] leading-relaxed">
                      {script.landing.act3_sells.customer}
                    </p>
                    <span className="font-mono text-[8.5px] text-[#141C17]/50 mt-1 block text-right">
                      {script.customer.name.toUpperCase()} · 11:42 AM
                    </span>
                  </div>

                  <div className="self-start max-w-[88%] bg-gradient-to-b from-[#E3FDE0] to-[#D4F8CE] border border-[#25D366]/20 shadow-[0_4px_12px_rgba(20,83,45,0.08)] rounded-2xl rounded-tl-xs p-2.5 text-left">
                    <p className="text-xs text-[#141C17] leading-relaxed">
                      {script.landing.act3_sells.kasi}
                    </p>
                    <span className="flex items-center justify-end gap-1 font-mono text-[8.5px] text-[#141C17]/55 mt-1">
                      <span>11:42 AM</span>
                      <Checks size={11} weight="bold" className="text-[#0284C7]" />
                    </span>
                  </div>

                  <PaySheet isPaid={true} amount={script.product.totalPrice} />

                  {stageNumber >= 4 && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="self-start max-w-[90%] bg-gradient-to-br from-[#0F4D30] to-[#092919] text-white rounded-2xl rounded-tl-xs p-2.5 text-left shadow-[0_8px_18px_-6px_rgba(11,15,12,0.35)]"
                    >
                      <p className="text-xs leading-relaxed">
                        {script.full.stage6_delivered.autoPacked}
                      </p>
                      <span className="flex items-center justify-end gap-1 font-mono text-[8.5px] text-[#DBF361] mt-1">
                        <span>11:48 AM · Read</span>
                        <Checks size={11} weight="bold" />
                      </span>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          )}

          {isFull && (
            <>
              <div className="self-end max-w-[85%] bg-white border border-black/[0.06] shadow-[0_3px_10px_rgba(11,15,12,0.07)] rounded-2xl rounded-tr-xs p-2.5 text-left">
                <p className="text-xs text-[#141C17] leading-relaxed font-normal">
                  {script.full.stage1_inquiry.customer}
                </p>
                <span className="font-mono text-[8.5px] text-[#141C17]/50 mt-1 block text-right">
                  {script.customer.name.toUpperCase()} · 11:42 AM
                </span>
              </div>

              {stageNumber === 1 && (
                <div className="self-start">
                  <TypingDots />
                </div>
              )}

              {stageNumber >= 2 && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="self-start max-w-[89%] bg-gradient-to-b from-[#E3FDE0] to-[#D4F8CE] border border-[#25D366]/22 shadow-[0_4px_12px_rgba(20,83,45,0.08)] rounded-2xl rounded-tl-xs p-2.5 text-left space-y-2"
                >
                  {/* Realistic Product Thumbnail Card inside Recommendation */}
                  <div className="flex items-center gap-2.5 p-1.5 rounded-xl bg-white/90 border border-black/[0.05] shadow-2xs">
                    <img
                      src="/images/categories/food-kitchens.jpg"
                      alt="Fresh Crispy Samosa"
                      className="w-9 h-9 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="text-[11px] font-semibold text-[#141C17] block truncate">
                        Fresh Crispy Samosa
                      </span>
                      <span className="font-mono text-[9.5px] font-bold text-[#0D6E42]">
                        ₦100 · In stock
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-[#141C17] leading-relaxed">
                    {script.full.stage2_recommend.kasi}
                  </p>
                  <span className="flex items-center justify-end gap-1 font-mono text-[8.5px] text-[#141C17]/55">
                    <span>11:42 AM</span>
                    <Checks size={11} weight="bold" className="text-[#0284C7]" />
                  </span>
                </motion.div>
              )}

              {stageNumber >= 3 && (
                <>
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="self-end max-w-[85%] bg-white border border-black/[0.06] shadow-[0_3px_10px_rgba(11,15,12,0.07)] rounded-2xl rounded-tr-xs p-2.5 text-left"
                  >
                    <p className="text-xs text-[#141C17] leading-relaxed font-normal">
                      {script.full.stage3_agreePrice.customer}
                    </p>
                    <span className="font-mono text-[8.5px] text-[#141C17]/50 mt-1 block text-right">
                      {script.customer.name.toUpperCase()} · 11:43 AM
                    </span>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="self-start max-w-[89%] bg-gradient-to-b from-[#E3FDE0] to-[#D4F8CE] border border-[#25D366]/22 shadow-[0_4px_12px_rgba(20,83,45,0.08)] rounded-2xl rounded-tl-xs p-2.5 text-left space-y-2"
                  >
                    <p className="text-xs text-[#141C17] leading-relaxed">
                      {script.full.stage3_agreePrice.kasi}
                    </p>
                    <PriceBand price={script.product.totalPrice} />
                    <span className="flex items-center justify-end gap-1 font-mono text-[8.5px] text-[#141C17]/55">
                      <span>11:43 AM</span>
                      <Checks size={11} weight="bold" className="text-[#0284C7]" />
                    </span>
                  </motion.div>
                </>
              )}

              {stageNumber >= 4 && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-2"
                >
                  <LocationPin
                    address={script.customer.locationName}
                    fee={script.product.deliveryFee}
                  />
                  <div className="self-start max-w-[89%] bg-gradient-to-b from-[#E3FDE0] to-[#D4F8CE] border border-[#25D366]/22 shadow-[0_4px_12px_rgba(20,83,45,0.08)] rounded-2xl rounded-tl-xs p-2.5 text-left">
                    <p className="text-xs text-[#141C17] leading-relaxed">
                      {script.full.stage4_checkout.kasi}
                    </p>
                    <span className="flex items-center justify-end gap-1 font-mono text-[8.5px] text-[#141C17]/55 mt-1">
                      <span>11:44 AM</span>
                      <Checks size={11} weight="bold" className="text-[#0284C7]" />
                    </span>
                  </div>
                  <PaySheet
                    isPaid={stageNumber >= 5}
                    amount={script.product.totalPrice}
                  />
                </motion.div>
              )}

              {stageNumber >= 5 && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="self-start max-w-[89%] bg-gradient-to-b from-[#E3FDE0] to-[#D4F8CE] border border-[#25D366]/22 shadow-[0_4px_12px_rgba(20,83,45,0.08)] rounded-2xl rounded-tl-xs p-2.5 text-left"
                >
                  <p className="text-xs text-[#141C17] leading-relaxed font-semibold">
                    {script.full.stage5_paid.kasi}
                  </p>
                  <span className="flex items-center justify-end gap-1 font-mono text-[8.5px] text-[#141C17]/55 mt-1">
                    <span>11:45 AM</span>
                    <Checks size={11} weight="bold" className="text-[#0284C7]" />
                  </span>
                </motion.div>
              )}

              {stageNumber >= 6 && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-2"
                >
                  <div className="self-start max-w-[89%] bg-gradient-to-b from-[#E3FDE0] to-[#D4F8CE] border border-[#25D366]/22 shadow-[0_4px_12px_rgba(20,83,45,0.08)] rounded-2xl rounded-tl-xs p-2.5 text-left">
                    <p className="text-xs text-[#141C17] leading-relaxed">
                      {script.full.stage6_delivered.autoPacked}
                    </p>
                    <span className="flex items-center justify-end gap-1 font-mono text-[8.5px] text-[#141C17]/55 mt-1">
                      <span>11:48 AM</span>
                      <Checks size={11} weight="bold" className="text-[#0284C7]" />
                    </span>
                  </div>
                  <div className="self-start max-w-[90%] bg-gradient-to-br from-[#0F4D30] to-[#092919] text-white rounded-2xl rounded-tl-xs p-2.5 text-left shadow-[0_8px_18px_-6px_rgba(11,15,12,0.35)]">
                    <p className="text-xs leading-relaxed font-medium">
                      {script.full.stage6_delivered.autoDelivered}
                    </p>
                    <span className="flex items-center justify-end gap-1 font-mono text-[8.5px] text-[#DBF361] mt-1">
                      <span>11:55 AM · Read</span>
                      <Checks size={11} weight="bold" />
                    </span>
                  </div>
                </motion.div>
              )}
            </>
          )}
        </div>

        {/* Bottom Home Indicator Strip */}
        <div className="bg-white py-1.5 flex justify-center border-t border-black/[0.05] shrink-0">
          <div className="w-24 h-1 rounded-full bg-[#141C17]/20" />
        </div>
      </div>
    </div>
  );
};
