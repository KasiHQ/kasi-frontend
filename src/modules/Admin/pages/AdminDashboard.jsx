import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  TrendUp as TrendingUp,
  ChatText as MessageSquare,
  CurrencyDollar as DollarSign,
  Cpu,
  Pulse as Activity,
  Lightning as Zap,
  Warning as AlertTriangle,
  HardDrives as Server,
  HardDrives as HardDrive,
  Brain,
  WifiHigh as Wifi,
  WifiSlash as WifiOff,
  ArrowUpRight,
  ArrowDownRight,
  ArrowsClockwise as RefreshCw,
  Eye,
  ChartBar as BarChart3,
  Clock,
  Coins,
  ShieldWarning as ShieldAlert,
  ShoppingBag,
  MagnifyingGlass as Search,
  DotsThree,
  Megaphone,
  Article,
  CaretRight,
  Headset,
} from '@phosphor-icons/react';
import api from '../../../api/axios';
import AdminUserDetailModal from '../components/AdminUserDetailModal';

const formatNaira = (amount) => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

const formatUSD = (amount) => {
  const val = Number(amount || 0);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: val > 0 && val < 0.1 ? 3 : 2,
    maximumFractionDigits: val > 0 && val < 0.1 ? 3 : 2,
  }).format(val);
};

