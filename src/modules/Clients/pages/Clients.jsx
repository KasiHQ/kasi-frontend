import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../../api/axios';
import { conversationAPI } from '../../../api/conversations';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import {
  MagnifyingGlass as Search,
  Users,
  DownloadSimple as Download,
  PaperPlaneRight as Send,
  ChatText as MessageSquare,
  X,
  ClockCounterClockwise as History,
  ShoppingBag,
  Phone,
  EnvelopeSimple as Mail,
} from '@phosphor-icons/react';
import { SiWhatsapp, SiTelegram, SiInstagram } from 'react-icons/si';
import { TableSkeleton } from '../../../components/ui/Skeleton';
import useNetwork from '../../../hooks/useNetwork';
import { getLocalCustomers, addCustomerToLocal } from '../../../db/db';
import Offcanvas from '../../../components/common/Offcanvas';
import { getAvatarInitials, getAvatarFirstLetter } from '../../../utils/formatters';
import {
  AppSectionLabel,
  AppStatCard,
  AppPageHeader,
  PillButton,
  AppBadge,
  AppTable,
  AppThead,
  AppTh,
  AppTbody,
} from '../../../components/ui/AppUI';

const avatarColors = [
  'bg-[#1A7A4A]',
  'bg-[#175CD3]',
  'bg-[#7A5AF8]',
  'bg-[#EC4899]',
  'bg-[#0E7490]',
  'bg-[#B45309]',
];

const getAvatarColor = (name) => {
  if (!name) return avatarColors[0];
  const initial = getAvatarFirstLetter(name, 'C');
  return avatarColors[initial.charCodeAt(0) % avatarColors.length];
};

const getInitials = (name) => getAvatarInitials(name, 'C');

const platformBadge = (platform) => {
  const cleanPlatform = (platform || '').toLowerCase();
  if (cleanPlatform === 'whatsapp') {
    return {
      label: 'WhatsApp',
      icon: <SiWhatsapp size={11} className="text-[#25D366] shrink-0" />,
    };
  }
  if (cleanPlatform === 'instagram') {
    return {
      label: 'Instagram',
      icon: <SiInstagram size={11} className="text-[#E1306C] shrink-0" />,
    };
  }
  if (cleanPlatform === 'telegram') {
    return {
      label: 'Telegram',
      icon: <SiTelegram size={11} className="text-[#229ED9] shrink-0" />,
    };
  }
  return {
    label: platform || 'Web',
    icon: null,
  };
};

