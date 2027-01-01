import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import {
  ChatText as MessageSquare,
  ArrowUpRight,
  DownloadSimple as Download,
  EnvelopeSimple as Mail,
  CalendarBlank as Calendar,
  CheckCircle,
  CircleNotch as Loader2,
  X,
} from '@phosphor-icons/react';
import {
  getAnalyticsData,
  exportAnalyticsPdf,
  emailAnalyticsReport,
  updateReportPreferences,
} from '../../../api/analytics';
import api from '../../../api/axios';
import { AnalyticsSkeleton } from '../../../components/ui/Skeleton';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import useNetwork from '../../../hooks/useNetwork';
import { getAvatarInitials } from '../../../utils/formatters';
import {
  AppSectionLabel,
  AppCard,
  AppStatCard,
  AppPageHeader,
  PillButton,
  AppBadge,
  AppTable,
  AppThead,
  AppTh,
  AppTbody,
} from '../../../components/ui/AppUI';

const PERIOD_PRESETS = [
  { id: 'this_month', label: 'This Month' },
  { id: 'last_month', label: 'Last Month' },
  { id: 'last_30_days', label: 'Last 30 Days' },
  { id: 'last_3_months', label: 'Last 3 Months' },
  { id: 'last_6_months', label: 'Last 6 Months' },
  { id: 'this_year', label: 'This Year' },
  { id: 'all_time', label: 'All Time' },
  { id: 'custom', label: 'Custom Range' },
];

const formatNaira = (amount) => {
  if (amount === undefined || amount === null) return '₦0';
  const num = Number(amount);
  if (num >= 1000000) return `₦${(num / 1000000).toFixed(2)}M`;
  if (num >= 10000) return `₦${(num / 1000).toFixed(1)}k`;
  return `₦${num.toLocaleString()}`;
};

const getChannelTone = (name = '') => {
  const low = name.toLowerCase();
  if (low.includes('whatsapp')) return 'mint';
  if (low.includes('telegram') || low.includes('messenger')) return 'info';
  return 'neutral';
};

