import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip 
} from 'recharts';
import { 
  PiTrendUp, 
  PiUsers, 
  PiCheckCircle, 
  PiCpu, 
  PiPackage, 
  PiTruck, 
  PiChatCircleDots, 
  PiMegaphone, 
  PiUserSwitch, 
  PiBriefcase, 
  PiGearSix, 
  PiTag, 
  PiClock, 
  PiCurrencyDollar, 
  PiCalendarCheck, 
  PiArrowRight,
  PiMapPin
} from 'react-icons/pi';
import { DashboardSkeleton } from '../../../components/ui/Skeleton';
import { AppStatCard, AppBadge } from '../../../components/ui/AppUI';
import api from '../../../api/axios';
import { useAuth } from '../../../context/AuthContext';
import { conversationAPI } from '../../../api/conversations';
import useNetwork from '../../../hooks/useNetwork';
import { getAvatarInitials, getAvatarFirstLetter, getChatPreviewInfo } from '../../../utils/formatters';

// Naira Icon for Settlement payouts
const NairaIcon = ({ className }) => (
  <span className={`font-bold inline-flex items-center justify-center select-none ${className}`} style={{ fontStyle: 'normal', fontSize: '13px', fontWeight: '800', lineHeight: 1 }}>₦</span>
);

// Dynamic Color Mapping for Avatars (B -> Green, T -> Pink, O -> Purple)
const getAvatarTheme = (name) => {
  if (!name) return { bg: 'bg-[#1A7A4A]', text: 'text-white' };
  const initial = getAvatarFirstLetter(name, 'B');
  if (initial === 'B') return { bg: 'bg-[#1A7A4A]', text: 'text-white' };
  if (initial === 'T') return { bg: 'bg-[#EC4899]', text: 'text-white' };
  if (initial === 'O') return { bg: 'bg-[#7A5AF8]', text: 'text-white' };
  
  // Dynamic fallback
  const themes = [
    { bg: 'bg-[#1A7A4A]', text: 'text-white' }, // Green
    { bg: 'bg-[#EC4899]', text: 'text-white' }, // Pink
    { bg: 'bg-[#7A5AF8]', text: 'text-white' }, // Purple
    { bg: 'bg-[#175CD3]', text: 'text-white' }, // Blue
    { bg: 'bg-[#F97316]', text: 'text-white' }, // Orange
  ];
  return themes[initial.charCodeAt(0) % themes.length];
};

const getInitials = (name) => getAvatarInitials(name, 'C');

// Clean Product & Booking Semantic Status Colors
const statusConfig = {
  'In Progress': { bg: 'bg-[#EFF8FF]', text: 'text-[#175CD3]', dot: 'bg-[#2E90FA]', label: 'In Progress' },
  'Paid': { bg: 'bg-[#ECFDF3]', text: 'text-[#027A48]', dot: 'bg-[#12B76A]', label: 'Paid' },
  'Confirmed': { bg: 'bg-[#ECFDF3]', text: 'text-[#027A48]', dot: 'bg-[#12B76A]', label: 'Confirmed' },
  'Completed': { bg: 'bg-[#F0F9FF]', text: 'text-[#026AA2]', dot: 'bg-[#0284C7]', label: 'Completed' },
  'Pending': { bg: 'bg-[#FFFAEB]', text: 'text-[#B54708]', dot: 'bg-[#F79009]', label: 'Pending' },
  'Cancelled': { bg: 'bg-[#FEF3F2]', text: 'text-[#B42318]', dot: 'bg-[#F04438]', label: 'Cancelled' },
  'Requires Attention': { bg: 'bg-[#FFFAEB]', text: 'text-[#B54708]', dot: 'bg-[#F79009]', label: 'Needs Attention' },
  'Delivered': { bg: 'bg-[#ECFDF3]', text: 'text-[#027A48]', dot: 'bg-[#12B76A]', label: 'Delivered' },
  'In Transit': { bg: 'bg-[#F0F9FF]', text: 'text-[#026AA2]', dot: 'bg-[#0284C7]', label: 'In Transit' },
};

// Custom Status Badge with Semantic Dot (uses semantic tokens)
const StatusBadge = ({ status }) => <AppBadge status={status} dot />;