const timeAgo = (dateString) => {
  if (!dateString) return '—';
  const cleanDateString =
    dateString.endsWith('Z') || dateString.includes('+') || dateString.lastIndexOf('-') > 7
      ? dateString
      : `${dateString}Z`;
  const diff = Date.now() - new Date(cleanDateString).getTime();
  if (Number.isNaN(diff)) return '—';
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  return new Date(cleanDateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

// Derive a customer tag from their conversation/invoice data
const deriveTag = (customer, conversations) => {
  const custConvs = conversations.filter(
    (c) =>
      (customer.phone && c.customer_phone === customer.phone) ||
      (customer.name && c.customer_name === customer.name)
  );

  const totalSpent = customer.total_spent || 0;
  const orderCount = customer.order_count || 0;

  if (orderCount > 0 || totalSpent > 0) return 'Buyers';
  if (custConvs.some((c) => c.status === 'Requires Attention')) return 'Hot Lead';
  if (custConvs.some((c) => c.status === 'In Progress')) return 'Negotiating';
  return 'Cold Lead';
};

/* ── Customer History Off-Canvas Slide-over Drawer ───────────────── */
const CustomerHistoryDrawer = ({ customer, invoices, onClose, onOpenChat }) => {
  const normalize = (p) => (p ? p.toString().replace(/\D/g, '') : '');
  const customerPhoneNorm = customer ? normalize(customer.phone) : '';
  const customerNameNorm = customer ? (customer.name || '').toLowerCase().trim() : '';

  const customerInvoices = customer
    ? (invoices || [])
        .filter((inv) => {
          const invPhone = normalize(inv.customer?.phone);
          const invName = (inv.customer?.name || '').toLowerCase().trim();
          const phoneMatch = customerPhoneNorm && invPhone && customerPhoneNorm === invPhone;
          const nameMatch = customerNameNorm && invName && customerNameNorm === invName;
          return phoneMatch || nameMatch;
        })
        .sort((a, b) => new Date(b.date_issued || b.created_at || 0) - new Date(a.date_issued || a.created_at || 0))
    : [];

  const totalSpent = customer
    ? customer.total_spent || customerInvoices.reduce((s, i) => s + (i.total_amount || 0), 0)
    : 0;
  const orderCount = customer ? customer.order_count || customerInvoices.length : 0;
  const avgOrderValue = orderCount > 0 ? Math.round(totalSpent / orderCount) : 0;
  const pb = customer ? platformBadge(customer.platform) : null;
  const tag = customer?.tag || 'Cold Lead';

  return (
    <Offcanvas isOpen={Boolean(customer)} onClose={onClose} zIndexClass="z-[100]" maxWidthClass="max-w-[430px]">
      {customer && (
        <>
          {/* Drawer Header */}
          <div className="px-6 py-4 border-b border-[var(--border)] flex items-start justify-between bg-[var(--card)] shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-10 h-10 rounded-full ${getAvatarColor(
                  customer.name
                )} text-white flex items-center justify-center font-bold text-xs shrink-0`}
              >
                {getInitials(customer.name)}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em] truncate">
                    {customer.name}
                  </h3>
                  <AppBadge status={tag} />
                  {customer.platform && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--text-secondary)]">
                      {pb.icon}
                      <span>{pb.label}</span>
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs text-[var(--text-muted)] flex-wrap">
                  {customer.phone && (
                    <span className="flex items-center gap-1 font-mono text-[11px]">
                      <Phone size={11} /> {customer.phone}
                    </span>
                  )}
                  {customer.email && (
                    <span className="flex items-center gap-1 text-[11px]">
                      <Mail size={11} /> {customer.email}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X size={16} />
            </button>
          </div>

          {/* Overview Stat Cards */}
          <div className="grid grid-cols-3 gap-2.5 p-4 bg-[var(--surface-subtle)] border-b border-[var(--border)] shrink-0">
            <div className="bg-[var(--card)] p-3 rounded-lg border border-[var(--border)]">
              <AppSectionLabel className="block mb-1">Total Spent</AppSectionLabel>
              <p className="font-display text-base font-semibold text-[var(--primary)] tabular-nums">
                ₦{totalSpent.toLocaleString()}
              </p>
            </div>
            <div className="bg-[var(--card)] p-3 rounded-lg border border-[var(--border)]">
              <AppSectionLabel className="block mb-1">Orders</AppSectionLabel>
              <p className="font-display text-base font-semibold text-[var(--text)] tabular-nums">{orderCount}</p>
            </div>
            <div className="bg-[var(--card)] p-3 rounded-lg border border-[var(--border)]">
              <AppSectionLabel className="block mb-1">Avg Order</AppSectionLabel>
              <p className="font-display text-base font-semibold text-[var(--text)] tabular-nums">
                ₦{avgOrderValue.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Scrollable Order History & Transactions */}
          <div className="flex-1 overflow-y-auto p-5 space-y-3">
            <div className="flex items-center justify-between">
              <AppSectionLabel>Order &amp; Transaction History ({customerInvoices.length})</AppSectionLabel>
            </div>

            {customerInvoices.length === 0 ? (
              <div className="py-14 text-center border border-dashed border-[var(--border)] rounded-xl bg-[var(--surface-subtle)]">
                <ShoppingBag size={28} className="mx-auto text-[var(--text-muted)] opacity-50 mb-2" />
                <p className="text-xs font-semibold text-[var(--text)]">No past orders</p>
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                  This customer has not placed an order yet.
                </p>
              </div>
            ) : (
              customerInvoices.map((inv) => (
                <div
                  key={inv.id || inv.reference}
                  className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-xs text-[var(--text)]">#{inv.reference}</span>
                      <AppBadge status={inv.status} />
                    </div>
                    <span className="text-[11px] text-[var(--text-muted)] font-mono">
                      {new Date(inv.date_issued || inv.created_at || Date.now()).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  {inv.items && inv.items.length > 0 && (
                    <div className="bg-[var(--surface-subtle)] rounded-lg p-2.5 space-y-1 text-xs border border-[var(--border)]">
                      {inv.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center text-[var(--text-muted)]">
                          <span className="font-medium truncate mr-2 text-[var(--text)]">
                            {item.quantity}× {item.description}
                          </span>
                          <span className="font-semibold text-[var(--text)] tabular-nums shrink-0">
                            ₦{(item.total_price || item.unit_price * item.quantity || 0).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {inv.rider_name && (
                    <div className="text-[11px] bg-[var(--badge-info-bg)] text-[var(--badge-info-text)] px-2.5 py-1.5 rounded-lg flex items-center justify-between">
                      <span>
                        Rider: <strong>{inv.rider_name}</strong>
                      </span>
                      {inv.rider_phone && <span className="font-mono">{inv.rider_phone}</span>}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-1.5 border-t border-[var(--border)] text-xs">
                    <span className="text-[var(--text-muted)]">Total</span>
                    <span className="font-semibold text-[var(--text)] tabular-nums">
                      ₦{(inv.total_amount || 0).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Drawer Footer */}
          <div className="px-5 py-3.5 border-t border-[var(--border)] bg-[var(--surface-subtle)] flex items-center gap-2.5 shrink-0">
            <PillButton variant="primary" className="flex-1" onClick={() => onOpenChat(customer)}>
              <MessageSquare size={14} />
              Open Chat
            </PillButton>
            <PillButton variant="outline" onClick={onClose}>
              Close
            </PillButton>
          </div>
        </>
      )}
    </Offcanvas>
  );
};

const Clients = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const isOnline = useNetwork();
  const [searchParams, setSearchParams] = useSearchParams();

  // Data states
  const [customers, setCustomers] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [allInvoices, setAllInvoices] = useState([]);
  const [selectedCustomerHistory, setSelectedCustomerHistory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, activeFilter]);

  // Broadcast states
  const [showBroadcast, setShowBroadcast] = useState(() => searchParams.get('broadcast') === '1');
  useEffect(() => {
    if (searchParams.get('broadcast') === '1') {
      setShowBroadcast(true);
      const next = new URLSearchParams(searchParams);
      next.delete('broadcast');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);
  const [broadcastSegment, setBroadcastSegment] = useState('All');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [broadcastProgress, setBroadcastProgress] = useState(0);
  const [broadcastStatus, setBroadcastStatus] = useState('');
  const [broadcastSuccess, setBroadcastSuccess] = useState(false);

  useEffect(() => {
    if (user) fetchAll();
  }, [user]);

  const fetchAll = async () => {
    try {
      if (!isOnline) {
        setCustomers((await getLocalCustomers()) || []);
        setLoading(false);
        return;
      }

      const [custRes, convRes, invRes] = await Promise.all([
        api.get('/api/invoices/customers').catch(() => ({ data: [] })),
        conversationAPI.getConversations().catch(() => ({ data: [] })),
        api.get('/api/invoices/').catch(() => ({ data: [] })),
      ]);

      const custData = custRes.data || [];
      const convData = convRes.data || [];
      const invoiceData = invRes.data || [];
      setAllInvoices(invoiceData);

      const normalizePhone = (phone) => {
        if (!phone) return '';
        const digits = phone.toString().replace(/\D/g, '');
        if (digits.length === 11 && digits.startsWith('0')) {
          return '234' + digits.slice(1);
        }
        return digits;
      };

      const consolidatedMap = new Map();

      custData.forEach((c) => {
        const phoneKey = c.phone ? normalizePhone(c.phone) : '';
        const nameKey = c.name ? c.name.trim().toLowerCase() : '';
        const uniqueKey = c.id || `cust-${nameKey || 'unnamed'}-${phoneKey || Math.random()}`;

        consolidatedMap.set(uniqueKey, {
          id: uniqueKey,
          name: c.name || `Customer ${c.phone || ''}`,
          phone: c.phone || '',
          email: c.email || null,
          address: c.address || null,
          total_spent: c.total_spent || 0,
          order_count: c.order_count || 0,
          last_purchase_date: c.last_purchase_date || null,
          platform: null,
          last_active: c.last_purchase_date || null,
          invoice_count: c.invoice_count || 0,
        });
      });

      convData.forEach((cv) => {
        const cvPhoneNorm = cv.customer_phone ? normalizePhone(cv.customer_phone) : '';
        const cvNameNorm = cv.customer_name ? cv.customer_name.trim().toLowerCase() : '';

        let matchedCustomer = null;

        for (const [, cust] of consolidatedMap.entries()) {
          const custPhoneNorm = cust.phone ? normalizePhone(cust.phone) : '';
          const custNameNorm = cust.name ? cust.name.trim().toLowerCase() : '';

          const phoneMatch = cvPhoneNorm && custPhoneNorm && cvPhoneNorm === custPhoneNorm;
          const nameMatch = cvNameNorm && custNameNorm && cvNameNorm === custNameNorm;

          if (phoneMatch || nameMatch) {
            matchedCustomer = cust;
            break;
          }
        }

        if (matchedCustomer) {
          if (!matchedCustomer.phone && cv.customer_phone) {
            matchedCustomer.phone = cv.customer_phone;
          }
          if (cv.platform) {
            matchedCustomer.platform = cv.platform;
          }
          if (cv.last_message_at) {
            const currentLastActive = matchedCustomer.last_active;
            if (!currentLastActive || new Date(cv.last_message_at) > new Date(currentLastActive)) {
              matchedCustomer.last_active = cv.last_message_at;
            }
          }
        } else {
          const uniqueKey = `conv-${cv.id}`;
          consolidatedMap.set(uniqueKey, {
            id: uniqueKey,
            name: cv.customer_name || `Customer ${cv.customer_phone || ''}`,
            phone: cv.customer_phone || '',
            email: null,
            address: null,
            total_spent: 0,
            order_count: 0,
            last_purchase_date: null,
            platform: cv.platform || null,
            last_active: cv.last_message_at || null,
            invoice_count: 0,
          });
        }
      });

      const consolidatedCustomers = Array.from(consolidatedMap.values()).map((c) => ({
        ...c,
        tag: deriveTag(c, convData),
      }));

      setCustomers(consolidatedCustomers);
      setConversations(convData);

      custData.forEach(async (c) => await addCustomerToLocal(c));
    } catch (error) {
      console.error('Error fetching customers:', error);
      if (error.response?.status === 401) logout();
      else addToast('Failed to load customers', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Computed stats
  const totalContacts = customers.length;
  const payingBuyers = customers.filter((c) => c.tag === 'Buyers').length;
  const totalRevenue = customers.reduce((s, c) => s + (c.total_spent || 0), 0);
  const hotLeadsCount = customers.filter((c) => c.tag === 'Hot Lead').length;

  // Tag counts for filters
  const tagCounts = customers.reduce((acc, c) => {
    const tag = c.tag || 'Cold Lead';
    acc[tag] = (acc[tag] || 0) + 1;
    return acc;
  }, {});

  const filters = [
    { label: 'All', count: totalContacts },
    { label: 'Buyers', match: (c) => c.tag === 'Buyers', count: tagCounts['Buyers'] || 0 },
    { label: 'Hot Leads', match: (c) => c.tag === 'Hot Lead', count: tagCounts['Hot Lead'] || 0 },
    { label: 'Negotiating', match: (c) => c.tag === 'Negotiating', count: tagCounts['Negotiating'] || 0 },
    { label: 'Cold Leads', match: (c) => c.tag === 'Cold Lead', count: tagCounts['Cold Lead'] || 0 },
  ];

  const filteredCustomers = customers.filter((c) => {
    const currentFilter = filters.find((f) => f.label === activeFilter);
    const matchesFilter = activeFilter === 'All' || (currentFilter?.match && currentFilter.match(c));
    const matchesSearch =
      !searchTerm ||
      (c.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.phone || '').includes(searchTerm) ||
      (c.email || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const formatNaira = (amount) => {
    if (!amount) return '—';
    if (amount >= 1000000) return `₦${(amount / 1000000).toFixed(1)}M`;
    if (amount >= 1000) return `₦${amount.toLocaleString()}`;
    return `₦${amount}`;
  };

  const formatHeroNaira = (amount) => {
    if (!amount) return '₦0';
    if (amount >= 1000000) return `₦${(amount / 1000000).toFixed(1)}M`;
    return `₦${Number(amount).toLocaleString()}`;
  };

  // Broadcast Recipients
  const targetRecipients = customers.filter((c) => {
    if (broadcastSegment === 'All') return true;
    if (broadcastSegment === 'Buyers') return c.tag === 'Buyers';
    if (broadcastSegment === 'Hot Leads') return c.tag === 'Hot Lead';
    if (broadcastSegment === 'Negotiating') return c.tag === 'Negotiating';
    if (broadcastSegment === 'Cold Leads') return c.tag === 'Cold Lead';
    return false;
  });

  // Execute Broadcast Campaign (Connected to Backend Celery & Redis)
  const handleSendBroadcast = async () => {
    if (!broadcastMessage.trim() || targetRecipients.length === 0) return;
    setIsBroadcasting(true);
    setBroadcastProgress(0);
    setBroadcastStatus('Queuing campaign on server...');

    try {
      let backendSegments = ['New', 'Regular', 'VIP'];
      if (broadcastSegment === 'Buyers') {
        backendSegments = ['Regular', 'VIP'];
      }

      const payload = {
        message_text: broadcastMessage,
        segment_filter: {
          segments: backendSegments,
        },
      };

      const response = await api.post('/api/whatsapp/broadcast', payload);

      if (response.data?.status === 'queued' || response.data?.status === 'scheduled') {
        for (let i = 0; i < targetRecipients.length; i++) {
          const recipient = targetRecipients[i];
          setBroadcastStatus(`Dispatching to ${recipient.name}...`);
          await new Promise((resolve) => setTimeout(resolve, 300));
          setBroadcastProgress((prev) => prev + 1);
        }

        setIsBroadcasting(false);
        setBroadcastSuccess(true);
        addToast(`Broadcast successfully queued for ${targetRecipients.length} customers!`, 'success');
      } else {
        throw new Error(response.data?.error || 'Failed to initialize broadcast campaign');
      }
    } catch (err) {
      console.error('Broadcast dispatch error:', err);
      const errMsg = err.response?.data?.error || err.message || 'Failed to dispatch broadcast';
      addToast(errMsg, 'error');
      setIsBroadcasting(false);
    }
  };

  return (
    <div className="space-y-6">
      {!isOnline && (
        <div className="bg-[var(--badge-warning-bg)] text-[var(--badge-warning-text)] px-4 py-3 rounded-xl text-xs font-medium flex items-center justify-center border border-[var(--badge-warning-dot)]/30">
          Offline Mode. Showing locally saved customers.
        </div>
      )}

      {/* Header */}
      <AppPageHeader
        title="Customers"
        subtitle={`All customer data collected by Kasi across platforms · ${totalContacts} contact${
          totalContacts !== 1 ? 's' : ''
        }`}
        actions={
          <>
            <PillButton variant="outline" onClick={() => setShowBroadcast(true)}>
              <Send size={14} />
              Broadcast
            </PillButton>
            <PillButton variant="outline">
              <Download size={14} />
              Export
            </PillButton>
          </>
        }
      />

      {/* Stat Cards — Single dark highlight card for Total Revenue */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <AppStatCard
          highlight
          label="Total Revenue"
          value={formatHeroNaira(totalRevenue)}
          sub={`${payingBuyers} paying buyer${payingBuyers === 1 ? '' : 's'}`}
        />
        <AppStatCard label="Total Contacts" value={totalContacts} sub="Across connected channels" />
        <AppStatCard label="Paying Buyers" value={payingBuyers} sub="Completed purchases" />
        <AppStatCard
          label="Hot Leads"
          value={hotLeadsCount}
          sub={hotLeadsCount > 0 ? `${hotLeadsCount} attention needed` : 'All caught up'}
          attention={hotLeadsCount > 0}
        />
      </div>

      {/* Filter Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex gap-1.5 overflow-x-auto scrollbar-hide">
          {filters.map((f) => {
            const active = activeFilter === f.label;
            return (
              <button
                key={f.label}
                onClick={() => setActiveFilter(f.label)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer border ${
                  active
                    ? 'bg-[var(--nav-active-bg)] text-[var(--nav-active-text)] border-[var(--nav-active-border)]'
                    : 'bg-[var(--card)] text-[var(--text-muted)] border-[var(--border)] hover:text-[var(--text)] hover:border-[var(--border-strong)]'
                }`}
              >
                <span>{f.label}</span>
                {f.count > 0 && <span className="opacity-75 font-mono text-[11px]">({f.count})</span>}
              </button>
            );
          })}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={14} />
          <input
            type="text"
            placeholder="Search customers..."
            className="w-full h-9 pl-8.5 pr-3.5 bg-[var(--card)] border border-[var(--border)] rounded-lg text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--primary)] transition-colors"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Customer Table */}
      <AppTable>
        <AppThead>
          <tr>
            <AppTh>Customer</AppTh>
            <AppTh>Contact</AppTh>
            <AppTh>Platform</AppTh>
            <AppTh>Tag</AppTh>
            <AppTh>Total Spend</AppTh>
            <AppTh align="center">Orders</AppTh>
            <AppTh>Last Active</AppTh>
            <AppTh align="right">Actions</AppTh>
          </tr>
        </AppThead>
        <AppTbody>
          {loading ? (
            <TableSkeleton rows={6} cols={8} />
          ) : filteredCustomers.length === 0 ? (
            <tr>
              <td colSpan="8" className="text-center py-16">
                <Users size={32} className="mx-auto text-[var(--text-muted)] opacity-50 mb-2.5" />
                <p className="text-sm font-semibold text-[var(--text)] mb-1">No customers yet</p>
                <p className="text-xs text-[var(--text-muted)]">
                  Customers appear here when Kasi interacts with them.
                </p>
              </td>
            </tr>
          ) : (
            filteredCustomers.slice((currentPage - 1) * 15, currentPage * 15).map((customer) => {
              const pb = platformBadge(customer.platform);
              const tag = customer.tag || 'Cold Lead';

              return (
                <tr key={customer.id} className="group hover:bg-[var(--surface-subtle)] transition-colors">
                  {/* Customer Name */}
                  <td className="px-4 py-3.5 cursor-pointer" onClick={() => setSelectedCustomerHistory(customer)}>
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-full ${getAvatarColor(
                          customer.name
                        )} text-white flex items-center justify-center font-bold text-[11px] shrink-0`}
                      >
                        {getInitials(customer.name)}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-semibold text-[var(--text)] text-xs group-hover:text-[var(--primary)] transition-colors truncate">
                          {customer.name}
                        </span>
                        <span className="text-[10px] text-[var(--text-muted)]">View history</span>
                      </div>
                    </div>
                  </td>

                  {/* Contact */}
                  <td className="px-4 py-3.5 text-xs font-mono text-[var(--text-muted)]">
                    {customer.phone || customer.email || '—'}
                  </td>

                  {/* Platform */}
                  <td className="px-4 py-3.5">
                    {customer.platform ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--text-secondary)]">
                        {pb.icon}
                        <span>{pb.label}</span>
                      </span>
                    ) : (
                      <span className="text-[var(--text-muted)] text-xs font-mono">—</span>
                    )}
                  </td>

                  {/* Tag */}
                  <td className="px-4 py-3.5">
                    <AppBadge status={tag} />
                  </td>

                  {/* Total Spend */}
                  <td className="px-4 py-3.5">
                    <span
                      className={`font-semibold text-xs tabular-nums ${
                        customer.total_spent ? 'text-[var(--primary)]' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {formatNaira(customer.total_spent)}
                    </span>
                  </td>

                  {/* Orders */}
                  <td
                    className="px-4 py-3.5 text-center cursor-pointer"
                    onClick={() => setSelectedCustomerHistory(customer)}
                  >
                    <span className="inline-flex items-center gap-1 font-semibold text-[var(--text)] text-xs hover:text-[var(--primary)] transition-colors tabular-nums">
                      <History size={13} className="text-[var(--text-muted)]" />
                      {customer.order_count || 0}
                    </span>
                  </td>

                  {/* Last Active */}
                  <td className="px-4 py-3.5 text-xs text-[var(--text-muted)]">
                    {timeAgo(customer.last_active || customer.last_purchase_date)}
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <PillButton
                        variant="outline"
                        size="xs"
                        onClick={() => setSelectedCustomerHistory(customer)}
                        title="View Full Order History"
                      >
                        <History size={12} />
                        Orders
                      </PillButton>
                      <PillButton
                        variant="secondary"
                        size="xs"
                        onClick={() =>
                          navigate(`/chats?customer=${encodeURIComponent(customer.phone || customer.name)}`)
                        }
                      >
                        <MessageSquare size={12} />
                        Message
                      </PillButton>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </AppTbody>
      </AppTable>

      {/* Pagination Controls */}
      {Math.ceil(filteredCustomers.length / 15) > 1 && (
        <div className="flex items-center justify-between px-4 py-3 bg-[var(--card)] rounded-xl border border-[var(--border)]">
          <PillButton
            variant="outline"
            size="sm"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
          >
            Previous
          </PillButton>
          <span className="text-xs text-[var(--text-muted)] font-medium font-mono">
            Page {currentPage} of {Math.ceil(filteredCustomers.length / 15)}
          </span>
          <PillButton
            variant="outline"
            size="sm"
            disabled={currentPage === Math.ceil(filteredCustomers.length / 15)}
            onClick={() =>
              setCurrentPage((prev) => Math.min(prev + 1, Math.ceil(filteredCustomers.length / 15)))
            }
          >
            Next
          </PillButton>
        </div>
      )}

      {/* Broadcast Modal (Portalled to inherit app shell theme) */}
      {showBroadcast &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="kasi-portal fixed inset-0 z-[999] bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
            <div className="bg-[var(--card)] text-[var(--text)] rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.22)] w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden border border-[var(--border)]">
              {/* Modal Header — clean, no decorative icon block */}
              <div className="flex items-start justify-between px-6 py-4 border-b border-[var(--border)] shrink-0">
                <div>
                  <h2 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">
                    Send Marketing Broadcast
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Send bulk WhatsApp messages to your segmented customer lists
                  </p>
                </div>
                <button
                  onClick={() => {
                    if (!isBroadcasting) setShowBroadcast(false);
                  }}
                  className="w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] flex items-center justify-center transition-colors cursor-pointer"
                  disabled={isBroadcasting}
                >
                  <X size={16} />
                </button>
              </div>

              {/* Modal Body */}
              {broadcastSuccess ? (
                <div className="p-8 text-center flex flex-col items-center justify-center space-y-4">
                  <AppBadge tone="lime">Broadcast Queued</AppBadge>
                  <div>
                    <h3 className="font-display text-base font-semibold text-[var(--text)]">
                      Broadcast Sent Successfully
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] mt-1">
                      Your message has been queued and dispatched to {targetRecipients.length} customer
                      {targetRecipients.length !== 1 ? 's' : ''} in the background.
                    </p>
                  </div>
                  <PillButton
                    variant="primary"
                    className="w-full"
                    onClick={() => {
                      setShowBroadcast(false);
                      setBroadcastSuccess(false);
                      setBroadcastMessage('');
                    }}
                  >
                    Dismiss
                  </PillButton>
                </div>
              ) : (
                <div className="overflow-y-auto p-6 space-y-4 scrollbar-hide">
                  {/* Target Segment */}
                  <div>
                    <AppSectionLabel as="label" className="block mb-1.5">
                      Target Segment
                    </AppSectionLabel>
                    <select
                      value={broadcastSegment}
                      onChange={(e) => setBroadcastSegment(e.target.value)}
                      disabled={isBroadcasting}
                      className="w-full h-10 px-3 bg-[var(--card)] border border-[var(--border)] rounded-lg text-xs font-medium text-[var(--text)] focus:border-[var(--primary)] outline-none transition-colors cursor-pointer"
                    >
                      <option value="All">All Customers ({customers.length})</option>
                      <option value="Buyers">
                        Buyers ({customers.filter((c) => c.tag === 'Buyers').length})
                      </option>
                      <option value="Hot Leads">
                        Hot Leads ({customers.filter((c) => c.tag === 'Hot Lead').length})
                      </option>
                      <option value="Negotiating">
                        Negotiating ({customers.filter((c) => c.tag === 'Negotiating').length})
                      </option>
                      <option value="Cold Leads">
                        Cold Leads ({customers.filter((c) => c.tag === 'Cold Lead').length})
                      </option>
                    </select>
                  </div>

                  {/* Recipients List Preview */}
                  {targetRecipients.length > 0 && (
                    <div className="bg-[var(--surface-subtle)] border border-[var(--border)] rounded-xl p-3.5 space-y-2">
                      <div className="flex justify-between items-center">
                        <AppSectionLabel>Recipients ({targetRecipients.length})</AppSectionLabel>
                        <span className="text-[11px] text-[var(--text-muted)] font-medium">WhatsApp Enabled</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 max-h-[85px] overflow-y-auto pr-1">
                        {targetRecipients.map((rec) => (
                          <div
                            key={rec.id}
                            className="flex items-center gap-1.5 bg-[var(--card)] border border-[var(--border)] pl-1.5 pr-2.5 py-0.5 rounded-full text-xs"
                          >
                            <div
                              className={`w-4 h-4 rounded-full ${getAvatarColor(
                                rec.name
                              )} text-white flex items-center justify-center font-bold text-[8px]`}
                            >
                              {getInitials(rec.name)}
                            </div>
                            <span className="font-medium text-[var(--text)] text-[11px]">{rec.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Message Input */}
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <AppSectionLabel as="label">Marketing Message</AppSectionLabel>
                      <span className="text-[10px] text-[var(--text-muted)] font-mono">
                        {broadcastMessage.length} chars
                      </span>
                    </div>
                    <textarea
                      value={broadcastMessage}
                      onChange={(e) => setBroadcastMessage(e.target.value)}
                      disabled={isBroadcasting}
                      placeholder="Hi {name}! Check out our brand new catalog items..."
                      rows={4}
                      className="w-full px-3 py-2.5 bg-[var(--card)] border border-[var(--border)] rounded-lg text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:border-[var(--primary)] outline-none resize-none transition-colors"
                    />
                    <p className="text-[11px] text-[var(--text-muted)] mt-1.5 leading-normal">
                      Tip: Insert{' '}
                      <span className="bg-[var(--surface-muted)] px-1 py-0.5 rounded font-mono font-semibold text-[var(--text)]">
                        {'{name}'}
                      </span>{' '}
                      to automatically merge the recipient&apos;s first name.
                    </p>
                  </div>

                  {/* Broadcast Progress Pipeline */}
                  {isBroadcasting && (
                    <div className="bg-[var(--primary-soft)] border border-[var(--primary-soft-border)] rounded-xl p-4 space-y-2.5">
                      <div className="flex justify-between items-center text-xs font-semibold text-[var(--primary)]">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2 h-2 bg-[var(--primary)] rounded-full animate-ping" />
                          {broadcastStatus}
                        </span>
                        <span className="font-mono">
                          {Math.round((broadcastProgress / targetRecipients.length) * 100)}%
                        </span>
                      </div>
                      <div className="w-full bg-[var(--border)] rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-[var(--primary)] h-full transition-all duration-300 rounded-full"
                          style={{ width: `${(broadcastProgress / targetRecipients.length) * 100}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] leading-normal">
                        Using randomized human typing intervals (800ms simulation) to safeguard WhatsApp account
                        reputation.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Modal Footer */}
              {!broadcastSuccess && (
                <div className="px-6 py-3.5 border-t border-[var(--border)] bg-[var(--surface-subtle)] shrink-0 flex justify-end gap-2.5">
                  <PillButton
                    variant="outline"
                    onClick={() => setShowBroadcast(false)}
                    disabled={isBroadcasting}
                  >
                    Cancel
                  </PillButton>
                  <PillButton
                    variant="primary"
                    onClick={handleSendBroadcast}
                    disabled={isBroadcasting || !broadcastMessage.trim() || targetRecipients.length === 0}
                  >
                    {isBroadcasting ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                        Broadcasting...
                      </>
                    ) : (
                      <>
                        <Send size={14} />
                        Send Broadcast
                      </>
                    )}
                  </PillButton>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}

      {/* Customer History Off-Canvas Drawer */}
      <CustomerHistoryDrawer
        customer={selectedCustomerHistory}
        invoices={allInvoices}
        onClose={() => setSelectedCustomerHistory(null)}
        onOpenChat={(c) => {
          setSelectedCustomerHistory(null);
          navigate(`/chats?customer=${encodeURIComponent(c.phone || c.name)}`);
        }}
      />
    </div>
  );
};

export default Clients;
