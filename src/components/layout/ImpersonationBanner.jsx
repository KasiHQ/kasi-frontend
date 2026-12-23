import React, { useState } from 'react';
import { SignOut as LogOut, Eye, CircleNotch as Loader2 } from '@phosphor-icons/react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

const ImpersonationBanner = () => {
  const { user } = useAuth();
  const [returning, setReturning] = useState(false);

  if (!user?.is_impersonated) return null;

  const handleReturnToAdmin = async () => {
    try {
      setReturning(true);
      await api.post('/api/kasisalienceadministration/stop-impersonation');
      window.location.href = '/kasisalienceadministration/users';
    } catch {
      window.location.href = '/login';
    }
  };

  return (
    <div className="sticky top-0 left-0 right-0 z-[100] bg-[#0B0F0C] text-white border-b border-[#DBF361]/30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 py-2 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs sm:text-sm font-medium">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#DBF361] text-[#0B0F0C] shrink-0">
            <Eye size={14} weight="bold" />
          </span>
          <span>
            Signed in as <strong className="text-[#DBF361] font-semibold">{user.business_name}</strong>{' '}
            <span className="text-white/65">({user.email})</span>
          </span>
        </div>
        <button
          type="button"
          onClick={handleReturnToAdmin}
          disabled={returning}
          className="inline-flex items-center gap-1.5 bg-[#DBF361] text-[#0B0F0C] hover:brightness-105 px-4 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm whitespace-nowrap cursor-pointer disabled:opacity-60"
        >
          {returning ? <Loader2 size={14} className="animate-spin" /> : <LogOut size={14} weight="bold" />}
          <span>{returning ? 'Returning...' : 'Return to Admin'}</span>
        </button>
      </div>
    </div>
  );
};

export default ImpersonationBanner;