// Custom Chart Tooltip
const CustomChartTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const displayLabel = payload[0]?.payload?.fullLabel || label;
    return (
      <div className="relative bg-[#0B0F0C] text-white border border-white/10 px-3 py-2 rounded-lg text-[12px] font-semibold shadow-md flex flex-col items-center">
        <span>{`${displayLabel} · ₦${Number(payload[0].value || 0).toLocaleString()}`}</span>
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#0B0F0C] rotate-45" />
      </div>
    );
  }
  return null;
};

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const isOnline = useNetwork();

  // Data state
  const [invoices, setInvoices] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [pipeline, setPipeline] = useState({});
  const [products, setProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [isAutomated, setIsAutomated] = useState(true);

  useEffect(() => {
    if (user?.is_admin) {
      navigate('/kasisalienceadministration');
    }
  }, [user, navigate]);

  useEffect(() => {
    if (user) fetchAllData();
  }, [user]);

  const fetchAllData = async () => {
    try {
      const promises = [
        api.get('/api/invoices/').catch(() => ({ data: [] })),
        conversationAPI.getConversations().catch(() => ({ data: [] })),
        conversationAPI.getPipeline().catch(() => ({ data: {} })),
        api.get('/api/products/').catch(() => ({ data: [] })),
        api.get('/api/services/').catch(() => ({ data: [] })),
        api.get('/api/analytics/').catch(() => ({ data: { data: {} } })),
        api.get('/api/services/bookings').catch(() => ({ data: [] })),
        conversationAPI.getGlobalGatekeeperStatus().catch(() => ({ is_automated: true })),
      ];
      const [invRes, convRes, pipeRes, prodRes, srvRes, analyticsRes, bookRes, gkRes] = await Promise.all(promises);
      setInvoices(invRes.data || []);
      setConversations(convRes.data || []);
      setPipeline(pipeRes.data || {});
      setProducts(prodRes.data || []);
      setServices(srvRes.data || []);
      setAnalytics(analyticsRes.data.data || {});
      setBookings(Array.isArray(bookRes.data) ? bookRes.data : []);
      setIsAutomated(gkRes?.is_automated ?? true);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAutomated = async () => {
    try {
      const nextVal = !isAutomated;
      setIsAutomated(nextVal);
      await conversationAPI.toggleGlobalGatekeeper(nextVal);
    } catch (err) {
      console.error('Failed to toggle global gatekeeper:', err);
      setIsAutomated(isAutomated);
    }
  };

  // Common formatters
  const formatNaira = (amount) => {
    if (amount === 0 || !amount) return '₦0';
    if (amount >= 1000000) return `₦${(amount / 1000000).toFixed(1)}M`;
    if (amount >= 1000) return `₦${(amount / 1000).toFixed(0)}k`;
    return `₦${amount.toLocaleString()}`;
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const formatDate = () => {
    const now = new Date();
    const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    return now.toLocaleDateString('en-US', options);
  };

  if (loading) {
    return (
      <div className="kasi-app space-y-6 min-h-screen bg-[var(--bg)]">
        <div>
          <h1 className="font-display text-2xl sm:text-[28px] font-medium text-[var(--text)] tracking-[-0.03em] leading-snug">{getGreeting()}</h1>
          <p className="text-xs text-[var(--text-muted)] mt-1">Loading your dashboard...</p>
        </div>
        <DashboardSkeleton />
      </div>
    );
  }

  const isServiceBusiness = user?.business_type === 'service';

  return (
    <div className="kasi-app space-y-6 bg-[var(--bg)]">
      {!isOnline && (
        <div className="bg-[var(--badge-warning-bg)] text-[var(--badge-warning-text)] px-4 py-3 rounded-xl text-xs font-medium flex items-center justify-center border border-[var(--badge-warning-dot)]/35">
          You are currently offline. Showing cached data.
        </div>
      )}

      {/* Action Required Alert Banners */}
      <ActionAlerts user={user} />

      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-0.5">
        <div>
          <h1 className="font-display text-2xl sm:text-[28px] font-medium text-[var(--text)] tracking-[-0.03em] leading-snug">
            {getGreeting()}, {user?.business_name || 'AFH'}
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            {formatDate()} · {isAutomated ? 'Kasi is live and handling conversations' : 'Kasi is paused'}
          </p>
        </div>
        <button
          onClick={handleToggleAutomated}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold self-start sm:self-center cursor-pointer border transition-colors ${
            isAutomated 
              ? 'bg-[var(--primary-soft)] text-[var(--text)] border-[var(--primary-soft-border)] hover:opacity-90' 
              : 'bg-[var(--badge-warning-bg)] text-[var(--badge-warning-text)] border-[var(--badge-warning-dot)]/40 hover:opacity-90'
          }`}
          title={isAutomated ? "Click to Pause Kasi AI Chatbot" : "Click to Resume Kasi AI Chatbot"}
        >
          <span className={`w-2 h-2 rounded-full ${isAutomated ? 'bg-[var(--primary)] animate-pulse' : 'bg-[#D97706]'}`} />
          <span>{isAutomated ? 'Kasi is running' : 'Kasi is paused'}</span>
        </button>
      </div>

      {isServiceBusiness ? (
        <ServiceDashboardContent 
          bookings={bookings} 
          analytics={analytics} 
          conversations={conversations} 
          formatNaira={formatNaira} 
          invoices={invoices} 
          services={services}
        />
      ) : (
        <ProductDashboardContent 
          invoices={invoices} 
          analytics={analytics} 
          conversations={conversations} 
          pipeline={pipeline} 
          products={products}
          formatNaira={formatNaira}
        />
      )}
    </div>
  );
};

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

const FULFILLED_INVOICE_STATUSES = ['Delivered', 'Collected', 'Completed'];

const parseInvoiceLocalDate = (inv) => {
  const raw = inv?.date_issued || inv?.created_at;
  if (!raw) return new Date(0);
  if (typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [y, m, d] = raw.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? new Date(0) : parsed;
};

/* ── SERVICE DASHBOARD CONTENT ────────────────────────────────────────── */

const ServiceDashboardContent = ({ bookings, analytics, conversations, formatNaira, invoices, services }) => {
  const navigate = useNavigate();
  const [revenuePeriod, setRevenuePeriod] = useState('Week');
  const today = React.useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }, []);

  const confirmedSessions = bookings.filter(b => b.status === 'Confirmed' || b.status === 'Completed');
  const pendingBookings = bookings.filter(b => b.status === 'Pending');
  const todaysBookings = bookings.filter(b => b.booking_date === today && b.status !== 'Cancelled');
  const uniqueCustomers = new Set([
    ...conversations.map(c => c.customer_phone || c.customer_name).filter(Boolean),
    ...bookings.map(b => b.customer?.phone || b.customer?.name).filter(Boolean),
  ]).size;
  const paidInvoices = React.useMemo(
    () => invoices.filter(i => PAID_INVOICE_STATUSES.includes(i.status)),
    [invoices]
  );

  // Rolling last-7-days revenue (so Monday mornings still show the past 7 days of sales)
  const thisWeekRevenue = React.useMemo(() => {
    const cutoff = new Date();
    cutoff.setHours(0, 0, 0, 0);
    cutoff.setDate(cutoff.getDate() - 6);
    return paidInvoices
      .filter(inv => parseInvoiceLocalDate(inv) >= cutoff)
      .reduce((s, inv) => s + Number(inv.total_amount || 0), 0);
  }, [paidInvoices]);

  const lastWeekRevenue = React.useMemo(() => {
    const currentCutoff = new Date();
    currentCutoff.setHours(0, 0, 0, 0);
    currentCutoff.setDate(currentCutoff.getDate() - 6);
    const prevCutoff = new Date(currentCutoff);
    prevCutoff.setDate(prevCutoff.getDate() - 7);
    return paidInvoices
      .filter(inv => {
        const d = parseInvoiceLocalDate(inv);
        return d >= prevCutoff && d < currentCutoff;
      })
      .reduce((s, inv) => s + Number(inv.total_amount || 0), 0);
  }, [paidInvoices]);

  const trendText = React.useMemo(() => {
    const diff = thisWeekRevenue - lastWeekRevenue;
    return diff >= 0
      ? `+₦${diff.toLocaleString()} vs prior 7d`
      : `-₦${Math.abs(diff).toLocaleString()} vs prior 7d`;
  }, [thisWeekRevenue, lastWeekRevenue]);

  const topServices = React.useMemo(() => {
    if (!services || services.length === 0) return [];

    const serviceBookingsMap = {};
    bookings.forEach(b => {
      if (b.status === 'Confirmed' || b.status === 'Completed' || b.status === 'Paid') {
        const sName = b.service?.name;
        if (sName) {
          serviceBookingsMap[sName] = (serviceBookingsMap[sName] || 0) + 1;
        }
      }
    });

    return services.map(s => {
      const unitsSold = serviceBookingsMap[s.name] || 0;
      const margin = s.cost_price && s.price
        ? Math.round(((s.price - s.cost_price) / s.price) * 100)
        : 100;

      return { ...s, unitsSold, margin };
    }).sort((a, b) => b.unitsSold - a.unitsSold).slice(0, 4);
  }, [services, bookings]);

  const needsAttention = conversations.filter(c => c.status === 'Requires Attention').length;

  const stats = [
    {
      label: 'REVENUE THIS WEEK',
      value: formatNaira(thisWeekRevenue),
      isPrimary: true,
      isNegativeTrend: thisWeekRevenue < lastWeekRevenue,
      trend: trendText,
    },
    {
      label: 'CONFIRMED BOOKINGS',
      value: confirmedSessions.length.toString(),
      sub: pendingBookings.length > 0 ? `${pendingBookings.length} awaiting confirmation` : 'Confirmed & completed',
    },
    {
      label: "TODAY'S SCHEDULE",
      value: todaysBookings.length.toString(),
      sub: `${todaysBookings.length} appointment${todaysBookings.length === 1 ? '' : 's'} today`,
    },
    {
      label: 'CLIENTS REACHED',
      value: uniqueCustomers.toString(),
      sub: `${services.filter(s => s.is_active !== false).length} active services`,
    },
  ];

  const liveConversations = conversations.slice(0, 5);
  const chartData = React.useMemo(() => getRevenueChartData(paidInvoices, revenuePeriod), [paidInvoices, revenuePeriod]);

  return (
    <div className="space-y-4">
      {/* Stat Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 md:gap-4">
        {stats.map((stat, i) => (
          <AppStatCard
            key={i}
            label={stat.label}
            value={stat.value}
            sub={stat.sub}
            trend={stat.trend}
            isNegativeTrend={stat.isNegativeTrend}
            highlight={Boolean(stat.isPrimary)}
          />
        ))}
      </div>

      {/* Quick Actions — Compact Button Row (non-sidebar actions only) */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono-labels text-[10px] font-medium text-[var(--text-muted)] uppercase tracking-[0.08em] mr-1">
          Quick actions
        </span>
        {[
          { label: 'Link WhatsApp', icon: PiChatCircleDots, path: '/settings?tab=integrations' },
          { label: 'Setup Payouts', icon: NairaIcon, path: '/settings?tab=payment' },
          { label: 'Send Broadcast', icon: PiMegaphone, path: '/customers?broadcast=1' },
          { label: 'Live Takeover', icon: PiUserSwitch, path: needsAttention > 0 ? '/chats?status=Requires%20Attention' : '/chats' },
        ].map((act, idx) => (
          <button
            key={idx}
            onClick={() => navigate(act.path)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-muted)] hover:border-[var(--border-strong)] text-xs font-semibold text-[var(--text)] transition-colors cursor-pointer shadow-[0_1px_2px_rgba(11,15,12,0.02)]"
          >
            <act.icon className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
            <span>{act.label}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Revenue Chart Card */}
        <div className="lg:col-span-3 bg-[var(--card)] rounded-xl p-5 sm:p-6 border border-[var(--border)] h-[360px] flex flex-col justify-between shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">
                {revenuePeriod === 'Week' ? 'Booking revenue this week' : revenuePeriod === 'Month' ? 'Booking revenue (last 30 days)' : 'All-time Booking Revenue'}
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Paid deposits &amp; bookings by day
              </p>
            </div>
            <select
              value={revenuePeriod}
              onChange={(e) => setRevenuePeriod(e.target.value)}
              className="text-xs font-semibold text-[var(--text)] bg-[var(--surface-muted)] border border-[var(--border)] rounded-lg px-3 py-1.5 outline-none cursor-pointer hover:border-[var(--border-strong)]"
            >
              <option value="Week">Week</option>
              <option value="Month">Month</option>
              <option value="All time">All time</option>
            </select>
          </div>
          <div className="h-[240px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  interval={chartData.length > 14 ? Math.ceil(chartData.length / 7) - 1 : 0}
                  tick={{ fill: 'var(--chart-tick)', fontSize: 12 }}
                  dy={8}
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--chart-tick)', fontSize: 12 }} tickFormatter={(v) => v === 0 ? '₦0' : `₦${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`} />
                <Tooltip content={<CustomChartTooltip />} cursor={{ fill: 'var(--chart-cursor)' }} />
                <Bar dataKey="value" fill="var(--primary)" radius={[5, 5, 0, 0]} maxBarSize={revenuePeriod === 'Week' ? 32 : 16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Client Conversations */}
        <div className="lg:col-span-2 bg-[var(--card)] rounded-xl p-5 sm:p-6 border border-[var(--border)] h-[360px] flex flex-col justify-between shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
          <div className="flex items-center justify-between mb-3 border-b border-[var(--border)] pb-3 shrink-0">
            <h3 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">Client inquiries</h3>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--primary-soft-border)]">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] animate-pulse" />
              Live
            </span>
          </div>

          <div className="flex-1 space-y-1 overflow-y-auto pr-1">
            {liveConversations.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] text-center py-12">No client inquiries yet</p>
            ) : (
              liveConversations.map((conv) => {
                const avatarTheme = getAvatarTheme(conv.customer_name);
                const preview = getChatPreviewInfo(conv, conv.customer_phone || '');
                return (
                  <div
                    key={conv.id}
                    className="h-[60px] flex items-center justify-between py-2 px-2.5 hover:bg-[var(--surface-subtle)] rounded-lg cursor-pointer group transition-colors border-b border-[var(--border)]/70 last:border-0"
                    onClick={() => navigate('/chats')}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-8 h-8 rounded-full ${avatarTheme.bg} ${avatarTheme.text} flex items-center justify-center font-bold text-xs shrink-0 select-none`}>
                        {getInitials(conv.customer_name)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[var(--text)] text-xs sm:text-sm truncate">{conv.customer_name || conv.customer_phone || 'Client'}</p>
                        <p className="text-xs text-[var(--text-muted)] truncate">{preview.snippet}</p>
                      </div>
                    </div>
                    <div className="shrink-0 ml-2">
                      <StatusBadge status={conv.status} />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <Link to="/chats" className="text-xs font-semibold text-[var(--text)] hover:text-[var(--primary)] flex items-center justify-center gap-1 pt-3 border-t border-[var(--border)] mt-2 shrink-0 select-none transition-colors">
            View all chats <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      {/* Today's Appointments Card */}
      <div className="bg-[var(--card)] rounded-xl p-5 sm:p-6 border border-[var(--border)] shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <h3 className="font-display text-sm font-semibold text-[var(--text)] tracking-[-0.015em]">Today&apos;s schedule</h3>
            <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent)] text-[var(--on-accent)] text-[10px] font-bold tracking-wider uppercase border border-[var(--accent-border)]">
              {todaysBookings.length} APPOINTMENT{todaysBookings.length === 1 ? '' : 'S'}
            </span>
          </div>
          <Link to="/bookings" className="text-xs font-semibold text-[var(--primary)] hover:underline">
            Open Bookings →
          </Link>
        </div>

        {todaysBookings.length === 0 ? (
          <div className="py-8 text-center bg-[var(--surface-subtle)] rounded-lg border border-[var(--border)]">
            <p className="text-xs font-medium text-[var(--text-muted)]">No appointments scheduled for today yet.</p>
            <button
              onClick={() => navigate('/bookings')}
              className="mt-2.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--on-primary)] text-xs font-semibold hover:opacity-92 transition-colors cursor-pointer"
            >
              View Calendar &amp; Add Booking
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {[...todaysBookings].sort((a, b) => (a.booking_time || '').localeCompare(b.booking_time || '')).map((booking) => (
              <div
                key={booking.id}
                onClick={() => navigate('/bookings')}
                className="flex items-center gap-3.5 p-3.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--border-strong)] transition-colors group cursor-pointer"
              >
                <div className="w-16 text-center shrink-0">
                  <p className="text-xs font-bold text-[var(--text)] tabular-nums">{booking.booking_time}</p>
                  <p className="text-[10px] text-[var(--text-muted)] font-medium uppercase tracking-tight">{booking.duration} MIN</p>
                </div>
                <div className="w-px h-8 bg-[var(--border)] shrink-0" />
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-[var(--text)] text-xs sm:text-sm truncate">{booking.service?.name || 'Service Session'}</h4>
                  <p className="text-xs text-[var(--text-muted)] truncate">
                    {booking.customer?.name || 'Client'}
                    {booking.location_type === 'home_service' ? ' · Home Service (Visit Client)' : booking.location_type === 'online' ? ' · Virtual / Online' : ' · In-Shop / Studio'}
                  </p>
                </div>
                <div className="shrink-0 flex items-center gap-2">
                  <StatusBadge status={booking.status} />
                  <span className="p-1.5 text-[var(--text-muted)] group-hover:text-[var(--text)] transition-colors">
                    <PiArrowRight size={15} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Top Services */}
      <div className="bg-[var(--card)] rounded-xl border border-[var(--border)] p-5 sm:p-6 shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-sm font-semibold text-[var(--text)] tracking-[-0.015em]">Top services by bookings</h2>
          <Link to="/services" className="text-xs font-semibold text-[var(--primary)] hover:underline">Manage Services →</Link>
        </div>
        {topServices.length === 0 ? (
          <div className="py-8 text-center bg-[var(--surface-subtle)] rounded-lg border border-[var(--border)]">
            <p className="text-xs font-medium text-[var(--text-muted)]">You haven&apos;t added any services yet.</p>
            <button
              onClick={() => navigate('/services')}
              className="mt-2.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--on-primary)] text-xs font-semibold hover:opacity-92 transition-colors cursor-pointer"
            >
              Add Your First Service
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {topServices.map(ts => (
              <div key={ts.id} className="bg-[var(--surface-subtle)] rounded-lg border border-[var(--border)] p-4 flex flex-col justify-between">
                <h3 className="text-xs font-semibold text-[var(--text)] truncate mb-2.5">{ts.name}</h3>
                <div className="flex justify-between items-end">
                  <div>
                    <div className="font-display text-2xl font-semibold text-[var(--text)] tabular-nums leading-none mb-1">{ts.unitsSold}</div>
                    <div className="text-[11px] font-medium text-[var(--text-muted)]">bookings</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-semibold text-[var(--primary)] tabular-nums leading-none mb-1">₦{Number(ts.price || 0).toLocaleString()}</div>
                    <div className="text-[11px] font-medium text-[var(--text-muted)]">{ts.duration || 60} mins</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ── PRODUCT DASHBOARD CONTENT ────────────────────────────────────────── */

const ProductDashboardContent = ({ invoices, analytics, conversations, pipeline, products, formatNaira }) => {
  const navigate = useNavigate();
  const [revenuePeriod, setRevenuePeriod] = useState('Week');
  const paidInvoices = React.useMemo(
    () => invoices.filter(i => PAID_INVOICE_STATUSES.includes(i.status)),
    [invoices]
  );
  const totalRevenue = paidInvoices.reduce((s, i) => s + Number(i.total_amount || 0), 0);
  const fulfilledCount = paidInvoices.filter(i => FULFILLED_INVOICE_STATUSES.includes(i.status)).length;
  const uniqueCustomers = new Set([
    ...conversations.map(c => c.customer_phone || c.customer_name).filter(Boolean),
    ...paidInvoices.map(i => i.customer?.phone || i.customer?.name).filter(Boolean),
  ]).size;
  const needsAttention =
    pipeline['Requires Attention'] ??
    conversations.filter(c => c.status === 'Requires Attention').length;
  const computedAiResolution =
    analytics?.ai_resolution_rate ??
    (conversations.length > 0
      ? Number((((conversations.length - needsAttention) / conversations.length) * 100).toFixed(1))
      : 100);

  // Rolling last-7-days revenue (so Monday mornings still show the past 7 days of sales)
  const thisWeekRevenue = React.useMemo(() => {
    const cutoff = new Date();
    cutoff.setHours(0, 0, 0, 0);
    cutoff.setDate(cutoff.getDate() - 6);
    return paidInvoices
      .filter(inv => parseInvoiceLocalDate(inv) >= cutoff)
      .reduce((s, inv) => s + Number(inv.total_amount || 0), 0);
  }, [paidInvoices]);

  const lastWeekRevenue = React.useMemo(() => {
    const currentCutoff = new Date();
    currentCutoff.setHours(0, 0, 0, 0);
    currentCutoff.setDate(currentCutoff.getDate() - 6);
    const prevCutoff = new Date(currentCutoff);
    prevCutoff.setDate(prevCutoff.getDate() - 7);
    return paidInvoices
      .filter(inv => {
        const d = parseInvoiceLocalDate(inv);
        return d >= prevCutoff && d < currentCutoff;
      })
      .reduce((s, inv) => s + Number(inv.total_amount || 0), 0);
  }, [paidInvoices]);

  const trendText = React.useMemo(() => {
    const diff = thisWeekRevenue - lastWeekRevenue;
    return diff >= 0 
      ? `+₦${diff.toLocaleString()} vs prior 7d`
      : `-₦${Math.abs(diff).toLocaleString()} vs prior 7d`;
  }, [thisWeekRevenue, lastWeekRevenue]);

  const stats = [
    { 
      label: 'REVENUE (LAST 7 DAYS)', 
      value: formatNaira(thisWeekRevenue), 
      isPrimary: true,
      isNegativeTrend: thisWeekRevenue < lastWeekRevenue,
      trend: trendText
    },
    { 
      label: 'CUSTOMERS REACHED', 
      value: uniqueCustomers.toString(), 
      sub: 'WhatsApp + Instagram'
    },
    { 
      label: 'PAID ORDERS', 
      value: paidInvoices.length.toString(), 
      sub: `${fulfilledCount} fulfilled · ${formatNaira(totalRevenue)} all-time`
    },
    { 
      label: 'AI RESOLUTION', 
      value: `${computedAiResolution}%`, 
      attention: needsAttention > 0,
      sub: `${needsAttention} Attention needed`
    },
  ];

  const liveConversations = conversations.slice(0, 5);
  const chartData = React.useMemo(() => getRevenueChartData(paidInvoices, revenuePeriod), [paidInvoices, revenuePeriod]);

  const topProducts = React.useMemo(() => {
    if (!products || products.length === 0) return [];
    
    // Count real units sold from all paid/fulfilled invoices (case-insensitive)
    const productSalesMap = {};
    paidInvoices.forEach(inv => {
      if (inv.items) {
        inv.items.forEach(item => {
          const desc = (item.description || "").trim().toLowerCase();
          if (!desc || desc === 'delivery fee') return;
          const qty = Number(item.quantity || 1);
          productSalesMap[desc] = (productSalesMap[desc] || 0) + qty;
        });
      }
    });

    return products.map(p => {
      const pKey = (p.name || "").trim().toLowerCase();
      const unitsSold = productSalesMap[pKey] || 0;
      const hasCost = Boolean(p.cost_price && p.price && Number(p.cost_price) > 0);
      const margin = hasCost
        ? Math.round(((Number(p.price) - Number(p.cost_price)) / Number(p.price)) * 100)
        : null;
        
      return { ...p, unitsSold, margin };
    }).sort((a, b) => b.unitsSold - a.unitsSold).slice(0, 4);
  }, [products, paidInvoices]);

  return (
    <div className="space-y-4">
      {/* Stat Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 md:gap-4">
        {stats.map((stat, i) => (
          <AppStatCard
            key={i}
            label={stat.label}
            value={stat.value}
            sub={stat.sub}
            trend={stat.trend}
            isNegativeTrend={stat.isNegativeTrend}
            attention={stat.attention}
            highlight={Boolean(stat.isPrimary)}
          />
        ))}
      </div>

      {/* Quick Actions — Compact Button Row (non-sidebar actions only) */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono-labels text-[10px] font-medium text-[var(--text-muted)] uppercase tracking-[0.08em] mr-1">
          Quick actions
        </span>
        {[
          { label: 'Link WhatsApp', icon: PiChatCircleDots, path: '/settings?tab=integrations' },
          { label: 'Setup Payouts', icon: NairaIcon, path: '/settings?tab=payment' },
          { label: 'Send Broadcast', icon: PiMegaphone, path: '/customers?broadcast=1' },
          { label: 'Live Takeover', icon: PiUserSwitch, path: needsAttention > 0 ? '/chats?status=Requires%20Attention' : '/chats' },
        ].map((act, idx) => (
          <button 
            key={idx} 
            onClick={() => navigate(act.path)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--surface-muted)] hover:border-[var(--border-strong)] text-xs font-semibold text-[var(--text)] transition-colors cursor-pointer shadow-[0_1px_2px_rgba(11,15,12,0.02)]"
          >
            <act.icon className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
            <span>{act.label}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Revenue Chart Card (~65% width) */}
        <div className="lg:col-span-3 bg-[var(--card)] rounded-xl p-5 sm:p-6 border border-[var(--border)] h-[360px] flex flex-col justify-between shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">
                {revenuePeriod === 'Week' ? 'Revenue this week' : revenuePeriod === 'Month' ? 'Revenue (last 30 days)' : 'All-time Revenue'}
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Paid invoice totals by day
              </p>
            </div>
            <select 
              value={revenuePeriod}
              onChange={(e) => setRevenuePeriod(e.target.value)}
              className="text-xs font-semibold text-[var(--text)] bg-[var(--surface-muted)] border border-[var(--border)] rounded-lg px-3 py-1.5 outline-none cursor-pointer hover:border-[var(--border-strong)]"
            >
              <option value="Week">Week</option>
              <option value="Month">Month</option>
              <option value="All time">All time</option>
            </select>
          </div>
          <div className="h-[240px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  interval={chartData.length > 14 ? Math.ceil(chartData.length / 7) - 1 : 0}
                  tick={{ fill: 'var(--chart-tick)', fontSize: 12 }}
                  dy={8}
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--chart-tick)', fontSize: 12 }} tickFormatter={(v) => v === 0 ? '₦0' : `₦${v >= 1000 ? (v/1000).toFixed(0) + 'k' : v}`} />
                <Tooltip content={<CustomChartTooltip />} cursor={{ fill: 'var(--chart-cursor)' }} />
                <Bar dataKey="value" fill="var(--primary)" radius={[5, 5, 0, 0]} maxBarSize={revenuePeriod === 'Week' ? 32 : 16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Conversations Panel (~35% width) */}
        <div className="lg:col-span-2 bg-[var(--card)] rounded-xl p-5 sm:p-6 border border-[var(--border)] h-[360px] flex flex-col justify-between shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
          <div className="flex items-center justify-between mb-3 border-b border-[var(--border)] pb-3 shrink-0">
            <h3 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">Live conversations</h3>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--primary-soft-border)]">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] animate-pulse" />
              Live
            </span>
          </div>
          
          <div className="flex-1 space-y-1 overflow-y-auto pr-1">
            {liveConversations.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] text-center py-12">No active conversations</p>
            ) : (
              liveConversations.map((conv) => {
                const avatarTheme = getAvatarTheme(conv.customer_name);
                const preview = getChatPreviewInfo(conv, conv.customer_phone || '');
                return (
                  <div 
                    key={conv.id} 
                    className="h-[60px] flex items-center justify-between py-2 px-2.5 hover:bg-[var(--surface-subtle)] rounded-lg cursor-pointer group transition-colors border-b border-[var(--border)]/70 last:border-0" 
                    onClick={() => navigate('/chats')}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-8 h-8 rounded-full ${avatarTheme.bg} ${avatarTheme.text} flex items-center justify-center font-bold text-xs shrink-0 select-none`}>
                        {getInitials(conv.customer_name)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[var(--text)] text-xs sm:text-sm truncate">{conv.customer_name || conv.customer_phone || 'Unknown'}</p>
                        <p className="text-xs text-[var(--text-muted)] truncate">{preview.snippet}</p>
                      </div>
                    </div>
                    <div className="shrink-0 ml-2">
                      <StatusBadge status={conv.status} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
          
          <Link to="/chats" className="text-xs font-semibold text-[var(--text)] hover:text-[var(--primary)] flex items-center justify-center gap-1 pt-3 border-t border-[var(--border)] mt-2 shrink-0 select-none transition-colors">
            View all chats <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      {/* Bottom Row - Top Products */}
      <div className="bg-[var(--card)] rounded-xl border border-[var(--border)] p-5 sm:p-6 shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
        <h2 className="font-display text-sm font-semibold text-[var(--text)] tracking-[-0.015em] mb-4">Top products by units sold</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {topProducts.map(tp => (
            <div key={tp.id} className="bg-[var(--surface-subtle)] rounded-lg border border-[var(--border)] p-4 flex flex-col justify-between">
              <h3 className="text-xs font-semibold text-[var(--text)] truncate mb-2.5">{tp.name}</h3>
              <div className="flex justify-between items-end">
                <div>
                  <div className="font-display text-2xl font-semibold text-[var(--text)] tabular-nums leading-none mb-1">{tp.unitsSold}</div>
                  <div className="text-[11px] font-medium text-[var(--text-muted)]">units sold</div>
                </div>
                <div className="text-right">
                  {tp.margin !== null ? (
                    <>
                      <div className="text-xs font-semibold text-[var(--primary)] tabular-nums leading-none mb-1">{tp.margin}%</div>
                      <div className="text-[11px] font-medium text-[var(--text-muted)]">margin</div>
                    </>
                  ) : (
                    <>
                      <div className="text-xs font-semibold text-[var(--primary)] tabular-nums leading-none mb-1">₦{Number(tp.price || 0).toLocaleString()}</div>
                      <div className="text-[11px] font-medium text-[var(--text-muted)]">unit price</div>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ── ACTION ALERTS ──────────────────────────────────────────────────────── */

const ActionAlerts = ({ user }) => {
  const navigate = useNavigate();
  const [integrations, setIntegrations] = useState([]);
  const [loading, setLoading] = useState(true);

  // States to manage local banner dismissals
  const [dismissedPaystack, setDismissedPaystack] = useState(false);
  const [dismissedWhatsApp, setDismissedWhatsApp] = useState(false);
  const [dismissedStoreProfile, setDismissedStoreProfile] = useState(false);
  const [dismissedTrial, setDismissedTrial] = useState(false);

  const [hasConnectedWA, setHasConnectedWA] = useState(false);

  useEffect(() => {
    fetchIntegrations();
  }, []);

  const fetchIntegrations = async () => {
    try {
      const response = await api.get('/api/whatsapp/status');
      const list = response.data.integrations || [];
      setIntegrations(list);
      const isWAConnected = response.data.connected || list.some(i => 
        (i.platform === 'whatsapp' || i.platform === 'whatsapp_meta') && 
        (i.connection_status === 'connected' || !!i.instance_name)
      );
      if (isWAConnected) {
        setHasConnectedWA(true);
      }
    } catch (err) {
      console.error('Error fetching integrations:', err);
    } finally {
      setLoading(false);
    }
  };

  const hasWhatsApp = hasConnectedWA || integrations.some(i => 
    (i.platform === 'whatsapp' || i.platform === 'whatsapp_meta') && 
    (i.connection_status === 'connected' || !!i.instance_name)
  );
  const hasPaystack = !!user?.account_number;
  const hasStoreProfile = !!user?.address && !!user?.store_google_maps_link && !!user?.general_enquiry_phone;

  const showPaystack = !hasPaystack && !dismissedPaystack;
  const showWhatsApp = !hasWhatsApp && !dismissedWhatsApp;
  const showStoreProfile = !hasStoreProfile && !dismissedStoreProfile;
  const daysRemaining = user?.trial_days_remaining ?? 0;
  const showTrial = user?.subscription_status === 'trialing' && daysRemaining > 0 && !dismissedTrial;

  const scrollRef = React.useRef(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  const alertItems = [];

  if (showTrial) {
    alertItems.push({
      id: 'trial',
      element: (
        <div className="bg-[var(--primary-soft)] border border-[var(--primary-soft-border)] rounded-xl py-2 px-3 flex items-center justify-between gap-2.5 w-full">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className="px-1.5 py-0.5 rounded bg-[var(--accent)] text-[var(--on-accent)] font-mono-labels text-[9px] font-bold uppercase shrink-0">
              Trial
            </span>
            <p className="text-[11px] text-[var(--text)] truncate">
              <span className="font-semibold">{daysRemaining}d left in trial</span>
              <span className="text-[var(--text-muted)] hidden sm:inline"> · Upgrade to keep Kasi live</span>
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => navigate('/settings?tab=billing')}
              className="px-2.5 py-1 bg-[var(--ink-btn)] hover:bg-[var(--ink-btn-hover)] text-[var(--on-ink-btn)] rounded-full text-[10px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              Upgrade
            </button>
            <button
              onClick={() => setDismissedTrial(true)}
              className="text-[var(--text-muted)] hover:text-[var(--text)] p-0.5 rounded transition-colors cursor-pointer shrink-0"
              title="Dismiss"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )
    });
  }

  if (showPaystack) {
    alertItems.push({
      id: 'paystack',
      element: (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl py-2 px-3 flex items-center justify-between gap-2.5 w-full">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <PiCurrencyDollar size={14} className="text-[var(--primary)] shrink-0" />
            <p className="text-[11px] text-[var(--text)] truncate">
              <span className="font-semibold">Payments not linked</span>
              <span className="text-[var(--text-muted)] hidden sm:inline"> · Connect Paystack to get paid</span>
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => navigate('/settings?tab=payment')}
              className="px-2.5 py-1 bg-[var(--ink-btn)] hover:bg-[var(--ink-btn-hover)] text-[var(--on-ink-btn)] rounded-full text-[10px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              Link
            </button>
            <button
              onClick={() => setDismissedPaystack(true)}
              className="text-[var(--text-muted)] hover:text-[var(--text)] p-0.5 rounded transition-colors cursor-pointer shrink-0"
              title="Dismiss"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )
    });
  }

  if (showWhatsApp) {
    alertItems.push({
      id: 'whatsapp',
      element: (
        <div className="bg-[var(--primary-soft)] border border-[var(--primary-soft-border)] rounded-xl py-2 px-3 flex items-center justify-between gap-2.5 w-full">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <PiChatCircleDots size={14} className="text-[var(--primary)] shrink-0" />
            <p className="text-[11px] text-[var(--text)] truncate">
              <span className="font-semibold">WhatsApp not connected</span>
              <span className="text-[var(--text-muted)] hidden sm:inline"> · Connect to start chatting</span>
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => navigate('/settings?tab=integrations')}
              className="px-2.5 py-1 bg-[var(--ink-btn)] hover:bg-[var(--ink-btn-hover)] text-[var(--on-ink-btn)] rounded-full text-[10px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              Connect
            </button>
            <button
              onClick={() => setDismissedWhatsApp(true)}
              className="text-[var(--text-muted)] hover:text-[var(--text)] p-0.5 rounded transition-colors cursor-pointer shrink-0"
              title="Dismiss"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )
    });
  }

  if (showStoreProfile) {
    alertItems.push({
      id: 'storeprofile',
      element: (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl py-2 px-3 flex items-center justify-between gap-2.5 w-full">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <PiMapPin size={14} className="text-[var(--primary)] shrink-0" />
            <p className="text-[11px] text-[var(--text)] truncate">
              <span className="font-semibold">Pickup profile incomplete</span>
              <span className="text-[var(--text-muted)] hidden sm:inline"> · Add address, map link &amp; phone</span>
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => navigate('/settings?tab=general')}
              className="px-2.5 py-1 bg-[var(--ink-btn)] hover:bg-[var(--ink-btn-hover)] text-[var(--on-ink-btn)] rounded-full text-[10px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              Complete
            </button>
            <button
              onClick={() => setDismissedStoreProfile(true)}
              className="text-[var(--text-muted)] hover:text-[var(--text)] p-0.5 rounded transition-colors cursor-pointer shrink-0"
              title="Dismiss"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )
    });
  }

  // Cap currentSlide if elements are dismissed
  useEffect(() => {
    if (currentSlide >= alertItems.length && alertItems.length > 0) {
      setCurrentSlide(alertItems.length - 1);
    }
  }, [alertItems.length, currentSlide]);

  const handleScroll = (e) => {
    const container = e.target;
    const scrollLeft = container.scrollLeft;
    const clientWidth = container.clientWidth;
    if (clientWidth > 0) {
      const index = Math.round(scrollLeft / clientWidth);
      setCurrentSlide(index);
    }
  };

  if (loading) return null;
  if (alertItems.length === 0) return null;

  return (
    <div className="w-full mb-3 animate-in fade-in slide-in-from-top-4 duration-500">
      <div 
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex flex-nowrap md:flex-wrap gap-2.5 overflow-x-auto md:overflow-x-visible snap-x snap-mandatory no-scrollbar w-full"
      >
        {alertItems.map((item) => (
          <div 
            key={item.id} 
            className="snap-start shrink-0 w-full md:w-auto md:flex-1 md:min-w-[260px] md:max-w-[440px]"
          >
            {item.element}
          </div>
        ))}
      </div>
      
      {alertItems.length > 1 && (
        <div className="flex md:hidden justify-center gap-1.5 mt-2.5 shrink-0 w-full">
          {alertItems.map((_, idx) => (
            <button
              key={idx}
              onClick={() => {
                const cardElement = scrollRef.current?.children[idx];
                if (cardElement) {
                  cardElement.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
                  setCurrentSlide(idx);
                }
              }}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                currentSlide === idx ? 'bg-[var(--primary)] w-4' : 'bg-[var(--border-strong)]'
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

/* ── HELPERS ───────────────────────────────────────────────────────────── */

const getRevenueChartData = (paidInvoices, period = 'Week') => {
  const now = new Date();
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const buildDailySeries = (numDays, useDayOfWeekLabel = false) => {
    const result = [];
    for (let offset = numDays - 1; offset >= 0; offset--) {
      const dayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
      const y = dayDate.getFullYear();
      const m = dayDate.getMonth();
      const dNum = dayDate.getDate();
      const dayRevenue = paidInvoices
        .filter((inv) => {
          const invD = parseInvoiceLocalDate(inv);
          return invD.getFullYear() === y && invD.getMonth() === m && invD.getDate() === dNum;
        })
        .reduce((s, inv) => s + Number(inv.total_amount || 0), 0);
      const shortDate = `${months[m]} ${dNum}`;
      result.push({
        name: useDayOfWeekLabel ? dayNames[dayDate.getDay()] : shortDate,
        fullLabel: `${dayNames[dayDate.getDay()]}, ${shortDate}`,
        value: dayRevenue,
      });
    }
    return result;
  };

  if (period === 'Month') {
    return buildDailySeries(30, false);
  }

  if (period === 'All time') {
    let spanDays = 30;
    if (paidInvoices.length > 0) {
      const earliestMs = Math.min(
        ...paidInvoices
          .map((inv) => parseInvoiceLocalDate(inv).getTime())
          .filter((ms) => ms > 0)
      );
      if (Number.isFinite(earliestMs)) {
        const diffDays = Math.ceil((now.getTime() - earliestMs) / (1000 * 60 * 60 * 24)) + 1;
        spanDays = Math.min(90, Math.max(14, diffDays));
      }
    }
    return buildDailySeries(spanDays, false);
  }

  // Default: 'Week' -> Rolling last 7 days ending today (daily bars)
  return buildDailySeries(7, true);
};

const getWeeklyRevenueData = (paidInvoices) => getRevenueChartData(paidInvoices, 'Week');

export default Dashboard;
