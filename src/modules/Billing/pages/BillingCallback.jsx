import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, CircleNotch as Loader2, ArrowRight } from '@phosphor-icons/react';
import api from '../../../api/axios';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { AppCard, PillButton, AppBadge } from '../../../components/ui/AppUI';

const BillingCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { fetchUser } = useAuth();
  const { addToast } = useToast();

  const [status, setStatus] = useState('verifying');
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
      const parts = reference.split('-');
      if (parts[0] === 'SUB' && parts.length >= 4) {
        setPlanInfo({
          tier: parts[2],
          type: parts[3],
        });
      }

      await api.post(
        '/api/billing/verify-subscription',
        { reference },
        { headers: { 'Idempotency-Key': `verify_sub_${reference}` } }
      );

      setStatus('success');
      setMessage('Your monthly subscription is active! Your brand-new business limits have been unlocked.');

      if (fetchUser) {
        await fetchUser();
      }

      addToast('Subscription activated successfully!', 'success');

      setTimeout(() => {
        navigate('/settings?tab=billing');
      }, 5000);
    } catch (err) {
      console.error(err);
      setStatus('error');
      setMessage(
        err.response?.data?.error || 'We could not verify your subscription payment at this time. Please try again.'
      );
    }
  };

  const getPlanDetails = () => {
    if (!planInfo.tier) return 'SaaS Plan';
    const tierName = planInfo.tier.charAt(0).toUpperCase() + planInfo.tier.slice(1);
    const typeName = planInfo.type.charAt(0).toUpperCase() + planInfo.type.slice(1);
    return `${tierName} ${typeName} Plan`;
  };

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center p-6">
      <AppCard className="p-8 max-w-md w-full text-center">
        {status === 'verifying' && (
          <div className="flex flex-col items-center space-y-4">
            <Loader2 size={38} className="animate-spin text-[var(--primary)]" />
            <div>
              <h2 className="font-display text-xl font-semibold text-[var(--text)] tracking-[-0.02em]">
                Activating Your Plan
              </h2>
              <p className="text-[var(--text-muted)] text-xs mt-1.5 leading-relaxed">{message}</p>
            </div>
            <div className="w-full bg-[var(--surface-muted)] h-1.5 rounded-full overflow-hidden">
              <div className="bg-[var(--primary)] h-full rounded-full" style={{ width: '45%' }} />
            </div>
          </div>
        )}

        {status === 'success' && (
          <div className="flex flex-col items-center space-y-4">
            <CheckCircle size={36} className="text-[var(--primary)]" />
            <div>
              <AppBadge tone="lime" className="mb-2">
                {getPlanDetails()}
              </AppBadge>
              <h2 className="font-display text-xl font-semibold text-[var(--text)] tracking-[-0.02em]">
                Welcome Aboard
              </h2>
              <p className="text-[var(--text-muted)] text-xs mt-2 leading-relaxed">{message}</p>
            </div>

            <div className="pt-2 w-full">
              <PillButton variant="primary" size="lg" className="w-full" onClick={() => navigate('/settings?tab=billing')}>
                Go to Billing Panel
                <ArrowRight size={15} />
              </PillButton>
              <p className="text-[11px] text-[var(--text-muted)] mt-3">Automatically redirecting you in a moment...</p>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="flex flex-col items-center space-y-4">
            <XCircle size={38} className="text-[var(--badge-danger-text)]" />
            <div>
              <h2 className="font-display text-xl font-semibold text-[var(--text)] tracking-[-0.02em]">
                Activation Blocked
              </h2>
              <p className="text-[var(--text-muted)] text-xs mt-2 leading-relaxed">{message}</p>
            </div>

            <div className="pt-2 w-full space-y-2.5">
              <PillButton
                variant="dark"
                size="lg"
                className="w-full"
                onClick={() => {
                  setStatus('verifying');
                  setMessage('Retrying subscription verification...');
                  verifySubscription();
                }}
              >
                Retry Verification
              </PillButton>
              <PillButton variant="outline" className="w-full" onClick={() => navigate('/settings?tab=billing')}>
                Cancel &amp; Return
              </PillButton>
            </div>
          </div>
        )}
      </AppCard>
    </div>
  );
};

export default BillingCallback;