const Analytics = () => {
  const navigate = useNavigate();
  const { user, fetchUser } = useAuth();
  const { addToast } = useToast();
  const isOnline = useNetwork();

  const [preset, setPreset] = useState('this_month');
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
  });
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });

  const [data, setData] = useState(null);
  const [bestCustomers, setBestCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState(user?.email || '');
  const [monthlyReportEnabled, setMonthlyReportEnabled] = useState(
    user?.monthly_report_enabled !== undefined ? Boolean(user.monthly_report_enabled) : true
  );
  const [savingPref, setSavingPref] = useState(false);

  useEffect(() => {
    if (user?.email && !recipientEmail) {
      setRecipientEmail(user.email);
    }
    if (user?.monthly_report_enabled !== undefined) {
      setMonthlyReportEnabled(Boolean(user.monthly_report_enabled));
    }
  }, [user]);

  const buildQueryParams = useCallback(() => {
    if (preset === 'custom') {
      return { preset: 'custom', start_date: startDate, end_date: endDate };
    }
    return { preset };
  }, [preset, startDate, endDate]);

  const fetchData = useCallback(async () => {
    if (!isOnline) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const params = buildQueryParams();
      const [analyticsRes, custRes] = await Promise.all([
        getAnalyticsData(params),
        api.get('/api/invoices/customers').catch(() => ({ data: [] })),
      ]);

      if (analyticsRes && analyticsRes.status === 'success') {
        setData(analyticsRes.data);
        if (Array.isArray(analyticsRes.data?.top_customers) && analyticsRes.data.top_customers.length > 0) {
          setBestCustomers(analyticsRes.data.top_customers.slice(0, 3));
        } else {
          const custData = custRes.data || [];
          const sorted = [...custData].sort((a, b) => (b.total_spent || 0) - (a.total_spent || 0)).slice(0, 3);
          setBestCustomers(sorted);
        }
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
      addToast('Could not load analytics for that period.', 'error');
    } finally {
      setLoading(false);
    }
  }, [isOnline, buildQueryParams, addToast]);

  useEffect(() => {
    if (preset === 'custom' && (!startDate || !endDate)) return;
    fetchData();
  }, [preset, startDate, endDate, isOnline]);

  const handleExportPdf = async () => {
    setExportingPdf(true);
    try {
      const params = buildQueryParams();
      const response = await exportAnalyticsPdf(params);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      const disp = response.headers?.['content-disposition'] || '';
      const match = disp.match(/filename="?([^"]+)"?/i);
      const fallbackName = `Kasi-Sales-Report-${preset}.pdf`;
      link.href = downloadUrl;
      link.setAttribute('download', match ? match[1] : fallbackName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
      addToast('PDF sales report downloaded!', 'success');
    } catch (err) {
      console.error('PDF export failed:', err);
      addToast('Failed to export PDF report. Please try again.', 'error');
    } finally {
      setExportingPdf(false);
    }
  };

  const handleSendEmailReport = async (e) => {
    e.preventDefault();
    if (!recipientEmail || !recipientEmail.includes('@')) {
      addToast('Please enter a valid email address.', 'error');
      return;
    }
    setSendingEmail(true);
    try {
      const payload = {
        ...buildQueryParams(),
        email: recipientEmail.trim(),
      };
      const res = await emailAnalyticsReport(payload);
      addToast(res?.message || `Sales report emailed to ${recipientEmail}!`, 'success');
      setShowEmailModal(false);
    } catch (err) {
      console.error('Email report failed:', err);
      addToast(err.response?.data?.message || 'Failed to email sales report.', 'error');
    } finally {
      setSendingEmail(false);
    }
  };

  const handleToggleMonthlyEmail = async () => {
    const nextVal = !monthlyReportEnabled;
    setMonthlyReportEnabled(nextVal);
    setSavingPref(true);
    try {
      await updateReportPreferences(nextVal);
      if (fetchUser) await fetchUser();
      addToast(
        nextVal
          ? 'Automated monthly PDF sales reports enabled!'
          : 'Automated monthly PDF sales reports paused.',
        'success'
      );
    } catch {
      setMonthlyReportEnabled(!nextVal);
      addToast('Failed to update report preference.', 'error');
    } finally {
      setSavingPref(false);
    }
  };

  if (!isOnline) {
    return (
      <div className="space-y-6">
        <AppPageHeader title="Analytics" subtitle="Omnichannel sales, audience reach, and profit margins" />
        <div className="bg-[var(--badge-warning-bg)] text-[var(--badge-warning-text)] p-4 rounded-xl text-xs font-medium border border-[var(--badge-warning-dot)]/30">
          Analytics are unavailable in Offline Mode.
        </div>
      </div>
    );
  }

  if (loading && !data) {
    return <AnalyticsSkeleton />;
  }

  const periodSubtitle = data?.period_label || 'Selected period';
  const topCards = [
    {
      label: 'Total Revenue',
      value: formatNaira(data?.total_agent_revenue || 0),
      sublabel: `${data?.paid_orders_count || 0} paid order${
        data?.paid_orders_count === 1 ? '' : 's'
      } · ${periodSubtitle}`,
      highlight: true,
    },
    {
      label: 'Net Profit',
      value: formatNaira(data?.net_profit || 0),
      sublabel: `${data?.net_profit_margin || 0}% avg. margin`,
    },
    {
      label: 'Avg. Deal Value',
      value: formatNaira(data?.average_order_value || 0),
      sublabel: `${data?.total_units_sold || 0} unit${data?.total_units_sold === 1 ? '' : 's'} sold`,
    },
    {
      label: 'Conversion Rate',
      value: `${data?.conversion_rate || 0}%`,
      sublabel: `${data?.leads_reached || 0} people reached across DMs`,
    },
  ];

  const platformSplit = data?.platform_split || [];
  const productMargins = data?.product_margins || [];
  const revenueByProduct = data?.revenue_by_product || [];

  return (
    <div className="space-y-6">
      {/* Header + Date Range & Export Intelligence Controls */}
      <AppPageHeader
        title="Analytics"
        subtitle={
          <>
            Omnichannel sales, audience reach, and profit margins ·{' '}
            <span className="font-semibold text-[var(--text)]">{periodSubtitle}</span>
          </>
        }
        actions={
          <>
            {/* Period Preset Selector */}
            <div className="relative inline-flex items-center h-9 bg-[var(--card)] border border-[var(--border)] rounded-lg px-3 shadow-[0_1px_2px_rgba(11,15,12,0.02)]">
              <Calendar size={14} className="text-[var(--primary)] mr-1.5 shrink-0" />
              <select
                value={preset}
                onChange={(e) => setPreset(e.target.value)}
                className="text-xs font-semibold text-[var(--text)] bg-transparent outline-none cursor-pointer pr-1"
              >
                {PERIOD_PRESETS.map((opt) => (
                  <option key={opt.id} value={opt.id} className="bg-[var(--card)] text-[var(--text)]">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Custom Date Inputs */}
            {preset === 'custom' && (
              <div className="flex flex-wrap items-center gap-1.5 h-9 bg-[var(--card)] border border-[var(--border)] rounded-lg px-3">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="text-xs font-semibold text-[var(--text)] bg-transparent outline-none cursor-pointer"
                />
                <span className="text-xs text-[var(--text-muted)]">to</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="text-xs font-semibold text-[var(--text)] bg-transparent outline-none cursor-pointer"
                />
              </div>
            )}

            <PillButton type="button" variant="outline" onClick={() => setShowEmailModal(true)}>
              <Mail size={14} className="text-[var(--primary)]" />
              <span>Email Report</span>
            </PillButton>

            <PillButton type="button" variant="dark" onClick={handleExportPdf} disabled={exportingPdf}>
              {exportingPdf ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
              <span>{exportingPdf ? 'Compiling PDF...' : 'Export PDF'}</span>
            </PillButton>
          </>
        }
      />

      {/* Top Stats — Single dark highlight card for Total Revenue */}
      <div
        className={`grid grid-cols-2 lg:grid-cols-4 gap-3.5 transition-opacity ${
          loading ? 'opacity-60' : 'opacity-100'
        }`}
      >
        {topCards.map((card) => (
          <AppStatCard
            key={card.label}
            highlight={Boolean(card.highlight)}
            label={card.label}
            value={card.value}
            sub={card.sublabel}
          />
        ))}
      </div>

      {/* Monthly Automated PDF Email Statement Card (Flat card, no decorative header icon box) */}
      <AppCard className="py-4 px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <AppSectionLabel>Monthly Statement</AppSectionLabel>
            <AppBadge tone={monthlyReportEnabled ? 'lime' : 'neutral'} dot>
              {monthlyReportEnabled ? 'Active' : 'Paused'}
            </AppBadge>
          </div>
          <p className="font-display text-sm font-semibold text-[var(--text)] mt-1 tracking-[-0.01em]">
            Automated Monthly PDF Sales Statement
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Delivered on the 1st of every month to{' '}
            <span className="text-[var(--text)] font-semibold">{user?.email}</span> with your compiled sales &amp;
            social channel breakdown.
          </p>
        </div>

        <PillButton
          type="button"
          variant={monthlyReportEnabled ? 'secondary' : 'primary'}
          size="sm"
          disabled={savingPref}
          onClick={handleToggleMonthlyEmail}
        >
          {monthlyReportEnabled ? 'Monthly Email On' : 'Turn On Monthly Email'}
        </PillButton>
      </AppCard>

      {/* Omnichannel Social Reach & Sales Attribution Table */}
      <AppCard className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <AppSectionLabel className="block mb-1">Omnichannel Attribution</AppSectionLabel>
            <h3 className="font-display font-semibold text-[var(--text)] text-base tracking-[-0.02em]">
              Where Customers Reached You &amp; Purchased
            </h3>
          </div>
          {Array.isArray(data?.connected_channels) && data.connected_channels.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-[var(--text-muted)] mr-1">Connected:</span>
              {data.connected_channels.map((ch) => (
                <AppBadge key={ch} tone={getChannelTone(ch)}>
                  {ch}
                </AppBadge>
              ))}
            </div>
          )}
        </div>

        <AppTable wrapperClassName="shadow-none">
          <AppThead>
            <tr>
              <AppTh>Social Channel</AppTh>
              <AppTh align="right">People Reached</AppTh>
              <AppTh align="right">Paid Orders</AppTh>
              <AppTh align="right">DM Conversion</AppTh>
              <AppTh align="right">Revenue Share</AppTh>
              <AppTh align="right">Gross Revenue</AppTh>
            </tr>
          </AppThead>
          <AppTbody>
            {platformSplit.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-xs text-[var(--text-muted)]">
                  No social channel conversations or orders recorded in this date window yet.
                </td>
              </tr>
            ) : (
              platformSplit.map((plat, idx) => (
                <tr key={plat.name || idx} className="hover:bg-[var(--surface-subtle)] transition-colors">
                  <td className="px-4 py-3.5">
                    <AppBadge tone={getChannelTone(plat.name)}>{plat.name}</AppBadge>
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold text-[var(--text)] tabular-nums">
                    {(plat.leads_reached ?? 0).toLocaleString()}
                  </td>
                  <td className="px-4 py-3.5 text-right text-[var(--text-muted)] font-medium tabular-nums">
                    {(plat.orders ?? 0).toLocaleString()}
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold text-[var(--primary)] tabular-nums">
                    {plat.conversion_rate ?? 0}%
                  </td>
                  <td className="px-4 py-3.5 text-right text-[var(--text-muted)] tabular-nums">
                    {plat.share_pct ?? plat.value ?? 0}%
                  </td>
                  <td className="px-4 py-3.5 text-right font-bold text-[var(--text)] tabular-nums">
                    ₦{Number(plat.revenue || 0).toLocaleString()}
                  </td>
                </tr>
              ))
            )}
          </AppTbody>
        </AppTable>
      </AppCard>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Revenue by Product Chart */}
        <AppCard className="lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <AppSectionLabel className="block mb-1">Product Breakdown</AppSectionLabel>
              <h3 className="font-display font-semibold text-[var(--text)] text-base tracking-[-0.02em]">
                Revenue by product (₦000s)
              </h3>
            </div>
          </div>
          <div className="h-[320px] w-full">
            {revenueByProduct.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[var(--text-muted)]">
                No product sales recorded in this date range yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueByProduct} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'var(--chart-tick)', fontSize: 10 }}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                  />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--chart-tick)', fontSize: 11 }} />
                  <Tooltip
                    cursor={{ fill: 'var(--chart-cursor)' }}
                    contentStyle={{
                      backgroundColor: 'var(--card)',
                      color: 'var(--text)',
                      borderRadius: '10px',
                      border: '1px solid var(--border)',
                      boxShadow: '0 8px 24px rgba(11,15,12,0.12)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="value" fill="var(--primary)" radius={[6, 6, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </AppCard>

        {/* Right Side Cards */}
        <div className="space-y-5">
          {/* Platform Split Bars */}
          <AppCard>
            <AppSectionLabel className="block mb-1">Channel Share</AppSectionLabel>
            <h3 className="font-display font-semibold text-[var(--text)] text-base tracking-[-0.02em] mb-5">
              Platform split
            </h3>
            <div className="space-y-4">
              {platformSplit.map((p, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--text)]">{p.name}</span>
                    <span className="text-[var(--text-muted)] font-mono tabular-nums">{p.value}%</span>
                  </div>
                  <div className="h-2 w-full bg-[var(--surface-muted)] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--primary)] transition-all"
                      style={{ width: `${Math.min(100, Math.max(0, p.value || 0))}%` }}
                    />
                  </div>
                </div>
              ))}
              {platformSplit.length === 0 && (
                <p className="text-xs text-[var(--text-muted)] text-center py-4">No platform data available</p>
              )}
            </div>
          </AppCard>

          {/* Margins by Product */}
          <AppCard>
            <AppSectionLabel className="block mb-1">Unit Economics</AppSectionLabel>
            <h3 className="font-display font-semibold text-[var(--text)] text-base tracking-[-0.02em] mb-5">
              Margins by product
            </h3>
            <div className="space-y-3.5">
              {productMargins.map((p, i) => (
                <div key={i} className="flex items-center justify-between text-xs">
                  <span className="text-[var(--text-secondary)] truncate pr-4">{p.name}</span>
                  <span className="font-semibold text-[var(--primary)] font-mono tabular-nums">{p.margin}</span>
                </div>
              ))}
              {productMargins.length === 0 && (
                <p className="text-xs text-[var(--text-muted)] text-center py-4">No product margins available</p>
              )}
            </div>
          </AppCard>
        </div>
      </div>

      {/* Best Customers (Top Spenders) Leaderboard — clean header without decorative Crown icon */}
      <AppCard className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <AppSectionLabel className="block mb-1">Top Customers</AppSectionLabel>
            <h3 className="font-display font-semibold text-[var(--text)] text-base tracking-[-0.02em]">
              Best Customers &amp; Top Spenders
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">High value buyers ranked by purchase value</p>
          </div>
          <button
            onClick={() => navigate('/customers')}
            className="text-xs font-semibold text-[var(--primary)] hover:underline flex items-center gap-1 cursor-pointer shrink-0"
          >
            View Customers
            <ArrowUpRight size={13} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-1">
          {bestCustomers.length === 0 ? (
            <div className="col-span-full py-8 text-center text-xs text-[var(--text-muted)]">
              No customer revenue records found yet.
            </div>
          ) : (
            bestCustomers.map((cust, idx) => {
              const rankTone = idx === 0 ? 'lime' : idx === 1 ? 'mint' : 'neutral';
              const rankLabel = `#${idx + 1} Top Buyer`;

              return (
                <div
                  key={cust.id || idx}
                  className="bg-[var(--surface-subtle)] border border-[var(--border)] rounded-xl p-4 flex flex-col justify-between hover:border-[var(--border-strong)] transition-colors"
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-[var(--primary)] text-[var(--on-primary)] flex items-center justify-center font-bold text-xs shrink-0">
                        {getAvatarInitials(cust.name, 'C')}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-semibold text-[var(--text)] text-xs sm:text-sm leading-tight truncate">
                          {cust.name}
                        </h4>
                        <p className="text-[11px] font-mono text-[var(--text-muted)] mt-0.5 truncate">
                          {cust.phone || cust.email || '—'}
                        </p>
                      </div>
                    </div>
                    <AppBadge tone={rankTone}>{rankLabel}</AppBadge>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[var(--border)] flex items-center justify-between">
                    <div>
                      <AppSectionLabel className="block">
                        {cust.platform ? `${cust.platform} · Spend` : 'Spend'}
                      </AppSectionLabel>
                      <p className="font-display text-base font-semibold text-[var(--text)] tabular-nums mt-0.5">
                        ₦{(cust.total_spent || 0).toLocaleString()}
                      </p>
                    </div>
                    <PillButton
                      variant="outline"
                      size="xs"
                      onClick={() => navigate(`/chats?customer=${encodeURIComponent(cust.phone || cust.name)}`)}
                    >
                      <MessageSquare size={12} />
                      Chat
                    </PillButton>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </AppCard>

      {/* Email PDF Report Modal (Portalled, flat header, no decorative icon block) */}
      {showEmailModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="kasi-portal fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
            onClick={() => setShowEmailModal(false)}
          >
            <div
              className="bg-[var(--card)] text-[var(--text)] rounded-xl border border-[var(--border)] shadow-[0_20px_50px_rgba(0,0,0,0.22)] w-full max-w-md overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-6 py-4 border-b border-[var(--border)] flex items-start justify-between">
                <div>
                  <h3 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">
                    Email Sales Intelligence Report
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{periodSubtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowEmailModal(false)}
                  className="w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleSendEmailReport} className="p-6 space-y-4">
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  Kasi will compile your sales, profit margins, and social platform breakdown for{' '}
                  <strong className="text-[var(--text)]">{periodSubtitle}</strong> into a branded summary email with the
                  printable PDF report attached.
                </p>

                <div>
                  <AppSectionLabel as="label" className="block mb-1.5">
                    Recipient Email Address
                  </AppSectionLabel>
                  <input
                    type="email"
                    required
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                    placeholder="you@business.com"
                    className="w-full h-10 px-3.5 border border-[var(--border)] bg-[var(--surface-subtle)] rounded-lg text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:bg-[var(--card)] focus:border-[var(--primary)] outline-none transition-colors"
                  />
                </div>

                <div className="flex items-center gap-2 text-xs text-[var(--badge-success-text)] bg-[var(--badge-success-bg)] rounded-lg px-3.5 py-2.5">
                  <CheckCircle size={15} className="shrink-0" />
                  <span>Includes HTML channel breakdown + attached PDF statement</span>
                </div>

                <div className="flex justify-end gap-2.5 pt-2">
                  <PillButton type="button" variant="outline" onClick={() => setShowEmailModal(false)}>
                    Cancel
                  </PillButton>
                  <PillButton type="submit" variant="primary" disabled={sendingEmail}>
                    {sendingEmail && <Loader2 size={14} className="animate-spin" />}
                    <span>{sendingEmail ? 'Sending PDF...' : 'Send Report Now'}</span>
                  </PillButton>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default Analytics;
