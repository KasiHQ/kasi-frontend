import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip 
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
import api from '../../../api/axios';
import { useAuth } from '../../../context/AuthContext';
import { conversationAPI } from '../../../api/conversations';
import useNetwork from '../../../hooks/useNetwork';

// Naira Icon for Settlement payouts
const NairaIcon = ({ className }) => (
  <span className={`font-bold flex items-center justify-center select-none ${className}`} style={{ fontStyle: 'normal', fontSize: '15px', fontWeight: '800', lineHeight: 1 }}>₦</span>
);

// Dynamic Color Mapping for Avatars (B -> Green, T -> Pink, O -> Purple)
const getAvatarTheme = (name) => {
  if (!name) return { bg: 'bg-[#1A7A4A]', text: 'text-white' };
  const initial = name.trim().charAt(0).toUpperCase();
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
  return themes[name.charCodeAt(0) % themes.length];
};

const getInitials = (name) => {
  if (!name) return '??';
  const parts = name.trim().split(' ');
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
};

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

// Custom Status Badge with Semantic Dot
const StatusBadge = ({ status }) => {
  const config = statusConfig[status] || { bg: 'bg-[#EFF8FF]', text: 'text-[#175CD3]', dot: 'bg-[#2E90FA]', label: status };

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot || 'bg-[#2E90FA]'} mr-1.5`} />
      {config.label || status}
    </span>
  );
};

// Custom Chart Tooltip: styled in midnight blue with downward arrow
const CustomChartTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="relative bg-[#101828] text-white px-3 py-2 rounded-lg text-[13px] font-semibold shadow-md flex flex-col items-center">
        <span>{`${label} · ₦${payload[0].value.toLocaleString()}`}</span>
        {/* Downward pointing arrow */}
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#101828] rotate-45" />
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
      <div className="kasi-app space-y-6 min-h-screen bg-[#F4F6F1] p-6">
        <div>
          <h1 className="font-display text-2xl sm:text-[28px] font-medium text-[#0B0F0C] tracking-[-0.03em] leading-snug">{getGreeting()}</h1>
          <p className="text-xs text-[#4E5851] mt-1">Loading your dashboard...</p>
        </div>
        <DashboardSkeleton />
      </div>
    );
  }

  const isServiceBusiness = user?.business_type === 'service';

  return (
    <div className="kasi-app space-y-6 bg-[#F4F6F1] min-h-screen">
      {!isOnline && (
        <div className="bg-[#FEF6E6] text-[#9A3412] px-4 py-3 rounded-2xl text-sm font-medium flex items-center justify-center border border-[#F6D59B]">
          You are currently offline. Showing cached data.
        </div>
      )}

      {/* Action Required Alert Banners */}
      <ActionAlerts user={user} />

      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-0.5">
        <div>
          <h1 className="font-display text-2xl sm:text-[28px] font-medium text-[#0B0F0C] dark:text-white tracking-[-0.03em] leading-snug">
            {getGreeting()}, {user?.business_name || 'AFH'}
          </h1>
          <p className="text-xs text-[#4E5851] dark:text-gray-400 mt-1">
            {formatDate()} · {isAutomated ? 'Kasi is live and handling conversations' : 'Kasi is paused'}
          </p>
        </div>
        <button
          onClick={handleToggleAutomated}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold self-start sm:self-center cursor-pointer border transition-colors ${
            isAutomated 
              ? 'bg-[#CCF4E8] text-[#0B0F0C] border-[#B2E8D8] hover:bg-[#BAEEDB] dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900/40' 
              : 'bg-[#FDE1D3] text-[#9A3412] border-[#F6C8B0] hover:bg-[#FBD3BF] dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-900/40'
          }`}
          title={isAutomated ? "Click to Pause Kasi AI Chatbot" : "Click to Resume Kasi AI Chatbot"}
        >
          <span className={`w-2 h-2 rounded-full ${isAutomated ? 'bg-[#1A7A4A] animate-pulse' : 'bg-[#D97706]'}`} />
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

  const stats = [
    {
      label: 'REVENUE THIS WEEK',
      value: formatNaira(thisWeekRevenue),
      icon: PiTrendUp,
      bg: 'bg-[#E6F89C] dark:bg-emerald-950/40',
      color: 'text-[#0B0F0C] dark:text-[#DBF361]',
      trend: trendText,
    },
    {
      label: 'CONFIRMED BOOKINGS',
      value: confirmedSessions.length.toString(),
      icon: PiCheckCircle,
      bg: 'bg-[#CCF4E8] dark:bg-emerald-950/40',
      color: 'text-[#1A7A4A] dark:text-emerald-400',
      sub: pendingBookings.length > 0 ? `${pendingBookings.length} awaiting confirmation` : 'Confirmed & completed',
    },
    {
      label: "TODAY'S SCHEDULE",
      value: todaysBookings.length.toString(),
      icon: PiCalendarCheck,
      bg: 'bg-[#ECEFE8] dark:bg-gray-700/60',
      color: 'text-[#0B0F0C] dark:text-emerald-400',
      sub: `${todaysBookings.length} appointment${todaysBookings.length === 1 ? '' : 's'} today`,
    },
    {
      label: 'CLIENTS REACHED',
      value: uniqueCustomers.toString(),
      icon: PiUsers,
      bg: 'bg-[#FDE1D3] dark:bg-amber-950/40',
      color: 'text-[#0B0F0C] dark:text-amber-300',
      sub: `${services.filter(s => s.is_active !== false).length} active services`,
    },
  ];

  const liveConversations = conversations.slice(0, 5);

  return (
    <div className="space-y-5">
      {/* Stat Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 md:gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-3xl p-5 border border-[#E4E8DF] dark:border-gray-700/60 flex flex-col justify-between shadow-[0_1px_2px_rgba(11,15,12,0.03)] hover:border-[#CFD6C8] dark:hover:border-gray-600 transition-colors">
            <div className="flex items-start justify-between">
              <p className="font-mono-labels text-[10px] font-medium text-[#4E5851] dark:text-gray-400 uppercase tracking-[0.06em] line-clamp-1">{stat.label}</p>
              <div className={`w-9 h-9 rounded-full ${stat.bg} ${stat.color} flex items-center justify-center shrink-0 ml-2`}>
                <stat.icon className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <p className="font-display text-2xl sm:text-[26px] font-semibold text-[#0B0F0C] dark:text-white tracking-[-0.03em] tabular-nums leading-tight">{stat.value}</p>
              {stat.trend ? (
                <p className="text-xs text-[#1A7A4A] dark:text-emerald-400 font-medium mt-1.5">{stat.trend}</p>
              ) : (
                <p className="text-xs font-medium mt-1.5 text-[#4E5851] dark:text-gray-400">{stat.sub || ''}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions Grid */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl p-5 sm:p-6 border border-[#E4E8DF] dark:border-gray-700/60 shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
        <h3 className="font-mono-labels text-[10px] font-medium text-[#4E5851] dark:text-gray-400 uppercase tracking-[0.08em] mb-4">Quick actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {[
            { label: 'Bookings', icon: PiCalendarCheck, path: '/bookings' },
            { label: 'Manage Services', icon: PiBriefcase, path: '/services' },
            { label: 'Link WhatsApp', icon: PiChatCircleDots, path: '/settings?tab=integrations' },
            { label: 'Setup Payouts', icon: NairaIcon, path: '/settings?tab=payment' },
            { label: 'Send Broadcast', icon: PiMegaphone, path: '/customers' },
            { label: 'Live Takeover', icon: PiUserSwitch, path: '/chats' },
          ].map((act, idx) => (
            <button
              key={idx}
              onClick={() => navigate(act.path)}
              className="flex flex-col items-center justify-center p-3.5 rounded-2xl border border-[#E4E8DF] dark:border-gray-700/50 bg-[#F4F6F1] dark:bg-gray-800/40 hover:bg-[#E6F89C]/55 dark:hover:bg-emerald-950/20 hover:border-[#CFD6C8] dark:hover:border-emerald-800/60 transition-all duration-150 group cursor-pointer text-center"
            >
              <div className="w-9 h-9 rounded-full bg-white dark:bg-gray-800 border border-[#E4E8DF] dark:border-gray-700 flex items-center justify-center text-[#0B0F0C] dark:text-gray-300 group-hover:bg-[#0B0F0C] group-hover:text-[#DBF361] group-hover:border-[#0B0F0C] transition-colors mb-2">
                <act.icon className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-[#2C352E] dark:text-gray-300 group-hover:text-[#0B0F0C] dark:group-hover:text-emerald-300 line-clamp-1">
                {act.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Revenue Chart Card */}
        <div className="lg:col-span-3 bg-white dark:bg-gray-800 rounded-3xl p-5 sm:p-6 border border-[#E4E8DF] dark:border-gray-700/60 h-[360px] flex flex-col justify-between shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-[#0B0F0C] dark:text-white tracking-[-0.02em]">
                {revenuePeriod === 'Week' ? 'Booking revenue this week' : revenuePeriod === 'Month' ? 'Booking revenue this month' : 'All-time Booking Revenue'}
              </h3>
              <p className="text-xs text-[#4E5851] dark:text-gray-400 mt-0.5">
                {revenuePeriod === 'Week' ? 'Paid deposits & bookings by day' : revenuePeriod === 'Month' ? 'Paid totals by week' : 'Monthly booking revenue trend'}
              </p>
            </div>
            <select
              value={revenuePeriod}
              onChange={(e) => setRevenuePeriod(e.target.value)}
              className="text-xs font-semibold text-[#0B0F0C] dark:text-gray-300 bg-[#ECEFE8] dark:bg-gray-800 border border-[#DCE2D6] dark:border-gray-700 rounded-full px-3.5 py-1.5 outline-none cursor-pointer hover:border-[#CFD6C8]"
            >
              <option value="Week">Week</option>
              <option value="Month">Month</option>
              <option value="All time">All time</option>
            </select>
          </div>
          <div className="h-[240px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={getRevenueChartData(paidInvoices, revenuePeriod)} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="serviceRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="rgba(26, 122, 74, 0.18)" />
                    <stop offset="95%" stopColor="rgba(26, 122, 74, 0.01)" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E8DF" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#4E5851', fontSize: 12 }} dy={8} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#4E5851', fontSize: 12 }} tickFormatter={(v) => v === 0 ? '₦0' : `₦${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`} />
                <Tooltip content={<CustomChartTooltip />} cursor={{ stroke: '#CFD6C8', strokeWidth: 1 }} />
                <Area type="monotone" dataKey="value" stroke="#1A7A4A" strokeWidth={2.2} fill="url(#serviceRevenueGrad)" dot={false} activeDot={{ r: 5, fill: '#0B0F0C', stroke: '#DBF361', strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Client Conversations */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-3xl p-5 sm:p-6 border border-[#E4E8DF] dark:border-gray-700/60 h-[360px] flex flex-col justify-between shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
          <div className="flex items-center justify-between mb-3 border-b border-[#E4E8DF] dark:border-gray-700/60 pb-3 shrink-0">
            <h3 className="font-display text-base font-semibold text-[#0B0F0C] dark:text-white tracking-[-0.02em]">Client inquiries</h3>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#CCF4E8] text-[#1A7A4A] dark:bg-emerald-950/30 dark:text-emerald-300 border border-[#B2E8D8]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1A7A4A] animate-pulse" />
              Live
            </span>
          </div>

          <div className="flex-1 space-y-1 overflow-y-auto pr-1">
            {liveConversations.length === 0 ? (
              <p className="text-xs text-[#4E5851] dark:text-gray-400 text-center py-12">No client inquiries yet</p>
            ) : (
              liveConversations.map((conv) => {
                const avatarTheme = getAvatarTheme(conv.customer_name);
                return (
                  <div
                    key={conv.id}
                    className="h-[60px] flex items-center justify-between py-2 px-2.5 hover:bg-[#F4F6F1] dark:hover:bg-gray-700/40 rounded-2xl cursor-pointer group transition-colors border-b border-[#E4E8DF]/70 dark:border-gray-800 last:border-0"
                    onClick={() => navigate('/chats')}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-8 h-8 rounded-full ${avatarTheme.bg} ${avatarTheme.text} flex items-center justify-center font-bold text-xs shrink-0 select-none`}>
                        {getInitials(conv.customer_name)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[#0B0F0C] dark:text-white text-xs sm:text-sm truncate">{conv.customer_name || conv.customer_phone || 'Client'}</p>
                        <p className="text-xs text-[#4E5851] dark:text-gray-400 truncate">{conv.ai_summary || conv.customer_phone || ''}</p>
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

          <Link to="/chats" className="text-xs font-semibold text-[#0B0F0C] dark:text-emerald-400 hover:text-[#1A7A4A] dark:hover:text-emerald-300 flex items-center justify-center gap-1 pt-3 border-t border-[#E4E8DF] dark:border-gray-700/60 mt-2 shrink-0 select-none transition-colors">
            View all chats <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      {/* Today's Appointments Card */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl p-5 sm:p-6 border border-[#E4E8DF] dark:border-gray-700/60 shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <h3 className="font-display text-sm font-semibold text-[#0B0F0C] dark:text-white tracking-[-0.015em]">Today&apos;s schedule</h3>
            <span className="px-2.5 py-0.5 rounded-full bg-[#E6F89C] text-[#0B0F0C] text-[10px] font-bold tracking-wider uppercase border border-[#D4E68A]">
              {todaysBookings.length} APPOINTMENT{todaysBookings.length === 1 ? '' : 'S'}
            </span>
          </div>
          <Link to="/bookings" className="text-xs font-semibold text-[#1A7A4A] dark:text-emerald-400 hover:underline">
            Open Bookings →
          </Link>
        </div>

        {todaysBookings.length === 0 ? (
          <div className="py-8 text-center bg-[#F4F6F1] dark:bg-gray-800/40 rounded-2xl border border-[#E4E8DF] dark:border-gray-700/50">
            <p className="text-xs font-medium text-[#4E5851] dark:text-gray-400">No appointments scheduled for today yet.</p>
            <button
              onClick={() => navigate('/bookings')}
              className="mt-2.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0B0F0C] text-white text-xs font-semibold hover:bg-[#1E241F] transition-colors cursor-pointer"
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
                className="flex items-center gap-3.5 p-3.5 rounded-2xl border border-[#E4E8DF] dark:border-gray-700/60 bg-[#F4F6F1]/70 dark:bg-gray-800/40 hover:bg-[#E6F89C]/35 dark:hover:bg-gray-700/40 transition-colors group cursor-pointer"
              >
                <div className="w-16 text-center shrink-0">
                  <p className="text-xs font-bold text-[#0B0F0C] dark:text-white tabular-nums">{booking.booking_time}</p>
                  <p className="text-[10px] text-[#4E5851] dark:text-gray-400 font-medium uppercase tracking-tight">{booking.duration} MIN</p>
                </div>
                <div className="w-px h-8 bg-[#DCE2D6] dark:bg-gray-700 shrink-0" />
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-[#0B0F0C] dark:text-white text-xs sm:text-sm truncate">{booking.service?.name || 'Service Session'}</h4>
                  <p className="text-xs text-[#4E5851] dark:text-gray-400 truncate">
                    {booking.customer?.name || 'Client'}
                    {booking.location_type === 'home_service' ? ' · Home Service (Visit Client)' : booking.location_type === 'online' ? ' · Virtual / Online' : ' · In-Shop / Studio'}
                  </p>
                </div>
                <div className="shrink-0 flex items-center gap-2">
                  <StatusBadge status={booking.status} />
                  <span className="p-1.5 text-[#4E5851] group-hover:text-[#0B0F0C] dark:group-hover:text-emerald-400 transition-colors">
                    <PiArrowRight size={15} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Top Services */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl border border-[#E4E8DF] dark:border-gray-700/60 p-5 sm:p-6 shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-sm font-semibold text-[#0B0F0C] dark:text-white tracking-[-0.015em]">Top services by bookings</h2>
          <Link to="/services" className="text-xs font-semibold text-[#1A7A4A] dark:text-emerald-400 hover:underline">Manage Services →</Link>
        </div>
        {topServices.length === 0 ? (
          <div className="py-8 text-center bg-[#F4F6F1] dark:bg-gray-800/40 rounded-2xl border border-[#E4E8DF] dark:border-gray-700/50">
            <p className="text-xs font-medium text-[#4E5851] dark:text-gray-400">You haven&apos;t added any services yet.</p>
            <button
              onClick={() => navigate('/services')}
              className="mt-2.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#DBF361] text-[#0B0F0C] text-xs font-semibold hover:bg-[#d0ea50] transition-colors cursor-pointer"
            >
              Add Your First Service
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {topServices.map(ts => (
              <div key={ts.id} className="bg-[#F4F6F1] dark:bg-gray-800/60 rounded-2xl border border-[#E4E8DF] dark:border-gray-700/50 p-4 flex flex-col justify-between">
                <h3 className="text-xs font-semibold text-[#2C352E] dark:text-gray-300 truncate mb-2.5">{ts.name}</h3>
                <div className="flex justify-between items-end">
                  <div>
                    <div className="font-display text-2xl font-semibold text-[#0B0F0C] dark:text-white tabular-nums leading-none mb-1">{ts.unitsSold}</div>
                    <div className="text-[11px] font-medium text-[#4E5851] dark:text-gray-400">bookings</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-semibold text-[#1A7A4A] dark:text-emerald-400 tabular-nums leading-none mb-1">₦{Number(ts.price || 0).toLocaleString()}</div>
                    <div className="text-[11px] font-medium text-[#4E5851] dark:text-gray-400">{ts.duration || 60} mins</div>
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
      icon: PiTrendUp, 
      bg: 'bg-[#E6F89C] dark:bg-emerald-950/40', 
      color: 'text-[#0B0F0C] dark:text-[#DBF361]',
      trend: trendText
    },
    { 
      label: 'CUSTOMERS REACHED', 
      value: uniqueCustomers.toString(), 
      icon: PiUsers, 
      bg: 'bg-[#CCF4E8] dark:bg-emerald-950/40', 
      color: 'text-[#1A7A4A] dark:text-emerald-400',
      sub: 'WhatsApp + Instagram'
    },
    { 
      label: 'PAID ORDERS', 
      value: paidInvoices.length.toString(), 
      icon: PiCheckCircle, 
      bg: 'bg-[#ECEFE8] dark:bg-gray-700/60', 
      color: 'text-[#0B0F0C] dark:text-emerald-400',
      sub: `${fulfilledCount} fulfilled · ${formatNaira(totalRevenue)} all-time`
    },
    { 
      label: 'AI RESOLUTION', 
      value: `${computedAiResolution}%`, 
      icon: PiCpu, 
      bg: 'bg-[#FDE1D3] dark:bg-amber-950/40', 
      color: 'text-[#0B0F0C] dark:text-amber-300',
      attention: needsAttention > 0,
      sub: `${needsAttention} Attention needed`
    },
  ];

  const liveConversations = conversations.slice(0, 5);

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
    <div className="space-y-5">
      {/* Stat Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 md:gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-3xl p-5 border border-[#E4E8DF] dark:border-gray-700/60 flex flex-col justify-between shadow-[0_1px_2px_rgba(11,15,12,0.03)] hover:border-[#CFD6C8] dark:hover:border-gray-600 transition-colors">
            <div className="flex items-start justify-between">
              <p className="font-mono-labels text-[10px] font-medium text-[#4E5851] dark:text-gray-400 uppercase tracking-[0.06em] line-clamp-1">{stat.label}</p>
              <div className={`w-9 h-9 rounded-full ${stat.bg} ${stat.color} flex items-center justify-center shrink-0 ml-2`}>
                <stat.icon className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <p className="font-display text-2xl sm:text-[26px] font-semibold text-[#0B0F0C] dark:text-white tracking-[-0.03em] tabular-nums leading-tight">{stat.value}</p>
              {stat.trend ? (
                <p className="text-xs text-[#1A7A4A] dark:text-emerald-400 font-medium mt-1.5">{stat.trend}</p>
              ) : (
                <p className={`text-xs font-medium mt-1.5 ${stat.attention ? 'text-[#B45309] dark:text-amber-400' : 'text-[#4E5851] dark:text-gray-400'}`}>{stat.sub || ''}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions Grid */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl p-5 sm:p-6 border border-[#E4E8DF] dark:border-gray-700/60 shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
        <h3 className="font-mono-labels text-[10px] font-medium text-[#4E5851] dark:text-gray-400 uppercase tracking-[0.08em] mb-4">Quick actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {[
            { label: 'Fulfilment', icon: PiTruck, path: '/fulfilment' },
            { label: 'Link WhatsApp', icon: PiChatCircleDots, path: '/settings?tab=integrations' },
            { label: 'Setup Payouts', icon: NairaIcon, path: '/settings?tab=payment' },
            { label: 'Send Broadcast', icon: PiMegaphone, path: '/customers' },
            { label: 'Live Takeover', icon: PiUserSwitch, path: '/chats' },
            { label: 'Manage Products', icon: PiPackage, path: '/products' },
          ].map((act, idx) => (
            <button 
              key={idx} 
              onClick={() => navigate(act.path)}
              className="flex flex-col items-center justify-center p-3.5 rounded-2xl border border-[#E4E8DF] dark:border-gray-700/50 bg-[#F4F6F1] dark:bg-gray-800/40 hover:bg-[#E6F89C]/55 dark:hover:bg-emerald-950/20 hover:border-[#CFD6C8] dark:hover:border-emerald-800/60 transition-all duration-150 group cursor-pointer text-center"
            >
              <div className="w-9 h-9 rounded-full bg-white dark:bg-gray-800 border border-[#E4E8DF] dark:border-gray-700 flex items-center justify-center text-[#0B0F0C] dark:text-gray-300 group-hover:bg-[#0B0F0C] group-hover:text-[#DBF361] group-hover:border-[#0B0F0C] transition-colors mb-2">
                <act.icon className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-[#2C352E] dark:text-gray-300 group-hover:text-[#0B0F0C] dark:group-hover:text-emerald-300 line-clamp-1">
                {act.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Revenue Chart Card (~65% width) */}
        <div className="lg:col-span-3 bg-white dark:bg-gray-800 rounded-3xl p-5 sm:p-6 border border-[#E4E8DF] dark:border-gray-700/60 h-[360px] flex flex-col justify-between shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-[#0B0F0C] dark:text-white tracking-[-0.02em]">
                {revenuePeriod === 'Week' ? 'Revenue this week' : revenuePeriod === 'Month' ? 'Revenue this month' : 'All-time Revenue'}
              </h3>
              <p className="text-xs text-[#4E5851] dark:text-gray-400 mt-0.5">
                {revenuePeriod === 'Week' ? 'Paid invoice totals by day' : revenuePeriod === 'Month' ? 'Paid totals by week' : 'Monthly revenue trend'}
              </p>
            </div>
            <select 
              value={revenuePeriod}
              onChange={(e) => setRevenuePeriod(e.target.value)}
              className="text-xs font-semibold text-[#0B0F0C] dark:text-gray-300 bg-[#ECEFE8] dark:bg-gray-800 border border-[#DCE2D6] dark:border-gray-700 rounded-full px-3.5 py-1.5 outline-none cursor-pointer hover:border-[#CFD6C8]"
            >
              <option value="Week">Week</option>
              <option value="Month">Month</option>
              <option value="All time">All time</option>
            </select>
          </div>
          <div className="h-[240px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={getRevenueChartData(paidInvoices, revenuePeriod)} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="rgba(26, 122, 74, 0.18)" />
                    <stop offset="95%" stopColor="rgba(26, 122, 74, 0.01)" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E8DF" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#4E5851', fontSize: 12 }} dy={8} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#4E5851', fontSize: 12 }} tickFormatter={(v) => v === 0 ? '₦0' : `₦${v >= 1000 ? (v/1000).toFixed(0) + 'k' : v}`} />
                <Tooltip content={<CustomChartTooltip />} cursor={{ stroke: '#CFD6C8', strokeWidth: 1 }} />
                <Area type="monotone" dataKey="value" stroke="#1A7A4A" strokeWidth={2.2} fill="url(#revenueGrad)" dot={false} activeDot={{ r: 5, fill: '#0B0F0C', stroke: '#DBF361', strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Conversations Panel (~35% width) */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-3xl p-5 sm:p-6 border border-[#E4E8DF] dark:border-gray-700/60 h-[360px] flex flex-col justify-between shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
          <div className="flex items-center justify-between mb-3 border-b border-[#E4E8DF] dark:border-gray-700/60 pb-3 shrink-0">
            <h3 className="font-display text-base font-semibold text-[#0B0F0C] dark:text-white tracking-[-0.02em]">Live conversations</h3>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#CCF4E8] text-[#1A7A4A] dark:bg-emerald-950/30 dark:text-emerald-300 border border-[#B2E8D8]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1A7A4A] animate-pulse" />
              Live
            </span>
          </div>
          
          <div className="flex-1 space-y-1 overflow-y-auto pr-1">
            {liveConversations.length === 0 ? (
              <p className="text-xs text-[#4E5851] dark:text-gray-400 text-center py-12">No active conversations</p>
            ) : (
              liveConversations.map((conv) => {
                const avatarTheme = getAvatarTheme(conv.customer_name);
                return (
                  <div 
                    key={conv.id} 
                    className="h-[60px] flex items-center justify-between py-2 px-2.5 hover:bg-[#F4F6F1] dark:hover:bg-gray-700/40 rounded-2xl cursor-pointer group transition-colors border-b border-[#E4E8DF]/70 dark:border-gray-800 last:border-0" 
                    onClick={() => navigate('/chats')}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-8 h-8 rounded-full ${avatarTheme.bg} ${avatarTheme.text} flex items-center justify-center font-bold text-xs shrink-0 select-none`}>
                        {getInitials(conv.customer_name)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[#0B0F0C] dark:text-white text-xs sm:text-sm truncate">{conv.customer_name || conv.customer_phone || 'Unknown'}</p>
                        <p className="text-xs text-[#4E5851] dark:text-gray-400 truncate">{conv.ai_summary || conv.customer_phone || ''}</p>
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
          
          <Link to="/chats" className="text-xs font-semibold text-[#0B0F0C] dark:text-emerald-400 hover:text-[#1A7A4A] dark:hover:text-emerald-300 flex items-center justify-center gap-1 pt-3 border-t border-[#E4E8DF] dark:border-gray-700/60 mt-2 shrink-0 select-none transition-colors">
            View all chats <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      {/* Bottom Row - Top Products */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl border border-[#E4E8DF] dark:border-gray-700/60 p-5 sm:p-6 shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
        <h2 className="font-display text-sm font-semibold text-[#0B0F0C] dark:text-white tracking-[-0.015em] mb-4">Top products by units sold</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {topProducts.map(tp => (
            <div key={tp.id} className="bg-[#F4F6F1] dark:bg-gray-800/60 rounded-2xl border border-[#E4E8DF] dark:border-gray-700/50 p-4 flex flex-col justify-between">
              <h3 className="text-xs font-semibold text-[#2C352E] dark:text-gray-300 truncate mb-2.5">{tp.name}</h3>
              <div className="flex justify-between items-end">
                <div>
                  <div className="font-display text-2xl font-semibold text-[#0B0F0C] dark:text-white tabular-nums leading-none mb-1">{tp.unitsSold}</div>
                  <div className="text-[11px] font-medium text-[#4E5851] dark:text-gray-400">units sold</div>
                </div>
                <div className="text-right">
                  {tp.margin !== null ? (
                    <>
                      <div className="text-xs font-semibold text-[#1A7A4A] dark:text-emerald-400 tabular-nums leading-none mb-1">{tp.margin}%</div>
                      <div className="text-[11px] font-medium text-[#4E5851] dark:text-gray-400">margin</div>
                    </>
                  ) : (
                    <>
                      <div className="text-xs font-semibold text-[#1A7A4A] dark:text-emerald-400 tabular-nums leading-none mb-1">₦{Number(tp.price || 0).toLocaleString()}</div>
                      <div className="text-[11px] font-medium text-[#4E5851] dark:text-gray-400">unit price</div>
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
        <div className="bg-[#E6F89C] border border-[#D4E68A] rounded-2xl py-2 px-3 flex items-center justify-between gap-2.5 w-full">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div className="w-5 h-5 rounded-full bg-[#0B0F0C] text-[#DBF361] flex items-center justify-center shrink-0">
              <PiClock size={11} />
            </div>
            <p className="text-[11px] text-[#0B0F0C] truncate">
              <span className="font-semibold">{daysRemaining}d left in trial</span>
              <span className="text-[#2C352E] hidden sm:inline"> · Upgrade to keep Kasi live</span>
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => navigate('/settings?tab=billing')}
              className="px-2.5 py-1 bg-[#0B0F0C] hover:bg-[#1E241F] text-white rounded-full text-[10px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              Upgrade
            </button>
            <button
              onClick={() => setDismissedTrial(true)}
              className="text-[#4E5851] hover:text-[#0B0F0C] p-0.5 rounded transition-colors cursor-pointer shrink-0"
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
        <div className="bg-[#ECEFE8] border border-[#DCE2D6] rounded-2xl py-2 px-3 flex items-center justify-between gap-2.5 w-full">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div className="w-5 h-5 rounded-full bg-white text-[#0B0F0C] border border-[#DCE2D6] flex items-center justify-center shrink-0">
              <PiCurrencyDollar size={11} />
            </div>
            <p className="text-[11px] text-[#0B0F0C] truncate">
              <span className="font-semibold">Payments not linked</span>
              <span className="text-[#4E5851] hidden sm:inline"> · Connect Paystack to get paid</span>
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => navigate('/settings?tab=payment')}
              className="px-2.5 py-1 bg-[#0B0F0C] hover:bg-[#1E241F] text-white rounded-full text-[10px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              Link
            </button>
            <button
              onClick={() => setDismissedPaystack(true)}
              className="text-[#4E5851] hover:text-[#0B0F0C] p-0.5 rounded transition-colors cursor-pointer shrink-0"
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
        <div className="bg-[#CCF4E8] border border-[#B2E8D8] rounded-2xl py-2 px-3 flex items-center justify-between gap-2.5 w-full">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div className="w-5 h-5 rounded-full bg-[#1A7A4A] text-white flex items-center justify-center shrink-0">
              <PiChatCircleDots size={11} />
            </div>
            <p className="text-[11px] text-[#0B0F0C] truncate">
              <span className="font-semibold">WhatsApp not connected</span>
              <span className="text-[#2C352E] hidden sm:inline"> · Connect to start chatting</span>
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => navigate('/settings?tab=integrations')}
              className="px-2.5 py-1 bg-[#0B0F0C] hover:bg-[#1E241F] text-white rounded-full text-[10px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              Connect
            </button>
            <button
              onClick={() => setDismissedWhatsApp(true)}
              className="text-[#4E5851] hover:text-[#0B0F0C] p-0.5 rounded transition-colors cursor-pointer shrink-0"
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
        <div className="bg-white border border-[#E4E8DF] rounded-2xl py-2 px-3 flex items-center justify-between gap-2.5 w-full">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div className="w-5 h-5 rounded-full bg-[#ECEFE8] text-[#1A7A4A] flex items-center justify-center shrink-0">
              <PiMapPin size={11} />
            </div>
            <p className="text-[11px] text-[#0B0F0C] truncate">
              <span className="font-semibold">Pickup profile incomplete</span>
              <span className="text-[#4E5851] hidden sm:inline"> · Add address, map link &amp; phone</span>
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => navigate('/settings?tab=general')}
              className="px-2.5 py-1 bg-[#0B0F0C] hover:bg-[#1E241F] text-white rounded-full text-[10px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              Complete
            </button>
            <button
              onClick={() => setDismissedStoreProfile(true)}
              className="text-[#4E5851] hover:text-[#0B0F0C] p-0.5 rounded transition-colors cursor-pointer shrink-0"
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
                currentSlide === idx ? 'bg-[#1A7A4A] w-4' : 'bg-gray-300'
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

  if (period === 'Month') {
    const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
    return weeks.map((w, idx) => {
      const wStart = new Date(now.getFullYear(), now.getMonth(), 1 + idx * 7);
      const wEnd = new Date(now.getFullYear(), now.getMonth(), 1 + (idx + 1) * 7);
      const val = paidInvoices
        .filter(inv => {
          const d = parseInvoiceLocalDate(inv);
          return d >= wStart && (idx === 3 ? d <= now : d < wEnd);
        })
        .reduce((s, inv) => s + Number(inv.total_amount || 0), 0);
      return { name: w, value: val };
    });
  }

  if (period === 'All time') {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const result = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mIdx = d.getMonth();
      const mYear = d.getFullYear();
      const val = paidInvoices
        .filter(inv => {
          const invDate = parseInvoiceLocalDate(inv);
          return invDate.getMonth() === mIdx && invDate.getFullYear() === mYear;
        })
        .reduce((s, inv) => s + Number(inv.total_amount || 0), 0);
      result.push({ name: `${months[mIdx]}`, value: val });
    }
    return result;
  }

  // Default: 'Week' -> Rolling last 7 days ending today
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const result = [];
  for (let offset = 6; offset >= 0; offset--) {
    const dayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const y = dayDate.getFullYear();
    const m = dayDate.getMonth();
    const dNum = dayDate.getDate();
    const dayRevenue = paidInvoices
      .filter(inv => {
        const invD = parseInvoiceLocalDate(inv);
        return invD.getFullYear() === y && invD.getMonth() === m && invD.getDate() === dNum;
      })
      .reduce((s, inv) => s + Number(inv.total_amount || 0), 0);
    result.push({ name: dayNames[dayDate.getDay()], value: dayRevenue });
  }
  return result;
};

const getWeeklyRevenueData = (paidInvoices) => getRevenueChartData(paidInvoices, 'Week');

export default Dashboard;
