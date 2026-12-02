import React, { useState, useEffect } from "react";
import { WaitlistModal } from "../components/WaitlistModal";

// Bloop-Style Modular Homepage Sections
import { NewNav } from "../components/home/NewNav";
import { NewHero } from "../components/home/NewHero";
import { PositioningBand } from "../components/home/PositioningBand";
import { PillarsSection } from "../components/home/PillarsSection";
import { HowItWorksTeaser } from "../components/home/HowItWorksTeaser";
import { ActivityStatsSection } from "../components/home/ActivityStatsSection";
import { LiveProductProof } from "../components/home/LiveProductProof";
import { DemoVideoSection } from "../components/home/DemoVideoSection";
import { HumanBand } from "../components/home/HumanBand";
import { AudienceScroller } from "../components/home/AudienceScroller";
import { BloopFaqSection } from "../components/home/BloopFaqSection";
import { MarketTeaser } from "../components/home/MarketTeaser";
import { FinalCtaSection } from "../components/home/FinalCtaSection";
import { GlobalFooter } from "../../../components/common/GlobalFooter";

const LandingPage = () => {
  const [isWaitlistOpen, setIsWaitlistOpen] = useState(false);

  useEffect(() => {
    document.title = "Kasi | The AI Agent and Operating System for Social Commerce";
  }, []);

  return (
    <div className="min-h-screen bg-[#F4F6F1] text-[#0B0F0C] font-bloop selection:bg-[#DBF361] selection:text-[#0B0F0C] overflow-x-clip w-full relative">
      {/* Floating Pill Nav Bar */}
      <NewNav />

      {/* Split Hero + Animated Mascot + Floating Chips + Live ChatStage + Dual Logo Marquee */}
      <NewHero />

      {/* Scroll-Driven Pitch Card */}
      <PositioningBand />

      {/* Three Pastel Capability Cards (It sells / It fulfils / It grows) + Peeking Mascot */}
      <PillarsSection />

      {/* Horizontal 4-Node Stepper + Interactive Panel ("Connect once. Let Kasi run the counter.") */}
      <HowItWorksTeaser />

      {/* Live Mascot Activity Stream + 3 Stacked Pastel Stat Cards */}
      <ActivityStatsSection />

      {/* Interactive Live Chats ("Instruct Kasi") + Orders & Fulfilment Sheets */}
      <LiveProductProof />

      {/* Explainer Video (#demo-video) */}
      <DemoVideoSection />

      {/* Real Merchant Stories (Folake, Emeka, Arike) */}
      <HumanBand />

      {/* 5 High-Volume Shop Categories */}
      <AudienceScroller />

      {/* Interactive Chat-Bubble FAQ with Mascot Avatar */}
      <BloopFaqSection />

      {/* Kasi Market Strip */}
      <MarketTeaser />

      {/* Closing CTA with Mascot */}
      <FinalCtaSection />

      {/* Dark Rounded Footer with Giant Gradient "kasi" Wordmark + Perched Mascot */}
      <GlobalFooter />

      {/* Preserved Lead Capture Modal */}
      <WaitlistModal
        isOpen={isWaitlistOpen}
        onClose={() => setIsWaitlistOpen(false)}
      />
    </div>
  );
};

export default LandingPage;