const DashboardSkeleton = () => (
  <div className="space-y-6 animate-pulse">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-2">
        <div className="h-8 w-64 bg-white rounded-full" />
        <div className="h-4 w-80 bg-white/70 rounded-full" />
      </div>
      <div className="h-11 w-64 bg-white rounded-full" />
    </div>

    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      <div className="xl:col-span-8 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <div className="md:col-span-5 bg-white rounded-[28px] h-64" />
          <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-[24px] h-[120px]" />
            ))}
          </div>
        </div>
        <div className="bg-white rounded-[28px] h-96" />
      </div>
      <div className="xl:col-span-4 space-y-5">
        <div className="bg-white rounded-[28px] h-44" />
        <div className="bg-white rounded-[28px] h-80" />
        <div className="bg-white rounded-[28px] h-40" />
      </div>
    </div>
  </div>
);

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [lastRefreshed, setLastRefreshed] = useState(new Date());
  const [userSearch, setUserSearch] = useState('');

  const [selectedUserId, setSelectedUserId] = useState(null);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/api/kasisalienceadministration/stats');
      if (response.data && response.data.status === 'success') {
        setData(response.data.data);
        setLastRefreshed(new Date());
      } else {
        setError('Failed to compile admin stats');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading && !data) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center p-6">
        <div className="bg-white text-center p-8 rounded-[28px] shadow-[0_14px_40px_rgba(11,15,12,0.06)] max-w-md w-full">
          <div className="w-14 h-14 rounded-full bg-[#FEF3F2] text-[#D92D20] flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-[#0B0F0C] mb-2">Access Restricted or Offline</h2>
          <p className="text-[#4E5851] text-sm mb-6">{error}</p>
          <button
            onClick={fetchStats}
            className="w-full bg-[#DBF361] hover:brightness-95 text-[#0B0F0C] rounded-full py-3 font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <RefreshCw size={17} /> Retry Connection
          </button>
        </div>
      </div>
    );
  }

  const {
    users_vendors = {},
    conversations_ai = {},
    sales_revenue = {},
    system_health = {},
    business_metrics = {},
    traffic_analytics = {},
    users = [],
  } = data || {};

  const paymentSuccessRate = sales_revenue.payment_success_rate ?? 0;
  const convToSaleRate = conversations_ai.conv_to_sale_rate ?? 0;
  const onboardingRate = users_vendors.onboarding_completion_rate ?? 0;
  const viewsToday = traffic_analytics.views_today ?? 0;
  const viewsYesterday = traffic_analytics.views_yesterday ?? 0;
  const uniquesToday = traffic_analytics.uniques_today ?? 0;
  const uniquesYesterday = traffic_analytics.uniques_yesterday ?? 0;
  const viewsPerSession =
    traffic_analytics.views_per_session !== undefined
      ? Number(traffic_analytics.views_per_session).toFixed(1)
      : uniquesToday > 0
        ? (viewsToday / uniquesToday).toFixed(1)
        : '0.0';
  const trafficHealthPct = traffic_analytics.traffic_health_pct;
  const trendList = traffic_analytics.trend || [];
  const totalTrendViews = trendList.reduce((acc, d) => acc + (d.views || 0), 0);
  const maxTrendDayIdx = trendList.reduce(
    (bestIdx, item, idx, arr) => ((item.views || 0) >= (arr[bestIdx]?.views || 0) ? idx : bestIdx),
    0
  );

  const filteredUsers = users.filter((u) => {
    if (!userSearch.trim()) return true;
    const q = userSearch.toLowerCase();
    return (
      (u.business_name || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      String(u.id).includes(q)
    );
  });

  // Avatar strip items for Top Performing / Recent Vendors rail
  const avatarStripVendors =
    sales_revenue.top_vendors?.length > 0
      ? sales_revenue.top_vendors
      : users.filter((u) => !u.is_admin).slice(0, 6);

  return (
    <div className="space-y-6 text-[#0B0F0C]">
      {/* ── MONETRA GREETING & FLOATING PILL SEARCH HEADER ── */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-[32px] font-bold text-[#0B0F0C] tracking-[-0.03em] leading-tight">
            Kasi Command Center
          </h1>
          <p className="text-xs sm:text-sm text-[#4E5851] mt-1 flex flex-wrap items-center gap-2">
            <span>Live Platform Telemetry & Administrative Controls</span>
            <span className="inline-flex items-center gap-1 text-[11px] text-[#6B756D] bg-white px-2.5 py-0.5 rounded-full shadow-[0_2px_8px_rgba(11,15,12,0.03)]">
              <Clock size={11} />
              Refreshed {lastRefreshed.toLocaleTimeString()}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B756D]" />
            <input
              type="text"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Search vendor or email..."
              className="w-full pl-10 pr-4 py-2.5 bg-white rounded-full text-xs text-[#0B0F0C] placeholder-[#8A948D] shadow-[0_4px_18px_rgba(11,15,12,0.04)] border border-transparent focus:border-[#1A7A4A]/30 focus:ring-2 focus:ring-[#1A7A4A]/10 outline-none transition-all"
            />
          </div>
          <button
            type="button"
            onClick={fetchStats}
            className="w-10 h-10 rounded-full bg-white hover:bg-[#ECEFE8] text-[#0B0F0C] shadow-[0_4px_18px_rgba(11,15,12,0.04)] flex items-center justify-center transition-all cursor-pointer shrink-0"
            title="Force Reload Stats"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin text-[#1A7A4A]' : ''} />
          </button>
        </div>
      </div>

      {/* ── MONETRA 12-COLUMN BENTO GRID (LEFT MAIN WORKSPACE + RIGHT RAIL) ── */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* ── LEFT MAIN COLUMN (8/12) ── */}
        <div className="xl:col-span-8 space-y-5">
          {/* Top Hero Bento Row: Feature Card (5/12) + 2x2 KPI Cards (7/12) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Hero Feature Card (Monetra "Smart Wallet" card inspiration) */}
            <div className="md:col-span-5 bg-white rounded-[28px] p-6 shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-[15px] font-bold text-[#0B0F0C]">Platform GMV</h2>
                    <p className="text-xs text-[#6B756D] mt-0.5">
                      {sales_revenue.paid_orders || 0}/{sales_revenue.total_orders || 0} paid ({paymentSuccessRate}%)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/kasisalienceadministration/users')}
                    className="px-3 py-1.5 rounded-full bg-[#DBF361] hover:brightness-95 text-[#0B0F0C] text-[11px] font-bold transition-all whitespace-nowrap cursor-pointer"
                  >
                    +{users_vendors.new_signups_day || 0} today
                  </button>
                </div>

                <div className="mt-5">
                  <div className="font-display text-3xl sm:text-[32px] font-bold tracking-[-0.03em] text-[#0B0F0C] leading-none">
                    {formatNaira(sales_revenue.total_gmv)}
                  </div>
                  <p className="text-[11px] text-[#6B756D] font-medium mt-1.5">
                    Gross settled merchant volume
                  </p>
                </div>
              </div>

              {/* 3 Soft Inner Tiles (Monetra Travel / Property / Education sub-tile pattern) */}
              <div className="grid grid-cols-3 gap-2.5 mt-5">
                <button
                  type="button"
                  onClick={() => navigate('/kasisalienceadministration/users')}
                  className="bg-[#F4F6F1] hover:bg-[#ECEFE8] rounded-[18px] py-3 px-2 flex flex-col items-center justify-center text-center transition-colors cursor-pointer"
                >
                  <span className="w-7 h-7 rounded-full bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center mb-1.5">
                    <Users size={14} weight="bold" />
                  </span>
                  <span className="text-xs font-extrabold text-[#0B0F0C]">
                    {users_vendors.total_vendors || 0}
                  </span>
                  <span className="text-[10px] text-[#6B756D] font-medium">Vendors</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('overview')}
                  className="bg-[#F4F6F1] hover:bg-[#ECEFE8] rounded-[18px] py-3 px-2 flex flex-col items-center justify-center text-center transition-colors cursor-pointer"
                >
                  <span className="w-7 h-7 rounded-full bg-[#E6F89C] text-[#0B0F0C] flex items-center justify-center mb-1.5">
                    <TrendingUp size={14} weight="bold" />
                  </span>
                  <span className="text-xs font-extrabold text-[#0B0F0C]">{onboardingRate}%</span>
                  <span className="text-[10px] text-[#6B756D] font-medium">Onboarded</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('system')}
                  className="bg-[#F4F6F1] hover:bg-[#ECEFE8] rounded-[18px] py-3 px-2 flex flex-col items-center justify-center text-center transition-colors cursor-pointer"
                >
                  <span className="w-7 h-7 rounded-full bg-white text-[#1A7A4A] flex items-center justify-center mb-1.5 shadow-2xs">
                    <Wifi size={14} weight="bold" />
                  </span>
                  <span className="text-xs font-extrabold text-[#0B0F0C]">
                    {users_vendors.whatsapp_status?.connected || 0}/{users_vendors.total_vendors || 0}
                  </span>
                  <span className="text-[10px] text-[#6B756D] font-medium">WhatsApp</span>
                </button>
              </div>
            </div>

            {/* 2x2 KPI Cards Grid (Monetra Current Balance / Savings / Income / Expenses pattern) */}
            <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* KPI Card 1: Active MRR */}
              <div
                onClick={() => setActiveTab('revenue')}
                className="bg-white rounded-[24px] p-5 shadow-[0_10px_32px_rgba(11,15,12,0.04)] hover:shadow-[0_14px_36px_rgba(11,15,12,0.07)] transition-all flex flex-col justify-between cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-full bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center shrink-0">
                      <DollarSign size={16} weight="bold" />
                    </span>
                    <span className="text-[13px] font-semibold text-[#2C352E]">Active MRR</span>
                  </div>
                  <DotsThree size={20} weight="bold" className="text-[#8A948D]" />
                </div>
                <div className="mt-5 flex items-baseline justify-between gap-2 flex-wrap">
                  <span className="font-display text-2xl font-bold text-[#0B0F0C] tracking-[-0.02em]">
                    {formatNaira(business_metrics.mrr_ngn)}
                  </span>
                  <span className="text-[11px] font-bold text-[#1A7A4A] flex items-center gap-0.5">
                    {users_vendors.subscription_status?.active || 0} active plans
                    <ArrowUpRight size={12} weight="bold" />
                  </span>
                </div>
              </div>

              {/* KPI Card 2: Conversations */}
              <div
                onClick={() => setActiveTab('conversations')}
                className="bg-white rounded-[24px] p-5 shadow-[0_10px_32px_rgba(11,15,12,0.04)] hover:shadow-[0_14px_36px_rgba(11,15,12,0.07)] transition-all flex flex-col justify-between cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-full bg-[#E6F89C] text-[#0B0F0C] flex items-center justify-center shrink-0">
                      <MessageSquare size={16} weight="bold" />
                    </span>
                    <span className="text-[13px] font-semibold text-[#2C352E]">Conversations</span>
                  </div>
                  <DotsThree size={20} weight="bold" className="text-[#8A948D]" />
                </div>
                <div className="mt-5 flex items-baseline justify-between gap-2 flex-wrap">
                  <span className="font-display text-2xl font-bold text-[#0B0F0C] tracking-[-0.02em]">
                    {(conversations_ai.total_conversations || 0).toLocaleString()}
                  </span>
                  <span className="text-[11px] font-bold text-[#1A7A4A]">
                    {(conversations_ai.total_messages || 0).toLocaleString()} msgs
                  </span>
                </div>
              </div>

              {/* KPI Card 3: AI Conversion */}
              <div
                onClick={() => setActiveTab('conversations')}
                className="bg-white rounded-[24px] p-5 shadow-[0_10px_32px_rgba(11,15,12,0.04)] hover:shadow-[0_14px_36px_rgba(11,15,12,0.07)] transition-all flex flex-col justify-between cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-full bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center shrink-0">
                      <Zap size={16} weight="bold" />
                    </span>
                    <span className="text-[13px] font-semibold text-[#2C352E]">AI Conversion</span>
                  </div>
                  <DotsThree size={20} weight="bold" className="text-[#8A948D]" />
                </div>
                <div className="mt-5 flex items-baseline justify-between gap-2 flex-wrap">
                  <span className="font-display text-2xl font-bold text-[#0B0F0C] tracking-[-0.02em]">
                    {convToSaleRate}%
                  </span>
                  <span className="text-[11px] font-bold text-[#1A7A4A] flex items-center gap-0.5">
                    {conversations_ai.converted_conversations || 0} converted
                    <ArrowUpRight size={12} weight="bold" />
                  </span>
                </div>
              </div>

              {/* KPI Card 4: Vendors at Risk */}
              <div
                onClick={() => setActiveTab('overview')}
                className="bg-white rounded-[24px] p-5 shadow-[0_10px_32px_rgba(11,15,12,0.04)] hover:shadow-[0_14px_36px_rgba(11,15,12,0.07)] transition-all flex flex-col justify-between cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-full bg-[#FEF3F2] text-[#D92D20] flex items-center justify-center shrink-0">
                      <AlertTriangle size={16} weight="bold" />
                    </span>
                    <span className="text-[13px] font-semibold text-[#2C352E]">Vendors at Risk</span>
                  </div>
                  <DotsThree size={20} weight="bold" className="text-[#8A948D]" />
                </div>
                <div className="mt-5 flex items-baseline justify-between gap-2 flex-wrap">
                  <span
                    className={`font-display text-2xl font-bold tracking-[-0.02em] ${
                      business_metrics.vendors_at_risk > 0 ? 'text-[#D92D20]' : 'text-[#0B0F0C]'
                    }`}
                  >
                    {business_metrics.vendors_at_risk || 0}
                  </span>
                  <span
                    className={`text-[11px] font-bold ${
                      business_metrics.vendors_at_risk > 0 ? 'text-[#D92D20]' : 'text-[#6B756D]'
                    }`}
                  >
                    Expiring / stalled
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ── MAIN INTERACTIVE ANALYTICS CARD (Monetra "Cash Flow" card pattern) ── */}
          <div className="bg-white rounded-[28px] p-6 sm:p-7 shadow-[0_10px_32px_rgba(11,15,12,0.04)] space-y-6">
            {/* Header + Pill Tab Switcher */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#6B756D]">
                  {activeTab === 'overview' && 'Vendors & Onboarding'}
                  {activeTab === 'traffic' && 'Website & Blog Visitor Telemetry'}
                  {activeTab === 'conversations' && 'AI Sales Engine & Channel Resolution'}
                  {activeTab === 'revenue' && 'Checkout & SaaS Subscription Health'}
                  {activeTab === 'system' && 'VPS Hardware & Messaging Nodes'}
                </p>
                <div className="font-display text-2xl sm:text-[28px] font-bold text-[#0B0F0C] tracking-[-0.03em] mt-0.5">
                  {activeTab === 'overview' && `${users_vendors.total_vendors || 0} Registered Vendors`}
                  {activeTab === 'traffic' && `${(traffic_analytics.views_7d || 0).toLocaleString()} Views (7d)`}
                  {activeTab === 'conversations' &&
                    `${(conversations_ai.total_messages || 0).toLocaleString()} Total Messages`}
                  {activeTab === 'revenue' && formatNaira(sales_revenue.total_gmv)}
                  {activeTab === 'system' && `${system_health.api_connections?.connected || 0} Active Channels`}
                </div>
              </div>

              <span className="self-start sm:self-center px-3.5 py-1.5 rounded-full bg-[#F4F6F1] text-xs font-semibold text-[#2C352E]">
                Live Telemetry
              </span>
            </div>

            {/* Monetra Soft Pill Tab Selector */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {[
                { id: 'overview', label: 'Overview', icon: BarChart3 },
                { id: 'traffic', label: 'Traffic Analytics', icon: Eye },
                { id: 'conversations', label: 'AI & Conversations', icon: Brain },
                { id: 'revenue', label: 'Revenue & Sales', icon: Coins },
                { id: 'system', label: 'System Health', icon: Cpu },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs transition-all whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-[#F4F6F1] text-[#0B0F0C] font-bold shadow-[inset_0_1px_2px_rgba(11,15,12,0.04)]'
                        : 'text-[#6B756D] font-medium hover:text-[#0B0F0C] hover:bg-[#F4F6F1]/50'
                    }`}
                  >
                    <Icon size={14} weight={isActive ? 'bold' : 'regular'} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* ── TAB 1: OVERVIEW ── */}
            {activeTab === 'overview' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="bg-[#F4F6F1] rounded-[22px] p-5 space-y-2.5">
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span className="text-[#4E5851]">Onboarding Completion Rate</span>
                      <span className="text-[#1A7A4A]">{onboardingRate}%</span>
                    </div>
                    <div className="w-full bg-white h-3 rounded-full overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-[#1A7A4A] to-[#DBF361] h-full rounded-full transition-all duration-700"
                        style={{ width: `${onboardingRate}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-[#6B756D]">
                      {users_vendors.completed_onboarding || 0} of {users_vendors.total_vendors || 0} merchant accounts completed onboarding.
                    </p>
                  </div>

                  <div className="bg-[#F4F6F1] rounded-[22px] p-5 space-y-2.5">
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span className="text-[#4E5851]">Active vs Inactive Vendors</span>
                      <span className="text-[#0B0F0C]">
                        {users_vendors.active_vs_ghost?.using_kasi || 0} active /{' '}
                        {users_vendors.active_vs_ghost?.ghost_accounts || 0} inactive
                      </span>
                    </div>
                    <div className="w-full bg-white h-3 rounded-full overflow-hidden flex">
                      <div
                        className="bg-[#1A7A4A] h-full transition-all duration-700"
                        style={{
                          width: `${
                            ((users_vendors.active_vs_ghost?.using_kasi || 0) /
                              (users_vendors.total_vendors || 1)) *
                            100
                          }%`,
                        }}
                      />
                      <div
                        className="bg-[#DCE2D6] h-full transition-all duration-700"
                        style={{
                          width: `${
                            ((users_vendors.active_vs_ghost?.ghost_accounts || 0) /
                              (users_vendors.total_vendors || 1)) *
                            100
                          }%`,
                        }}
                      />
                    </div>
                    <p className="text-[11px] text-[#6B756D]">
                      Active = connected messaging channel or chat/order activity in the last 30 days.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="bg-[#F4F6F1] rounded-[22px] p-5">
                    <h4 className="text-xs font-bold text-[#4E5851] uppercase tracking-wider mb-3.5">
                      Live Subscription Breakdown
                    </h4>
                    <div className="space-y-2.5">
                      {[
                        { label: 'Active Paid Plan', key: 'active', color: 'bg-[#1A7A4A]' },
                        { label: 'Active Free Trial', key: 'trial', color: 'bg-blue-500' },
                        { label: 'Trial Expired', key: 'trial_expired', color: 'bg-amber-500' },
                        { label: 'Paid Churned / Cancelled', key: 'paid_churned', color: 'bg-[#D92D20]' },
                      ].map((sub) => {
                        const count = users_vendors.subscription_status?.[sub.key] || 0;
                        const pct =
                          users_vendors.total_vendors > 0
                            ? ((count / users_vendors.total_vendors) * 100).toFixed(0)
                            : 0;
                        return (
                          <div key={sub.key} className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <span className={`w-2.5 h-2.5 rounded-full ${sub.color}`} />
                              <span className="font-medium text-[#2C352E]">{sub.label}</span>
                            </div>
                            <span className="font-bold text-[#0B0F0C]">
                              {count} ({pct}%)
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-[#F4F6F1] rounded-[22px] p-5 space-y-3">
                    <h4 className="text-xs font-bold text-[#4E5851] uppercase tracking-wider">
                      Messaging Channels Connected
                    </h4>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold flex items-center gap-1.5 text-[#1A7A4A]">
                        <Wifi size={14} /> Vendors on WhatsApp (Cloud + QR)
                      </span>
                      <span className="font-bold text-[#0B0F0C]">
                        {users_vendors.whatsapp_status?.connected || 0} / {users_vendors.total_vendors || 0}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs border-t border-[#E4E8DF] pt-2.5">
                      <span className="font-semibold flex items-center gap-1.5 text-[#6B756D]">
                        <WifiOff size={14} /> Not Yet Connected to WhatsApp
                      </span>
                      <span className="font-bold text-[#0B0F0C]">
                        {users_vendors.whatsapp_status?.disconnected || 0}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {[
                        { label: 'WA Cloud', count: users_vendors.channels?.whatsapp_cloud || 0 },
                        { label: 'WA QR', count: users_vendors.channels?.whatsapp_qr || 0 },
                        { label: 'Instagram', count: users_vendors.channels?.instagram || 0 },
                        { label: 'Messenger', count: users_vendors.channels?.messenger || 0 },
                        { label: 'Telegram', count: users_vendors.channels?.telegram || 0 },
                      ].map((ch) => (
                        <span
                          key={ch.label}
                          className="px-3 py-1 rounded-full bg-white text-[11px] font-semibold text-[#2C352E] shadow-2xs"
                        >
                          {ch.label}: <strong>{ch.count}</strong>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── TAB 2: TRAFFIC ANALYTICS (Monetra rounded bar chart + floating dark tooltip!) ── */}
            {activeTab === 'traffic' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <div className="bg-[#F4F6F1] rounded-[20px] p-4">
                    <span className="text-[11px] font-semibold text-[#6B756D] block">Page Views (Today)</span>
                    <div className="font-display text-2xl font-bold text-[#0B0F0C] mt-1">
                      {viewsToday.toLocaleString()}
                    </div>
                    <div className="mt-1.5 text-[11px] flex items-center justify-between">
                      {viewsToday >= viewsYesterday ? (
                        <span className="text-[#1A7A4A] font-bold flex items-center gap-0.5">
                          <ArrowUpRight size={11} />+{(viewsToday - viewsYesterday).toLocaleString()}
                        </span>
                      ) : (
                        <span className="text-[#D92D20] font-bold flex items-center gap-0.5">
                          <ArrowDownRight size={11} />
                          {(viewsToday - viewsYesterday).toLocaleString()}
                        </span>
                      )}
                      <span className="text-[#6B756D]">7d: {(traffic_analytics.views_7d || 0).toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="bg-[#F4F6F1] rounded-[20px] p-4">
                    <span className="text-[11px] font-semibold text-[#6B756D] block">Unique Sessions</span>
                    <div className="font-display text-2xl font-bold text-[#0B0F0C] mt-1">
                      {uniquesToday.toLocaleString()}
                    </div>
                    <div className="mt-1.5 text-[11px] flex items-center justify-between">
                      {uniquesToday >= uniquesYesterday ? (
                        <span className="text-[#1A7A4A] font-bold flex items-center gap-0.5">
                          <ArrowUpRight size={11} />+{(uniquesToday - uniquesYesterday).toLocaleString()}
                        </span>
                      ) : (
                        <span className="text-[#D92D20] font-bold flex items-center gap-0.5">
                          <ArrowDownRight size={11} />
                          {(uniquesToday - uniquesYesterday).toLocaleString()}
                        </span>
                      )}
                      <span className="text-[#6B756D]">
                        7d: {(traffic_analytics.uniques_7d || 0).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="bg-[#F4F6F1] rounded-[20px] p-4">
                    <span className="text-[11px] font-semibold text-[#6B756D] block">Views Per Session</span>
                    <div className="font-display text-2xl font-bold text-[#0B0F0C] mt-1">{viewsPerSession}</div>
                    <span className="text-[11px] text-[#6B756D] block mt-1.5">30-min session window</span>
                  </div>

                  <div className="bg-[#F4F6F1] rounded-[20px] p-4">
                    <span className="text-[11px] font-semibold text-[#6B756D] block">Traffic Health Index</span>
                    <div className="font-display text-2xl font-bold text-[#0B0F0C] mt-1">
                      {trafficHealthPct !== null && trafficHealthPct !== undefined ? `${trafficHealthPct}%` : '—'}
                    </div>
                    <span className="text-[11px] text-[#1A7A4A] font-semibold block mt-1.5">
                      {trafficHealthPct !== null && trafficHealthPct !== undefined
                        ? `${traffic_analytics.bot_views_7d || 0} bots filtered (7d)`
                        : 'Collecting live telemetry'}
                    </span>
                  </div>
                </div>

                {/* Monetra Rounded Pill Bar Chart */}
                <div className="pt-2">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold text-[#0B0F0C]">Daily Traffic Trend (WAT)</span>
                    <div className="flex items-center gap-4 text-[11px] font-semibold text-[#4E5851]">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#DBF361] border border-[#1A7A4A]/30" /> Peak / Views
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#ECEFE8]" /> Daily Bars
                      </span>
                    </div>
                  </div>

                  <div className="h-60 flex flex-col justify-between relative pt-8">
                    {totalTrendViews === 0 && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                        <span className="px-4 py-2 rounded-full bg-[#F4F6F1] text-xs font-semibold text-[#4E5851]">
                          Live tracker active — new visits will populate here in real time
                        </span>
                      </div>
                    )}

                    <div className="flex-1 flex items-end justify-between gap-3 px-2">
                      {trendList.map((day, idx) => {
                        const maxVal = Math.max(...trendList.map((t) => t.views || 0), 1);
                        const viewsPct = day.views > 0 ? Math.max((day.views / maxVal) * 100, 16) : 14;
                        const isPeak = totalTrendViews > 0 && idx === maxTrendDayIdx;

                        return (
                          <div
                            key={idx}
                            className="flex-1 flex flex-col items-center h-full justify-end group relative cursor-pointer"
                          >
                            {/* Monetra dark pill tooltip above active/hovered bar */}
                            <div
                              className={`absolute -top-8 bg-[#0B0F0C] text-white text-[10px] font-bold rounded-xl px-2.5 py-1 transition-opacity pointer-events-none shadow-md z-20 whitespace-nowrap ${
                                isPeak ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                              }`}
                            >
                              {day.views} views · {day.uniques} sess
                              <span className="absolute left-1/2 -translate-x-1/2 -bottom-1 w-2 h-2 bg-[#0B0F0C] rotate-45" />
                            </div>

                            <div
                              className={`w-full max-w-[44px] rounded-t-[14px] rounded-b-[10px] transition-all duration-500 ${
                                isPeak
                                  ? 'bg-gradient-to-b from-[#DBF361] to-[#9BE15D] shadow-[0_8px_20px_rgba(219,243,97,0.45)]'
                                  : day.views > 0
                                    ? 'bg-[#ECEFE8] group-hover:bg-[#DBF361]/80'
                                    : 'bg-[#F4F6F1]'
                              }`}
                              style={{ height: `${viewsPct}%` }}
                            />
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex justify-between gap-3 px-2 pt-3">
                      {trendList.map((day, idx) => {
                        const isPeak = totalTrendViews > 0 && idx === maxTrendDayIdx;
                        return (
                          <div
                            key={idx}
                            className={`flex-1 text-center text-[11px] ${
                              isPeak ? 'font-bold text-[#0B0F0C]' : 'font-medium text-[#6B756D]'
                            }`}
                          >
                            {day.date}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Top Pages, Device Split, Referrers */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                  <div className="bg-[#F4F6F1] rounded-[22px] p-5 space-y-3.5">
                    <h4 className="text-xs font-bold text-[#0B0F0C]">Top Visited Pages (30d)</h4>
                    {traffic_analytics.top_paths?.length > 0 ? (
                      <div className="space-y-2.5">
                        {traffic_analytics.top_paths.map((p, idx) => {
                          const maxPathViews = Math.max(
                            ...traffic_analytics.top_paths.map((item) => item.count),
                            1
                          );
                          const pct = ((p.count / maxPathViews) * 100).toFixed(0);
                          return (
                            <div key={idx} className="space-y-1">
                              <div className="flex justify-between items-center text-xs font-semibold">
                                <span className="font-mono text-[11px] bg-white px-2 py-0.5 rounded-lg text-[#2C352E]">
                                  {p.path}
                                </span>
                                <span className="text-[#0B0F0C] font-bold">{p.count}</span>
                              </div>
                              <div className="w-full bg-white h-1.5 rounded-full overflow-hidden">
                                <div className="bg-[#1A7A4A] h-full rounded-full" style={{ width: `${pct}%` }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-[#6B756D] py-4">No page visits recorded yet.</p>
                    )}

                    <div className="grid grid-cols-3 gap-2.5 pt-2">
                      {['desktop', 'mobile', 'tablet'].map((device) => {
                        const match = (traffic_analytics.device_split || []).find((d) => d.device === device);
                        return (
                          <div key={device} className="bg-white rounded-[16px] p-2.5 text-center">
                            <span className="text-[10px] text-[#6B756D] uppercase font-semibold block">
                              {device}
                            </span>
                            <span className="text-sm font-extrabold text-[#0B0F0C]">
                              {match ? match.count : 0}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-[#F4F6F1] rounded-[22px] p-5 space-y-3.5">
                    <h4 className="text-xs font-bold text-[#0B0F0C]">Referral Traffic Sources (30d)</h4>
                    {traffic_analytics.top_referrers?.length > 0 ? (
                      <div className="space-y-2.5">
                        {traffic_analytics.top_referrers.map((r, idx) => {
                          const sumRef =
                            traffic_analytics.top_referrers.reduce((s, item) => s + (item.count || 0), 0) || 1;
                          const pct = ((r.count / sumRef) * 100).toFixed(0);
                          return (
                            <div key={idx} className="bg-white rounded-[16px] p-3 space-y-1.5">
                              <div className="flex justify-between items-center text-xs font-bold">
                                <span className="text-[#0B0F0C]">{r.referrer || 'Direct'}</span>
                                <span className="text-[#1A7A4A]">
                                  {r.count} ({pct}%)
                                </span>
                              </div>
                              <div className="w-full bg-[#F4F6F1] h-1.5 rounded-full overflow-hidden">
                                <div className="bg-[#DBF361] h-full rounded-full" style={{ width: `${pct}%` }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-[#6B756D] py-4">No referral traffic recorded yet.</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ── TAB 3: AI & CONVERSATIONS ── */}
            {activeTab === 'conversations' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 animate-in fade-in duration-200">
                <div className="bg-[#F4F6F1] rounded-[22px] p-5 space-y-4">
                  <h4 className="text-xs font-bold text-[#0B0F0C] uppercase tracking-wider">
                    Conversation Outcomes
                  </h4>
                  <div className="space-y-3">
                    {[
                      { label: 'Closed / Paid via AI', key: 'ai_resolved', bar: 'bg-[#1A7A4A]' },
                      { label: 'In Progress (Active AI Chat)', key: 'in_progress', bar: 'bg-blue-500' },
                      { label: 'Escalated (Requires Attention)', key: 'escalated', bar: 'bg-amber-500' },
                      { label: 'Human Takeover (AI Muted)', key: 'human_takeover', bar: 'bg-purple-500' },
                    ].map((split) => {
                      const total = conversations_ai.total_conversations || 0;
                      const value = conversations_ai.resolution_status?.[split.key] || 0;
                      const pct = total > 0 ? ((value / total) * 100).toFixed(0) : 0;
                      return (
                        <div key={split.key} className="space-y-1">
                          <div className="flex justify-between items-center text-xs font-semibold">
                            <span className="text-[#2C352E]">{split.label}</span>
                            <span className="text-[#0B0F0C] font-bold">
                              {value} ({pct}%)
                            </span>
                          </div>
                          <div className="w-full bg-white h-2 rounded-full overflow-hidden">
                            <div className={`${split.bar} h-full rounded-full`} style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-4 gap-2 pt-2">
                    {[
                      { key: 'whatsapp', label: 'WhatsApp' },
                      { key: 'instagram', label: 'Instagram' },
                      { key: 'messenger', label: 'Messenger' },
                      { key: 'telegram', label: 'Telegram' },
                    ].map((ch) => (
                      <div key={ch.key} className="bg-white rounded-[16px] p-2.5 text-center">
                        <span className="text-[9px] font-bold uppercase text-[#6B756D] block truncate">
                          {ch.label}
                        </span>
                        <span className="text-sm font-extrabold text-[#0B0F0C]">
                          {conversations_ai.platform_split?.[ch.key] || 0}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5">
                  <div className="bg-[#F4F6F1] rounded-[22px] p-5 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] text-[#6B756D] font-bold uppercase block">
                        Median AI Response Latency
                      </span>
                      <div className="font-display text-3xl font-bold text-[#0B0F0C] mt-1">
                        {conversations_ai.avg_response_time_seconds !== null &&
                        conversations_ai.avg_response_time_seconds !== undefined
                          ? `${conversations_ai.avg_response_time_seconds}s`
                          : '—'}
                      </div>
                      <p className="text-[11px] text-[#6B756D] mt-1">
                        Buyer message timestamp to Kasi AI reply
                      </p>
                    </div>
                    <span className="w-11 h-11 rounded-full bg-white text-[#1A7A4A] flex items-center justify-center shrink-0">
                      <Zap size={20} weight="bold" />
                    </span>
                  </div>

                  <div className="bg-[#F4F6F1] rounded-[22px] p-5 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] text-[#6B756D] font-bold uppercase block">Message Volume</span>
                      <div className="font-display text-2xl font-bold text-[#0B0F0C] mt-1">
                        {(conversations_ai.total_messages || 0).toLocaleString()}
                      </div>
                      <p className="text-[11px] text-[#6B756D] mt-1">
                        {conversations_ai.messages_today || 0} in 24h ·{' '}
                        {(conversations_ai.total_ai_messages || 0).toLocaleString()} AI turns ·{' '}
                        {conversations_ai.failed_deliveries || 0} broadcast failures
                      </p>
                    </div>
                    <span className="w-11 h-11 rounded-full bg-white text-[#0B0F0C] flex items-center justify-center shrink-0">
                      <Brain size={20} weight="bold" />
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* ── TAB 4: REVENUE & SALES ── */}
            {activeTab === 'revenue' && (
              <div className="space-y-5 animate-in fade-in duration-200">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <div className="bg-[#F4F6F1] rounded-[20px] p-4">
                    <span className="text-[11px] font-semibold text-[#6B756D] block">Total Invoices</span>
                    <div className="font-display text-2xl font-bold text-[#0B0F0C] mt-1 flex items-center gap-1.5">
                      <ShoppingBag size={18} className="text-[#1A7A4A]" />
                      {sales_revenue.total_orders || 0}
                    </div>
                    <p className="text-[10px] text-[#6B756D] mt-1">
                      {sales_revenue.paid_orders || 0} paid · {sales_revenue.pending_orders || 0} open
                    </p>
                  </div>

                  <div className="bg-[#F4F6F1] rounded-[20px] p-4">
                    <span className="text-[11px] font-semibold text-[#6B756D] block">Paid Order Value (AOV)</span>
                    <div className="font-display text-2xl font-bold text-[#0B0F0C] mt-1">
                      {formatNaira(sales_revenue.avg_order_value)}
                    </div>
                    <p className="text-[10px] text-[#6B756D] mt-1">Mean settled checkout</p>
                  </div>

                  <div className="bg-[#F4F6F1] rounded-[20px] p-4">
                    <span className="text-[11px] font-semibold text-[#6B756D] block">Payment Success Rate</span>
                    <div className="font-display text-2xl font-bold text-[#1A7A4A] mt-1">
                      {paymentSuccessRate}%
                    </div>
                    <p className="text-[10px] text-[#6B756D] mt-1">Paid / generated invoices</p>
                  </div>

                  <div className="bg-[#F4F6F1] rounded-[20px] p-4">
                    <span className="text-[11px] font-semibold text-[#6B756D] block">Platform Fees Earned</span>
                    <div className="font-display text-2xl font-bold text-[#0B0F0C] mt-1">
                      {formatNaira(sales_revenue.platform_fees_ngn)}
                    </div>
                    <p className="text-[10px] text-[#6B756D] mt-1">2% Paystack split fees</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="bg-[#F4F6F1] rounded-[22px] p-5 space-y-2.5">
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span className="text-[#4E5851]">Checkout Settlement Ratio</span>
                      <span className="text-[#1A7A4A]">{paymentSuccessRate}%</span>
                    </div>
                    <div className="w-full bg-white h-3 rounded-full overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-[#1A7A4A] to-[#DBF361] h-full rounded-full"
                        style={{ width: `${paymentSuccessRate}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-[#6B756D]">
                      Percentage of generated buyer invoices confirmed paid via Paystack.
                    </p>
                  </div>

                  <div className="bg-[#F4F6F1] rounded-[22px] p-5 space-y-2.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#4E5851]">Active MRR</span>
                      <span className="font-bold text-[#0B0F0C]">{formatNaira(business_metrics.mrr_ngn)}</span>
                    </div>
                    <div className="flex justify-between border-t border-[#E4E8DF] pt-2">
                      <span className="text-[#4E5851]">Collected Plan Revenue</span>
                      <span className="font-bold text-[#1A7A4A]">
                        {formatNaira(business_metrics.subscription_collected_ngn)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[#E4E8DF] pt-2">
                      <span className="text-[#4E5851]">Paid Subscriber Churn</span>
                      <span className="font-bold text-[#D92D20]">{business_metrics.churn_rate ?? 0}%</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── TAB 5: SYSTEM HEALTH ── */}
            {activeTab === 'system' && (
              <div className="space-y-5 animate-in fade-in duration-200">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-[#F4F6F1] rounded-[20px] p-4 space-y-2">
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span className="text-[#4E5851] flex items-center gap-1.5">
                        <Cpu size={14} /> CPU Usage
                      </span>
                      <span className="text-[#0B0F0C]">
                        {system_health.server_resources?.cpu_percent ?? 0}%
                      </span>
                    </div>
                    <div className="w-full bg-white h-2.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          system_health.server_resources?.cpu_percent > 80 ? 'bg-[#D92D20]' : 'bg-[#1A7A4A]'
                        }`}
                        style={{ width: `${system_health.server_resources?.cpu_percent || 0}%` }}
                      />
                    </div>
                  </div>

                  <div className="bg-[#F4F6F1] rounded-[20px] p-4 space-y-2">
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span className="text-[#4E5851] flex items-center gap-1.5">
                        <Activity size={14} /> RAM (Memory)
                      </span>
                      <span className="text-[#0B0F0C]">
                        {system_health.server_resources?.ram_percent ?? 0}%
                      </span>
                    </div>
                    <div className="w-full bg-white h-2.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          system_health.server_resources?.ram_percent > 85 ? 'bg-[#D92D20]' : 'bg-[#1A7A4A]'
                        }`}
                        style={{ width: `${system_health.server_resources?.ram_percent || 0}%` }}
                      />
                    </div>
                    {system_health.server_resources?.ram_total_gb && (
                      <p className="text-[10px] text-[#6B756D]">
                        {system_health.server_resources.ram_used_gb} GB /{' '}
                        {system_health.server_resources.ram_total_gb} GB
                      </p>
                    )}
                  </div>

                  <div className="bg-[#F4F6F1] rounded-[20px] p-4 space-y-2">
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span className="text-[#4E5851] flex items-center gap-1.5">
                        <HardDrive size={14} /> NVMe Disk Space
                      </span>
                      <span className="text-[#0B0F0C]">
                        {system_health.server_resources?.disk_percent ?? 0}%
                      </span>
                    </div>
                    <div className="w-full bg-white h-2.5 rounded-full overflow-hidden">
                      <div
                        className="bg-[#1A7A4A] h-full rounded-full"
                        style={{ width: `${system_health.server_resources?.disk_percent || 0}%` }}
                      />
                    </div>
                    {system_health.server_resources?.disk_total_gb && (
                      <p className="text-[10px] text-[#6B756D]">
                        {system_health.server_resources.disk_used_gb} GB /{' '}
                        {system_health.server_resources.disk_total_gb} GB
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center justify-between p-4 rounded-[20px] bg-[#F4F6F1] text-xs">
                    <span className="font-semibold flex items-center gap-2 text-[#1A7A4A]">
                      <Wifi size={15} /> Connected Channel Integrations
                    </span>
                    <span className="font-bold text-[#0B0F0C]">
                      {system_health.api_connections?.connected || 0} online
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-[20px] bg-[#F4F6F1] text-xs">
                    <span className="font-semibold flex items-center gap-2 text-[#D92D20]">
                      <WifiOff size={15} /> Disconnected / Pending Channels
                    </span>
                    <span className="font-bold text-[#0B0F0C]">
                      {system_health.api_connections?.disconnected || 0} inactive
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── RIGHT RAIL BENTO STACK (4/12 — Monetra Quick Send + Dark Card + Bottom CTA Card) ── */}
        <div className="xl:col-span-4 space-y-5">
          {/* Card 1: Top Performing Vendors (Monetra "Quick send" avatar strip + ranked rows) */}
          <div className="bg-white rounded-[28px] p-6 shadow-[0_10px_32px_rgba(11,15,12,0.04)] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[15px] font-bold text-[#0B0F0C]">Top Performing Vendors</h3>
                <p className="text-xs text-[#6B756D] mt-0.5">Quick vendor inspection & settled GMV</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/kasisalienceadministration/users')}
                className="w-8 h-8 rounded-full bg-[#F4F6F1] hover:bg-[#ECEFE8] flex items-center justify-center text-[#0B0F0C] transition-colors cursor-pointer"
                title="View all vendors"
              >
                <CaretRight size={14} weight="bold" />
              </button>
            </div>

            {/* Monetra Avatar Strip */}
            {avatarStripVendors.length > 0 && (
              <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1">
                {avatarStripVendors.slice(0, 6).map((v, idx) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setSelectedUserId(v.id);
                      setIsUserModalOpen(true);
                    }}
                    title={v.business_name}
                    className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-xs shrink-0 transition-transform hover:scale-105 cursor-pointer ${
                      idx === 0
                        ? 'bg-[#0B0F0C] text-[#DBF361] ring-[3px] ring-[#DBF361]'
                        : 'bg-[#F4F6F1] text-[#0B0F0C] hover:ring-2 hover:ring-[#1A7A4A]/40'
                    }`}
                  >
                    {(v.business_name || 'V').charAt(0).toUpperCase()}
                  </button>
                ))}
              </div>
            )}

            {sales_revenue.top_vendors?.length > 0 ? (
              <div className="space-y-2 pt-1">
                {sales_revenue.top_vendors.map((vendor, idx) => (
                  <div
                    key={vendor.id}
                    onClick={() => {
                      setSelectedUserId(vendor.id);
                      setIsUserModalOpen(true);
                    }}
                    className="flex justify-between items-center p-3 rounded-[18px] bg-[#F4F6F1] hover:bg-[#ECEFE8] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-6 h-6 rounded-full bg-white text-[#1A7A4A] text-[11px] font-black flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#0B0F0C] truncate">
                          {vendor.business_name || 'Vendor Account'}
                        </p>
                        <p className="text-[10px] text-[#6B756D]">
                          ID: #{vendor.id} {vendor.orders ? `· ${vendor.orders} paid` : ''}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-extrabold text-[#1A7A4A] shrink-0">
                      {formatNaira(vendor.revenue)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#6B756D] bg-[#F4F6F1] rounded-[18px] py-3.5 px-4 text-center">
                No settled orders recorded yet.
              </p>
            )}
          </div>

          {/* Card 2: Dark Infrastructure Card + Twin Pill Actions + Quick Action Tiles (Monetra Visa Card block) */}
          <div className="bg-white rounded-[28px] p-6 shadow-[0_10px_32px_rgba(11,15,12,0.04)] space-y-5">
            {/* Sleek Dark Kasi Telemetry Card */}
            <div
              className="rounded-[22px] p-5 text-white relative overflow-hidden"
              style={{
                background:
                  'radial-gradient(120% 100% at 85% 10%, rgba(26, 122, 74, 0.55) 0%, rgba(11, 15, 12, 0.98) 62%, #0B0F0C 100%)',
              }}
            >
              <div className="flex items-center justify-between">
                <span className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center text-[#DBF361]">
                  <Brain size={17} weight="bold" />
                </span>
                <span className="font-mono-labels text-[11px] font-bold tracking-wider uppercase text-[#DBF361]">
                  {system_health.ai_model || 'OpenAI'}
                </span>
              </div>

              <div className="mt-5">
                <span className="text-[10px] uppercase tracking-wider text-white/60 block">
                  OpenAI Compute Estimate
                </span>
                <div className="font-display text-2xl font-bold tracking-tight text-white mt-0.5">
                  {formatUSD(system_health.ai_cost_usd)}
                </div>
              </div>

              <div className="mt-5 pt-3.5 border-t border-white/10 flex items-end justify-between text-xs">
                <div>
                  <span className="text-[10px] text-white/55 block">AI Turns</span>
                  <span className="font-semibold text-white">
                    {(system_health.total_ai_messages || 0).toLocaleString()} replies
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-white/55 block">VPS Load</span>
                  <span className="font-mono text-[11px] font-semibold text-[#DBF361]">
                    CPU {system_health.server_resources?.cpu_percent ?? 0}% · RAM{' '}
                    {system_health.server_resources?.ram_percent ?? 0}%
                  </span>
                </div>
              </div>
            </div>

            {/* Twin Pill Buttons (Monetra Deposit / Transfer pattern) */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => navigate('/kasisalienceadministration/users')}
                className="py-2.5 px-4 rounded-full bg-[#DBF361] hover:brightness-95 text-[#0B0F0C] text-xs font-bold transition-all cursor-pointer"
              >
                Vendors
              </button>
              <button
                type="button"
                onClick={() => navigate('/kasisalienceadministration/transactions')}
                className="py-2.5 px-4 rounded-full bg-[#F4F6F1] hover:bg-[#ECEFE8] text-[#0B0F0C] text-xs font-bold transition-all cursor-pointer"
              >
                Transactions
              </button>
            </div>

            {/* Quick Action 3-Tile Row (Monetra Received / Request / More pattern) */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold text-[#0B0F0C]">Quick Action</h4>
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate('/kasisalienceadministration/support')}
                  className="relative bg-[#F4F6F1] hover:bg-[#ECEFE8] rounded-[18px] py-3 px-2 flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Headset size={17} className="text-[#0B0F0C]" />
                  <span className="text-[11px] font-semibold text-[#2C352E]">Support</span>
                  {(data?.support_metrics?.unread_tickets || 0) > 0 && (
                    <span className="absolute top-1.5 right-2 bg-[#1A7A4A] text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded-full">
                      {data.support_metrics.unread_tickets}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/kasisalienceadministration/broadcasts')}
                  className="bg-[#F4F6F1] hover:bg-[#ECEFE8] rounded-[18px] py-3 px-2 flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Megaphone size={17} className="text-[#0B0F0C]" />
                  <span className="text-[11px] font-semibold text-[#2C352E]">Broadcasts</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/kasisalienceadministration/blog')}
                  className="bg-[#F4F6F1] hover:bg-[#ECEFE8] rounded-[18px] py-3 px-2 flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Article size={17} className="text-[#0B0F0C]" />
                  <span className="text-[11px] font-semibold text-[#2C352E]">Blog Posts</span>
                </button>
              </div>
            </div>
          </div>

          {/* Card 3: Subscription Pulse CTA Card (Monetra bottom-right "Starter Plan" card pattern) */}
          <div className="bg-white rounded-[28px] p-6 shadow-[0_10px_32px_rgba(11,15,12,0.04)] space-y-4">
            <div>
              <h3 className="font-display text-xl font-bold text-[#0B0F0C] tracking-[-0.02em]">
                {users_vendors.subscription_status?.active || 0} Active Paid ·{' '}
                {users_vendors.subscription_status?.trial || 0} Trialing
              </h3>
              <p className="text-xs text-[#6B756D] mt-1 leading-relaxed">
                {users_vendors.subscription_status?.trial_expired || 0} expired trials across{' '}
                {users_vendors.total_vendors || 0} merchant stores. Inspect global invoices and plan overrides anytime.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/kasisalienceadministration/invoices')}
              className="w-full py-3 px-5 rounded-full bg-[#DBF361] hover:brightness-95 text-[#0B0F0C] text-xs font-bold transition-all cursor-pointer"
            >
              Inspect Global Invoices
            </button>
          </div>
          {/* Card 4: Live Support Inbox Preview Bento Card */}
          <div className="bg-white rounded-[28px] p-6 shadow-[0_10px_32px_rgba(11,15,12,0.04)] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-full bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center">
                  <Headset size={18} weight="bold" />
                </span>
                <div>
                  <h3 className="text-sm font-extrabold text-[#0B0F0C]">Support Messages</h3>
                  <p className="text-[11px] text-[#6B756D]">
                    {data?.support_metrics?.open_tickets || 0} open · {data?.support_metrics?.unread_tickets || 0} unread
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/kasisalienceadministration/support')}
                className="text-xs font-extrabold text-[#1A7A4A] hover:underline cursor-pointer"
              >
                Open Inbox
              </button>
            </div>

            {(data?.support_metrics?.recent_tickets || []).length === 0 ? (
              <p className="text-xs text-[#6B756D] bg-[#F4F6F1] rounded-2xl p-3.5 text-center">
                No support messages waiting right now.
              </p>
            ) : (
              <div className="space-y-2">
                {(data.support_metrics.recent_tickets || []).slice(0, 3).map((tk) => (
                  <button
                    key={tk.id}
                    type="button"
                    onClick={() => navigate(`/kasisalienceadministration/support?ticket=${tk.id}`)}
                    className="w-full text-left p-3 rounded-2xl bg-[#F4F6F1]/80 hover:bg-[#ECEFE8] transition-colors cursor-pointer block"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#0B0F0C] truncate">
                        {tk.business_name || tk.name || tk.email}
                      </span>
                      {tk.unread_by_admin && (
                        <span className="text-[9px] font-extrabold bg-[#1A7A4A] text-white px-2 py-0.5 rounded-full">
                          NEW
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-semibold text-[#4E5851] truncate mt-0.5">{tk.subject}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── REGISTERED VENDORS & STAFF TABLE BENTO CARD ── */}
      <div className="bg-white rounded-[28px] p-6 sm:p-7 shadow-[0_10px_32px_rgba(11,15,12,0.04)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5">
          <div>
            <h2 className="text-lg font-bold text-[#0B0F0C] tracking-tight">Registered Vendors & Staff</h2>
            <p className="text-xs text-[#6B756D]">
              Click any row to view details, sign in as user, modify subscription, or moderate account status.
            </p>
          </div>
          <span className="self-start sm:self-center bg-[#CCF4E8] text-[#0F5533] text-xs font-bold px-3.5 py-1.5 rounded-full">
            {filteredUsers.length} accounts
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F4F6F1] text-[11px] font-bold text-[#6B756D] uppercase tracking-wider">
                <th className="px-4 py-3.5 rounded-l-2xl">Account ID</th>
                <th className="px-4 py-3.5">Business Name</th>
                <th className="px-4 py-3.5">Email</th>
                <th className="px-4 py-3.5">Credits</th>
                <th className="px-4 py-3.5">Subscription</th>
                <th className="px-4 py-3.5">Role</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 rounded-r-2xl">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F6F1]">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center text-sm text-[#6B756D]">
                    No active accounts resolved.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
                  <tr
                    key={u.id}
                    onClick={() => {
                      setSelectedUserId(u.id);
                      setIsUserModalOpen(true);
                    }}
                    className="hover:bg-[#F4F6F1]/70 transition-colors cursor-pointer group"
                  >
                    <td className="px-4 py-4 whitespace-nowrap text-xs font-extrabold text-[#4E5851]">
                      #{u.id}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-full bg-[#F4F6F1] group-hover:bg-[#DBF361] text-[#0B0F0C] font-bold text-xs flex items-center justify-center transition-colors shrink-0">
                          {(u.business_name || 'V').charAt(0).toUpperCase()}
                        </span>
                        <span className="text-sm font-bold text-[#0B0F0C]">
                          {u.business_name || 'Vendor Profile'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-xs text-[#4E5851]">{u.email}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-xs font-bold">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold ${
                          u.kasi_credits < 0
                            ? 'bg-[#FEF3F2] text-[#D92D20]'
                            : 'bg-[#CCF4E8] text-[#0F5533]'
                        }`}
                      >
                        {u.kasi_credits}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-xs font-semibold text-[#2C352E]">
                      <span className="capitalize">
                        {u.subscription_tier ? u.subscription_tier.replace('_', ' ') : 'Free Trial'}
                      </span>
                      <span
                        className={`ml-1.5 text-[10px] px-2 py-0.5 rounded-full font-bold capitalize ${
                          u.subscription_status === 'active'
                            ? 'bg-[#CCF4E8] text-[#0F5533]'
                            : u.subscription_status === 'trialing'
                              ? 'bg-blue-50 text-blue-700'
                              : 'bg-[#FEF3F2] text-[#D92D20]'
                        }`}
                      >
                        {u.subscription_status || 'trialing'}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-xs">
                      {u.is_admin ? (
                        <span className="bg-[#0B0F0C] text-[#DBF361] text-[10px] px-2.5 py-1 rounded-full font-bold">
                          {u.admin_role || 'Super Admin'}
                        </span>
                      ) : (
                        <span className="bg-[#F4F6F1] text-[#4E5851] text-[10px] px-2.5 py-1 rounded-full font-bold">
                          Vendor Partner
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-xs">
                      {u.account_status === 'suspended' ? (
                        <span className="bg-[#FEF6E6] text-[#B45309] text-[11px] px-2.5 py-1 rounded-full font-bold">
                          Suspended
                        </span>
                      ) : u.account_status === 'banned' ? (
                        <span className="bg-[#FEF3F2] text-[#D92D20] text-[11px] px-2.5 py-1 rounded-full font-bold">
                          Banned
                        </span>
                      ) : (
                        <span className="bg-[#CCF4E8] text-[#0F5533] text-[11px] px-2.5 py-1 rounded-full font-bold">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-xs text-[#6B756D]">
                      {u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AdminUserDetailModal
        isOpen={isUserModalOpen}
        userId={selectedUserId}
        onClose={() => {
          setIsUserModalOpen(false);
          setSelectedUserId(null);
        }}
      />
    </div>
  );
};

export default AdminDashboard;
