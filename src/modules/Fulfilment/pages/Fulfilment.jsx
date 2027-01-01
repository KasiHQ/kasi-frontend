import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { conversationAPI } from '../../../api/conversations';
import api from '../../../api/axios';
import { Package, Truck, CheckCircle as CheckCircle2, Clock, MapPin, Phone, User, MagnifyingGlass as Search, WarningCircle as AlertCircle, ShoppingBag, PaperPlaneRight as Send, Bicycle as Bike, CaretRight as ChevronRight, CaretLeft as ChevronLeft, ArrowCounterClockwise as RotateCcw, X, Check, DeviceMobile as Smartphone, Monitor, GridFour as LayoutGrid, ListBullets as List, Storefront as Store, Lightning as Sparkles, ArrowSquareOut as ExternalLink, Gear as SettingsIcon } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import Offcanvas from '../../../components/common/Offcanvas';
import { AppPageHeader, PillButton, AppBadge, AppSectionLabel, AppTh } from '../../../components/ui/AppUI';

// ─── Pathway Steps Definition ──────────────────────────────────────────────────
const STEPS = {
  delivery: [
    { key: 'paid', label: 'Paid', sub: 'Payment received' },
    { key: 'packed', label: 'Prepared', sub: 'Packed and ready' },
    { key: 'on_way', label: 'On the way', sub: 'Rider is delivering' },
    { key: 'delivered', label: 'Delivered', sub: 'Order complete' }
  ],
  pickup: [
    { key: 'paid', label: 'Paid', sub: 'Payment received' },
    { key: 'packed', label: 'Prepared', sub: 'Packed and ready' },
    { key: 'ready', label: 'Ready', sub: 'Customer can collect' },
    { key: 'collected', label: 'Picked up', sub: 'Order complete' }
  ]
};

// ─── Format 2-Sentence Context Helper ─────────────────────────────────────────
function formatTwoSentenceSummary(rawText) {
  if (!rawText || !rawText.trim()) return '';
  // Strip raw transcripts and tags appended like [Customer]: ..., [Kasi AI]: ..., 🚨
  let clean = rawText
    .replace(/\[Customer\]:.*$/s, '')
    .replace(/\[Kasi AI\]:.*$/s, '')
    .replace(/\[Merchant\]:.*$/s, '')
    .replace(/🚨/g, '')
    .replace(/\[.*?\]/g, '')
    .trim();

  if (!clean) {
    clean = rawText.replace(/\[(Customer|Kasi AI|Merchant|Agent)\]:\s*/gi, ' ').trim();
  }

  // Extract at most the first two clear sentences
  const sentences = clean.match(/[^.!?]+[.!?]+/g) || [clean];
  const twoSentences = sentences.slice(0, 2).map(s => s.trim()).join(' ');
  return twoSentences || clean;
}

// Map backend conversation/invoice status to prototype state
function mapToState(status, deliveryMode) {
  const s = (status || '').toLowerCase().trim();
  const isPickup = deliveryMode === 'PICKUP';

  if (s === 'delivered' || s === 'collected' || s === 'completed') {
    return isPickup ? 'collected' : 'delivered';
  }
  if (s === 'in transit' || s === 'on_way' || s === 'dispatched') {
    return 'on_way';
  }
  if (s === 'ready' || s === 'ready for pickup') {
    return 'ready';
  }
  if (s === 'packed' || s === 'prepared') {
    return 'packed';
  }
  if (s === 'paid') {
    return 'paid';
  }
  return 'paid';
}

function getStepIndex(order) {
  const steps = STEPS[order.delivery_type] || STEPS.delivery;
  const keys = steps.map(s => s.key);
  const idx = keys.indexOf(order.state);
  return idx >= 0 ? idx : 0;
}

function isOrderDone(order) {
  return order.state === 'delivered' || order.state === 'collected';
}

function formatMoney(n) {
  return '₦' + (n || 0).toLocaleString();
}

function getDestination(order) {
  if (order.delivery_type === 'pickup') {
    return 'Store pickup';
  }
  return order.delivery_address || 'Customer location';
}

function getPhaseInfo(order) {
  if (order.state === 'paid') {
    return { cls: 'new', label: 'Needs preparing', dotCls: 'bg-amber-500' };
  }
  if (order.state === 'packed') {
    return {
      cls: 'mid',
      label: order.delivery_type === 'delivery' ? 'Ready to dispatch' : 'Ready to set out',
      dotCls: 'bg-sky-500'
    };
  }
  if (order.state === 'on_way') {
    return { cls: 'mid', label: 'Out for delivery', dotCls: 'bg-sky-500' };
  }
  if (order.state === 'ready') {
    return { cls: 'mid', label: 'Waiting for pickup', dotCls: 'bg-sky-500' };
  }
  if (order.state === 'delivered') {
    return { cls: 'done', label: 'Delivered', dotCls: 'bg-[#1C774E]' };
  }
  if (order.state === 'collected') {
    return { cls: 'done', label: 'Picked up', dotCls: 'bg-[#1C774E]' };
  }
  return { cls: 'new', label: 'In Progress', dotCls: 'bg-gray-400' };
}

function getNowText(order) {
  switch (order.state) {
    case 'paid':
      return 'Prepare this order, then tap the button.';
    case 'packed':
      return order.delivery_type === 'delivery'
        ? 'Book a rider to send this order.'
        : 'Set order aside, then mark it ready for pickup.';
    case 'on_way':
      return 'When the rider delivers, mark it delivered.';
    case 'ready':
      return 'When the customer collects, mark it picked up.';
    case 'delivered':
    case 'collected':
      return 'This order is complete.';
    default:
      return 'Manage this order.';
  }
}

