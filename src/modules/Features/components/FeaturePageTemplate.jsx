import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { NewNav } from "../../Landing/components/home/NewNav";
import { PartnerStrip } from "../../Landing/components/home/PartnerStrip";
import { GlobalFooter } from "../../../components/common/GlobalFooter";
import { PlushSpotAvatar } from "../../../components/PlushSpotAvatar";

function getFeatureAvatarPreset(badge = "") {
  const b = badge.toLowerCase();
  if (b.includes("sales")) return "sales-card";
  if (b.includes("fulfil")) return "fulfilment-card";
  if (b.includes("deliver")) return "step-fulfil";
  if (b.includes("pay")) return "cta-crown";
  if (b.includes("chat")) return "support-headset";
  if (b.includes("customer") || b.includes("crm")) return "crm-card";
  if (b.includes("analytic") || b.includes("book")) return "step-rules";
  if (b.includes("platform")) return "step-connect";
  return "support-bowtie";
}

/**
 * Frameless rounded product screenshot card (no fake browser chrome or URL bars).
 */
function CleanScreenshotStage({ screenshot, screenshotAlt, screenshotCaption }) {
  return (
    <div>
      <div className="rounded-[34px] bg-[#ECEFE8] p-3.5 sm:p-6">
        <div className="max-h-[540px] rounded-[22px] overflow-hidden bg-white shadow-[0_18px_48px_-16px_rgba(11,15,12,0.12)]">
          <img
            src={screenshot}
            alt={screenshotAlt}
            className="w-full h-auto object-cover object-left-top"
            loading="eager"
          />
        </div>
      </div>

      {screenshotCaption && (
        <p className="mt-3.5 px-2 text-xs sm:text-sm text-[#4E5851]">
          {screenshotCaption}
        </p>
      )}
    </div>
  );
}

const CONTROL_CARD_BGS = ["bg-[#E6F89C]", "bg-[#CCF4E8]", "bg-[#FDE1D3]"];

