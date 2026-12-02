import React, { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowRight, Check } from "@phosphor-icons/react";
import { PlushSpotAvatar } from "../../../../components/PlushSpotAvatar";

const KASI_FAQS = [
  {
    q: "Will it quote the wrong price to my customers?",
    checks: ["Read your catalog & floor rules", "Checked negotiation limits"],
    a: "Kasi only quotes and negotiates inside the exact price limits you set for each product. It holds your starting price, never crosses your minimum price floor, and flags you if a request is outside your delivery radius.",
    sources: ["Source · Sales Engine rules", "Source · Owner hand-off"],
  },
  {
    q: "Can I see every chat and step in myself?",
    checks: ["Checked Live Chats oversight", "Verified manual mute"],
    a: "Yes. Every WhatsApp, Instagram, Messenger, and Telegram thread is visible live in your workspace with a one-line summary. You can whisper a single instruction to Kasi or mute it to reply directly anytime.",
    sources: ["Source · Chats & Control", "Source · Instruct Kasi"],
  },
  {
    q: "How do customer payments and settlements work?",
    checks: ["Checked Paystack subaccount rails", "Verified webhook flow"],
    a: "Kasi sends an official Paystack checkout link inside the chat and only marks an order paid when Paystack confirms via webhook. Settlements deposit directly into your linked Nigerian bank account.",
    sources: ["Source · Paystack integration", "Source · Payments"],
  },
  {
    q: "How does the WhatsApp connection work?",
    checks: ["Checked Meta Cloud API", "Verified number ownership"],
    a: "We connect via the official Meta WhatsApp Business Cloud API alongside Instagram Direct, Messenger, and Telegram. Your number stays yours, and your customers don't download any extra app.",
    sources: ["Source · Platforms", "Source · Meta Cloud API"],
  },
  {
    q: "Are there setup fees, or can I cancel anytime?",
    checks: ["Checked subscription terms", "Verified 14-day trial"],
    a: "There are zero upfront setup fees. You start with a 14-day free trial, choose a flat monthly plan (from ₦15,000 for service vendors or ₦18,000 for product vendors), and can upgrade, downgrade, or cancel anytime from your dashboard.",
    sources: ["Source · Pricing plans", "Source · Billing"],
  },
];

export function BloopFaqSection({ customFaqs }) {
  const faqs = customFaqs || KASI_FAQS;
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [isAnswering, setIsAnswering] = useState(false);
  const answerTimerRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const handleSelectFaq = (idx) => {
    setSelectedIdx(idx);
    if (!shouldReduceMotion) {
      setIsAnswering(true);
      clearTimeout(answerTimerRef.current);
      answerTimerRef.current = setTimeout(() => setIsAnswering(false), 680);
    }
  };

  const current = faqs[selectedIdx] || faqs[0];

  return (
    <section id="faq" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-[1320px] mx-auto font-bloop">
      <div className="max-w-xl mb-10 sm:mb-12">
        <h2 className="font-display font-normal text-3xl sm:text-4xl lg:text-[46px] text-[#0B0F0C] tracking-[-0.032em] leading-[1.08]">
          Questions sellers ask first.
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Question Pills */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          {faqs.map((item, idx) => {
            const isActive = idx === selectedIdx;
            return (
              <button
                key={item.q}
                type="button"
                onClick={() => handleSelectFaq(idx)}
                className={`w-full text-left rounded-[24px] px-6 py-5 flex items-center justify-between gap-4 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A] ${
                  isActive
                    ? "bg-[#0B0F0C] text-white shadow-[0_14px_34px_-10px_rgba(11,15,12,0.28)]"
                    : "bg-white text-[#0B0F0C] hover:bg-[#FAFBF8] shadow-[0_2px_10px_rgba(11,15,12,0.03)]"
                }`}
              >
                <span className="text-[15px] sm:text-base font-normal leading-snug">
                  {item.q}
                </span>
                <span
                  className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-transform ${
                    isActive
                      ? "bg-[#DBF361] text-[#0B0F0C]"
                      : "bg-[#ECEFE8] text-[#0B0F0C]/75"
                  }`}
                >
                  <ArrowRight size={15} weight="bold" />
                </span>
              </button>
            );
          })}
        </div>

        {/* Right Column: Animated Chat Answer Panel with Mascot Avatar */}
        <div className="lg:col-span-7 rounded-[36px] bg-white p-6 sm:p-9 shadow-[0_16px_48px_-16px_rgba(11,15,12,0.06)]">
          {/* Chat Header */}
          <div className="flex items-center justify-between gap-4 pb-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#F4F6F1] flex items-center justify-center shrink-0">
                <PlushSpotAvatar
                  preset="faq"
                  size={42}
                  state={isAnswering ? "working" : "default"}
                  label="Kasi FAQ assistant avatar"
                />
              </div>
              <div>
                <div className="text-sm font-semibold text-[#0B0F0C]">Kasi</div>
                <div className="text-xs text-[#4E5851]">
                  answers from our official policies
                </div>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 font-mono-labels text-xs text-[#1A7A4A]">
              <span className="w-2 h-2 rounded-full bg-[#1A7A4A]" />
              <span>live</span>
            </div>
          </div>

          {/* Inner Conversation Canvas */}
          <div className="rounded-[28px] bg-[#F4F6F1] p-5 sm:p-7 min-h-[290px] flex flex-col justify-between">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.q}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="space-y-4"
              >
                {/* Right-aligned Dark Question Bubble */}
                <div className="flex justify-end">
                  <div className="bg-[#0B0F0C] text-white text-sm sm:text-[15px] px-5 py-3.5 rounded-[20px] rounded-br-xs max-w-[88%]">
                    {current.q}
                  </div>
                </div>

                {/* Mono Check Pills */}
                {current.checks && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {current.checks.map((chk) => (
                      <span
                        key={chk}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-[11.5px] font-mono-labels text-[#4E5851]"
                      >
                        <Check size={11} weight="bold" className="text-[#1A7A4A]" />
                        <span>{chk}</span>
                      </span>
                    ))}
                  </div>
                )}

                {/* Pastel Lime-to-Mint Answer Bubble */}
                <div className="rounded-[24px] bg-gradient-to-r from-[#E6F89C] to-[#CCF4E8] p-5 sm:p-6 text-[#0B0F0C]">
                  <p className="text-sm sm:text-[15.5px] leading-relaxed text-[#0B0F0C]/90">
                    {current.a}
                  </p>

                  {current.sources && (
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      {current.sources.map((src) => (
                        <span
                          key={src}
                          className="px-3 py-1 rounded-full bg-white/85 font-mono-labels text-[11px] text-[#0B0F0C]/75"
                        >
                          {src}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Direct Support Strip */}
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <div>
              <div className="text-sm font-medium text-[#0B0F0C]">
                Didn&apos;t see your question?
              </div>
              <div className="text-xs text-[#4E5851] mt-0.5">
                Our team in Abuja &amp; Lagos replies directly.
              </div>
            </div>

            <div className="inline-flex items-center gap-3 rounded-full bg-[#F4F6F1] pl-4 pr-1.5 py-1.5 self-start sm:self-auto">
              <span className="text-xs sm:text-sm text-[#0B0F0C]/80">
                support@usekasi.com
              </span>
              <Link
                to="/contact"
                className="px-4 py-2 rounded-full bg-[#DBF361] text-[#0B0F0C] text-xs font-semibold hover:brightness-105 transition-all"
              >
                Write
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default BloopFaqSection;
