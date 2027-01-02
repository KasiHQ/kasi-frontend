import React from 'react';
import { motion } from 'framer-motion';

export const StageRail = ({
  stages = [],
  activeStageIndex = 0,
  autoPlaying = false,
  stageProgressPct = 0,
  onStageClick,
  className = '',
}) => {
  const segmentPct =
    stages.length > 1
      ? Math.min(
          100,
          ((activeStageIndex + (autoPlaying ? stageProgressPct / 100 : 0)) /
            (stages.length - 1)) *
            100
        )
      : 0;

  return (
    <nav
      aria-label="Journey Progress Steps"
      className={`relative z-20 w-full max-w-2xl mx-auto px-3 select-none ${className}`}
    >
      <div className="bg-white/90 backdrop-blur-xl border border-white/95 ring-1 ring-[#141C17]/10 rounded-2xl px-4 sm:px-6 py-2.5 shadow-[0_14px_34px_-10px_rgba(20,28,23,0.14),inset_0_1px_0_rgba(255,255,255,0.95)]">
        <div className="relative flex items-start justify-between">
          {/* 3D Recessed Track + Live Liquid Auto-Play Fill */}
          <div
            aria-hidden="true"
            className="absolute top-3.5 left-5 right-5 h-[3px] bg-[#141C17]/10 rounded-full overflow-hidden shadow-[inset_0_1px_1px_rgba(11,15,12,0.12)]"
          >
            <motion.div
              className="h-full bg-gradient-to-r from-[#0D6E42] via-[#1A8C55] to-[#25D366] rounded-full"
              animate={{ width: `${segmentPct}%` }}
              transition={{ duration: 0.12, ease: 'linear' }}
            />
          </div>

          {stages.map((stage, idx) => {
            const isActive = idx === activeStageIndex;
            const isPassed = idx < activeStageIndex;
            const nodeNum = String(stage.stepNumber).padStart(2, '0');

            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => onStageClick(stage.holdProgress, idx)}
                className="group relative flex flex-col items-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6E42] focus-visible:ring-offset-2 rounded-lg"
                aria-label={`Jump to stage ${stage.stepNumber}: ${stage.title}`}
                aria-current={isActive ? 'step' : undefined}
              >
                {/* 3D Numbered Node Circle */}
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center font-display text-[11px] transition-all duration-300 ${
                    isActive
                      ? 'bg-gradient-to-b from-[#1A7A4A] to-[#0B3D26] text-[#DBF361] font-bold shadow-[0_6px_14px_-3px_rgba(13,110,66,0.45)] ring-4 ring-[#DBF361]/55 scale-110'
                      : isPassed
                      ? 'bg-[#0D6E42] text-white shadow-2xs'
                      : 'bg-white border border-[#141C17]/20 text-[#141C17]/55 shadow-2xs group-hover:border-[#0D6E42]/50 group-hover:text-[#0D6E42]'
                  }`}
                >
                  {isPassed ? (
                    <svg
                      viewBox="0 0 12 12"
                      aria-hidden="true"
                      className="w-3.5 h-3.5 stroke-white fill-none stroke-[2.2] stroke-linecap-round stroke-linejoin-round"
                    >
                      <path d="M2.5 6.2L4.8 8.5L9.5 3.5" />
                    </svg>
                  ) : (
                    <span>{nodeNum}</span>
                  )}
                </div>

                {/* Stage Label */}
                <span
                  className={`mt-1 text-[10px] md:text-xs text-center transition-colors ${
                    isActive
                      ? 'text-[#141C17] font-semibold'
                      : 'text-[#141C17]/60 group-hover:text-[#141C17]/90'
                  } max-w-[64px] sm:max-w-none truncate`}
                >
                  {stage.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
