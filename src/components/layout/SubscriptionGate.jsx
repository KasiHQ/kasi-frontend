import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LockKey as Lock, ArrowRight } from '@phosphor-icons/react';

const SubscriptionGate = ({ children }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user || user.can_perform_actions) {
    return <>{children}</>;
  }

  const handleUpgrade = () => {
    navigate('/settings?tab=billing');
  };

  return (
    <div className="w-full space-y-4">
      <div className="bg-[var(--badge-warning-bg)] border border-[var(--badge-warning-dot)]/35 rounded-xl py-2.5 px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs select-none">
        <div className="flex items-center gap-2.5">
          <Lock className="w-4 h-4 text-[var(--badge-warning-text)] shrink-0" />
          <div>
            <span className="font-bold text-[var(--badge-warning-text)] mr-2">
              Trial Expired (View-Only Mode)
            </span>
            <span className="text-[var(--text-muted)] font-medium">
              Your free trial has ended. Access is restricted to view-only.
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
          <button
            onClick={() => navigate('/settings')}
            className="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
          >
            Settings
          </button>
          <button
            onClick={handleUpgrade}
            className="px-3.5 py-1.5 bg-[var(--primary)] text-[var(--on-primary)] hover:opacity-92 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
          >
            Upgrade Plan
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      <div className="pointer-events-none select-none opacity-[0.93] transition-opacity duration-300 relative">
        <div
          className="absolute inset-0 z-40 bg-transparent cursor-not-allowed"
          title="Account locked - Upgrade to unlock actions"
        />
        {children}
      </div>
    </div>
  );
};

export default SubscriptionGate;
