import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, CircleNotch as Loader2, Lightning as Sparkles, ArrowRight } from '@phosphor-icons/react';
import api from '../../../api/axios';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';

const BillingCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { fetchUser } = useAuth();
  const { addToast } = useToast();
  
  const [status, setStatus] = useState('verifying'); // verifying, success, error
  const [message, setMessage] = useState('Verifying your Kasi subscription activation...');
  const [planInfo, setPlanInfo] = useState({ tier: '', type: '' });

  useEffect(() => {
    verifySubscription();
  }, []);

  const verifySubscription = async () => {
    const reference = searchParams.get('reference') || searchParams.get('trxref');

    if (!reference) {
      setStatus('error');
      setMessage('No billing transaction reference was found. Please contact Kasi support.');
      return;
    }

    try {
      // Decode potential plan details from the reference SUB-userId-tier-type-timestamp-nonce
      const parts = reference.split('-');
      if (parts[0] === 'SUB' && parts.length >= 4) {
        setPlanInfo({
          tier: parts[2],
          type: parts[3]
        });
      }

      const res = await api.post('/api/billing/verify-subscription', {
        reference
      }, {
        headers: {
          'Idempotency-Key': `verify_sub_${reference}`
        }
      });
      
      setStatus('success');
      setMessage('Your monthly subscription is active! Your brand-new business limits have been unlocked.');
      
      // Update global user details so the sidebar, settings, and badges update immediately
      if (fetchUser) {
        await fetchUser();
      }
      
      addToast('Subscription activated successfully!', 'success');
      
      // Automatically redirect to Billing Settings after 5 seconds
      setTimeout(() => {
        navigate('/settings?tab=billing');
      }, 5000);
      
    } catch (err) {
      console.error(err);
      setStatus('error');
      setMessage(err.response?.data?.error || 'We could not verify your subscription payment at this time. Please try again.');
    }
  };

  const getPlanDetails = () => {
    if (!planInfo.tier) return 'SaaS Plan';
    const tierName = planInfo.tier.charAt(0).toUpperCase() + planInfo.tier.slice(1);
    const typeName = planInfo.type.charAt(0).toUpperCase() + planInfo.type.slice(1);
    return `${tierName} ${typeName} Plan`;
  };

  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center p-6 bg-[#F4F6F1]">
      <div className="bg-white dark:bg-gray-800 rounded-3xl border border-[#E4E8DF] dark:border-gray-700/50 shadow-[0_1px_2px_rgba(11,15,12,0.04)] p-8 max-w-md w-full text-center">
        
        {/* Badge header */}
        <div className="flex justify-center mb-6">
          <div className="w-12 h-12 bg-[#CCF4E8] rounded-2xl flex items-center justify-center text-[#1A7A4A]">
            <Sparkles size={22} />
          </div>
        </div>

        {/* ── VERIFYING STATE ──────────────────── */}
        {status === 'verifying' && (
          <div className="flex flex-col items-center space-y-5">
            <div className="py-2">
              <Loader2 size={48} className="animate-spin text-[#1A7A4A]" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-[#0B0F0C] tracking-tight">Activating Your Plan</h2>
              <p className="text-[#4E5851] text-sm mt-2 leading-relaxed">{message}</p>
            </div>
            <div className="w-full bg-[#ECEFE8] h-1.5 rounded-full overflow-hidden">
              <div className="bg-[#1A7A4A] h-full rounded-full animate-infinite-loading" style={{ width: '45%' }} />
            </div>
          </div>
        )}

        {/* ── SUCCESS STATE ────────────────────── */}
        {status === 'success' && (
          <div className="flex flex-col items-center space-y-5">
            <div className="w-16 h-16 bg-[#CCF4E8] rounded-full flex items-center justify-center">
              <CheckCircle size={36} className="text-[#1A7A4A]" />
            </div>
            
            <div>
              <span className="px-3.5 py-1 text-xs font-bold bg-[#ECEFE8] text-[#1A7A4A] border border-[#E4E8DF] rounded-full inline-block uppercase tracking-wider mb-2">
                {getPlanDetails()}
              </span>
              <h2 className="font-display text-2xl font-bold text-[#0B0F0C] tracking-tight">Welcome Aboard</h2>
              <p className="text-[#4E5851] text-sm mt-3 leading-relaxed">{message}</p>
            </div>

            <div className="pt-2 w-full">
              <button 
                onClick={() => navigate('/settings?tab=billing')}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-6 bg-[#1A7A4A] hover:bg-[#14603A] text-white font-semibold rounded-2xl transition-colors cursor-pointer"
              >
                Go to Billing Panel
                <ArrowRight size={16} />
              </button>
              <p className="text-xs text-[#6E7871] mt-4">Automatically redirecting you in a moment...</p>
            </div>
          </div>
        )}

        {/* ── ERROR STATE ──────────────────────── */}
        {status === 'error' && (
          <div className="flex flex-col items-center space-y-5">
            <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center relative animate-shake">
              <XCircle size={44} className="text-red-500" />
            </div>
            
            <div>
              <h2 className="text-2xl font-black text-dark tracking-tight">Activation Blocked</h2>
              <p className="text-gray-500 text-sm mt-3 leading-relaxed">{message}</p>
            </div>

            <div className="pt-2 w-full space-y-3">
              <button 
                onClick={() => {
                  setStatus('verifying');
                  setMessage('Retrying subscription verification...');
                  verifySubscription();
                }}
                className="w-full py-3.5 px-6 bg-dark hover:bg-gray-800 text-white font-bold rounded-xl transition-all duration-200"
              >
                Retry Verification
              </button>
              <button 
                onClick={() => navigate('/settings?tab=billing')}
                className="w-full py-3 px-6 bg-gray-50 hover:bg-gray-100 text-gray-600 font-bold rounded-xl transition-colors text-sm"
              >
                Cancel & Return
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default BillingCallback;
