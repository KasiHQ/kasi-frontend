import React, { useState, useEffect, Suspense, lazy } from "react";

// Above-the-fold Hero & Nav (Eager for instant LCP & FCP)
import { NewNav } from "../components/home/NewNav";
import { NewHero } from "../components/home/NewHero";

// Below-the-fold sections code-split so initial homepage bundle stays lean
const PositioningBand = lazy(() => import("../components/home/PositioningBand"));
const PillarsSection = lazy(() => import("../components/home/PillarsSection"));
const HowItWorksTeaser = lazy(() => import("../components/home/HowItWorksTeaser"));
const ActivityStatsSection = lazy(() => import("../components/home/ActivityStatsSection"));
const LiveProductProof = lazy(() => import("../components/home/LiveProductProof"));
const DemoVideoSection = lazy(() => import("../components/home/DemoVideoSection"));
const HumanBand = lazy(() => import("../components/home/HumanBand"));
const AudienceScroller = lazy(() => import("../components/home/AudienceScroller"));
const BloopFaqSection = lazy(() => import("../components/home/BloopFaqSection"));
const MarketTeaser = lazy(() => import("../components/home/MarketTeaser"));
const FinalCtaSection = lazy(() => import("../components/home/FinalCtaSection"));
const GlobalFooter = lazy(() => import("../../../components/common/GlobalFooter"));
const WaitlistModal = lazy(() =>
  import("../components/WaitlistModal").then((m) => ({ default: m.WaitlistModal }))
);

const LandingPage = () => {
  const [isWaitlistOpen, setIsWaitlistOpen] = useState(false);

  useEffect(() => {
    document.title = "Kasi | The AI Agent and Operating System for Social Commerce";
  }, []);

  return (
    <div className="min-h-screen bg-[#F4F6F1] text-[#0B0F0C] font-bloop selection:bg-[#DBF361] selection:text-[#0B0F0C] overflow-x-clip w-full relative">
      {/* Floating Pill Nav Bar */}
      <NewNav />

      {/* Split Hero + Animated Mascot + Phone ChatStage + Dual Logo Marquee */}
      <NewHero />

      {/* Below-the-fold sections */}
      <Suspense fallback={<div className="min-h-[400px]" />}>
        <PositioningBand />
        <PillarsSection />
        <HowItWorksTeaser />
        <ActivityStatsSection />
        <LiveProductProof />
        <DemoVideoSection />
        <HumanBand />
        <AudienceScroller />
        <BloopFaqSection />
        <MarketTeaser />
        <FinalCtaSection />
        <GlobalFooter />
      </Suspense>

      {isWaitlistOpen && (
        <Suspense fallback={null}>
          <WaitlistModal
            isOpen={isWaitlistOpen}
            onClose={() => setIsWaitlistOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
};

export default LandingPage;
