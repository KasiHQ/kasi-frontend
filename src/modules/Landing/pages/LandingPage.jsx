import React, { useState, useEffect, Suspense, lazy } from "react";

// Eagerly loaded sections so the entire homepage renders at once with no chunk waterfall
import { NewNav } from "../components/home/NewNav";
import { NewHero } from "../components/home/NewHero";
import PositioningBand from "../components/home/PositioningBand";
import PillarsSection from "../components/home/PillarsSection";
import HowItWorksTeaser from "../components/home/HowItWorksTeaser";
import ActivityStatsSection from "../components/home/ActivityStatsSection";
import LiveProductProof from "../components/home/LiveProductProof";
import DemoVideoSection from "../components/home/DemoVideoSection";
import HomePricingTeaser from "../components/home/HomePricingTeaser";
import AudienceScroller from "../components/home/AudienceScroller";
import BloopFaqSection from "../components/home/BloopFaqSection";
import MarketTeaser from "../components/home/MarketTeaser";
import FinalCtaSection from "../components/home/FinalCtaSection";
import GlobalFooter from "../../../components/common/GlobalFooter";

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
      <PositioningBand />
      <PillarsSection />
      <HowItWorksTeaser />
      <ActivityStatsSection />
      <LiveProductProof />
      <DemoVideoSection />
      <HomePricingTeaser />
      <AudienceScroller />
      <BloopFaqSection />
      <MarketTeaser />
      <FinalCtaSection />
      <GlobalFooter />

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
