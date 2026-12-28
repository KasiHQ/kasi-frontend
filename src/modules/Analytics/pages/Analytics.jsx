import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from 'recharts';
import {
  TrendUp as TrendingUp,
  CurrencyDollar as DollarSign,
  Target,
  Pulse as Activity,
  Crown,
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

const getChannelBadgeStyle = (name = '') => {
  const low = name.toLowerCase();
  if (low.includes('whatsapp')) return 'bg-[#CCF4E8] text-[#0F5533] border-[#B2E8D8]';
  if (low.includes('instagram')) return 'bg-pink-50 text-pink-800 border-pink-200';
  if (low.includes('telegram')) return 'bg-sky-50 text-sky-800 border-sky-200';
  if (low.includes('messenger')) return 'bg-blue-50 text-blue-800 border-blue-200';
  return 'bg-[#F4F6F1] text-[#0B0F0C] border-[#E4E8DF]';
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
    } catch (err) {
      setMonthlyReportEnabled(!nextVal);
      addToast('Failed to update report preference.', 'error');
    } finally {
      setSavingPref(false);
    }
  };

  if (!isOnline) {
    return (
      <div className="p-8 max-w-7xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-dark">Analytics</h1>
        <div className="bg-yellow-50 text-yellow-800 p-4 rounded-xl text-sm border border-yellow-200">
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
      sublabel: `${data?.paid_orders_count || 0} paid order${data?.paid_orders_count === 1 ? '' : 's'} · ${periodSubtitle}`,
      icon: DollarSign,
    },
    {
      label: 'Net Profit',
      value: formatNaira(data?.net_profit || 0),
      sublabel: `${data?.net_profit_margin || 0}% avg. margin`,
      icon: TrendingUp,
    },
    {
      label: 'Avg. Deal Value',
      value: formatNaira(data?.average_order_value || 0),
      sublabel: `${data?.total_units_sold || 0} unit${data?.total_units_sold === 1 ? '' : 's'} sold`,
      icon: Target,
    },
    {
      label: 'Conversion Rate',
      value: `${data?.conversion_rate || 0}%`,
      sublabel: `${data?.leads_reached || 0} people reached across DMs`,
      icon: Activity,
    },
  ];

  const platformSplit = data?.platform_split || [];
  const productMargins = data?.product_margins || [];
  const revenueByProduct = data?.revenue_by_product || [];

  return (
    <div className="p-0 space-y-6">
      {/* Header + Date Range & Export Intelligence Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#0B0F0C] dark:text-white tracking-[-0.025em]">
            Analytics &amp; Sales Intelligence
          </h1>
          <p className="text-sm text-[#4E5851] dark:text-gray-400 mt-0.5">
            Omnichannel sales, audience reach, and profit margins · <span className="font-semibold text-[#0B0F0C] dark:text-white">{periodSubtitle}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Period Preset Selector */}
          <div className="relative inline-flex items-center bg-white dark:bg-gray-800 border border-[#E4E8DF] dark:border-gray-700 rounded-full px-3.5 py-2 shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
            <Calendar size={15} className="text-[#1A7A4A] mr-2 shrink-0" />
            <select
              value={preset}
              onChange={(e) => setPreset(e.target.value)}
              className="text-xs font-semibold text-[#0B0F0C] dark:text-white bg-transparent outline-none cursor-pointer pr-1"
            >
              {PERIOD_PRESETS.map((opt) => (
                <option key={opt.id} value={opt.id} className="text-[#0B0F0C]">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Custom Date Inputs */}
          {preset === 'custom' && (
            <div className="flex flex-wrap items-center gap-1.5 bg-white dark:bg-gray-800 border border-[#E4E8DF] dark:border-gray-700 rounded-full px-3 py-1.5">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="text-xs font-semibold text-[#0B0F0C] dark:text-white bg-transparent outline-none cursor-pointer"
              />
              <span className="text-xs text-[#6E7871]">to</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="text-xs font-semibold text-[#0B0F0C] dark:text-white bg-transparent outline-none cursor-pointer"
              />
            </div>
          )}

          {/* Email PDF Report Button */}
          <button
            type="button"
            onClick={() => setShowEmailModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white dark:bg-gray-800 border border-[#DCE2D6] dark:border-gray-700 hover:border-[#0B0F0C] text-[#0B0F0C] dark:text-white text-xs font-semibold transition-colors cursor-pointer shadow-[0_1px_2px_rgba(11,15,12,0.03)]"
          >
            <Mail size={15} className="text-[#1A7A4A]" />
            <span>Email Report</span>
          </button>

          {/* Instant Export PDF Button */}
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={exportingPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0B0F0C] hover:bg-[#1C261E] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 shadow-xs"
          >
            {exportingPdf ? (
              <Loader2 size={15} className="animate-spin text-[#DBF361]" />
            ) : (
              <Download size={15} className="text-[#DBF361]" />
            )}
            <span>{exportingPdf ? 'Compiling PDF...' : 'Export PDF'}</span>
          </button>
        </div>
      </div>

      {/* Monthly Automated PDF Email Banner */}
      <div className="bg-[#0B0F0C] text-white rounded-3xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-[#1C261E]">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-[#162219] border border-[#26392B] text-[#DBF361] flex items-center justify-center shrink-0">
            <Mail size={17} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-xs sm:text-sm font-bold text-white">Automated Monthly PDF Sales Statement</p>
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#162219] text-[#DBF361] border border-[#26392B]">
                {monthlyReportEnabled ? 'Active' : 'Paused'}
              </span>
            </div>
            <p className="text-xs text-[#A6B0A9] mt-0.5">
              Delivered on the 1st of every month to <span className="text-white font-semibold">{user?.email}</span> with your compiled sales &amp; social channel breakdown.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={savingPref}
          onClick={handleToggleMonthlyEmail}
          className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors shrink-0 cursor-pointer border ${
            monthlyReportEnabled
              ? 'bg-[#DBF361] text-[#0B0F0C] border-[#CBE54E] hover:bg-[#d2ec52]'
              : 'bg-[#151D17] text-white border-[#2A372D] hover:bg-[#1E2921]'
          }`}
        >
          {monthlyReportEnabled ? 'Monthly Email On' : 'Turn On Monthly Email'}
        </button>
      </div>

      {/* Top Stats */}
      <div className={`grid grid-cols-2 lg:grid-cols-4 gap-4 transition-opacity ${loading ? 'opacity-60' : 'opacity-100'}`}>
        {topCards.map((card, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-3xl p-5 border border-[#E4E8DF] dark:border-gray-700/60 shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
            <p className="font-mono-labels text-[10px] font-medium text-[#4E5851] dark:text-gray-400 uppercase tracking-[0.06em] mb-1">{card.label}</p>
            <p className="font-display text-2xl font-semibold text-[#0B0F0C] dark:text-white tracking-[-0.03em] tabular-nums mb-1">{card.value}</p>
            <p className="text-xs text-[#4E5851] dark:text-gray-400 truncate">{card.sublabel}</p>
          </div>
        ))}
      </div>

      {/* Omnichannel Social Reach & Sales Attribution Table (Matches Kasi Editorial Email Design) */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-[#E4E8DF] dark:border-gray-700/60 shadow-[0_1px_2px_rgba(11,15,12,0.03)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-[#1A7A4A]">
              Omnichannel Attribution
            </span>
            <h3 className="font-display font-semibold text-[#0B0F0C] dark:text-white text-base tracking-[-0.02em]">
              Where Customers Reached You &amp; Purchased
            </h3>
          </div>
          {Array.isArray(data?.connected_channels) && data.connected_channels.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-[#6E7871] mr-1">Connected:</span>
              {data.connected_channels.map((ch) => (
                <span
                  key={ch}
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${getChannelBadgeStyle(ch)}`}
                >
                  {ch}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="overflow-x-auto border border-[#E4E8DF] dark:border-gray-700 rounded-2xl">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-[#0B0F0C] text-[#DBF361] text-[10px] font-extrabold uppercase tracking-[0.08em]">
                <th className="px-4 py-3">Social Channel</th>
                <th className="px-4 py-3 text-right">People Reached</th>
                <th className="px-4 py-3 text-right">Paid Orders</th>
                <th className="px-4 py-3 text-right">DM Conversion</th>
                <th className="px-4 py-3 text-right">Revenue Share</th>
                <th className="px-4 py-3 text-right">Gross Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEFE8] dark:divide-gray-700">
              {platformSplit.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-xs text-[#6E7871]">
                    No social channel conversations or orders recorded in this date window yet.
                  </td>
                </tr>
              ) : (
                platformSplit.map((plat, idx) => (
                  <tr
                    key={plat.name || idx}
                    className={idx % 2 === 1 ? 'bg-[#F8FAF6] dark:bg-gray-800/40' : 'bg-white dark:bg-gray-800'}
                  >
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${getChannelBadgeStyle(plat.name)}`}>
                        {plat.name}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-[#0B0F0C] dark:text-white tabular-nums">
                      {(plat.leads_reached ?? 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5 text-right text-[#4E5851] dark:text-gray-300 font-medium tabular-nums">
                      {(plat.orders ?? 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-[#1A7A4A] dark:text-emerald-400 tabular-nums">
                      {plat.conversion_rate ?? 0}%
                    </td>
                    <td className="px-4 py-3.5 text-right text-[#6E7871] dark:text-gray-400 tabular-nums">
                      {plat.share_pct ?? plat.value ?? 0}%
                    </td>
                    <td className="px-4 py-3.5 text-right font-extrabold text-[#0B0F0C] dark:text-white tabular-nums">
                      ₦{Number(plat.revenue || 0).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue by Product Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-3xl p-6 border border-[#E4E8DF] dark:border-gray-700/60 shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display font-semibold text-[#0B0F0C] dark:text-white tracking-[-0.02em]">
              Revenue by product (₦000s)
            </h3>
          </div>
          <div className="h-[350px] w-full">
            {revenueByProduct.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[#6E7871]">
                No product sales recorded in this date range yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueByProduct} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E8DF" />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#4E5851', fontSize: 10 }}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                  />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#4E5851', fontSize: 11 }} />
                  <Tooltip
                    cursor={{ fill: '#F4F6F1' }}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E4E8DF',
                      boxShadow: '0 8px 24px rgba(11,15,12,0.08)',
                    }}
                  />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={50}>
                    {revenueByProduct.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#0B0F0C' : '#1A7A4A'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Right Side Cards */}
        <div className="space-y-6">
          {/* Platform Split Bars */}
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-[#E4E8DF] dark:border-gray-700/60 shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
            <h3 className="font-display font-semibold text-[#0B0F0C] dark:text-white tracking-[-0.02em] mb-6">
              Platform split
            </h3>
            <div className="space-y-6">
              {platformSplit.map((p, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-[#2C352E] dark:text-gray-200">{p.name}</span>
                    <span className="text-[#4E5851] dark:text-gray-400 tabular-nums">{p.value}%</span>
                  </div>
                  <div className="h-2 w-full bg-[#ECEFE8] dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${p.name === 'WhatsApp' ? 'bg-[#1A7A4A]' : 'bg-[#0B0F0C] dark:bg-[#DBF361]'}`}
                      style={{ width: `${Math.min(100, Math.max(0, p.value || 0))}%` }}
                    />
                  </div>
                </div>
              ))}
              {platformSplit.length === 0 && (
                <p className="text-xs text-[#4E5851] text-center py-4">No platform data available</p>
              )}
            </div>
          </div>

          {/* Margins by Product */}
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-[#E4E8DF] dark:border-gray-700/60 shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
            <h3 className="font-display font-semibold text-[#0B0F0C] dark:text-white tracking-[-0.02em] mb-6">
              Margins by product
            </h3>
            <div className="space-y-5">
              {productMargins.map((p, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-sm text-[#4E5851] dark:text-gray-300 truncate pr-4">{p.name}</span>
                  <span className="text-sm font-semibold text-[#1A7A4A] dark:text-emerald-400 tabular-nums">{p.margin}</span>
                </div>
              ))}
              {productMargins.length === 0 && (
                <p className="text-xs text-[#4E5851] text-center py-4">No product margins available</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Best Customers (Top Spenders) Leaderboard */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-[#E4E8DF] dark:border-gray-700/60 shadow-[0_1px_2px_rgba(11,15,12,0.03)] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display font-semibold text-[#0B0F0C] dark:text-white text-base tracking-[-0.02em] flex items-center gap-2">
              <Crown className="text-[#1A7A4A]" size={18} />
              Best Customers &amp; Top Spenders
            </h3>
            <p className="text-xs text-[#4E5851] dark:text-gray-400 mt-0.5">
              High value buyers ranked by purchase value
            </p>
          </div>
          <button
            onClick={() => navigate('/customers')}
            className="text-xs font-semibold text-[#1A7A4A] hover:underline flex items-center gap-1 cursor-pointer"
          >
            View Customer Database
            <ArrowUpRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {bestCustomers.length === 0 ? (
            <div className="col-span-full py-8 text-center text-xs text-[#4E5851]">
              No customer revenue records found yet.
            </div>
          ) : (
            bestCustomers.map((cust, idx) => {
              const ranks = [
                { bg: 'bg-[#E6F89C] text-[#0B0F0C] border-[#D4E68A]', icon: '#1 Top Buyer' },
                { bg: 'bg-[#CCF4E8] text-[#0B0F0C] border-[#B2E8D8]', icon: '#2 Top Buyer' },
                { bg: 'bg-[#ECEFE8] text-[#0B0F0C] border-[#DCE2D6]', icon: '#3 Top Buyer' },
              ];
              const rankInfo = ranks[idx] || { bg: 'bg-[#ECEFE8] text-[#4E5851] border-[#E4E8DF]', icon: `#${idx + 1} Buyer` };

              return (
                <div
                  key={cust.id || idx}
                  className="bg-[#F4F6F1] dark:bg-gray-800/60 border border-[#E4E8DF] dark:border-gray-700 rounded-2xl p-4 flex flex-col justify-between hover:border-[#CFD6C8] transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-[#0B0F0C] text-[#DBF361] flex items-center justify-center font-bold text-xs shrink-0">
                        {(cust.name || '?').slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-semibold text-[#0B0F0C] dark:text-white text-sm leading-tight truncate">
                          {cust.name}
                        </h4>
                        <p className="text-xs text-[#4E5851] dark:text-gray-400 mt-0.5 truncate">
                          {cust.phone || cust.email || '—'}
                        </p>
                      </div>
                    </div>
                    <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border shrink-0 ${rankInfo.bg}`}>
                      {rankInfo.icon}
                    </span>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E4E8DF] dark:border-gray-700 flex items-center justify-between">
                    <div>
                      <p className="font-mono-labels text-[10px] font-medium text-[#4E5851] dark:text-gray-400 uppercase tracking-wider">
                        {cust.platform ? `${cust.platform} · Spend` : 'Spend'}
                      </p>
                      <p className="font-display text-base font-semibold text-[#0B0F0C] dark:text-white tabular-nums">
                        ₦{(cust.total_spent || 0).toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={() => navigate(`/chats?customer=${encodeURIComponent(cust.phone || cust.name)}`)}
                      className="px-3.5 py-1.5 bg-white dark:bg-gray-800 border border-[#DCE2D6] dark:border-gray-600 hover:bg-[#0B0F0C] hover:text-white hover:border-[#0B0F0C] text-[#0B0F0C] dark:text-white rounded-full text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <MessageSquare size={12} />
                      Chat
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Email PDF Report Modal */}
      {showEmailModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs"
          onClick={() => setShowEmailModal(false)}
        >
          <div
            className="bg-white dark:bg-gray-800 rounded-3xl border border-[#E4E8DF] dark:border-gray-700 shadow-2xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#0B0F0C] px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-[#162219] border border-[#26392B] text-[#DBF361] flex items-center justify-center">
                  <Mail size={15} />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-white">Email Sales Intelligence Report</h3>
                  <p className="text-[11px] text-[#A6B0A9]">{periodSubtitle}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowEmailModal(false)}
                className="p-1.5 text-[#A6B0A9] hover:text-white rounded-lg cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSendEmailReport} className="p-6 space-y-4">
              <p className="text-xs text-[#4E5851] dark:text-gray-300 leading-relaxed">
                Kasi will compile your sales, profit margins, and social platform breakdown for{' '}
                <strong className="text-[#0B0F0C] dark:text-white">{periodSubtitle}</strong> into a branded summary email with the printable PDF report attached.
              </p>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-[#4E5851] uppercase tracking-wider block">
                  Recipient Email Address
                </label>
                <input
                  type="email"
                  required
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="you@business.com"
                  className="w-full h-11 px-3.5 border border-[#D0D5DD] dark:border-gray-700 bg-[#F8FAF6] dark:bg-gray-900 rounded-xl text-sm text-[#0B0F0C] dark:text-white focus:bg-white focus:border-[#1A7A4A] outline-none transition-all"
                />
              </div>

              <div className="flex items-center gap-2 text-xs text-[#1A7A4A] bg-[#ECFDF3] border border-[#B0D9C1] rounded-xl px-3.5 py-2.5">
                <CheckCircle size={15} className="shrink-0" />
                <span>Includes HTML channel breakdown + attached PDF statement</span>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEmailModal(false)}
                  className="flex-1 h-11 border border-[#E4E8DF] hover:bg-[#F4F6F1] text-[#0B0F0C] text-xs font-bold rounded-xl transition-colors cursor-pointer bg-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingEmail}
                  className="flex-1 h-11 bg-[#1A7A4A] hover:bg-[#14603A] text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {sendingEmail && <Loader2 size={14} className="animate-spin" />}
                  <span>{sendingEmail ? 'Sending PDF...' : 'Send Report Now'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Analytics;
