import React from 'react';

const StatsCard = ({ label, value, isPrimary = false }) => {
  return (
    <div
      className={
        isPrimary
          ? 'bg-[#0B0F0C] p-5 rounded-xl border border-[#0B0F0C] shadow-[0_2px_6px_rgba(11,15,12,0.10)] transition-colors'
          : 'bg-white p-5 rounded-xl border border-[#E4E8DF] shadow-[0_1px_2px_rgba(11,15,12,0.03)] hover:border-[#CFD6C8] transition-colors'
      }
    >
      <div className="min-w-0">
        <p
          className={`font-mono-labels text-[10px] font-medium uppercase tracking-[0.06em] truncate ${
            isPrimary ? 'text-[#A6B0A9]' : 'text-[#4E5851]'
          }`}
          title={label}
        >
          {label}
        </p>
        <h3
          className={
            isPrimary
              ? 'font-display text-2xl sm:text-[28px] font-bold text-white tracking-[-0.03em] tabular-nums truncate mt-1.5'
              : 'font-display text-lg sm:text-xl font-semibold text-[#0B0F0C] tracking-[-0.02em] tabular-nums truncate mt-1.5'
          }
          title={value}
        >
          {value}
        </h3>
      </div>
    </div>
  );
};

export default StatsCard;
