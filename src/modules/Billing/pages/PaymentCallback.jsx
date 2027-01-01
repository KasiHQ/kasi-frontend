import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle as CheckCircle2, XCircle, CircleNotch as Loader2 } from '@phosphor-icons/react';
import api from '../../../api/axios';
import { useAuth } from '../../../context/AuthContext';
import { AppCard, PillButton } from '../../../components/ui/AppUI';

const PaymentCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { fetchUser } = useAuth();

  const [status, setStatus] = useState('verifying');
  const [message, setMessage] = useState('Verifying your payment...');

  useEffect(() => {
    verifyPayment();
  }, []);

  const verifyPayment = async () => {
    const reference = searchParams.get('reference') || searchParams.get('trxref');
    const packageId = localStorage.getItem('pending_package_id');

    if (!reference) {
      setStatus('error');
      setMessage('No payment reference found.');
      return;
    }

    if (!packageId) {
      setStatus('error');
      setMessage('Session expired. Please contact support if you were charged.');
      return;
    }

    try {
      await api.post(
        '/api/billing/verify-topup',
        { reference, package_id: packageId },
        { headers: { 'Idempotency-Key': `verify_${reference}` } }
      );

      setStatus('success');
      setMessage('Payment successful! Your credits have been updated.');
      localStorage.removeItem('pending_package_id');
      await fetchUser();
      setTimeout(() => navigate('/billing'), 3000);
    } catch (err) {
      setStatus('error');
      setMessage(err.response?.data?.error || 'Payment verification failed.');
      localStorage.removeItem('pending_package_id');
    }
  };

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-6">
      <AppCard className="p-8 max-w-sm w-full text-center">
        {status === 'verifying' && (
          <div className="flex flex-col items-center space-y-3.5">
            <Loader2 size={36} className="animate-spin text-[var(--primary)]" />
            <h2 className="font-display text-lg font-semibold text-[var(--text)]">Processing Payment</h2>
            <p className="text-[var(--text-muted)] text-xs">{message}</p>
          </div>
        )}

        {status === 'success' && (
          <div className="flex flex-col items-center space-y-3.5">
            <CheckCircle2 size={34} className="text-[var(--primary)]" />
            <h2 className="font-display text-lg font-semibold text-[var(--text)]">Top Up Successful</h2>
            <p className="text-[var(--text-muted)] text-xs">{message}</p>
            <p className="text-[11px] text-[var(--text-muted)] mt-2">Redirecting you back to your wallet...</p>
          </div>
        )}

        {status === 'error' && (
          <div className="flex flex-col items-center space-y-3.5">
            <XCircle size={34} className="text-[var(--badge-danger-text)]" />
            <h2 className="font-display text-lg font-semibold text-[var(--text)]">Payment Failed</h2>
            <p className="text-[var(--text-muted)] text-xs">{message}</p>
            <PillButton variant="outline" className="mt-3" onClick={() => navigate('/billing')}>
              Return to Wallet
            </PillButton>
          </div>
        )}
      </AppCard>
    </div>
  );
};

export default PaymentCallback;
