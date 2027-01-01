import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  CheckCircle,
  MapPin,
  Phone,
  SquaresFour as Grid,
  ListBullets as List,
  MagnifyingGlass as Search,
  Copy,
  Check,
  ArrowsClockwise as RefreshCw,
  X,
} from '@phosphor-icons/react';
import { conversationAPI } from '../../../api/conversations';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { getAvatarInitials, getAvatarFirstLetter } from '../../../utils/formatters';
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

const Logistics = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState('board');
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [currentPage, setCurrentPage] = useState({ Paid: 1, 'In Transit': 1, Delivered: 1 });
  const [spreadsheetPage, setSpreadsheetPage] = useState(1);
  const [riderModalOpen, setRiderModalOpen] = useState(false);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [riderName, setRiderName] = useState('');
  const [riderPhone, setRiderPhone] = useState('');

  useEffect(() => {
    setCurrentPage({ Paid: 1, 'In Transit': 1, Delivered: 1 });
    setSpreadsheetPage(1);
  }, [searchTerm]);

  useEffect(() => {
    fetchConversations();
  }, []);

  const fetchConversations = async (silent = false) => {
    try {
      if (!silent) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }
      const res = await conversationAPI.getConversations();
      const logisticsStatuses = ['Paid', 'In Transit', 'Delivered'];
      const filtered = (res.data || []).filter(
        (c) => logisticsStatuses.includes(c.status) && (c.delivery_address || '').toUpperCase() !== 'PICKUP'
      );
      setConversations(filtered);
    } catch (err) {
      console.error('Failed to fetch logistics data:', err);
      addToast('Failed to load logistics records', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleStatusUpdate = async (conversationId, newStatus, riderInfo = null) => {
    if (newStatus === 'In Transit' && !riderInfo) {
      setRiderName('');
      setRiderPhone(user?.logistics_phone || '');
      setActiveConversationId(conversationId);
      setRiderModalOpen(true);
      return;
    }

    const originalConversations = [...conversations];
    setConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              status: newStatus,
              rider_name: riderInfo ? riderInfo.rider_name : c.rider_name,
              rider_phone: riderInfo ? riderInfo.rider_phone : c.rider_phone,
            }
          : c
      )
    );

    try {
      const payload = { status: newStatus };
      if (riderInfo) {
        payload.rider_name = riderInfo.rider_name;
        payload.rider_phone = riderInfo.rider_phone;
      }
      await conversationAPI.updateStatus(conversationId, payload);
      addToast(`Status updated to ${newStatus}`, 'success');
      await fetchConversations(true);
    } catch (err) {
      console.error('Failed to update status:', err);
      addToast('Failed to update logistics stage', 'error');
      setConversations(originalConversations);
    }
  };

  const handleCopyAddress = (text, id) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    addToast('Delivery address copied!', 'info');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopyLogisticsDetails = (item) => {
    const name = item.customer_name || 'Walk-in Customer';
    const phone = item.customer_phone || 'N/A';
    const address = item.delivery_address || 'Store Pickup';

    let text = `Customer Name: ${name}\nPhone Number: ${phone}\nDelivery Address: ${address}`;
    if (item.customer_latitude && item.customer_longitude) {
      text += `\nGoogle Maps: https://maps.google.com/?q=${item.customer_latitude},${item.customer_longitude}`;
    }
    navigator.clipboard.writeText(text);

    setCopiedId(`all-${item.id}`);
    addToast(`Copied details: ${name} | ${phone} | ${address}`, 'success');
    setTimeout(() => setCopiedId(null), 2500);
  };

  const searchedConversations = conversations.filter((c) => {
    const term = searchTerm.toLowerCase();
    return (
      (c.customer_name || '').toLowerCase().includes(term) ||
      (c.customer_phone || '').toLowerCase().includes(term) ||
      (c.invoice_reference || '').toLowerCase().includes(term) ||
      (c.delivery_address || '').toLowerCase().includes(term)
    );
  });

  const readyToPack = searchedConversations.filter((c) => c.status === 'Paid');
  const inTransit = searchedConversations.filter((c) => c.status === 'In Transit');
  const delivered = searchedConversations.filter((c) => c.status === 'Delivered');

  useEffect(() => {
    const paidPages = Math.ceil(readyToPack.length / 5) || 1;
    const transitPages = Math.ceil(inTransit.length / 5) || 1;
    const deliveredPages = Math.ceil(delivered.length / 5) || 1;

    setCurrentPage((prev) => {
      const next = { ...prev };
      let changed = false;
      if (prev['Paid'] > paidPages) {
        next['Paid'] = paidPages;
        changed = true;
      }
      if (prev['In Transit'] > transitPages) {
        next['In Transit'] = transitPages;
        changed = true;
      }
      if (prev['Delivered'] > deliveredPages) {
        next['Delivered'] = deliveredPages;
        changed = true;
      }
      return changed ? next : prev;
    });
  }, [readyToPack.length, inTransit.length, delivered.length]);

  const columns = [
    {
      title: 'Ready to Pack',
      statusValue: 'Paid',
      items: readyToPack,
      count: readyToPack.length,
      tone: 'warning',
      emptyText: 'No paid orders to pack',
      action: { label: 'Dispatch Order', nextStatus: 'In Transit', variant: 'primary' },
    },
    {
      title: 'In Transit',
      statusValue: 'In Transit',
      items: inTransit,
      count: inTransit.length,
      tone: 'info',
      emptyText: 'No packages currently in transit',
      action: { label: 'Mark Delivered', nextStatus: 'Delivered', variant: 'dark' },
    },
    {
      title: 'Delivered',
      statusValue: 'Delivered',
      items: delivered,
      count: delivered.length,
      tone: 'success',
      emptyText: 'No delivered shipments logged',
      action: null,
    },
  ];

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

  return (
    <div className="space-y-6">
      {/* Header — clean, no decorative Truck icon */}
      <AppPageHeader
        title="Logistics"
        subtitle="Control order stages, view dispatch lists, and trigger customer WhatsApp transit notifications."
        actions={
          <>
            <div className="relative w-full sm:w-60">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={14} />
              <input
                type="text"
                placeholder="Search ref, customer, or address..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-9 pl-8.5 pr-3 bg-[var(--card)] border border-[var(--border)] rounded-lg text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--primary)] transition-colors"
              />
            </div>

            <div className="inline-flex bg-[var(--card)] p-1 rounded-lg border border-[var(--border)]">
              <button
                onClick={() => setViewMode('board')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === 'board'
                    ? 'bg-[var(--nav-active-bg)] text-[var(--nav-active-text)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                <Grid size={13} />
                Board
              </button>
              <button
                onClick={() => setViewMode('spreadsheet')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === 'spreadsheet'
                    ? 'bg-[var(--nav-active-bg)] text-[var(--nav-active-text)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                <List size={13} />
                Ledger
              </button>
            </div>

            <PillButton
              variant="outline"
              size="sm"
              onClick={() => fetchConversations(true)}
              title="Refresh Order List"
            >
              <RefreshCw size={14} className={loading || refreshing ? 'animate-spin' : ''} />
            </PillButton>
          </>
        }
      />

      {viewMode === 'board' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {columns.map((col) => (
            <div key={col.title} className="flex flex-col space-y-3.5">
              {/* Column Header */}
              <div className="flex items-center justify-between bg-[var(--card)] px-4 py-3 rounded-xl border border-[var(--border)]">
                <AppSectionLabel className="text-[var(--text)]">{col.title}</AppSectionLabel>
                <AppBadge tone={col.tone}>{col.count}</AppBadge>
              </div>

              {/* Cards Container */}
              <div className="space-y-3 min-h-[320px]">
                {loading ? (
                  <AppCard className="p-4 animate-pulse space-y-3">
                    <div className="h-3.5 bg-[var(--surface-muted)] rounded w-1/3" />
                    <div className="h-3 bg-[var(--surface-muted)] rounded w-2/3" />
                    <div className="h-8 bg-[var(--surface-muted)] rounded-lg w-full" />
                  </AppCard>
                ) : col.items.length === 0 ? (
                  <div className="bg-[var(--surface-subtle)] rounded-xl py-12 text-center border border-dashed border-[var(--border)]">
                    <p className="text-xs text-[var(--text-muted)] font-medium">{col.emptyText}</p>
                  </div>
                ) : (
                  <>
                    {col.items
                      .slice((currentPage[col.statusValue] - 1) * 5, currentPage[col.statusValue] * 5)
                      .map((item) => (
                        <AppCard key={item.id} padded={false} hoverable className="p-4 space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div
                                className={`w-8 h-8 rounded-full ${getAvatarColor(
                                  item.customer_name
                                )} text-white flex items-center justify-center font-bold text-xs shrink-0`}
                              >
                                {getInitials(item.customer_name)}
                              </div>
                              <div className="min-w-0">
                                <p className="font-semibold text-[var(--text)] text-xs truncate">
                                  {item.customer_name || 'Walk-in Customer'}
                                </p>
                                <p className="text-[10px] text-[var(--text-muted)] font-mono mt-0.5 truncate">
                                  {item.invoice_reference ? `#${item.invoice_reference}` : 'No Invoice Ref'}
                                </p>
                              </div>
                            </div>
                            <span className="text-[11px] font-semibold text-[var(--text)] bg-[var(--surface-subtle)] px-2 py-0.5 rounded-md border border-[var(--border)] font-mono tabular-nums">
                              ₦{(item.agreed_price || 0).toLocaleString()}
                            </span>
                          </div>

                          <div className="space-y-1.5 text-xs text-[var(--text-muted)] pb-2.5 border-b border-[var(--border)]">
                            {item.customer_phone && (
                              <div className="flex items-center gap-1.5 text-[11px]">
                                <Phone size={12} />
                                <span className="font-mono font-semibold text-[var(--text-secondary)]">
                                  {item.customer_phone}
                                </span>
                              </div>
                            )}
                            <div className="flex items-start gap-1.5 text-[11px]">
                              <MapPin size={12} className="shrink-0 mt-0.5" />
                              <div className="flex-1 min-w-0">
                                <div className="leading-relaxed">
                                  {item.customer_latitude && item.customer_longitude ? (
                                    <a
                                      href={`https://maps.google.com/?q=${item.customer_latitude},${item.customer_longitude}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-[var(--primary)] hover:underline line-clamp-2"
                                    >
                                      {item.delivery_address || 'View on Map'}
                                    </a>
                                  ) : (
                                    <span className="line-clamp-2 text-[var(--text-secondary)]">
                                      {item.delivery_address || <span className="italic">Store Pickup</span>}
                                    </span>
                                  )}
                                  {item.delivery_distance_km && (
                                    <AppBadge tone="info" className="mt-1">
                                      {item.delivery_distance_km.toFixed(1)}km
                                    </AppBadge>
                                  )}
                                </div>
                                {item.delivery_address && (
                                  <button
                                    onClick={() => handleCopyAddress(item.delivery_address, item.id)}
                                    className="text-[10px] text-[var(--primary)] hover:underline font-semibold mt-1 inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    {copiedId === item.id ? <Check size={10} /> : <Copy size={10} />}
                                    {copiedId === item.id ? 'Copied' : 'Copy address'}
                                  </button>
                                )}
                              </div>
                            </div>
                            {item.rider_name && (
                              <div className="text-[11px] bg-[var(--badge-info-bg)] text-[var(--badge-info-text)] px-2.5 py-1 rounded-lg mt-1 font-medium truncate">
                                Rider: <strong>{item.rider_name}</strong>{' '}
                                {item.rider_phone ? `(${item.rider_phone})` : ''}
                              </div>
                            )}
                          </div>

                          <PillButton
                            variant="outline"
                            size="xs"
                            className="w-full"
                            onClick={() => handleCopyLogisticsDetails(item)}
                          >
                            {copiedId === `all-${item.id}` ? (
                              <>
                                <Check size={12} className="text-[var(--primary)]" />
                                <span>Details Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy size={12} />
                                <span>Copy Dispatch Details</span>
                              </>
                            )}
                          </PillButton>

                          {item.invoice_items && item.invoice_items.length > 0 && (
                            <div>
                              <AppSectionLabel className="block mb-1">Items</AppSectionLabel>
                              <div className="space-y-1 max-h-[70px] overflow-y-auto">
                                {item.invoice_items.map((it, idx) => (
                                  <div
                                    key={idx}
                                    className="flex justify-between items-center text-[11px] bg-[var(--surface-subtle)] px-2 py-1 rounded border border-[var(--border)]"
                                  >
                                    <span className="text-[var(--text)] truncate mr-2">{it.description}</span>
                                    <span className="text-[var(--text-muted)] shrink-0 font-mono font-semibold">
                                      ×{it.quantity}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {col.action && (
                            <PillButton
                              variant={col.action.variant}
                              size="sm"
                              className="w-full"
                              onClick={() => handleStatusUpdate(item.id, col.action.nextStatus)}
                            >
                              {col.action.label}
                            </PillButton>
                          )}

                          {col.title === 'Delivered' && (
                            <div className="flex items-center justify-center gap-1.5 py-1.5 bg-[var(--badge-success-bg)] text-[var(--badge-success-text)] rounded-lg text-xs font-semibold">
                              <CheckCircle size={13} /> Delivered &amp; Complete
                            </div>
                          )}
                        </AppCard>
                      ))}

                    {Math.ceil(col.items.length / 5) > 1 && (
                      <div className="flex items-center justify-between p-3 bg-[var(--card)] border border-[var(--border)] rounded-xl">
                        <PillButton
                          variant="outline"
                          size="xs"
                          disabled={currentPage[col.statusValue] === 1}
                          onClick={() =>
                            setCurrentPage((prev) => ({
                              ...prev,
                              [col.statusValue]: Math.max(prev[col.statusValue] - 1, 1),
                            }))
                          }
                        >
                          Prev
                        </PillButton>
                        <span className="text-[11px] text-[var(--text-muted)] font-mono">
                          {currentPage[col.statusValue]} of {Math.ceil(col.items.length / 5)}
                        </span>
                        <PillButton
                          variant="outline"
                          size="xs"
                          disabled={currentPage[col.statusValue] === Math.ceil(col.items.length / 5)}
                          onClick={() =>
                            setCurrentPage((prev) => ({
                              ...prev,
                              [col.statusValue]: Math.min(
                                prev[col.statusValue] + 1,
                                Math.ceil(col.items.length / 5)
                              ),
                            }))
                          }
                        >
                          Next
                        </PillButton>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* ── Spreadsheet Ledger View ──────────────────────────── */
        <>
          <AppTable>
            <AppThead>
              <tr>
                <AppTh>Invoice Ref</AppTh>
                <AppTh>Customer</AppTh>
                <AppTh>Phone</AppTh>
                <AppTh>Delivery Address</AppTh>
                <AppTh>Distance</AppTh>
                <AppTh>Ordered Items</AppTh>
                <AppTh align="right">Amount Paid</AppTh>
                <AppTh align="center">Logistics Stage</AppTh>
                <AppTh align="center">Quick Action</AppTh>
              </tr>
            </AppThead>
            <AppTbody>
              {loading ? (
                <tr>
                  <td colSpan="9" className="px-6 py-12 text-center text-[var(--text-muted)] animate-pulse font-medium">
                    Loading spreadsheet records...
                  </td>
                </tr>
              ) : searchedConversations.length === 0 ? (
                <tr>
                  <td colSpan="9" className="px-6 py-16 text-center">
                    <p className="font-semibold text-sm text-[var(--text)]">No logistics records found</p>
                    <p className="text-xs text-[var(--text-muted)] mt-1">
                      Try searching for other references or customers.
                    </p>
                  </td>
                </tr>
              ) : (
                searchedConversations.slice((spreadsheetPage - 1) * 15, spreadsheetPage * 15).map((item) => (
                  <tr key={item.id} className="hover:bg-[var(--surface-subtle)] transition-colors">
                    <td className="px-4 py-3.5 whitespace-nowrap font-mono font-semibold text-[var(--text)]">
                      {item.invoice_reference ? `#${item.invoice_reference}` : `CONV-${item.id}`}
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-7 h-7 rounded-full ${getAvatarColor(
                            item.customer_name
                          )} text-white flex items-center justify-center font-bold text-[10px] shrink-0`}
                        >
                          {getInitials(item.customer_name)}
                        </div>
                        <span className="font-semibold text-[var(--text)] text-xs">
                          {item.customer_name || 'Walk-in Customer'}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap font-mono text-[var(--text-muted)] text-xs">
                      {item.customer_phone || '—'}
                    </td>

                    <td className="px-4 py-3.5 text-xs text-[var(--text-secondary)] max-w-[200px]">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate">{item.delivery_address || 'Store Pickup'}</span>
                        {item.delivery_address && (
                          <button
                            onClick={() => handleCopyAddress(item.delivery_address, item.id)}
                            className="text-[var(--primary)] hover:underline cursor-pointer shrink-0"
                          >
                            {copiedId === item.id ? <Check size={11} /> : <Copy size={11} />}
                          </button>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap text-xs font-mono text-[var(--text-muted)]">
                      {item.delivery_distance_km ? `${item.delivery_distance_km.toFixed(1)}km` : '—'}
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex flex-col gap-1 max-w-[180px] max-h-[60px] overflow-y-auto">
                        {item.invoice_items && item.invoice_items.length > 0 ? (
                          item.invoice_items.map((it, idx) => (
                            <div
                              key={idx}
                              className="flex justify-between items-center text-[11px] bg-[var(--surface-subtle)] px-2 py-0.5 rounded border border-[var(--border)]"
                            >
                              <span className="text-[var(--text)] truncate mr-2">{it.description}</span>
                              <span className="text-[var(--text-muted)] shrink-0 font-mono">×{it.quantity}</span>
                            </div>
                          ))
                        ) : (
                          <span className="text-[11px] text-[var(--text-muted)] italic">No items details</span>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap text-right font-mono font-semibold text-[var(--text)] tabular-nums">
                      ₦{(item.agreed_price || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap text-center">
                      <select
                        value={item.status}
                        onChange={(e) => handleStatusUpdate(item.id, e.target.value)}
                        className="text-[11px] font-semibold px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text)] outline-none cursor-pointer"
                      >
                        <option value="Paid">Ready to Pack</option>
                        <option value="In Transit">In Transit</option>
                        <option value="Delivered">Delivered</option>
                      </select>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap text-center">
                      {item.status === 'Paid' && (
                        <PillButton
                          variant="primary"
                          size="xs"
                          onClick={() => handleStatusUpdate(item.id, 'In Transit')}
                        >
                          Dispatch
                        </PillButton>
                      )}
                      {item.status === 'In Transit' && (
                        <PillButton
                          variant="dark"
                          size="xs"
                          onClick={() => handleStatusUpdate(item.id, 'Delivered')}
                        >
                          Complete
                        </PillButton>
                      )}
                      {item.status === 'Delivered' && <AppBadge tone="success">Complete</AppBadge>}
                    </td>
                  </tr>
                ))
              )}
            </AppTbody>
          </AppTable>

          {Math.ceil(searchedConversations.length / 15) > 1 && (
            <div className="flex items-center justify-between px-4 py-3 bg-[var(--card)] rounded-xl border border-[var(--border)]">
              <PillButton
                variant="outline"
                size="sm"
                disabled={spreadsheetPage === 1}
                onClick={() => setSpreadsheetPage((prev) => Math.max(prev - 1, 1))}
              >
                Previous
              </PillButton>
              <span className="text-xs text-[var(--text-muted)] font-mono">
                Page {spreadsheetPage} of {Math.ceil(searchedConversations.length / 15)}
              </span>
              <PillButton
                variant="outline"
                size="sm"
                disabled={spreadsheetPage === Math.ceil(searchedConversations.length / 15)}
                onClick={() =>
                  setSpreadsheetPage((prev) => Math.min(prev + 1, Math.ceil(searchedConversations.length / 15)))
                }
              >
                Next
              </PillButton>
            </div>
          )}
        </>
      )}

      {/* Rider Details Modal (Portalled, clean header without decorative Truck icon) */}
      {riderModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="kasi-portal fixed inset-0 z-[110] flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4">
            <div className="bg-[var(--card)] text-[var(--text)] border border-[var(--border)] rounded-xl w-full max-w-md shadow-[0_20px_50px_rgba(0,0,0,0.22)] overflow-hidden">
              <div className="px-6 py-4 border-b border-[var(--border)] flex items-center justify-between">
                <h3 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">
                  Add Rider Details
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setRiderModalOpen(false);
                    setActiveConversationId(null);
                  }}
                  className="w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] flex items-center justify-center cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  Enter the rider&apos;s details. These details will be included in the WhatsApp dispatch notification
                  sent to the customer.
                </p>

                <div>
                  <AppSectionLabel as="label" className="block mb-1.5">
                    Rider&apos;s Name
                  </AppSectionLabel>
                  <input
                    type="text"
                    placeholder="e.g. John Doe"
                    value={riderName}
                    onChange={(e) => setRiderName(e.target.value)}
                    className="w-full h-10 px-3.5 bg-[var(--surface-subtle)] border border-[var(--border)] rounded-lg text-xs text-[var(--text)] focus:bg-[var(--card)] focus:border-[var(--primary)] outline-none"
                    required
                  />
                </div>
                <div>
                  <AppSectionLabel as="label" className="block mb-1.5">
                    Rider&apos;s Phone Number
                  </AppSectionLabel>
                  <input
                    type="text"
                    placeholder="e.g. +234 812 345 6789"
                    value={riderPhone}
                    onChange={(e) => setRiderPhone(e.target.value)}
                    className="w-full h-10 px-3.5 bg-[var(--surface-subtle)] border border-[var(--border)] rounded-lg text-xs text-[var(--text)] focus:bg-[var(--card)] focus:border-[var(--primary)] outline-none"
                    required
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <PillButton
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setRiderModalOpen(false);
                      setActiveConversationId(null);
                    }}
                  >
                    Cancel
                  </PillButton>
                  <PillButton
                    type="button"
                    variant="primary"
                    onClick={() => {
                      handleStatusUpdate(activeConversationId, 'In Transit', {
                        rider_name: riderName.trim(),
                        rider_phone: riderPhone.trim(),
                      });
                      setRiderModalOpen(false);
                      setActiveConversationId(null);
                    }}
                  >
                    Dispatch Order
                  </PillButton>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default Logistics;
