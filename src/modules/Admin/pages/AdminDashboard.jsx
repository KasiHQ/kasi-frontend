import React, { useState, useEffect } from 'react';
import {
  Shield,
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
  <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 bg-[#FCFAFA] dark:bg-gray-900 min-h-screen animate-pulse">
    <div className="flex justify-between items-center">
      <div className="h-8 w-48 bg-gray-200 dark:bg-gray-800 rounded-lg" />
      <div className="h-6 w-32 bg-gray-200 dark:bg-gray-800 rounded-lg" />
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 h-28" />
      ))}
    </div>

    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 h-96" />
  </div>
);

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [lastRefreshed, setLastRefreshed] = useState(new Date());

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
      <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6 min-h-[calc(100vh-theme(spacing.16))] flex items-center justify-center bg-[#FCFAFA] dark:bg-gray-900">
        <div className="bg-white dark:bg-gray-800 text-center p-8 rounded-3xl shadow-xl border border-red-100 dark:border-red-900/30 max-w-md">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Access Restricted or Offline</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">{error}</p>
          <button
            onClick={fetchStats}
            className="w-full bg-green-600 hover:bg-green-700 text-white rounded-xl py-3 font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <RefreshCw size={18} /> Retry Connection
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

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 bg-[#FCFAFA] dark:bg-gray-950 min-h-[calc(100vh-theme(spacing.16))] relative text-gray-800 dark:text-gray-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-green-100 dark:bg-green-950/40 p-2 rounded-xl text-green-600">
            <Shield className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Kasi Command Center</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">Live Platform Telemetry & Administrative Controls</p>
          </div>
        </div>
        <div className="flex items-center gap-3 self-end sm:self-center">
          <span className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1.5 bg-white dark:bg-gray-900 px-3 py-1.5 rounded-lg border border-gray-100 dark:border-gray-800">
            <Clock size={12} />
            Refreshed: {lastRefreshed.toLocaleTimeString()}
          </span>
          <button
            onClick={fetchStats}
            className="p-2 bg-white hover:bg-gray-50 dark:bg-gray-900 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm transition-all cursor-pointer"
            title="Force Reload Stats"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Top 6 KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        {/* KPI 1: Total Vendors */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 relative overflow-hidden group hover:border-green-200 dark:hover:border-green-800 transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Total Vendors</span>
            <Users className="w-4 h-4 text-green-600" />
          </div>
          <div className="text-2xl font-black text-gray-900 dark:text-white">{users_vendors.total_vendors || 0}</div>
          <div className="mt-2 flex items-center gap-1 flex-wrap">
            <span className="bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-400 text-[10px] font-bold px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
              <ArrowUpRight size={10} /> +{users_vendors.new_signups_day || 0} today · +{users_vendors.new_signups_week || 0} 7d
            </span>
          </div>
        </div>

        {/* KPI 2: MRR */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 relative overflow-hidden group hover:border-green-200 dark:hover:border-green-800 transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Active MRR</span>
            <DollarSign className="w-4 h-4 text-green-600" />
          </div>
          <div className="text-2xl font-black text-gray-900 dark:text-white">{formatNaira(business_metrics.mrr_ngn)}</div>
          <div className="mt-2">
            <span className="text-[10px] font-bold text-gray-400">
              {users_vendors.subscription_status?.active || 0} active paid plans
            </span>
          </div>
        </div>

        {/* KPI 3: Total GMV */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 relative overflow-hidden group hover:border-green-200 dark:hover:border-green-800 transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Platform GMV</span>
            <TrendingUp className="w-4 h-4 text-green-600" />
          </div>
          <div className="text-2xl font-black text-gray-900 dark:text-white">{formatNaira(sales_revenue.total_gmv)}</div>
          <div className="mt-2">
            <span className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 text-[10px] font-bold px-1.5 py-0.5 rounded-md">
              {sales_revenue.paid_orders || 0}/{sales_revenue.total_orders || 0} paid ({paymentSuccessRate}%)
            </span>
          </div>
        </div>

        {/* KPI 4: Conversations */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 relative overflow-hidden group hover:border-green-200 dark:hover:border-green-800 transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Conversations</span>
            <MessageSquare className="w-4 h-4 text-green-600" />
          </div>
          <div className="text-2xl font-black text-gray-900 dark:text-white">
            {(conversations_ai.total_conversations || 0).toLocaleString()}
          </div>
          <div className="mt-2">
            <span className="text-[10px] font-semibold text-gray-400">
              {conversations_ai.active_conversations_today || 0} active 24h · {(conversations_ai.total_messages || 0).toLocaleString()} msgs
            </span>
          </div>
        </div>

        {/* KPI 5: Conv to Sale Rate */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 relative overflow-hidden group hover:border-green-200 dark:hover:border-green-800 transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">AI Conversion</span>
            <Zap className="w-4 h-4 text-green-600" />
          </div>
          <div className="text-2xl font-black text-gray-900 dark:text-white">{convToSaleRate}%</div>
          <div className="mt-2">
            <span className="text-[10px] font-bold text-gray-400">
              {conversations_ai.converted_conversations || 0} converted chats
            </span>
          </div>
        </div>

        {/* KPI 6: Vendors at Risk */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 relative overflow-hidden group hover:border-red-200 dark:hover:border-red-900 transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Vendors at Risk</span>
            <AlertTriangle className="w-4 h-4 text-red-500" />
          </div>
          <div className={`text-2xl font-black ${business_metrics.vendors_at_risk > 0 ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>
            {business_metrics.vendors_at_risk || 0}
          </div>
          <div className="mt-2">
            <span className={`text-[10px] font-bold ${business_metrics.vendors_at_risk > 0 ? 'text-red-500' : 'text-gray-400'}`}>
              Expiring / stalled / escalated
            </span>
          </div>
        </div>
      </div>

      {/* Tabs Selector */}
      <div className="border-b border-gray-200 dark:border-gray-800 flex gap-6 overflow-x-auto pb-px">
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
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 pb-4 font-bold text-sm border-b-2 transition-all whitespace-nowrap px-1 cursor-pointer ${
                isActive
                  ? 'border-green-600 text-green-700 dark:text-green-500'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <div className="min-h-[300px]">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-300">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-50 dark:border-gray-800 pb-2">
                  Vendors & Onboarding
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Onboarding completion meter */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-sm font-semibold">
                      <span className="text-gray-500">Onboarding Completion Rate</span>
                      <span className="text-green-600 dark:text-green-400">{onboardingRate}%</span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-gray-800 h-3 rounded-full overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-green-500 to-green-600 h-full rounded-full transition-all duration-700"
                        style={{ width: `${onboardingRate}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-gray-400">
                      {users_vendors.completed_onboarding || 0} of {users_vendors.total_vendors || 0} merchant accounts completed onboarding.
                    </p>
                  </div>

                  {/* Active vs Ghost Accounts */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-sm font-semibold">
                      <span className="text-gray-500">Active vs Inactive Vendors</span>
                      <span className="text-gray-400 text-xs">
                        {users_vendors.active_vs_ghost?.using_kasi || 0} active / {users_vendors.active_vs_ghost?.ghost_accounts || 0} inactive
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-gray-800 h-3 rounded-full overflow-hidden flex">
                      <div
                        className="bg-green-500 h-full transition-all duration-700"
                        style={{
                          width: `${((users_vendors.active_vs_ghost?.using_kasi || 0) / (users_vendors.total_vendors || 1)) * 100}%`,
                        }}
                        title="Active Vendors"
                      />
                      <div
                        className="bg-gray-300 dark:bg-gray-700 h-full transition-all duration-700"
                        style={{
                          width: `${((users_vendors.active_vs_ghost?.ghost_accounts || 0) / (users_vendors.total_vendors || 1)) * 100}%`,
                        }}
                        title="Inactive / Unconfigured Vendors"
                      />
                    </div>
                    <p className="text-[11px] text-gray-400">
                      Active = connected messaging channel or chat/order activity in the last 30 days.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-gray-50 dark:border-gray-800">
                  {/* Subscription tiers breakdown */}
                  <div>
                    <h4 className="text-sm font-bold text-gray-500 mb-3">Live Subscription Breakdown</h4>
                    <div className="space-y-2.5">
                      {[
                        { label: 'Active Paid Plan', key: 'active', color: 'bg-green-500' },
                        { label: 'Active Free Trial', key: 'trial', color: 'bg-blue-500' },
                        { label: 'Trial Expired', key: 'trial_expired', color: 'bg-amber-500' },
                        { label: 'Paid Churned / Cancelled', key: 'paid_churned', color: 'bg-red-500' },
                      ].map((sub) => {
                        const count = users_vendors.subscription_status?.[sub.key] || 0;
                        const pct = users_vendors.total_vendors > 0
                          ? ((count / users_vendors.total_vendors) * 100).toFixed(0)
                          : 0;
                        return (
                          <div key={sub.key} className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <span className={`w-2.5 h-2.5 rounded-full ${sub.color}`} />
                              <span className="font-medium text-gray-600 dark:text-gray-400">{sub.label}</span>
                            </div>
                            <span className="font-bold text-gray-900 dark:text-white">
                              {count} ({pct}%)
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Messaging Channel Connections */}
                  <div>
                    <h4 className="text-sm font-bold text-gray-500 mb-3">Messaging Channels Connected</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold flex items-center gap-1.5 text-green-600">
                          <Wifi size={14} /> Vendors on WhatsApp (Cloud + QR)
                        </span>
                        <span className="font-bold text-gray-900 dark:text-white">
                          {users_vendors.whatsapp_status?.connected || 0} / {users_vendors.total_vendors || 0}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs border-t border-gray-50 dark:border-gray-800 pt-2">
                        <span className="font-semibold flex items-center gap-1.5 text-gray-500">
                          <WifiOff size={14} /> Not Yet Connected to WhatsApp
                        </span>
                        <span className="font-bold text-gray-900 dark:text-white">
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
                            className="px-2.5 py-1 rounded-full bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-[11px] font-semibold text-gray-600 dark:text-gray-300"
                          >
                            {ch.label}: <strong>{ch.count}</strong>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right 1 column: Top Performing Vendors */}
            <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b border-gray-50 dark:border-gray-800 pb-2">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Top Performing Vendors</h3>
                <TrendingUp size={16} className="text-green-600" />
              </div>
              <div className="space-y-3.5">
                {sales_revenue.top_vendors?.length > 0 ? (
                  sales_revenue.top_vendors.map((vendor, idx) => (
                    <div
                      key={vendor.id}
                      onClick={() => {
                        setSelectedUserId(vendor.id);
                        setIsUserModalOpen(true);
                      }}
                      className="flex justify-between items-center p-3 rounded-2xl bg-gray-50 dark:bg-gray-800 hover:bg-green-50/40 dark:hover:bg-green-950/20 border border-transparent hover:border-green-100 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <span className="bg-green-100 dark:bg-green-950/60 text-green-700 dark:text-green-400 text-xs w-6 h-6 rounded-lg flex items-center justify-center font-black">
                          {idx + 1}
                        </span>
                        <div>
                          <p className="text-xs font-bold text-gray-900 dark:text-white leading-none">
                            {vendor.business_name || 'Vendor Account'}
                          </p>
                          <p className="text-[10px] text-gray-400 mt-1">
                            ID: #{vendor.id} {vendor.orders ? `· ${vendor.orders} paid orders` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-black text-green-600 dark:text-green-500">{formatNaira(vendor.revenue)}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-gray-500 text-center py-10">No settled orders recorded yet.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'traffic' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Traffic KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Card 1: Page Views */}
              <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm relative overflow-hidden">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">Page Views (Today)</span>
                  <Eye className="w-4 h-4 text-green-600" />
                </div>
                <div className="text-3xl font-black text-gray-900 dark:text-white">{viewsToday.toLocaleString()}</div>
                <div className="mt-2 text-xs flex items-center justify-between gap-2">
                  {viewsToday >= viewsYesterday ? (
                    <span className="text-green-600 font-bold flex items-center gap-0.5">
                      <ArrowUpRight size={12} />+{(viewsToday - viewsYesterday).toLocaleString()} vs yesterday
                    </span>
                  ) : (
                    <span className="text-red-500 font-bold flex items-center gap-0.5">
                      <ArrowDownRight size={12} />
                      {(viewsToday - viewsYesterday).toLocaleString()} vs yesterday
                    </span>
                  )}
                  <span className="text-[11px] text-gray-400 font-semibold">
                    7d: {(traffic_analytics.views_7d || 0).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Card 2: Unique Visitors */}
              <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm relative overflow-hidden">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">Unique Sessions</span>
                  <Users className="w-4 h-4 text-green-600" />
                </div>
                <div className="text-3xl font-black text-gray-900 dark:text-white">{uniquesToday.toLocaleString()}</div>
                <div className="mt-2 text-xs flex items-center justify-between gap-2">
                  {uniquesToday >= uniquesYesterday ? (
                    <span className="text-green-600 font-bold flex items-center gap-0.5">
                      <ArrowUpRight size={12} />+{(uniquesToday - uniquesYesterday).toLocaleString()} vs yesterday
                    </span>
                  ) : (
                    <span className="text-red-500 font-bold flex items-center gap-0.5">
                      <ArrowDownRight size={12} />
                      {(uniquesToday - uniquesYesterday).toLocaleString()} vs yesterday
                    </span>
                  )}
                  <span className="text-[11px] text-gray-400 font-semibold">
                    7d: {(traffic_analytics.uniques_7d || 0).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Card 3: Avg Views per Session */}
              <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm relative overflow-hidden">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">Views Per Session</span>
                  <Zap className="w-4 h-4 text-green-600" />
                </div>
                <div className="text-3xl font-black text-gray-900 dark:text-white">{viewsPerSession}</div>
                <div className="mt-2 text-xs text-gray-400">Average pages browsed per 30-min session</div>
              </div>

              {/* Card 4: Audience Health (Computed from real human vs bot ratio) */}
              <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm relative overflow-hidden">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">Traffic Health Index</span>
                  <ShieldAlert className="w-4 h-4 text-green-600" />
                </div>
                <div className="text-3xl font-black text-gray-900 dark:text-white">
                  {trafficHealthPct !== null && trafficHealthPct !== undefined ? `${trafficHealthPct}%` : '—'}
                </div>
                <div className="mt-2 text-xs text-emerald-600 dark:text-emerald-400 font-bold">
                  {trafficHealthPct !== null && trafficHealthPct !== undefined
                    ? `Human visits (${traffic_analytics.bot_views_7d || 0} bots filtered in 7d)`
                    : 'Collecting live visitor telemetry'}
                </div>
              </div>
            </div>

            {/* Daily Trend Chart */}
            <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white tracking-tight">Daily Traffic Trend (WAT)</h3>
                  <p className="text-xs text-gray-400">
                    Total Page Views vs Unique Sessions over the last 7 days (usekasi.com & blog.usekasi.com)
                  </p>
                </div>
                <div className="flex gap-4 text-xs font-bold">
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-green-500" /> Page Views
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-lime-400" /> Unique Sessions
                  </span>
                </div>
              </div>

              <div className="pt-4 h-72 flex flex-col justify-between relative">
                {totalTrendViews === 0 && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                    <span className="px-4 py-2 rounded-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-500">
                      Live tracker active — new visits will populate here in real time
                    </span>
                  </div>
                )}
                <div className="flex-1 flex items-end justify-between gap-2 border-b border-gray-100 dark:border-gray-800 pb-2">
                  {trendList.map((day, idx) => {
                    const maxVal = Math.max(...trendList.map((t) => t.views || 0), 1);
                    const viewsPct = day.views > 0 ? Math.max((day.views / maxVal) * 100, 6) : 0;
                    const uniquesPct = day.uniques > 0 ? Math.max((day.uniques / maxVal) * 100, 6) : 0;
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center h-full group relative cursor-pointer">
                        <div className="absolute bottom-full mb-2 bg-gray-900 text-white dark:bg-white dark:text-gray-950 text-[10px] font-black rounded-lg px-2.5 py-1.5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg z-20 flex flex-col items-center gap-0.5 min-w-[96px]">
                          <span>{day.date}</span>
                          <span className="text-green-400 dark:text-green-700">Views: {day.views}</span>
                          <span className="text-lime-300 dark:text-lime-700">Sessions: {day.uniques}</span>
                        </div>

                        <div className="w-full flex items-end justify-center gap-1.5 h-full relative">
                          <div
                            className="w-4 sm:w-6 bg-gradient-to-t from-green-600 to-green-400 rounded-t transition-all duration-500"
                            style={{ height: viewsPct > 0 ? `${viewsPct}%` : '2px', opacity: viewsPct > 0 ? 1 : 0.25 }}
                          />
                          <div
                            className="w-4 sm:w-6 bg-gradient-to-t from-lime-500 to-lime-300 rounded-t transition-all duration-500"
                            style={{ height: uniquesPct > 0 ? `${uniquesPct}%` : '2px', opacity: uniquesPct > 0 ? 1 : 0.25 }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="flex justify-between pt-2">
                  {trendList.map((day, idx) => (
                    <div key={idx} className="flex-1 text-center text-[10px] font-black text-gray-400 dark:text-gray-500">
                      {day.date}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Top Pages and Top Referrers */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-50 dark:border-gray-800 pb-2">
                    Top Visited Pages (30d)
                  </h3>

                  <div className="space-y-4">
                    {traffic_analytics.top_paths?.length > 0 ? (
                      traffic_analytics.top_paths.map((p, idx) => {
                        const maxPathViews = Math.max(...traffic_analytics.top_paths.map((item) => item.count), 1);
                        const pct = ((p.count / maxPathViews) * 100).toFixed(0);
                        return (
                          <div key={idx} className="space-y-1.5">
                            <div className="flex justify-between items-center text-xs font-bold">
                              <span className="text-gray-600 dark:text-gray-400 font-mono bg-gray-50 dark:bg-gray-800 px-2 py-0.5 rounded border border-gray-100 dark:border-gray-700">
                                {p.path}
                              </span>
                              <span className="text-gray-900 dark:text-white">{p.count} views</span>
                            </div>
                            <div className="w-full bg-gray-100 dark:bg-gray-800 h-2 rounded-full overflow-hidden">
                              <div className="bg-green-500 h-full rounded-full" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-xs text-gray-500 text-center py-8">No page visits recorded yet.</p>
                    )}
                  </div>
                </div>

                {/* Device Breakdown */}
                <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm space-y-4">
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Human Device Split (30d)</h3>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    {['desktop', 'mobile', 'tablet'].map((device) => {
                      const match = (traffic_analytics.device_split || []).find((d) => d.device === device);
                      const count = match ? match.count : 0;
                      return (
                        <div key={device} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
                          <span className="text-[10px] text-gray-400 font-bold uppercase block mb-1">{device}</span>
                          <span className="text-lg font-black text-gray-900 dark:text-white">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Column: Top Referrer Traffic Sources */}
              <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-50 dark:border-gray-800 pb-2">
                  Referral Traffic Sources (30d)
                </h3>

                <div className="space-y-3.5">
                  {traffic_analytics.top_referrers?.length > 0 ? (
                    traffic_analytics.top_referrers.map((r, idx) => {
                      const sumRef = traffic_analytics.top_referrers.reduce((s, item) => s + (item.count || 0), 0) || 1;
                      const pct = ((r.count / sumRef) * 100).toFixed(0);
                      return (
                        <div key={idx} className="flex justify-between items-center p-3 rounded-2xl bg-gray-50 dark:bg-gray-800">
                          <div className="flex-1 space-y-2">
                            <div className="flex justify-between items-center text-xs font-bold mb-1">
                              <span className="text-gray-900 dark:text-white">{r.referrer || 'Direct'}</span>
                              <span className="text-green-600 dark:text-green-500">
                                {r.count} visits ({pct}%)
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-lime-500 h-full rounded-full" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-xs text-gray-500 text-center py-10">No referral traffic recorded yet.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'conversations' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in duration-300">
            {/* Left Box: Resolution status & Platform Split */}
            <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-50 dark:border-gray-800 pb-2 flex items-center gap-2">
                <Brain className="text-green-600" size={18} /> AI Resolution & Channel Split
              </h3>

              <div className="space-y-4">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Conversation Outcomes</h4>
                <div className="space-y-3.5">
                  {[
                    {
                      label: 'Closed / Paid via AI',
                      key: 'ai_resolved',
                      color: 'bg-green-500',
                      barColor: 'from-green-400 to-green-500',
                    },
                    {
                      label: 'In Progress (Active AI Chat)',
                      key: 'in_progress',
                      color: 'bg-blue-500',
                      barColor: 'from-blue-400 to-blue-500',
                    },
                    {
                      label: 'Escalated (Requires Attention)',
                      key: 'escalated',
                      color: 'bg-amber-500',
                      barColor: 'from-amber-400 to-amber-500',
                    },
                    {
                      label: 'Human Takeover (AI Muted)',
                      key: 'human_takeover',
                      color: 'bg-purple-500',
                      barColor: 'from-purple-400 to-purple-500',
                    },
                  ].map((split) => {
                    const total = conversations_ai.total_conversations || 0;
                    const value = conversations_ai.resolution_status?.[split.key] || 0;
                    const pct = total > 0 ? ((value / total) * 100).toFixed(0) : 0;
                    return (
                      <div key={split.key} className="space-y-1.5">
                        <div className="flex justify-between items-center text-xs font-semibold">
                          <span className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                            <span className={`w-2 h-2 rounded-full ${split.color}`} />
                            {split.label}
                          </span>
                          <span className="text-gray-900 dark:text-white font-bold">
                            {value} ({pct}%)
                          </span>
                        </div>
                        <div className="w-full bg-gray-100 dark:bg-gray-800 h-2.5 rounded-full overflow-hidden">
                          <div
                            className={`bg-gradient-to-r ${split.barColor} h-full rounded-full transition-all duration-700`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-50 dark:border-gray-800 space-y-3">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Conversations by Channel</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                  {[
                    { key: 'whatsapp', label: 'WhatsApp' },
                    { key: 'instagram', label: 'Instagram' },
                    { key: 'messenger', label: 'Messenger' },
                    { key: 'telegram', label: 'Telegram' },
                  ].map((ch) => (
                    <div key={ch.key} className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700">
                      <span className="text-[10px] font-bold uppercase text-gray-400 block">{ch.label}</span>
                      <span className="text-lg font-black text-gray-900 dark:text-white">
                        {conversations_ai.platform_split?.[ch.key] || 0}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Box: Operations Metrics */}
            <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-50 dark:border-gray-800 pb-2">
                Message Throughput & Latency
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="bg-gray-50 dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700">
                  <span className="text-xs text-gray-400 font-bold uppercase block mb-1">Median AI Response Latency</span>
                  <div className="text-3xl font-black text-gray-900 dark:text-white tracking-tight flex items-baseline gap-1">
                    {conversations_ai.avg_response_time_seconds !== null &&
                    conversations_ai.avg_response_time_seconds !== undefined
                      ? conversations_ai.avg_response_time_seconds
                      : '—'}
                    {conversations_ai.avg_response_time_seconds !== null &&
                      conversations_ai.avg_response_time_seconds !== undefined && (
                        <span className="text-xs text-gray-500 font-normal">seconds</span>
                      )}
                  </div>
                  <p className="text-[10px] text-gray-400 mt-2">
                    Measured directly from buyer message timestamp to Kasi AI reply timestamp.
                  </p>
                </div>

                <div className="bg-gray-50 dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700">
                  <span className="text-xs text-gray-400 font-bold uppercase block mb-1">Message Volume</span>
                  <div className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">
                    {(conversations_ai.total_messages || 0).toLocaleString()}
                  </div>
                  <p className="text-[10px] text-gray-400 mt-2">
                    {conversations_ai.messages_today || 0} in last 24h · {(conversations_ai.total_ai_messages || 0).toLocaleString()} AI turns total
                  </p>
                </div>

                <div className="bg-gray-50 dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700 sm:col-span-2">
                  <span className="text-xs text-red-500/80 font-bold uppercase block mb-1">Broadcast Delivery Failures (24h)</span>
                  <div className={`text-2xl font-black tracking-tight ${conversations_ai.failed_deliveries > 0 ? 'text-red-500' : 'text-gray-900 dark:text-white'}`}>
                    {conversations_ai.failed_deliveries || 0}
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1">
                    Failed outbound broadcast campaign messages recorded in the last 24 hours.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'revenue' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-300">
            <div className="lg:col-span-2 bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-50 dark:border-gray-800 pb-2">
                Checkout & Order Settlement Analytics
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
                  <span className="text-xs font-bold text-gray-400 block mb-1">Total Invoices</span>
                  <div className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-1.5">
                    <ShoppingBag size={18} className="text-green-600" />
                    {sales_revenue.total_orders || 0}
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1">
                    {sales_revenue.paid_orders || 0} paid · {sales_revenue.pending_orders || 0} open · {sales_revenue.failed_orders || 0} failed/cancelled
                  </p>
                </div>

                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
                  <span className="text-xs font-bold text-gray-400 block mb-1">Paid Order Value (AOV)</span>
                  <div className="text-2xl font-black text-gray-900 dark:text-white">
                    {formatNaira(sales_revenue.avg_order_value)}
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1">Mean value across settled orders</p>
                </div>

                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
                  <span className="text-xs font-bold text-gray-400 block mb-1">Payment Success Rate</span>
                  <div className="text-2xl font-black text-green-600 dark:text-green-500">{paymentSuccessRate}%</div>
                  <p className="text-[10px] text-gray-400 mt-1">Paid orders / total generated invoices</p>
                </div>

                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
                  <span className="text-xs font-bold text-gray-400 block mb-1">Platform Fees Earned</span>
                  <div className="text-2xl font-black text-gray-900 dark:text-white">
                    {formatNaira(sales_revenue.platform_fees_ngn)}
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1">Processing fees from paid checkouts</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center text-sm font-semibold">
                  <span className="text-gray-500">Checkout Settlement Ratio</span>
                  <span className="text-green-600 dark:text-green-400">{paymentSuccessRate}%</span>
                </div>
                <div className="w-full bg-gray-100 dark:bg-gray-800 h-3 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-emerald-500 to-green-600 h-full rounded-full transition-all duration-700"
                    style={{ width: `${paymentSuccessRate}%` }}
                  />
                </div>
                <p className="text-[11px] text-gray-400">
                  Percentage of generated buyer invoices confirmed paid via Paystack or verified receipt.
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-50 dark:border-gray-800 pb-2">
                SaaS Subscription Health
              </h3>

              <div className="space-y-4 text-sm font-medium">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Active MRR</span>
                  <span className="font-bold text-gray-900 dark:text-white">{formatNaira(business_metrics.mrr_ngn)}</span>
                </div>
                <div className="flex items-center justify-between border-t border-gray-50 dark:border-gray-800 pt-2.5">
                  <span className="text-gray-500">Collected Plan Revenue</span>
                  <span className="font-bold text-green-600 dark:text-green-400">
                    {formatNaira(business_metrics.subscription_collected_ngn)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-gray-50 dark:border-gray-800 pt-2.5">
                  <span className="text-gray-500">Paid Subscriber Churn</span>
                  <span className="font-bold text-red-500">{business_metrics.churn_rate ?? 0}%</span>
                </div>
                <div className="flex items-center justify-between border-t border-gray-50 dark:border-gray-800 pt-2.5">
                  <span className="text-gray-500">Vendors at Risk</span>
                  <span className="font-bold text-amber-500">{business_metrics.vendors_at_risk || 0} accounts</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'system' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-300">
            <div className="lg:col-span-2 bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-50 dark:border-gray-800 pb-2 flex items-center gap-2">
                <Server className="text-green-600" size={18} /> VPS Hardware Resources
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* CPU Gauge */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-gray-500 flex items-center gap-1">
                      <Cpu size={12} /> CPU Usage
                    </span>
                    <span className={system_health.server_resources?.cpu_percent > 80 ? 'text-red-500 font-extrabold' : 'text-gray-900 dark:text-white'}>
                      {system_health.server_resources?.cpu_percent ?? 0}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 dark:bg-gray-800 h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        system_health.server_resources?.cpu_percent > 80 ? 'bg-red-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${system_health.server_resources?.cpu_percent || 0}%` }}
                    />
                  </div>
                </div>

                {/* RAM Gauge */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-gray-500 flex items-center gap-1">
                      <Activity size={12} /> RAM (Memory)
                    </span>
                    <span className={system_health.server_resources?.ram_percent > 85 ? 'text-red-500 font-extrabold' : 'text-gray-900 dark:text-white'}>
                      {system_health.server_resources?.ram_percent ?? 0}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 dark:bg-gray-800 h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        system_health.server_resources?.ram_percent > 85 ? 'bg-red-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${system_health.server_resources?.ram_percent || 0}%` }}
                    />
                  </div>
                  {system_health.server_resources?.ram_total_gb && (
                    <p className="text-[10px] text-gray-400">
                      {system_health.server_resources.ram_used_gb} GB / {system_health.server_resources.ram_total_gb} GB
                    </p>
                  )}
                </div>

                {/* Disk Storage */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-gray-500 flex items-center gap-1">
                      <HardDrive size={12} /> NVMe Disk Space
                    </span>
                    <span className="text-gray-900 dark:text-white">
                      {system_health.server_resources?.disk_percent ?? 0}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 dark:bg-gray-800 h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-green-500 h-full rounded-full transition-all duration-700"
                      style={{ width: `${system_health.server_resources?.disk_percent || 0}%` }}
                    />
                  </div>
                  {system_health.server_resources?.disk_total_gb && (
                    <p className="text-[10px] text-gray-400">
                      {system_health.server_resources.disk_used_gb} GB / {system_health.server_resources.disk_total_gb} GB
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-50 dark:border-gray-800 space-y-3">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                  WhatsApp (Cloud & Evolution), Meta & Telegram Nodes
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-800 text-xs">
                    <span className="font-semibold flex items-center gap-1.5 text-green-600">
                      <Wifi size={14} /> Connected Channel Integrations
                    </span>
                    <span className="font-bold text-gray-900 dark:text-white">
                      {system_health.api_connections?.connected || 0} online
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-800 text-xs">
                    <span className="font-semibold flex items-center gap-1.5 text-red-500">
                      <WifiOff size={14} /> Disconnected / Pending Channels
                    </span>
                    <span className="font-bold text-gray-900 dark:text-white">
                      {system_health.api_connections?.disconnected || 0} inactive
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right 1: OpenAI LLM Spend */}
            <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-50 dark:border-gray-800 pb-2 flex items-center gap-2">
                <Brain className="text-green-600" size={18} /> OpenAI Compute Estimate
              </h3>
              <div className="p-5 bg-green-50/50 dark:bg-green-950/15 border border-green-100 dark:border-green-800/40 rounded-2xl text-center">
                <span className="text-xs text-gray-500 font-bold uppercase tracking-wider block mb-1">
                  Estimated LLM Usage
                </span>
                <div className="text-3xl font-black text-green-600 dark:text-green-500 tracking-tight">
                  {formatUSD(system_health.ai_cost_usd)}
                </div>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 font-semibold mt-2">
                  {(system_health.total_ai_messages || 0).toLocaleString()} assistant replies · {system_health.ai_model || 'OpenAI'}
                </p>
                <p className="text-[10px] text-gray-400 mt-1">
                  Estimated from cumulative Kasi Sales Engine assistant turns.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Users & Staff Table */}
      <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white tracking-tight">Registered Vendors & Staff</h2>
            <p className="text-xs text-gray-400">
              Click any row to view details, sign in as user, modify subscription, or moderate account status.
            </p>
          </div>
          <span className="bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-400 text-xs font-bold px-2.5 py-1 rounded-full">
            {users.length} accounts
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-100 dark:border-gray-800">
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Account ID</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Business Name</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Email</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Credits</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Subscription</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Role</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {users.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                    No active accounts resolved.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr
                    key={u.id}
                    onClick={() => {
                      setSelectedUserId(u.id);
                      setIsUserModalOpen(true);
                    }}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-all cursor-pointer"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-black text-gray-900 dark:text-gray-300">#{u.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 dark:text-white">
                      {u.business_name || 'Vendor Profile'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{u.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${
                          u.kasi_credits < 0
                            ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/30'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30'
                        }`}
                      >
                        {u.kasi_credits}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-700 dark:text-gray-300">
                      <span className="capitalize">{u.subscription_tier ? u.subscription_tier.replace('_', ' ') : 'Free Trial'}</span>
                      <span
                        className={`ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full font-bold border capitalize ${
                          u.subscription_status === 'active'
                            ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-950/20 dark:text-green-400'
                            : u.subscription_status === 'trialing'
                              ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400'
                              : 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/20 dark:text-red-400'
                        }`}
                      >
                        {u.subscription_status || 'trialing'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {u.is_admin ? (
                        <span className="bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 text-xs px-2 py-0.5 rounded-full font-bold border border-purple-200 dark:border-purple-800">
                          {u.admin_role || 'Super Admin'}
                        </span>
                      ) : (
                        <span className="bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 text-xs px-2 py-0.5 rounded-full font-bold">
                          Vendor Partner
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {u.account_status === 'suspended' ? (
                        <span className="bg-yellow-100 text-yellow-700 text-xs px-2.5 py-0.5 rounded-full font-bold border border-yellow-200">
                          Suspended
                        </span>
                      ) : u.account_status === 'banned' ? (
                        <span className="bg-red-100 text-red-700 text-xs px-2.5 py-0.5 rounded-full font-bold border border-red-200">
                          Banned
                        </span>
                      ) : (
                        <span className="bg-green-100 text-green-700 text-xs px-2.5 py-0.5 rounded-full font-bold border border-green-200">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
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
