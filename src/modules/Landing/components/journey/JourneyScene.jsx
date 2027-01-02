import React, { useState, useEffect, useRef, useId } from 'react';
import { motion, useTransform, useMotionValueEvent, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Play, Pause, ArrowsLeftRight } from '@phosphor-icons/react';
import { useJourneyProgress } from './useJourneyProgress';
import { LANDING_STAGES, FULL_STAGES } from './stages';
import { PhoneChat } from './PhoneChat';
import { VendorPanel } from './VendorPanel';
import { StageRail } from './StageRail';
import { ReducedMotionStoryboard } from './ReducedMotionStoryboard';

function CenterFlowBridge({ stageNumber, isFull }) {
  let reverse = false;
  let badge = 'Live Sync';

  if (!isFull) {
    if (stageNumber === 1) {
      reverse = true;
      badge = 'Linking';
    } else if (stageNumber === 2) {
      reverse = true;
      badge = 'Rules Ready';
    } else if (stageNumber === 3) {
      reverse = false;
      badge = 'Closing';
    } else {
      reverse = true;
      badge = 'Auto Ping';
    }
  } else {
    if (stageNumber === 1) {
      reverse = false;
      badge = 'DM In';
    } else if (stageNumber === 2) {
      reverse = true;
      badge = 'SKU Match';
    } else if (stageNumber === 3) {
      reverse = false;
      badge = 'Agreed';
    } else if (stageNumber === 4) {
      reverse = true;
      badge = 'Pay Link';
    } else if (stageNumber === 5) {
      reverse = false;
      badge = 'Verified';
    } else {
      reverse = true;
      badge = 'Updated';
    }
  }

  return (
    <div className="hidden lg:flex flex-col items-center justify-center gap-2.5 px-1 select-none shrink-0">
      {/* 3D Glass Conduit Capsule */}
      <div className="relative w-20 h-12 rounded-2xl bg-white/75 backdrop-blur-md border border-white/90 shadow-[0_14px_30px_-10px_rgba(11,15,12,0.16),inset_0_1px_1px_rgba(255,255,255,0.95)] flex items-center justify-center px-2">
        {/* Glowing Energy Track */}
        <div className="w-full h-[3px] bg-[#0D6E42]/18 rounded-full relative overflow-hidden">
          <motion.div
            key={`${isFull}-${stageNumber}`}
            className="absolute top-0 h-full w-9 rounded-full bg-gradient-to-r from-transparent via-[#0D6E42] to-[#DBF361]"
            initial={{ left: reverse ? '100%' : '-45%' }}
            animate={{ left: reverse ? '-45%' : '100%' }}
            transition={{ duration: 1.25, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>

        {/* 3D Floating Orb Node */}
        <motion.div
          key={`node-${stageNumber}`}
          initial={{ scale: 0.86 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 320, damping: 20 }}
          className="absolute w-8 h-8 rounded-full bg-gradient-to-b from-[#1A7A4A] to-[#0B3D26] border border-white/40 shadow-[0_8px_18px_-4px_rgba(13,110,66,0.45),inset_0_1px_1px_rgba(255,255,255,0.35)] flex items-center justify-center text-[#DBF361]"
        >
          <ArrowsLeftRight size={14} weight="bold" />
        </motion.div>
      </div>

      <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#DBF361] text-[#141C17] border border-[#0D6E42]/15 shadow-[0_4px_10px_-3px_rgba(219,243,97,0.55)] whitespace-nowrap">
        {badge}
      </span>
    </div>
  );
}

export const JourneyScene = ({ variant = 'landing' }) => {
  const isFull = variant === 'full';
  const stages = isFull ? FULL_STAGES : LANDING_STAGES;
  const skipId = useId();

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const listener = (e) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, []);

  const { containerRef, progress, scrollToProgress } = useJourneyProgress({
    prefersReducedMotion,
  });

  // Auto-play enabled by default so visitors watch the realistic 3D flow live without needing to click
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [autoPlaying, setAutoPlaying] = useState(true);
  const [stageProgressPct, setStageProgressPct] = useState(0);
  const [isInView, setIsInView] = useState(false);
  const [isStageHovered, setIsStageHovered] = useState(false);

  const prevScrollProgressRef = useRef(0);
  const lastManualScrollAtRef = useRef(0);

  // Observe visibility so auto-play runs smoothly while the section is on screen
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [containerRef]);

  // Sync with user / programmatic scroll seamlessly
  useMotionValueEvent(progress, 'change', (latest) => {
    const delta = Math.abs(latest - prevScrollProgressRef.current);
    prevScrollProgressRef.current = latest;

    if (delta > 0.008) {
      lastManualScrollAtRef.current = Date.now();
      const stageIdx = stages.findIndex(
        (s) => latest >= s.range[0] && latest <= s.range[1]
      );
      if (stageIdx !== -1) {
        setActiveStageIndex(stageIdx);
        setStageProgressPct(0);
      }
    }
  });

  // Continuous, non-scroll-hijacking auto-play loop across all stages (01 -> 06 -> 01...)
  useEffect(() => {
    if (!autoPlaying || prefersReducedMotion || !isInView || isStageHovered) {
      return;
    }

    const STEP_DURATION_MS = 3500;
    const TICK_MS = 50;
    let elapsed = 0;

    const timer = setInterval(() => {
      // Yield briefly right after active manual scrolling so scroll & auto-play never fight
      if (Date.now() - lastManualScrollAtRef.current < 2600) {
        return;
      }

      elapsed += TICK_MS;
      const pct = Math.min(100, (elapsed / STEP_DURATION_MS) * 100);
      setStageProgressPct(pct);

      if (elapsed >= STEP_DURATION_MS) {
        elapsed = 0;
        setStageProgressPct(0);
        setActiveStageIndex((prev) => (prev + 1) % stages.length);
      }
    }, TICK_MS);

    return () => clearInterval(timer);
  }, [autoPlaying, prefersReducedMotion, isInView, isStageHovered, stages.length, activeStageIndex]);

  const activeStage = stages[activeStageIndex] || stages[0];

  const phoneScale = useTransform(progress, [0, 0.45, 0.75, 1], [1, 1, 0.99, 0.985]);
  const vendorScale = useTransform(progress, [0, 0.35, 0.7, 1], [0.99, 1, 1, 1]);

  if (prefersReducedMotion) {
    return (
      <section className="relative w-full bg-[#F6F8F3] py-16 text-[#141C17] border-y border-[#141C17]/10">
        <ReducedMotionStoryboard stages={stages} isFull={isFull} />
      </section>
    );
  }

  return (
    <>
      <section
        ref={containerRef}
        style={{ height: isFull ? '340vh' : '320vh' }}
        className="relative w-full bg-[#F6F8F3] text-[#141C17]"
        aria-label={isFull ? 'Interactive Order Journey' : 'Kasi How It Works'}
      >
        <a
          href={`#after-journey-${skipId}`}
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2.5 focus:bg-[#0D6E42] focus:text-white focus:text-xs focus:rounded-full focus:shadow-xl focus:outline-none"
        >
          Skip interactive journey
        </a>

        <ol className="sr-only">
          {stages.map((stage) => (
            <li key={stage.id}>
              <strong>Stage {stage.stepNumber}: {stage.title}</strong> — {stage.desc}
            </li>
          ))}
        </ol>

        {/* Pinned 100svh 3D Studio Stage */}
        <div
          className="sticky top-0 h-[100svh] w-full flex flex-col justify-between overflow-hidden px-4 md:px-8 pt-16 pb-3 md:pt-20 md:pb-5 select-none"
          aria-hidden="true"
        >
          {/* Ambient Studio Background: Paper Dot-Grid + Soft 3D Radial Lighting */}
          <div
            className="absolute inset-0 bg-[#F6F8F3] pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(rgba(20, 28, 23, 0.055) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />
          <div
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[820px] h-[440px] rounded-full opacity-75"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(219,243,97,0.34) 0%, rgba(204,244,232,0.42) 42%, rgba(246,248,243,0) 74%)',
              filter: 'blur(34px)',
            }}
          />

          {/* Top Bar: Step Counter + Active Title with Lime Highlight + Live Auto-Play Control */}
          <header className="relative z-20 max-w-6xl mx-auto w-full flex flex-col sm:flex-row items-center justify-between gap-2 pt-0.5 text-center sm:text-left shrink-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStage.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: 'easeOut' }}
                className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3"
              >
                <div className="flex items-center justify-center sm:justify-start gap-2.5">
                  <span className="font-mono text-xs font-bold text-[#0D6E42] bg-white/90 border border-[#0D6E42]/20 shadow-2xs px-2.5 py-0.5 rounded-full">
                    0{activeStage.stepNumber} / 0{stages.length}
                  </span>
                  <h3 className="font-display text-xl sm:text-2xl md:text-3xl font-medium text-[#141C17] tracking-tight">
                    <span className="bg-[#DBF361] px-2.5 py-0.5 rounded-lg inline-block shadow-[0_3px_10px_rgba(219,243,97,0.45)]">
                      {activeStage.title}
                    </span>
                  </h3>
                </div>
                <p className="text-[#141C17]/72 text-xs sm:text-sm md:text-base font-normal">
                  {activeStage.desc}
                </p>
              </motion.div>
            </AnimatePresence>

            <button
              type="button"
              onClick={() => {
                setAutoPlaying((prev) => !prev);
                setStageProgressPct(0);
              }}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-[#141C17]/12 text-xs font-semibold text-[#141C17] hover:border-[#0D6E42]/45 shadow-[0_4px_12px_rgba(11,15,12,0.06)] transition-all cursor-pointer shrink-0"
            >
              {autoPlaying ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-[#25D366] animate-pulse" />
                  <Pause size={12} weight="fill" className="text-[#0D6E42]" />
                  <span>Pause flow</span>
                </>
              ) : (
                <>
                  <Play size={12} weight="fill" className="text-[#0D6E42]" />
                  <span>Auto-play flow</span>
                </>
              )}
            </button>
          </header>

          {/* Center 3D Spatial Stage: Customer 3D Smartphone ⇄ Neural Conduit ⇄ 3D Kasi OS Window */}
          <main
            onMouseEnter={() => setIsStageHovered(true)}
            onMouseLeave={() => setIsStageHovered(false)}
            className="relative z-10 w-full max-w-6xl mx-auto flex-1 flex items-center justify-center my-auto min-h-0 overflow-visible py-2 [perspective:1500px]"
          >
            {/* Desktop Dual-3D-Device + Bridge Layout */}
            <div className="hidden lg:flex items-center justify-center gap-3 xl:gap-5 w-full px-2">
              {/* Left: 3D Tilted Customer Smartphone */}
              <motion.div
                style={{ scale: phoneScale }}
                className="relative w-[360px] xl:w-[378px] shrink-0 transition-transform duration-500 ease-out [transform:rotateY(7.5deg)_rotateX(1.5deg)_translateZ(0)] hover:[transform:rotateY(2deg)_rotateX(0.5deg)_translateZ(10px)]"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-4 left-6 right-6 h-7 rounded-full bg-[#0B0F0C]/20 blur-xl"
                />
                <PhoneChat
                  stageNumber={activeStage.stepNumber}
                  isFull={isFull}
                />
              </motion.div>

              {/* Center: 3D Animated Flow Bridge */}
              <CenterFlowBridge
                stageNumber={activeStage.stepNumber}
                isFull={isFull}
              />

              {/* Right: 3D Tilted Kasi Merchant OS Window */}
              <motion.div
                style={{ scale: vendorScale }}
                className="relative flex-1 max-w-[540px] min-w-0 transition-transform duration-500 ease-out [transform:rotateY(-7deg)_rotateX(1.5deg)_translateZ(0)] hover:[transform:rotateY(-2deg)_rotateX(0.5deg)_translateZ(10px)]"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-4 left-8 right-8 h-8 rounded-full bg-[#0B0F0C]/20 blur-xl"
                />
                <VendorPanel
                  stageNumber={activeStage.stepNumber}
                  isFull={isFull}
                />
              </motion.div>
            </div>

            {/* Mobile / Tablet Layout */}
            <div className="lg:hidden w-full max-w-[380px] mx-auto flex justify-center">
              {activeStage.stepNumber <= (isFull ? 3 : 2) ? (
                <PhoneChat
                  stageNumber={activeStage.stepNumber}
                  isFull={isFull}
                  className="w-full"
                />
              ) : (
                <VendorPanel
                  stageNumber={activeStage.stepNumber}
                  isFull={isFull}
                  className="w-full"
                />
              )}
            </div>
          </main>

          {/* Bottom Rail: 3D Frosted Glass Progress Dock */}
          <footer className="relative z-20 max-w-3xl mx-auto w-full flex flex-col items-center pb-1 shrink-0">
            <StageRail
              stages={stages}
              activeStageIndex={activeStageIndex}
              autoPlaying={autoPlaying}
              stageProgressPct={stageProgressPct}
              onStageClick={(targetHold, clickedIdx) => {
                if (typeof clickedIdx === 'number') {
                  setActiveStageIndex(clickedIdx);
                  setStageProgressPct(0);
                } else {
                  scrollToProgress(targetHold);
                }
              }}
            />
          </footer>
        </div>
      </section>

      <div id={`after-journey-${skipId}`} />
      <div id={`after-journey-${variant}`} />

      {!isFull && (
        <div
          data-testid="after-journey-cta"
          className="relative z-20 w-full py-14 bg-[#F6F8F3] border-t border-[#141C17]/10 text-center"
        >
          <Link
            to="/how-it-works"
            className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#0D6E42] text-white hover:bg-[#1C774E] transition-all font-semibold text-sm shadow-md hover:shadow-lg hover:-translate-y-0.5 group"
          >
            <span>See how Kasi works</span>
            <span className="transition-transform group-hover:translate-x-1">→</span>
          </Link>
        </div>
      )}
    </>
  );
};

export default JourneyScene;
