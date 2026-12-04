import React from 'react';
import clsx from 'clsx';

const StatsCard = ({ icon: Icon, label, value, iconColor = 'text-[#1A7A4A]', iconBg = 'bg-[#CCF4E8]' }) => {
  return (
    <div className="bg-white p-5 rounded-3xl border border-[#E4E8DF] shadow-[0_1px_2px_rgba(11,15,12,0.03)] hover:border-[#CFD6C8] transition-colors">
      <div className="flex items-center gap-4">
        <div className={clsx("w-10 h-10 rounded-full flex items-center justify-center shrink-0", iconBg)}>
            <Icon size={20} className={iconColor} />
        </div>
        <div className="min-w-0 flex-1">
            <p className="font-mono-labels text-[#4E5851] text-[10px] font-medium uppercase tracking-[0.06em] truncate" title={label}>{label}</p>
            <h3 className="font-display text-lg sm:text-xl font-semibold text-[#0B0F0C] tracking-[-0.02em] tabular-nums truncate mt-0.5" title={value}>{value}</h3>
        </div>
      </div>
    </div>
  );
};

export default StatsCard;