export default function Fulfilment() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('todo'); // 'all', 'todo', 'delivery', 'pickup', 'done'
  const [selectedId, setSelectedId] = useState(null);

  // Mobile specific view states
  const [mobileFilter, setMobileFilter] = useState('todo');
  const [mobileViewMode, setMobileViewMode] = useState('cards'); // 'cards' | 'list'
  const [mobileFlowOpen, setMobileFlowOpen] = useState(false);

  // Rider modal & saved riders roster
  const [riderModalOrder, setRiderModalOrder] = useState(null);
  const [selectedRiderId, setSelectedRiderId] = useState(null);
  const [riderName, setRiderName] = useState('');
  const [riderPhone, setRiderPhone] = useState('');
  const [savedRiders, setSavedRiders] = useState([]);
  const [autoDispatchRiders, setAutoDispatchRiders] = useState(false);
  const [updating, setUpdating] = useState(false);

  const showWaToast = (name, msg) => {
    const firstName = (name || 'Customer').split(' ')[0];
    addToast(`Update sent to ${firstName}: ${msg}`, 'success');
  };

  // ─── Fetch Orders from Backend (Invoice/Order-centric: N orders per customer) ───
  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const [convRes, invRes, ridersRes] = await Promise.all([
        conversationAPI.getConversations().catch(() => ({ data: [] })),
        api.get('/api/invoices/').catch(() => ({ data: [] })),
        api.get('/api/delivery/riders').catch(() => ({ data: { riders: [], auto_dispatch_riders: false } }))
      ]);

      const conversations = convRes.data || [];
      const invoices = invRes.data || [];
      setSavedRiders((ridersRes.data?.riders || []).filter(r => r.is_active !== false));
      setAutoDispatchRiders(Boolean(ridersRes.data?.auto_dispatch_riders));

      const normalizePhone = (p) => {
        if (!p) return '';
        let d = p.toString().replace(/\D/g, '');
        if (d.length === 11 && d.startsWith('0')) d = '234' + d.slice(1);
        return d;
      };

      const FULFILMENT_STATUSES = ['Paid', 'Packed', 'Prepared', 'Ready for Pickup', 'Ready', 'In Transit', 'Delivered', 'Collected'];

      // International E-Commerce Standard: Each paid Invoice is 1 independent Order row,
      // so repeat buyers ordering 2, 3, or 10 times never overwrite or hide earlier orders!
      const normalizedOrders = invoices
        .filter(inv => FULFILMENT_STATUSES.includes(inv.status))
        .map(inv => {
          const invPhone = normalizePhone(inv.customer?.phone);
          const matchingConv = conversations.find(c =>
            (inv.conversation_id && c.id === inv.conversation_id) ||
            (invPhone && normalizePhone(c.customer_phone) === invPhone)
          );

          const isPickup =
            (inv.fulfilment_type || '').toLowerCase() === 'pickup' ||
            (inv.delivery_address || '').trim().toUpperCase() === 'PICKUP';
          const deliveryMode = isPickup ? 'PICKUP' : 'DELIVERY';
          const deliveryType = isPickup ? 'pickup' : 'delivery';
          const state = mapToState(inv.status, deliveryMode);

          const rawItems = (inv.items || []).filter(
            it => (it.description || '').trim().toLowerCase() !== 'delivery fee'
          );
          const deliveryFeeItem = (inv.items || []).find(
            it => (it.description || '').trim().toLowerCase() === 'delivery fee'
          );
          const items = rawItems.map(it => [
            it.description || it.product_name || 'Item',
            it.quantity || 1,
            it.unit_price || it.price || (it.total_price ? it.total_price / (it.quantity || 1) : 0)
          ]);

          const total = inv.total_amount || inv.amount || 0;
          const itemsSubtotal = items.reduce((sum, item) => sum + item[1] * item[2], 0);
          const fee = inv.delivery_fee_calculated ?? deliveryFeeItem?.total_price ?? (total > itemsSubtotal ? total - itemsSubtotal : 0);

          return {
            id: inv.id,
            conversationId: matchingConv?.id || inv.conversation_id || null,
            displayId: inv.reference || `KAS-${inv.id}`,
            name: inv.customer?.name || matchingConv?.customer_name || 'Customer',
            phone: inv.customer?.phone || matchingConv?.customer_phone || 'No phone',
            platform: matchingConv?.platform || 'whatsapp',
            delivery_type: deliveryType,
            state: state,
            backend_status: inv.status,
            delivery_address: isPickup ? 'PICKUP' : (inv.delivery_address || matchingConv?.delivery_address || ''),
            google_maps_link: inv.google_maps_link || (inv.customer_latitude && inv.customer_longitude ? `https://maps.google.com/?q=${inv.customer_latitude},${inv.customer_longitude}` : null),
            items: items.length > 0 ? items : [['Order items', 1, total]],
            fee: isPickup ? 0 : fee,
            total_amount: total,
            rider: inv.rider_name ? {
              n: inv.rider_name,
              p: inv.rider_phone || ''
            } : null,
            rider_dispatched_at: inv.rider_dispatched_at || null,
            note: matchingConv?.detailed_summary || matchingConv?.vendor_instructions || '',
            created_at: inv.created_at,
            updated_at: inv.delivery_timestamp || inv.created_at
          };
        });

      setOrders(normalizedOrders);
    } catch (err) {
      console.error('Failed to fetch fulfilment orders:', err);
      addToast('Failed to load orders', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // ─── Status Advancement Handler (Updates Invoice directly + dispatches notifications) ───
  const advanceOrder = async (order, nextState, backendStatus, message, riderData = null) => {
    setUpdating(true);
    setOrders(prev =>
      prev.map(o => {
        if (o.id === order.id) {
          return {
            ...o,
            state: nextState,
            backend_status: backendStatus,
            rider: riderData ? { n: riderData.rider_name, p: riderData.rider_phone } : o.rider
          };
        }
        return o;
      })
    );

    showWaToast(order.name, message);

    try {
      const payload = { status: backendStatus };
      if (riderData) {
        if (riderData.rider_id) payload.rider_id = riderData.rider_id;
        payload.rider_name = riderData.rider_name;
        payload.rider_phone = riderData.rider_phone;
      }
      await api.patch(`/api/invoices/${order.id}`, payload);
    } catch (err) {
      console.error('Failed to update order status on server:', err);
      addToast('Could not sync update with server. Please refresh.', 'error');
      fetchOrders();
    } finally {
      setUpdating(false);
    }
  };

  // ─── Next Action Definition ─────────────────────────────────────────────────
  const getNextAction = (order) => {
    if (order.delivery_type === 'delivery') {
      if (order.state === 'paid') {
        return {
          label: 'Mark as packed',
          run: () => advanceOrder(
            order,
            'packed',
            'Packed',
            'Your order is confirmed and being prepared for delivery.'
          )
        };
      }
      if (order.state === 'packed') {
        return {
          label: order.rider ? 'Dispatch rider' : 'Assign rider',
          run: () => {
            setRiderModalOrder(order);
            const defaultSaved = savedRiders.find(r => r.is_default) || savedRiders[0] || null;
            if (order.rider) {
              setSelectedRiderId(null);
              setRiderName(order.rider.n || '');
              setRiderPhone(order.rider.p || '');
            } else if (defaultSaved) {
              setSelectedRiderId(defaultSaved.id);
              setRiderName(defaultSaved.name);
              setRiderPhone(defaultSaved.phone);
            } else {
              setSelectedRiderId(null);
              setRiderName('');
              setRiderPhone('');
            }
          }
        };
      }
      if (order.state === 'on_way') {
        return {
          label: 'Mark as delivered',
          run: () => advanceOrder(
            order,
            'delivered',
            'Delivered',
            'Your order has been delivered. Thank you!'
          )
        };
      }
    } else {
      // Pickup
      if (order.state === 'paid') {
        return {
          label: 'Mark as packed',
          run: () => advanceOrder(
            order,
            'packed',
            'Packed',
            'Your order is packed and set aside.'
          )
        };
      }
      if (order.state === 'packed') {
        return {
          label: 'Mark as ready for pickup',
          run: () => advanceOrder(
            order,
            'ready',
            'Ready for Pickup',
            `Your order is ready! Come collect at our store. Ref: ${order.displayId}`
          )
        };
      }
      if (order.state === 'ready') {
        return {
          label: 'Mark as picked up',
          run: () => advanceOrder(
            order,
            'collected',
            'Delivered',
            'Thanks for picking up your order!'
          )
        };
      }
    }
    return null;
  };

  // ─── Filter Logic ───────────────────────────────────────────────────────────
  const matchFilter = (order, f) => {
    if (f === 'all') return true;
    if (f === 'todo') return !isOrderDone(order);
    if (f === 'done') return isOrderDone(order);
    if (f === 'delivery') return order.delivery_type === 'delivery';
    if (f === 'pickup') return order.delivery_type === 'pickup';
    return true;
  };

  const applySearch = (list) => {
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase().trim();
    return list.filter(o =>
      o.name.toLowerCase().includes(q) ||
      o.phone.includes(q) ||
      o.displayId.toLowerCase().includes(q) ||
      o.items.some(i => i[0].toLowerCase().includes(q))
    );
  };

  const filteredDesktopOrders = applySearch(orders.filter(o => matchFilter(o, filter)));
  const filteredMobileOrders = applySearch(orders.filter(o => matchFilter(o, mobileFilter)));

  const todoCount = orders.filter(o => matchFilter(o, 'todo')).length;
  const allCount = orders.length;
  const deliveryCount = orders.filter(o => matchFilter(o, 'delivery')).length;
  const pickupCount = orders.filter(o => matchFilter(o, 'pickup')).length;
  const doneCount = orders.filter(o => matchFilter(o, 'done')).length;

  const selectedOrder = orders.find(o => o.id === selectedId) || null;

  // Handler for rider confirmation modal
  const handleConfirmRider = () => {
    if (!riderModalOrder) return;
    const name = riderName.trim() || 'Rider';
    const phone = riderPhone.trim() || '';

    advanceOrder(
      riderModalOrder,
      'on_way',
      'In Transit',
      `Your order is on the way! Rider: ${name}${phone ? ` (${phone})` : ''}.`,
      { rider_id: selectedRiderId, rider_name: name, rider_phone: phone }
    );
    setRiderModalOrder(null);
    setSelectedRiderId(null);
    setRiderName('');
    setRiderPhone('');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 text-[var(--text)]">
      {/* Top Bar */}
      <AppPageHeader
        title="Orders & Fulfilment"
        subtitle={
          todoCount > 0
            ? `${todoCount} order${todoCount > 1 ? 's' : ''} require action`
            : 'All orders fulfilled and caught up'
        }
        actions={
          <>
            <Link
              to="/settings?tab=logistics"
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-[var(--card)] border border-[var(--border)] hover:bg-[var(--surface-muted)] rounded-lg text-xs font-semibold text-[var(--text)] transition-colors no-underline shadow-[0_1px_2px_rgba(11,15,12,0.02)]"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  autoDispatchRiders ? 'bg-[var(--primary)]' : 'bg-[#D97706]'
                }`}
              />
              <span>{autoDispatchRiders ? 'Auto-dispatch riders ON' : 'Manual rider assignment'}</span>
              <SettingsIcon size={13} className="text-[var(--text-muted)]" />
            </Link>
            <PillButton variant="outline" onClick={fetchOrders}>
              <RotateCcw size={13} className={loading ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </PillButton>
          </>
        }
      />

      {/* DESKTOP VIEW */}
      <div className="hidden md:block relative bg-[var(--card)] rounded-xl border border-[var(--border)] shadow-[0_1px_2px_rgba(11,15,12,0.03)] overflow-hidden">
        {/* Desktop Header & Search */}
        <div className="p-4 sm:p-5 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">
              Active Pipeline
            </h2>
            <AppBadge tone="lime">{todoCount} TO DO</AppBadge>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={14} />
            <input
              type="text"
              placeholder="Search customer, order ID…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-[var(--surface-subtle)] border border-[var(--border)] rounded-lg text-xs font-medium text-[var(--text)] placeholder:text-[var(--text-muted)] focus:bg-[var(--card)] focus:border-[var(--primary)] outline-none transition-all"
            />
          </div>
        </div>

        {/* Desktop Filter Chips */}
        <div className="flex items-center gap-1.5 px-5 py-3 border-b border-[var(--border)] bg-[var(--surface-subtle)] overflow-x-auto">
          {[
            { key: 'todo', label: 'To do', count: todoCount },
            { key: 'delivery', label: 'Delivery', count: deliveryCount },
            { key: 'pickup', label: 'Pickup', count: pickupCount },
            { key: 'done', label: 'Done', count: doneCount },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 border ${
                filter === tab.key
                  ? 'bg-[var(--nav-active-bg)] text-[var(--nav-active-text)] border-[var(--nav-active-border)]'
                  : 'bg-[var(--card)] text-[var(--text-muted)] border-[var(--border)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)]'
              }`}
            >
              <span>{tab.label}</span>
              <span className="font-mono-labels text-[10px] opacity-80">({tab.count})</span>
            </button>
          ))}
        </div>

        {/* Desktop Table View */}
        <div className="overflow-x-auto min-h-[400px]">
          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3 text-[var(--text-muted)]">
              <div className="w-7 h-7 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin" />
              <p className="text-xs">Loading orders…</p>
            </div>
          ) : filteredDesktopOrders.length === 0 ? (
            <div className="py-24 text-center text-[var(--text-muted)]">
              <ShoppingBag size={34} className="mx-auto text-[var(--text-muted)] opacity-45 mb-2" />
              <p className="font-display font-semibold text-sm text-[var(--text)]">Nothing here right now</p>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                {searchQuery ? 'Try adjusting your search query.' : 'Orders will appear here as customers buy.'}
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface-subtle)]">
                  <AppTh>Customer</AppTh>
                  <AppTh>Order ID</AppTh>
                  <AppTh>Type</AppTh>
                  <AppTh>Items</AppTh>
                  <AppTh>Total</AppTh>
                  <AppTh>Destination</AppTh>
                  <AppTh>Phase</AppTh>
                  <AppTh align="right">Next action</AppTh>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filteredDesktopOrders.map((order) => {
                  const phase = getPhaseInfo(order);
                  const nextAction = getNextAction(order);
                  const isSelected = selectedId === order.id;

                  return (
                    <tr
                      key={order.id}
                      onClick={() => setSelectedId(order.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[var(--primary-soft)]/50'
                          : 'hover:bg-[var(--surface-subtle)]'
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[var(--text)]">{order.name}</div>
                        <div className="text-[11px] text-[var(--text-muted)] font-mono mt-0.5">{order.phone}</div>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-[var(--text-muted)]">
                        {order.displayId}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {order.delivery_type === 'delivery' ? (
                          <AppBadge tone="success">
                            <Truck size={11} className="mr-1 shrink-0" />
                            Delivery
                          </AppBadge>
                        ) : (
                          <AppBadge tone="warning">
                            <ShoppingBag size={11} className="mr-1 shrink-0" />
                            Pickup
                          </AppBadge>
                        )}
                      </td>

                      <td
                        className="py-3.5 px-4 max-w-[200px] truncate text-[var(--text)]"
                        title={order.items.map((i) => `${i[0]} ×${i[1]}`).join(', ')}
                      >
                        {order.items.map((i) => `${i[0]} ×${i[1]}`).join(', ')}
                      </td>

                      <td className="py-3.5 px-4 font-semibold text-[var(--text)] whitespace-nowrap tabular-nums">
                        {formatMoney(order.total_amount)}
                      </td>

                      <td
                        className="py-3.5 px-4 max-w-[150px] truncate text-[var(--text-muted)]"
                        title={getDestination(order)}
                      >
                        {getDestination(order)}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <AppBadge
                          tone={phase.cls === 'new' ? 'warning' : phase.cls === 'mid' ? 'info' : 'success'}
                          dot
                        >
                          {phase.label}
                        </AppBadge>
                      </td>

                      <td
                        className="py-3.5 px-4 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {nextAction ? (
                          <PillButton
                            size="sm"
                            variant="primary"
                            onClick={nextAction.run}
                            disabled={updating}
                          >
                            {nextAction.label}
                          </PillButton>
                        ) : (
                          <AppBadge tone="neutral">
                            Completed <Check size={11} weight="bold" className="ml-1 text-[var(--primary)]" />
                          </AppBadge>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Desktop Slide-Over Detail Panel */}
        <Offcanvas
          isOpen={Boolean(selectedOrder)}
          onClose={() => setSelectedId(null)}
          maxWidthClass="max-w-[430px]"
        >
          {selectedOrder && (
            <div className="flex-1 overflow-y-auto p-6 space-y-5 custom-scrollbar">
              <div className="flex items-start justify-between pb-4 border-b border-[var(--border)]">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[var(--text)] tracking-[-0.02em]">
                    {selectedOrder.name}
                  </h2>
                  <p className="text-xs font-mono text-[var(--text-muted)] mt-0.5">
                    {selectedOrder.displayId} · {selectedOrder.phone}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {selectedOrder.delivery_type === 'delivery' ? (
                    <AppBadge tone="success">Delivery</AppBadge>
                  ) : (
                    <AppBadge tone="warning">Pickup</AppBadge>
                  )}
                  <button
                    onClick={() => setSelectedId(null)}
                    className="w-8 h-8 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--text-muted)] hover:text-[var(--text)] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {!isOrderDone(selectedOrder) && (
                <div className="p-3.5 bg-[var(--primary-soft)] border border-[var(--primary-soft-border)] rounded-lg text-xs text-[var(--text)] flex items-start gap-2.5">
                  <Clock size={15} className="shrink-0 mt-0.5 text-[var(--primary)]" />
                  <div className="leading-relaxed">
                    <span className="font-bold mr-1.5">Now:</span>
                    <span>{getNowText(selectedOrder)}</span>
                  </div>
                </div>
              )}

              <div>
                <AppSectionLabel className="block mb-2.5">Pathway Progress</AppSectionLabel>
                <div className="relative flex justify-between items-center py-2">
                  <div className="absolute top-1/2 -translate-y-1/2 left-4 right-4 h-0.5 bg-[var(--border)] z-0" />
                  {(STEPS[selectedOrder.delivery_type] || STEPS.delivery).map((step, idx) => {
                    const currentIdx = getStepIndex(selectedOrder);
                    const isDone = idx < currentIdx;
                    const isCurrent = idx === currentIdx;

                    return (
                      <div key={step.key} className="relative z-10 flex flex-col items-center">
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
                            isDone
                              ? 'bg-[var(--primary)] text-[var(--on-primary)]'
                              : isCurrent
                                ? 'bg-[var(--card)] border-2 border-[var(--primary)] text-[var(--primary)] ring-4 ring-[var(--primary)]/15'
                                : 'bg-[var(--surface-muted)] text-[var(--text-muted)] border border-[var(--border)]'
                          }`}
                        >
                          {isDone ? (
                            <Check size={11} weight="bold" />
                          ) : isCurrent ? (
                            <span className="w-2 h-2 rounded-full bg-[var(--primary)]" />
                          ) : (
                            idx + 1
                          )}
                        </div>
                        <span
                          className={`text-[10px] mt-1.5 whitespace-nowrap ${
                            isCurrent || isDone ? 'font-semibold text-[var(--text)]' : 'text-[var(--text-muted)]'
                          }`}
                        >
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {(() => {
                const action = getNextAction(selectedOrder);
                return (
                  <div>
                    {action ? (
                      <PillButton
                        variant="primary"
                        size="lg"
                        onClick={action.run}
                        disabled={updating}
                        className="w-full"
                      >
                        {action.label}
                      </PillButton>
                    ) : (
                      <div className="w-full py-2.5 bg-[var(--surface-muted)] text-[var(--text-muted)] border border-[var(--border)] rounded-lg font-semibold text-xs flex items-center justify-center gap-1.5">
                        Order complete <Check size={13} weight="bold" className="text-[var(--primary)]" />
                      </div>
                    )}
                    {action && (
                      <p className="text-center text-[11px] text-[var(--text-muted)] mt-1.5">
                        This sends a WhatsApp update to {selectedOrder.name.split(' ')[0]}.
                      </p>
                    )}
                  </div>
                );
              })()}

              <div className="pt-4 border-t border-[var(--border)] space-y-2">
                <AppSectionLabel className="block">Order Items</AppSectionLabel>
                <div className="space-y-1.5 divide-y divide-[var(--border)] text-xs">
                  {selectedOrder.items.map((item, i) => (
                    <div key={i} className="pt-1.5 first:pt-0 flex items-center justify-between">
                      <span className="font-medium text-[var(--text)]">
                        {item[0]} <span className="text-[var(--text-muted)]">×{item[1]}</span>
                      </span>
                      <span className="font-semibold text-[var(--text)] tabular-nums">
                        {formatMoney(item[1] * item[2])}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-[var(--border)] space-y-1 text-xs">
                  <div className="flex justify-between text-[var(--text-muted)]">
                    <span>Delivery fee</span>
                    <span className="tabular-nums">{selectedOrder.fee ? formatMoney(selectedOrder.fee) : '—'}</span>
                  </div>
                  <div className="flex justify-between font-bold text-sm text-[var(--text)] pt-1 tabular-nums">
                    <span>Total paid</span>
                    <span>{formatMoney(selectedOrder.total_amount)}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--border)] space-y-2">
                <AppSectionLabel className="block">
                  {selectedOrder.delivery_type === 'delivery' ? 'Deliver to' : 'Pickup at'}
                </AppSectionLabel>
                <div className="text-xs text-[var(--text)] leading-relaxed bg-[var(--surface-subtle)] p-3.5 rounded-lg border border-[var(--border)] space-y-1.5">
                  <div>{getDestination(selectedOrder)}</div>
                  {selectedOrder.delivery_type === 'delivery' && selectedOrder.google_maps_link && (
                    <a
                      href={selectedOrder.google_maps_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--primary)] hover:underline"
                    >
                      <MapPin size={12} /> Open customer map pin <ExternalLink size={11} />
                    </a>
                  )}
                </div>

                {selectedOrder.delivery_type === 'delivery' && (
                  <div className="pt-1">
                    <AppSectionLabel className="block mb-1.5">Assigned Rider</AppSectionLabel>
                    {selectedOrder.rider ? (
                      <div className="flex items-center justify-between text-xs bg-[var(--surface-subtle)] p-3.5 rounded-lg border border-[var(--border)]">
                        <div className="flex items-center gap-2.5">
                          <Bike size={16} className="text-[var(--primary)]" />
                          <div>
                            <p className="font-semibold text-[var(--text)]">{selectedOrder.rider.n}</p>
                            <p className="text-[var(--text-muted)] font-mono">{selectedOrder.rider.p}</p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-[var(--text-muted)]">Not assigned yet. Use “Assign rider” button.</p>
                    )}
                  </div>
                )}
              </div>

              {selectedOrder.note && (
                <div className="pt-4 border-t border-[var(--border)] space-y-1.5">
                  <AppSectionLabel className="block">Customer Note / Context</AppSectionLabel>
                  <div className="p-3.5 bg-[var(--badge-warning-bg)] border border-[#F6D59B]/50 rounded-lg text-xs text-[var(--badge-warning-text)] leading-relaxed font-medium">
                    “{formatTwoSentenceSummary(selectedOrder.note)}”
                  </div>
                </div>
              )}
            </div>
          )}
        </Offcanvas>
      </div>

      {/* MOBILE VIEW */}
      <div className="block md:hidden">
        <div className={`space-y-3 ${mobileFlowOpen ? 'hidden' : 'block'}`}>
          <div className="flex items-center gap-1.5 bg-[var(--card)] p-1 rounded-xl border border-[var(--border)] overflow-x-auto">
            {[
              { key: 'todo', label: 'To do', count: todoCount },
              { key: 'delivery', label: 'Delivery', count: deliveryCount },
              { key: 'pickup', label: 'Pickup', count: pickupCount },
              { key: 'done', label: 'Done', count: doneCount },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setMobileFilter(tab.key)}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all text-center cursor-pointer whitespace-nowrap ${
                  mobileFilter === tab.key
                    ? 'bg-[var(--nav-active-bg)] text-[var(--nav-active-text)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {tab.label} <span className="text-[10px] opacity-80">({tab.count})</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setMobileViewMode('cards')}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                mobileViewMode === 'cards'
                  ? 'bg-[var(--primary-soft)] border-[var(--primary)] text-[var(--primary)]'
                  : 'bg-[var(--card)] border-[var(--border)] text-[var(--text-muted)]'
              }`}
            >
              <LayoutGrid size={13} />
              Cards
            </button>
            <button
              onClick={() => setMobileViewMode('list')}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                mobileViewMode === 'list'
                  ? 'bg-[var(--primary-soft)] border-[var(--primary)] text-[var(--primary)]'
                  : 'bg-[var(--card)] border-[var(--border)] text-[var(--text-muted)]'
              }`}
            >
              <List size={13} />
              List
            </button>
          </div>

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-2 text-[var(--text-muted)]">
              <div className="w-7 h-7 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin" />
              <p className="text-xs">Loading orders…</p>
            </div>
          ) : filteredMobileOrders.length === 0 ? (
            <div className="py-16 text-center bg-[var(--card)] rounded-xl border border-[var(--border)] text-[var(--text-muted)]">
              <ShoppingBag size={32} className="mx-auto text-[var(--text-muted)] opacity-45 mb-2" />
              <p className="font-semibold text-xs text-[var(--text)]">Nothing here right now</p>
            </div>
          ) : mobileViewMode === 'list' ? (
            <div className="space-y-2">
              {filteredMobileOrders.map((order) => {
                const phase = getPhaseInfo(order);
                return (
                  <div
                    key={order.id}
                    onClick={() => {
                      setSelectedId(order.id);
                      setMobileFlowOpen(true);
                    }}
                    className="bg-[var(--card)] rounded-xl border border-[var(--border)] p-3.5 flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-sm text-[var(--text)] truncate">
                          {order.name}
                        </span>
                        {order.delivery_type === 'delivery' ? (
                          <Truck size={12} className="text-[var(--text-muted)] shrink-0" />
                        ) : (
                          <ShoppingBag size={12} className="text-[var(--text-muted)] shrink-0" />
                        )}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] truncate mt-0.5 font-mono">
                        {order.displayId} · {order.phone}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                        {order.items.map((i) => `${i[0]} ×${i[1]}`).join(', ')}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-semibold text-sm text-[var(--text)] tabular-nums">
                        {formatMoney(order.total_amount)}
                      </div>
                      <div className="text-[10px] font-semibold mt-0.5 text-[var(--primary)]">
                        {phase.label}
                      </div>
                    </div>

                    <ChevronRight size={15} className="text-[var(--text-muted)] shrink-0" />
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredMobileOrders.map((order) => {
                const phase = getPhaseInfo(order);
                const nextAction = getNextAction(order);

                return (
                  <div
                    key={order.id}
                    onClick={() => {
                      setSelectedId(order.id);
                      setMobileFlowOpen(true);
                    }}
                    className="bg-[var(--card)] rounded-xl border border-[var(--border)] p-4 space-y-3 cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display font-semibold text-sm text-[var(--text)]">
                          {order.name}
                        </h3>
                        <p className="text-xs text-[var(--text-muted)] font-mono mt-0.5">
                          {order.displayId} · {order.phone}
                        </p>
                      </div>
                      {order.delivery_type === 'delivery' ? (
                        <AppBadge tone="success">Delivery</AppBadge>
                      ) : (
                        <AppBadge tone="warning">Pickup</AppBadge>
                      )}
                    </div>

                    <div>
                      <AppBadge
                        tone={phase.cls === 'new' ? 'warning' : phase.cls === 'mid' ? 'info' : 'success'}
                        dot
                      >
                        {phase.label}
                      </AppBadge>
                    </div>

                    <div className="text-xs text-[var(--text-muted)] pt-2 border-t border-[var(--border)] flex items-center justify-between">
                      <span className="truncate max-w-[200px]">
                        {order.items.map((i) => `${i[0]} ×${i[1]}`).join(', ')}
                      </span>
                      <span className="font-semibold text-sm text-[var(--text)] tabular-nums">
                        {formatMoney(order.total_amount)}
                      </span>
                    </div>

                    <div onClick={(e) => e.stopPropagation()}>
                      {nextAction ? (
                        <PillButton
                          variant="primary"
                          onClick={nextAction.run}
                          disabled={updating}
                          className="w-full"
                        >
                          {nextAction.label}
                        </PillButton>
                      ) : (
                        <div className="w-full py-2 bg-[var(--surface-muted)] text-[var(--text-muted)] rounded-lg font-semibold text-xs flex items-center justify-center gap-1">
                          Completed <Check size={12} weight="bold" />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Full Flow Sub-Screen (Mobile) */}
        {mobileFlowOpen && selectedOrder && (
          <div className="bg-[var(--card)] rounded-xl border border-[var(--border)] overflow-hidden space-y-4">
            <div className="p-4 border-b border-[var(--border)] flex items-center gap-3">
              <button
                onClick={() => setMobileFlowOpen(false)}
                className="w-8 h-8 rounded-lg bg-[var(--surface-muted)] flex items-center justify-center text-[var(--text)] cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <div className="min-w-0 flex-1">
                <h2 className="font-display font-semibold text-base text-[var(--text)] truncate">
                  {selectedOrder.name}
                </h2>
                <p className="text-xs font-mono text-[var(--text-muted)]">
                  {selectedOrder.displayId} · {selectedOrder.phone}
                </p>
              </div>
              <AppBadge tone={selectedOrder.delivery_type === 'delivery' ? 'success' : 'warning'}>
                {selectedOrder.delivery_type === 'delivery' ? 'Delivery' : 'Pickup'}
              </AppBadge>
            </div>

            <div className="p-4 space-y-5">
              {!isOrderDone(selectedOrder) && (
                <div className="p-3.5 bg-[var(--primary-soft)] border border-[var(--primary-soft-border)] rounded-lg text-xs text-[var(--text)] flex items-start gap-2.5">
                  <Clock size={15} className="shrink-0 mt-0.5 text-[var(--primary)]" />
                  <div className="leading-relaxed">
                    <span className="font-bold mr-1.5">Now:</span>
                    <span>{getNowText(selectedOrder)}</span>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <AppSectionLabel className="block">Pathway Progress</AppSectionLabel>
                <div className="relative pl-7 space-y-4">
                  <div className="absolute left-2.5 top-2 bottom-2 w-0.5 bg-[var(--border)]" />
                  {(STEPS[selectedOrder.delivery_type] || STEPS.delivery).map((step, idx) => {
                    const currentIdx = getStepIndex(selectedOrder);
                    const isDone = idx < currentIdx;
                    const isCurrent = idx === currentIdx;

                    let sub = step.sub;
                    if (step.key === 'on_way' && selectedOrder.rider) {
                      sub = `Rider: ${selectedOrder.rider.n} · ${selectedOrder.rider.p}`;
                    }

                    return (
                      <div key={step.key} className="relative">
                        <div
                          className={`absolute -left-7 top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                            isDone
                              ? 'bg-[var(--primary)] text-[var(--on-primary)]'
                              : isCurrent
                                ? 'bg-[var(--card)] border-2 border-[var(--primary)] text-[var(--primary)]'
                                : 'bg-[var(--surface-muted)] text-[var(--text-muted)]'
                          }`}
                        >
                          {isDone ? <Check size={10} weight="bold" /> : isCurrent ? '•' : ''}
                        </div>
                        <div>
                          <p
                            className={`text-xs font-semibold ${
                              isCurrent || isDone ? 'text-[var(--text)]' : 'text-[var(--text-muted)]'
                            }`}
                          >
                            {step.label}
                          </p>
                          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{sub}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="p-3.5 bg-[var(--surface-subtle)] rounded-lg border border-[var(--border)] space-y-2 text-xs">
                <AppSectionLabel className="block">Purchased Items</AppSectionLabel>
                <div className="space-y-1.5 divide-y divide-[var(--border)]">
                  {selectedOrder.items.map((item, i) => (
                    <div key={i} className="pt-1.5 first:pt-0 flex justify-between">
                      <span className="font-medium text-[var(--text)]">
                        {item[0]} <span className="text-[var(--text-muted)]">×{item[1]}</span>
                      </span>
                      <span className="font-semibold text-[var(--text)] tabular-nums">
                        {formatMoney(item[1] * item[2])}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-[var(--border)] flex justify-between font-bold text-sm text-[var(--text)] tabular-nums">
                  <span>Total</span>
                  <span>{formatMoney(selectedOrder.total_amount)}</span>
                </div>
              </div>

              <div className="p-3.5 bg-[var(--surface-subtle)] rounded-lg border border-[var(--border)] space-y-1 text-xs">
                <AppSectionLabel className="block">
                  {selectedOrder.delivery_type === 'delivery' ? 'Deliver to' : 'Pickup at'}
                </AppSectionLabel>
                <p className="text-[var(--text)] font-medium">{getDestination(selectedOrder)}</p>
              </div>

              {selectedOrder.note && (
                <div className="p-3.5 bg-[var(--badge-warning-bg)] border border-[#F6D59B]/50 rounded-lg text-xs text-[var(--badge-warning-text)] space-y-1">
                  <AppSectionLabel className="block text-[var(--badge-warning-text)]">
                    Customer Context
                  </AppSectionLabel>
                  <p className="leading-relaxed font-medium">
                    “{formatTwoSentenceSummary(selectedOrder.note)}”
                  </p>
                </div>
              )}

              {(() => {
                const action = getNextAction(selectedOrder);
                return (
                  <div className="pt-1">
                    {action ? (
                      <PillButton
                        variant="primary"
                        size="lg"
                        onClick={action.run}
                        disabled={updating}
                        className="w-full"
                      >
                        {action.label}
                      </PillButton>
                    ) : (
                      <div className="w-full py-2.5 bg-[var(--surface-muted)] text-[var(--text-muted)] rounded-lg font-semibold text-xs flex items-center justify-center gap-1.5">
                        Order complete <Check size={14} weight="bold" />
                      </div>
                    )}
                    {action && (
                      <p className="text-center text-[11px] text-[var(--text-muted)] mt-1.5">
                        This sends a WhatsApp update to {selectedOrder.name.split(' ')[0]}.
                      </p>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        )}
      </div>

      {/* ASSIGN & DISPATCH RIDER MODAL */}
      {riderModalOrder && (
        <div
          className="kasi-portal fixed inset-0 z-50 bg-[#0B0F0C]/55 backdrop-blur-[2px] flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => e.target === e.currentTarget && setRiderModalOrder(null)}
        >
          <div className="bg-[var(--card)] text-[var(--text)] rounded-xl shadow-[0_20px_50px_rgba(11,15,12,0.22)] w-full max-w-md border border-[var(--border)] overflow-hidden">
            <div className="flex items-start justify-between px-5 py-4 border-b border-[var(--border)]">
              <div>
                <AppSectionLabel className="block">Delivery dispatch</AppSectionLabel>
                <h2 className="font-display text-base font-semibold text-[var(--text)] mt-0.5">
                  Assign &amp; dispatch rider
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">
                  Kasi WhatsApps the rider the pickup pin + customer drop-off pin, and notifies {riderModalOrder.name.split(' ')[0]}.
                </p>
              </div>
              <button
                onClick={() => setRiderModalOrder(null)}
                className="w-8 h-8 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--text-muted)] hover:text-[var(--text)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {savedRiders.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <AppSectionLabel>Saved riders (1-click select)</AppSectionLabel>
                    <Link
                      to="/settings?tab=logistics"
                      className="text-[11px] font-semibold text-[var(--primary)] hover:underline"
                    >
                      Manage riders
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 gap-2 max-h-36 overflow-y-auto">
                    {savedRiders.map((r) => {
                      const active = selectedRiderId === r.id;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => {
                            setSelectedRiderId(r.id);
                            setRiderName(r.name);
                            setRiderPhone(r.phone);
                          }}
                          className={`w-full px-3.5 py-2.5 rounded-lg border text-left flex items-center justify-between transition-all cursor-pointer ${
                            active
                              ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--text)]'
                              : 'border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <Bike size={15} className="text-[var(--primary)] shrink-0" />
                            <div>
                              <p className="text-xs font-semibold text-[var(--text)]">{r.name}</p>
                              <p className="text-[11px] font-mono text-[var(--text-muted)]">{r.phone}</p>
                            </div>
                          </div>
                          {active && <Check size={14} className="text-[var(--primary)]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <AppSectionLabel as="label" className="block mb-1.5">
                    Rider&apos;s name
                  </AppSectionLabel>
                  <input
                    type="text"
                    placeholder="e.g. Musa or Samuel"
                    value={riderName}
                    onChange={(e) => {
                      setSelectedRiderId(null);
                      setRiderName(e.target.value);
                    }}
                    autoFocus={savedRiders.length === 0}
                    className="w-full px-3.5 py-2.5 bg-[var(--card)] border border-[var(--border)] rounded-lg text-xs outline-none focus:border-[var(--primary)] transition-all text-[var(--text)]"
                  />
                </div>

                <div>
                  <AppSectionLabel as="label" className="block mb-1.5">
                    Rider&apos;s WhatsApp phone number
                  </AppSectionLabel>
                  <input
                    type="tel"
                    placeholder="e.g. 0803 000 0000"
                    value={riderPhone}
                    onChange={(e) => {
                      setSelectedRiderId(null);
                      setRiderPhone(e.target.value);
                    }}
                    className="w-full px-3.5 py-2.5 bg-[var(--card)] border border-[var(--border)] rounded-lg text-xs outline-none focus:border-[var(--primary)] transition-all text-[var(--text)]"
                  />
                </div>
              </div>
            </div>

            <div className="px-5 py-4 border-t border-[var(--border)] bg-[var(--surface-subtle)] flex justify-end gap-2.5">
              <PillButton variant="outline" onClick={() => setRiderModalOrder(null)}>
                Cancel
              </PillButton>
              <PillButton variant="primary" onClick={handleConfirmRider} disabled={updating}>
                <Truck size={14} />
                <span>Send order with rider</span>
              </PillButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