export function FeaturePageTemplate({
  badge,
  headlinePart1,
  highlightText,
  headlinePart2,
  sub,
  screenshot,
  screenshotAlt,
  screenshotCaption,
  problemHeading,
  problemBody,
  movesTitle = "How it works in practice",
  moves = [],
  controlsTitle = "What you control",
  controls = [],
  ctaHeading,
  ctaSub,
  layoutVariant = "stacked",
}) {
  useEffect(() => {
    document.title = `${badge || "Feature"} | Kasi`;
  }, [badge]);

  return (
    <div className="min-h-screen bg-[#F4F6F1] text-[#0B0F0C] font-bloop selection:bg-[#DBF361] selection:text-[#0B0F0C] overflow-x-clip flex flex-col justify-between">
      <NewNav />

      <main className="flex-1 pt-32 sm:pt-40 pb-16">
        {layoutVariant === "split" ? (
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <div className="lg:col-span-6 text-left">
                {badge && (
                  <span className="font-mono-labels text-xs uppercase tracking-wider text-[#4E5851] block mb-3">
                    {badge}
                  </span>
                )}

                <h1 className="font-display font-normal text-3xl sm:text-5xl lg:text-[54px] text-[#0B0F0C] tracking-[-0.035em] leading-[1.05]">
                  {headlinePart1}{" "}
                  <span className="text-[#1A7A4A]">{highlightText}</span>{" "}
                  {headlinePart2}
                </h1>

                <p className="mt-5 text-base sm:text-lg text-[#4E5851] leading-relaxed">
                  {sub}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link to="/signup" className="pill-btn-dark px-7 py-3.5 text-[15px]">
                    Start free
                  </Link>
                  <Link to="/how-it-works" className="pill-btn-pale px-6 py-3.5 text-[15px]">
                    See how it works
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <CleanScreenshotStage
                  screenshot={screenshot}
                  screenshotAlt={screenshotAlt}
                  screenshotCaption={screenshotCaption}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end pb-10">
              <div className="lg:col-span-7">
                {badge && (
                  <span className="font-mono-labels text-xs uppercase tracking-wider text-[#4E5851] block mb-3">
                    {badge}
                  </span>
                )}
                <h1 className="font-display font-normal text-3xl sm:text-5xl lg:text-[56px] text-[#0B0F0C] tracking-[-0.035em] leading-[1.05]">
                  {headlinePart1}{" "}
                  <span className="text-[#1A7A4A]">{highlightText}</span>{" "}
                  {headlinePart2}
                </h1>
              </div>

              <div className="lg:col-span-5">
                <p className="text-base sm:text-lg text-[#4E5851] leading-relaxed">
                  {sub}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link to="/signup" className="pill-btn-dark px-7 py-3 text-sm">
                    Start free
                  </Link>
                  <Link to="/how-it-works" className="pill-btn-pale px-6 py-3 text-sm">
                    See how it works
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <CleanScreenshotStage
                screenshot={screenshot}
                screenshotAlt={screenshotAlt}
                screenshotCaption={screenshotCaption}
              />
            </div>
          </div>
        )}

        {/* Pastel Problem Callout Card */}
        {problemHeading && (
          <div className="mt-16 sm:mt-22 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-[36px] bg-[#CCF4E8] p-8 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
              <h2 className="lg:col-span-6 font-display font-normal text-2xl sm:text-4xl text-[#0B0F0C] tracking-[-0.03em] leading-[1.1]">
                {problemHeading}
              </h2>
              <p className="lg:col-span-6 text-base sm:text-[17px] text-[#0B0F0C]/80 leading-relaxed">
                {problemBody}
              </p>
            </div>
          </div>
        )}

        {/* 4-Step Sequence Cards */}
        {moves.length > 0 && (
          <div className="mt-18 sm:mt-24 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display font-normal text-3xl sm:text-4xl text-[#0B0F0C] tracking-[-0.03em] mb-8 sm:mb-10">
              {movesTitle}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {moves.map((move, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-[30px] p-7 sm:p-8 shadow-[0_8px_28px_-14px_rgba(11,15,12,0.06)]"
                >
                  <span className="font-mono-labels text-xs text-[#1A7A4A] font-semibold block mb-3">
                    STEP 0{idx + 1}
                  </span>
                  <h3 className="font-display font-medium text-xl sm:text-2xl text-[#0B0F0C] tracking-[-0.02em] mb-2">
                    {move.title}
                  </h3>
                  <p className="text-sm sm:text-[15px] text-[#4E5851] leading-relaxed">
                    {move.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pastel Trio Controls */}
        {controls.length > 0 && (
          <div className="mt-18 sm:mt-24 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display font-normal text-3xl sm:text-4xl text-[#0B0F0C] tracking-[-0.03em] mb-8 sm:mb-10">
              {controlsTitle}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {controls.map((item, idx) => (
                <div
                  key={idx}
                  className={`${
                    CONTROL_CARD_BGS[idx % CONTROL_CARD_BGS.length]
                  } rounded-[32px] p-7 sm:p-8`}
                >
                  <span className="font-mono-labels text-[11px] uppercase tracking-wider text-[#0B0F0C]/60 block mb-4">
                    0{idx + 1}
                  </span>
                  <h3 className="font-display font-medium text-xl text-[#0B0F0C] tracking-[-0.02em] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-[15px] text-[#0B0F0C]/78 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Official Partner Marquee */}
        <div className="mt-12">
          <PartnerStrip />
        </div>

        {/* Closing Card with Mascot */}
        <div className="mt-12 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-[38px] bg-white p-8 sm:p-14 shadow-[0_18px_50px_-18px_rgba(11,15,12,0.08)] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8">
              <h2 className="font-display font-normal text-3xl sm:text-4xl text-[#0B0F0C] tracking-[-0.03em] leading-[1.08]">
                {ctaHeading || "Put Kasi on your shop counter."}
              </h2>
              <p className="mt-3 text-base text-[#4E5851] max-w-xl">
                {ctaSub ||
                  "Link your WhatsApp or Instagram account, add your price list, and take your first order today."}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link to="/signup" className="pill-btn-dark px-7 py-3.5 text-sm">
                  Start free
                </Link>
                <Link to="/pricing" className="pill-btn-pale px-7 py-3.5 text-sm">
                  View pricing
                </Link>
              </div>
            </div>

            <div className="lg:col-span-4 flex justify-center lg:justify-end">
              <PlushSpotAvatar
                preset={getFeatureAvatarPreset(badge)}
                size={148}
                label={`Kasi ${badge || "feature"} specialist avatar`}
              />
            </div>
          </div>
        </div>
      </main>

      <GlobalFooter />
    </div>
  );
}

export default FeaturePageTemplate;
