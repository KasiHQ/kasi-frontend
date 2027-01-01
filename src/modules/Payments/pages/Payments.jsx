import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../api/axios';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import useNetwork from '../../../hooks/useNetwork';
import { getLocalInvoices, addInvoiceToLocal } from '../../../db/db';
import {
  MagnifyingGlass as Search,
  CalendarBlank as Calendar,
  Eye,
  FileText,
  ArrowsLeftRight as ArrowRightLeft,
  Question as HelpCircle,
  X,
} from '@phosphor-icons/react';
import { TableSkeleton } from '../../../components/ui/Skeleton';
import Offcanvas from '../../../components/common/Offcanvas';
import { getAvatarInitials } from '../../../utils/formatters';
import {
  AppSectionLabel,
  AppStatCard,
  AppPageHeader,
  PillButton,
  AppBadge,
  AppThead,
  AppTh,
  AppTbody,
} from '../../../components/ui/AppUI';

const PAID_INVOICE_STATUSES = [
  'Paid',
  'Processing',
  'Packed',
  'Ready',
  'Ready for Pickup',
  'Dispatched',
  'In Transit',
  'Delivered',
  'Collected',
  'Completed',
];

const isPaidStatus = (status) => PAID_INVOICE_STATUSES.includes(status);

/* ── Ledger Split Calculation Card ─────────────────── */
const SplitLedgerCard = ({ total, fee, bankName, accNumber }) => {
  const net = total - fee;
  return (
    <div className="bg-[var(--surface-subtle)] rounded-xl p-4 border border-[var(--border)] space-y-3.5">
      <AppSectionLabel className="block">Instant Split Ledger</AppSectionLabel>

      <div className="space-y-2">
        <div className="flex justify-between items-center text-xs">
          <span className="text-[var(--text-muted)]">Customer Payment (Gross Total)</span>
          <span className="font-semibold text-[var(--text)] tabular-nums">
            ₦{total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>

        <div className="flex justify-between items-center text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-[var(--text-muted)]">Platform Fee (2%)</span>
            <AppBadge tone="mint">Auto Routing</AppBadge>
          </div>
          <span className="font-semibold text-[var(--text-secondary)] tabular-nums">
            -₦{fee.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>

        <div className="border-t border-dashed border-[var(--border)] my-2" />

        <div className="flex justify-between items-center">
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-[var(--text)]">Direct Vendor Payout (98%)</span>
            <span className="text-[11px] text-[var(--text-muted)]">Settled directly to your connected bank</span>
          </div>
          <span className="font-display text-base font-bold text-[var(--primary)] tabular-nums">
            ₦{net.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      {/* Target Settlement Bank Details — clean dot indicator, no decorative icon square */}
      <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-[var(--text)] truncate">
            {bankName || 'No bank connected'}
          </p>
          <p className="text-[11px] text-[var(--text-muted)] truncate font-mono">
            {accNumber ? `Account: ****${accNumber.slice(-4)}` : 'Link bank in Payout Settings'}
          </p>
        </div>
        <span
          className={`w-2 h-2 rounded-full shrink-0 ${
            bankName ? 'bg-[var(--badge-success-dot)]' : 'bg-[var(--badge-warning-dot)]'
          }`}
        />
      </div>
    </div>
  );
};

/* ── Payment Detail Drawer Content ─────────────────── */
const PaymentDetail = ({ invoice, user }) => {
  if (!invoice) return null;
  const isPaid = isPaidStatus(invoice.status);
  const total = invoice.total_amount || 0;
  const fee = invoice.platform_fee || total * 0.02;

  return (
    <div className="space-y-5">
      {/* Transaction status header */}
      <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
        <div>
          <AppSectionLabel className="block mb-1">Reference ID</AppSectionLabel>
          <p className="font-mono text-sm font-semibold text-[var(--text)]">{invoice.reference}</p>
        </div>
        <AppBadge tone={isPaid ? 'success' : 'warning'} dot>
          {isPaid ? 'Paid & Settled' : 'Pending Payment'}
        </AppBadge>
      </div>

      {/* Customer Info Card */}
      <div className="bg-[var(--surface-subtle)] rounded-xl p-3.5 border border-[var(--border)]">
        <AppSectionLabel className="block mb-2">Customer Profile</AppSectionLabel>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[var(--primary)] text-[var(--on-primary)] flex items-center justify-center font-bold text-xs shrink-0">
            {getAvatarInitials(invoice.customer?.name, 'C')}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-[var(--text)] truncate text-xs sm:text-sm">
              {invoice.customer?.name || 'Walk-in Customer'}
            </p>
            {invoice.customer?.phone && (
              <p className="text-[11px] font-mono text-[var(--text-muted)]">{invoice.customer.phone}</p>
            )}
          </div>
        </div>
      </div>

      {/* Line items table */}
      <div>
        <AppSectionLabel className="block mb-2">Order Summary</AppSectionLabel>
        <div className="border border-[var(--border)] rounded-xl overflow-hidden bg-[var(--card)]">
          <table className="w-full text-xs">
            <AppThead>
              <tr>
                <AppTh>Item Description</AppTh>
                <AppTh align="center">Qty</AppTh>
                <AppTh align="right">Price</AppTh>
              </tr>
            </AppThead>
            <AppTbody>
              {invoice.items?.map((item, i) => (
                <tr key={i}>
                  <td className="px-4 py-2.5 text-[var(--text)] font-medium">{item.description}</td>
                  <td className="px-4 py-2.5 text-[var(--text-muted)] text-center font-mono">{item.quantity}</td>
                  <td className="px-4 py-2.5 font-semibold text-[var(--text)] text-right tabular-nums">
                    ₦{item.unit_price?.toLocaleString()}
                  </td>
                </tr>
              ))}
            </AppTbody>
          </table>
        </div>
      </div>

      {/* Split Ledger Calculation */}
      <SplitLedgerCard total={total} fee={fee} bankName={user?.bank_name} accNumber={user?.account_number} />

      {/* Platform Note */}
      <div className="flex gap-2 bg-[var(--surface-subtle)] border border-[var(--border)] rounded-xl p-3 text-[11px] text-[var(--text-muted)] leading-relaxed">
        <HelpCircle size={14} className="shrink-0 mt-0.5 text-[var(--primary)]" />
        <p>
          Payout routing operates automatically at checkout. Platform commissions split at the point of charge and
          settlements route directly to your connected bank account.
        </p>
      </div>
    </div>
  );
};

/* ── Main Finance & Audit Page ─────────────────────── */
const Payments = () => {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [activeTab, setActiveTab] = useState('audit'); // 'audit' | 'payouts'
  const [statusFilter] = useState('ALL');
  const isOnline = useNetwork();

  const [auditPage, setAuditPage] = useState(1);
  const [payoutsPage, setPayoutsPage] = useState(1);

  useEffect(() => {
    setAuditPage(1);
  }, [searchTerm]);

  useEffect(() => {
    setPayoutsPage(1);
  }, [statusFilter]);

  useEffect(() => {
    setAuditPage(1);
    setPayoutsPage(1);
  }, [activeTab]);

  useEffect(() => {
    if (user) {
      fetchInvoices();
    }
  }, [user]);

  const fetchInvoices = async () => {
    try {
      let data = [];
      if (isOnline) {
        try {
          const response = await api.get('/api/invoices/');
          data = response.data;
          data.forEach(async (inv) => await addInvoiceToLocal(inv));
        } catch (apiError) {
          console.error('API Error, falling back to local DB:', apiError);
          data = await getLocalInvoices();
        }
      } else {
        data = await getLocalInvoices();
      }
      const paidData = (Array.isArray(data) ? data : []).filter((inv) => isPaidStatus(inv.status));
      setInvoices(paidData);
    } catch (error) {
      console.error('Error fetching invoices:', error);
      if (error.response && error.response.status === 401) {
        logout();
      } else {
        addToast('Failed to load financial records', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const paidInvoices = invoices.filter((inv) => isPaidStatus(inv.status));

  const totalGrossRevenue = paidInvoices.reduce((sum, p) => sum + (p.total_amount || 0), 0);
  const totalPlatformFees = paidInvoices.reduce(
    (sum, p) => sum + (p.platform_fee || p.total_amount * 0.02),
    0
  );
  const netVendorEarnings = totalGrossRevenue - totalPlatformFees;

  const filteredInvoices = invoices.filter((inv) => {
    const matchesSearch =
      (inv.reference || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (inv.customer?.name || '').toLowerCase().includes(searchTerm.toLowerCase());

    if (statusFilter === 'ALL') return matchesSearch;
    if (statusFilter === 'Paid') return matchesSearch && isPaidStatus(inv.status);
    return matchesSearch && inv.status === statusFilter;
  });

  return (
    <div className="space-y-6">
      {!isOnline && (
        <div className="bg-[var(--badge-warning-bg)] text-[var(--badge-warning-text)] px-4 py-3 rounded-xl text-xs font-medium flex items-center justify-center border border-[var(--badge-warning-dot)]/30">
          You are currently offline. Showing cached financial records.
        </div>
      )}

      {/* Header + Compact Bank Settlement Status (No decorative header icon blocks) */}
      <AppPageHeader
        title="Finance Audit"
        subtitle="Real-time ledger audit, commission analysis, and automated payouts."
        actions={
          user?.bank_name ? (
            <div className="inline-flex items-center gap-2.5 bg-[var(--card)] px-3.5 py-2 rounded-xl border border-[var(--border)] shadow-[0_1px_2px_rgba(11,15,12,0.02)]">
              <span className="h-2 w-2 rounded-full bg-[var(--badge-success-dot)] shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--text)] leading-tight truncate">{user.bank_name}</p>
                <p className="text-[11px] font-mono text-[var(--text-muted)] leading-tight truncate">
                  Payout: ****{(user.account_number || '').slice(-4)}
                </p>
              </div>
            </div>
          ) : (
            <div className="inline-flex items-center gap-3 bg-[var(--card)] px-3.5 py-2 rounded-xl border border-[var(--border)] shadow-[0_1px_2px_rgba(11,15,12,0.02)]">
              <span className="h-2 w-2 rounded-full bg-[var(--badge-warning-dot)] shrink-0" />
              <div>
                <p className="text-xs font-semibold text-[var(--text)] leading-tight">No payout account linked</p>
                <button
                  onClick={() => navigate('/settings?tab=payment')}
                  className="text-[11px] text-[var(--primary)] font-semibold hover:underline cursor-pointer"
                >
                  Connect bank for split payments →
                </button>
              </div>
            </div>
          )
        }
      />

      {/* Metrics Row — Single dark highlight card for Direct Vendor Revenue (98%) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <AppStatCard
          highlight
          label="Direct Vendor Revenue (98%)"
          value={`₦${netVendorEarnings.toLocaleString(undefined, { minimumFractionDigits: 0 })}`}
          sub="Settled directly to your bank"
        />
        <AppStatCard
          label="Gross Sales (GMV)"
          value={`₦${totalGrossRevenue.toLocaleString(undefined, { minimumFractionDigits: 0 })}`}
          sub="Customer checkout total"
        />
        <AppStatCard
          label="Platform Fees (2%)"
          value={`₦${totalPlatformFees.toLocaleString(undefined, { minimumFractionDigits: 0 })}`}
          sub="Auto-routed at processor"
        />
        <AppStatCard
          label="Paid Orders"
          value={paidInvoices.length}
          sub="Verified paid invoices"
        />
      </div>

      {/* Tabs + Table Card */}
      <div className="bg-[var(--card)] rounded-xl border border-[var(--border)] shadow-[0_1px_2px_rgba(11,15,12,0.03)] overflow-hidden">
        {/* Navigation Bar */}
        <div className="border-b border-[var(--border)] px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-[var(--surface-subtle)]">
          <div className="flex gap-1.5">
            <button
              onClick={() => setActiveTab('audit')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer border ${
                activeTab === 'audit'
                  ? 'bg-[var(--nav-active-bg)] text-[var(--nav-active-text)] border-[var(--nav-active-border)]'
                  : 'bg-transparent text-[var(--text-muted)] border-transparent hover:text-[var(--text)] hover:bg-[var(--surface-muted)]'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <FileText size={14} /> Sales Audit Log
              </span>
            </button>
            <button
              onClick={() => setActiveTab('payouts')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer border ${
                activeTab === 'payouts'
                  ? 'bg-[var(--nav-active-bg)] text-[var(--nav-active-text)] border-[var(--nav-active-border)]'
                  : 'bg-transparent text-[var(--text-muted)] border-transparent hover:text-[var(--text)] hover:bg-[var(--surface-muted)]'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <ArrowRightLeft size={14} /> Payout Settlements
              </span>
            </button>
          </div>

          {activeTab === 'audit' && (
            <div className="relative w-full sm:w-64 shrink-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={14} />
              <input
                type="text"
                placeholder="Search ref or client..."
                className="w-full h-9 pl-8.5 pr-3 bg-[var(--card)] border border-[var(--border)] rounded-lg text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--primary)] transition-colors"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          )}
        </div>

        {/* Tab 1: Sales Audit Log */}
        {activeTab === 'audit' && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <AppThead>
                  <tr>
                    <AppTh>Reference</AppTh>
                    <AppTh>Customer</AppTh>
                    <AppTh>Date Issued</AppTh>
                    <AppTh align="right">Platform Fee (2%)</AppTh>
                    <AppTh align="right">Vendor Revenue</AppTh>
                    <AppTh align="right">Customer Paid</AppTh>
                    <AppTh align="center">Status</AppTh>
                    <AppTh align="center">Details</AppTh>
                  </tr>
                </AppThead>
                <AppTbody>
                  {loading ? (
                    <TableSkeleton rows={5} cols={8} />
                  ) : filteredInvoices.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="text-center py-16">
                        <FileText size={32} className="mx-auto text-[var(--text-muted)] opacity-45 mb-2.5" />
                        <p className="text-sm font-semibold text-[var(--text)]">No matching audit logs found</p>
                        <p className="text-xs text-[var(--text-muted)] mt-1">
                          Try refining your search terms or filters.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredInvoices.slice((auditPage - 1) * 15, auditPage * 15).map((inv) => {
                      const isPaid = isPaidStatus(inv.status);
                      const fee = inv.platform_fee || inv.total_amount * 0.02;
                      const vendorNet = inv.total_amount - fee;
                      return (
                        <tr
                          key={inv.id}
                          onClick={() => setSelectedInvoice(inv)}
                          className="group hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
                        >
                          <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[var(--text)]">
                            {inv.reference}
                          </td>
                          <td className="px-4 py-3.5 text-[var(--text)] text-xs font-semibold">
                            {inv.customer?.name || 'Walk-in Customer'}
                          </td>
                          <td className="px-4 py-3.5 text-[var(--text-muted)] text-xs">
                            <div className="flex items-center gap-1.5">
                              <Calendar size={13} />
                              {inv.date_issued}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-right text-xs font-mono text-[var(--text-muted)] tabular-nums">
                            ₦{fee.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td className="px-4 py-3.5 text-right text-xs font-bold text-[var(--text)] tabular-nums">
                            ₦
                            {vendorNet.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </td>
                          <td className="px-4 py-3.5 text-right text-xs font-semibold text-[var(--text-secondary)] tabular-nums">
                            ₦
                            {inv.total_amount?.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </td>
                          <td className="px-4 py-3.5 text-center">
                            <AppBadge tone={isPaid ? 'success' : 'warning'} dot>
                              {isPaid ? 'Paid' : 'Pending'}
                            </AppBadge>
                          </td>
                          <td className="px-4 py-3.5 text-center">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedInvoice(inv);
                              }}
                              className="text-[var(--text-muted)] hover:text-[var(--primary)] p-1.5 rounded-lg hover:bg-[var(--surface-muted)] transition-colors cursor-pointer"
                            >
                              <Eye size={15} />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </AppTbody>
              </table>
            </div>

            {Math.ceil(filteredInvoices.length / 15) > 1 && (
              <div className="flex items-center justify-between px-5 py-3.5 bg-[var(--surface-subtle)] border-t border-[var(--border)]">
                <PillButton
                  variant="outline"
                  size="sm"
                  disabled={auditPage === 1}
                  onClick={() => setAuditPage((prev) => Math.max(prev - 1, 1))}
                >
                  Previous
                </PillButton>
                <span className="text-xs text-[var(--text-muted)] font-medium font-mono">
                  Page {auditPage} of {Math.ceil(filteredInvoices.length / 15)}
                </span>
                <PillButton
                  variant="outline"
                  size="sm"
                  disabled={auditPage === Math.ceil(filteredInvoices.length / 15)}
                  onClick={() =>
                    setAuditPage((prev) => Math.min(prev + 1, Math.ceil(filteredInvoices.length / 15)))
                  }
                >
                  Next
                </PillButton>
              </div>
            )}
          </>
        )}

        {/* Tab 2: Payout Settlements */}
        {activeTab === 'payouts' && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <AppThead>
                  <tr>
                    <AppTh>Settlement Date</AppTh>
                    <AppTh>Audit Ref</AppTh>
                    <AppTh>Split Account</AppTh>
                    <AppTh align="right">Platform Fee (2%)</AppTh>
                    <AppTh align="right">Vendor Payout (98%)</AppTh>
                    <AppTh align="center">Payout Routing</AppTh>
                  </tr>
                </AppThead>
                <AppTbody>
                  {loading ? (
                    <TableSkeleton rows={5} cols={6} />
                  ) : paidInvoices.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center py-16">
                        <ArrowRightLeft size={32} className="mx-auto text-[var(--text-muted)] opacity-45 mb-2.5" />
                        <p className="text-sm font-semibold text-[var(--text)]">No payout settlements audited yet</p>
                        <p className="text-xs text-[var(--text-muted)] mt-1">
                          Audited split settlements appear automatically when invoices are paid.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    paidInvoices.slice((payoutsPage - 1) * 15, payoutsPage * 15).map((inv) => {
                      const fee = inv.platform_fee || inv.total_amount * 0.02;
                      const netPayout = inv.total_amount - fee;
                      return (
                        <tr
                          key={inv.id}
                          onClick={() => setSelectedInvoice(inv)}
                          className="group hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
                        >
                          <td className="px-4 py-3.5 text-[var(--text-muted)] text-xs">
                            <div className="flex items-center gap-1.5">
                              <Calendar size={13} />
                              {inv.date_issued}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[var(--text)]">
                            {inv.reference}
                          </td>
                          <td className="px-4 py-3.5 text-[var(--text-secondary)] text-xs font-mono">
                            {user?.bank_name
                              ? `Paystack Split [${user.bank_name.slice(0, 4).toUpperCase()}]`
                              : 'Checkout Default'}
                          </td>
                          <td className="px-4 py-3.5 text-right text-xs font-mono text-[var(--text-muted)] tabular-nums">
                            ₦{fee.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td className="px-4 py-3.5 text-right text-xs font-bold text-[var(--primary)] tabular-nums">
                            ₦
                            {netPayout.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </td>
                          <td className="px-4 py-3.5 text-center">
                            <AppBadge tone="mint">Instant Transfer</AppBadge>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </AppTbody>
              </table>
            </div>

            {Math.ceil(paidInvoices.length / 15) > 1 && (
              <div className="flex items-center justify-between px-5 py-3.5 bg-[var(--surface-subtle)] border-t border-[var(--border)]">
                <PillButton
                  variant="outline"
                  size="sm"
                  disabled={payoutsPage === 1}
                  onClick={() => setPayoutsPage((prev) => Math.max(prev - 1, 1))}
                >
                  Previous
                </PillButton>
                <span className="text-xs text-[var(--text-muted)] font-medium font-mono">
                  Page {payoutsPage} of {Math.ceil(paidInvoices.length / 15)}
                </span>
                <PillButton
                  variant="outline"
                  size="sm"
                  disabled={payoutsPage === Math.ceil(paidInvoices.length / 15)}
                  onClick={() =>
                    setPayoutsPage((prev) => Math.min(prev + 1, Math.ceil(paidInvoices.length / 15)))
                  }
                >
                  Next
                </PillButton>
              </div>
            )}
          </>
        )}
      </div>

      {/* Transaction Detail Off-Canvas — clean header without decorative CreditCard icon */}
      <Offcanvas
        isOpen={Boolean(selectedInvoice)}
        onClose={() => setSelectedInvoice(null)}
        maxWidthClass="max-w-[430px]"
      >
        {selectedInvoice && (
          <>
            <div className="px-6 py-4 border-b border-[var(--border)] flex items-start justify-between select-none shrink-0 bg-[var(--card)]">
              <div>
                <h2 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">
                  Transaction Breakdown
                </h2>
                <p className="text-xs font-mono text-[var(--text-muted)] mt-0.5">
                  Reference: {selectedInvoice.reference}
                </p>
              </div>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <PaymentDetail invoice={selectedInvoice} user={user} />
            </div>
          </>
        )}
      </Offcanvas>
    </div>
  );
};

export default Payments;
