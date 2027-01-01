import React, { useState, useEffect } from 'react';
import { CreditCard, Check, WarningCircle as AlertCircle } from '@phosphor-icons/react';
import api from '../../../api/axios';
import { useToast } from '../../../context/ToastContext';
import useNetwork from '../../../hooks/useNetwork';
import {
  AppSectionLabel,
  AppCard,
  AppPageHeader,
  PillButton,
  AppBadge,
  AppTable,
  AppThead,
  AppTh,
  AppTbody,
} from '../../../components/ui/AppUI';

const loadPaystack = () => {
  return new Promise((resolve) => {
    if (window.PaystackPop) {
      resolve(window.PaystackPop);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://js.paystack.co/v1/inline.js';
    script.onload = () => resolve(window.PaystackPop);
    document.body.appendChild(script);
  });
};

const BillingDashboard = () => {
  const { addToast } = useToast();
  const isOnline = useNetwork();

  const [balance, setBalance] = useState(0);
  const [packages, setPackages] = useState({});
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingPkg, setProcessingPkg] = useState(null);

  useEffect(() => {
    fetchWalletData();
    loadPaystack();
  }, []);

  const fetchWalletData = async () => {
    try {
      if (!isOnline) {
        setLoading(false);
        return;
      }
      const [walletRes, pkgsRes] = await Promise.all([
        api.get('/api/billing/wallet'),
        api.get('/api/billing/packages'),
      ]);
      setBalance(walletRes.data.kasi_credits);
      setTransactions(walletRes.data.transactions || []);
      setPackages(pkgsRes.data || {});
    } catch {
      addToast('Failed to load wallet data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleTopup = async (pkgId) => {
    setProcessingPkg(pkgId);
    try {
      const idempotencyKey = `init_${pkgId}_${Date.now()}`;
      const initRes = await api.post(
        '/api/billing/initialize-topup',
        {
          package_id: pkgId,
          callback_url: `${window.location.origin}/payment/callback`,
        },
        {
          headers: { 'Idempotency-Key': idempotencyKey },
        }
      );
      const { authorization_url } = initRes.data;
      localStorage.setItem('pending_package_id', pkgId);
      window.location.href = authorization_url;
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to initialize payment', 'error');
      setProcessingPkg(null);
    }
  };

  const isDebt = balance < 0;

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-7 w-7 border-2 border-[var(--primary)] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {!isOnline && (
        <div className="bg-[var(--badge-warning-bg)] text-[var(--badge-warning-text)] px-4 py-3 rounded-xl text-xs font-medium flex items-center justify-center border border-[var(--badge-warning-dot)]/30">
          Billing &amp; Wallet are dynamic and unavailable in Offline Mode.
        </div>
      )}

      <AppPageHeader title="Wallet & Billing" subtitle="Manage your Kasi Credits to keep your AI Sales Agent running." />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Single Dark Highlight Card for Current Kasi Credits */}
        <div className="lg:col-span-2 kasi-highlight-card bg-[var(--highlight-bg)] border border-[var(--highlight-border)] rounded-xl p-6 text-[var(--highlight-text)] flex flex-col sm:flex-row justify-between items-start sm:items-end gap-5">
          <div>
            <span className="font-mono-labels text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--highlight-muted)] block mb-1.5">
              Current Kasi Credits
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] tabular-nums">
                {balance}
              </span>
              <span className="text-[var(--highlight-muted)] text-xs font-medium">Credits</span>
            </div>

            {isDebt ? (
              <div className="mt-3.5 inline-flex items-center gap-1.5 bg-[var(--badge-danger-bg)] text-[var(--badge-danger-text)] px-3 py-1 rounded-full text-xs font-semibold">
                <AlertCircle size={14} />
                Operating on credit debt limit ({balance}/-20)
              </div>
            ) : (
              <div className="mt-3.5">
                <AppBadge tone="lime" dot>
                  AI Agent Active &amp; Ready
                </AppBadge>
              </div>
            )}
          </div>

          <div className="bg-white/10 rounded-xl p-4 w-full sm:w-auto border border-white/15">
            <span className="font-mono-labels text-[10px] uppercase tracking-[0.06em] text-[var(--highlight-muted)] block mb-1">
              Estimated Value
            </span>
            <div className="font-display font-bold text-lg tabular-nums">
              ₦{(balance > 0 ? balance * 20 : 0).toLocaleString()}
            </div>
            <div className="text-[11px] text-[var(--highlight-muted)] mt-0.5">1 Credit = 1 AI Invoice</div>
          </div>
        </div>

        {/* How it works info — flat card, no decorative icon */}
        <AppCard className="flex flex-col justify-center space-y-3">
          <AppSectionLabel>Pay-As-You-Go</AppSectionLabel>
          <ul className="space-y-2.5 text-xs text-[var(--text-secondary)] leading-relaxed">
            <li className="flex gap-2">
              <span className="text-[var(--primary)] font-bold">•</span>
              <span>No monthly lock-in on credit top-ups.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-[var(--primary)] font-bold">•</span>
              <span>1 Credit is deducted only when Kasi closes a deal and generates an invoice.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-[var(--primary)] font-bold">•</span>
              <span>If your balance reaches -20, negotiation pauses until you top up.</span>
            </li>
          </ul>
        </AppCard>
      </div>

      {/* Top Up Packages */}
      <div className="space-y-3.5">
        <AppSectionLabel className="block">Recharge Credits</AppSectionLabel>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.entries(packages).map(([pkgId, pkg]) => (
            <AppCard key={pkgId} className="flex flex-col justify-between space-y-5">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <AppSectionLabel>{pkg.name}</AppSectionLabel>
                  {pkg.credits >= 500 && <AppBadge tone="lime">Popular</AppBadge>}
                </div>
                <div className="font-display text-2xl font-bold text-[var(--text)] tracking-[-0.03em] tabular-nums">
                  ₦{pkg.price_ngn.toLocaleString()}
                </div>

                <div className="space-y-2 mt-4 text-xs text-[var(--text-secondary)]">
                  <div className="flex items-center gap-2">
                    <Check size={14} className="text-[var(--primary)]" weight="bold" />
                    <span>{pkg.credits} AI Sales Conversions</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check size={14} className="text-[var(--primary)]" weight="bold" />
                    <span>Lifetime Validity</span>
                  </div>
                </div>
              </div>

              <PillButton
                variant={pkg.credits >= 500 ? 'primary' : 'outline'}
                className="w-full"
                onClick={() => handleTopup(pkgId)}
                disabled={processingPkg === pkgId}
              >
                {processingPkg === pkgId ? (
                  <span className="animate-pulse">Connecting to Paystack...</span>
                ) : (
                  <>
                    <CreditCard size={15} />
                    Buy Now
                  </>
                )}
              </PillButton>
            </AppCard>
          ))}
        </div>
      </div>

      {/* Transaction History */}
      <div className="space-y-3">
        <AppSectionLabel className="block">Recent Transactions</AppSectionLabel>
        <AppTable>
          <AppThead>
            <tr>
              <AppTh>Description</AppTh>
              <AppTh>Type</AppTh>
              <AppTh>Amount</AppTh>
              <AppTh>Date</AppTh>
            </tr>
          </AppThead>
          <AppTbody>
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-8 text-center text-[var(--text-muted)] text-xs">
                  No credit history found.
                </td>
              </tr>
            ) : (
              transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-[var(--surface-subtle)] transition-colors">
                  <td className="px-4 py-3.5 font-medium text-[var(--text)] text-xs">{tx.description}</td>
                  <td className="px-4 py-3.5">
                    {tx.transaction_type === 'purchase' ? (
                      <AppBadge tone="info">Top Up</AppBadge>
                    ) : tx.transaction_type === 'ai_generation' ? (
                      <AppBadge tone="mint">AI Usage</AppBadge>
                    ) : (
                      <AppBadge tone="neutral">{tx.transaction_type}</AppBadge>
                    )}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs font-semibold tabular-nums">
                    <span className={tx.amount > 0 ? 'text-[var(--primary)]' : 'text-[var(--badge-danger-text)]'}>
                      {tx.amount > 0 ? '+' : ''}
                      {tx.amount}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-[var(--text-muted)] text-xs">
                    {new Date(tx.created_at).toLocaleDateString()} {new Date(tx.created_at).toLocaleTimeString()}
                  </td>
                </tr>
              ))
            )}
          </AppTbody>
        </AppTable>
      </div>
    </div>
  );
};

export default BillingDashboard;
