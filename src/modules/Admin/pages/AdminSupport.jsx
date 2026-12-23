import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Headset,
  MagnifyingGlass as Search,
  PaperPlaneRight as Send,
  CheckCircle,
  Clock,
  EnvelopeSimple as Mail,
  User,
  DotsThree,
  CircleNotch as Loader2,
  ArrowsClockwise as RefreshCw,
  ChatCircleText,
  ArrowUpRight,
  BellRinging,
} from '@phosphor-icons/react';
import api from '../../../api/axios';
import { useToast } from '../../../context/ToastContext';

const STATUS_BADGES = {
  open: 'bg-[#FEF6E6] text-[#B45309]',
  pending: 'bg-[#E6F89C] text-[#0B0F0C]',
  resolved: 'bg-[#CCF4E8] text-[#0F5533]',
  closed: 'bg-[#F4F6F1] text-[#6B756D]',
};

const CATEGORY_LABELS = {
  bug: 'Bug Report',
  billing: 'Billing',
  integration: 'Integration',
  feature: 'Feature Request',
  contact: 'Contact Form',
  other: 'General',
  general: 'General',
};

const AdminSupport = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [tickets, setTickets] = useState([]);
  const [counts, setCounts] = useState({ all: 0, unread: 0, open: 0, pending: 0, resolved: 0, closed: 0 });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const [selectedId, setSelectedId] = useState(null);
  const [activeTicket, setActiveTicket] = useState(null);
  const [loadingThread, setLoadingThread] = useState(false);

  const [replyBody, setReplyBody] = useState('');
  const [sendEmailCopy, setSendEmailCopy] = useState(true);
  const [sendingReply, setSendingReply] = useState(false);
  const [runningReminders, setRunningReminders] = useState(false);

  const messagesEndRef = useRef(null);

  const fetchTickets = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const res = await api.get('/api/support/admin/tickets', {
        params: { status: statusFilter, q: searchTerm || undefined },
      });
      if (res.data?.status === 'success') {
        const list = res.data.data || [];
        setTickets(list);
        if (res.data.counts) setCounts(res.data.counts);

        const paramId = Number(searchParams.get('ticket'));
        if (paramId && !selectedId) {
          setSelectedId(paramId);
        } else if (!selectedId && list.length > 0) {
          setSelectedId(list[0].id);
        }
      }
    } catch (err) {
      if (!silent) {
        addToast(err.response?.data?.message || 'Failed to load support tickets', 'error');
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [statusFilter, searchTerm, searchParams, selectedId, addToast]);

  const fetchTicketThread = useCallback(async (ticketId) => {
    if (!ticketId) return;
    try {
      setLoadingThread(true);
      const res = await api.get(`/api/support/admin/tickets/${ticketId}`);
      if (res.data?.status === 'success') {
        setActiveTicket(res.data.data);
        setTickets((prev) =>
          prev.map((t) => (t.id === ticketId ? { ...t, unread_by_admin: false } : t))
        );
        setCounts((prev) => ({
          ...prev,
          unread: Math.max(0, (prev.unread || 0) - (tickets.find((t) => t.id === ticketId)?.unread_by_admin ? 1 : 0)),
        }));
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to load ticket conversation', 'error');
    } finally {
      setLoadingThread(false);
    }
  }, [addToast, tickets]);

  useEffect(() => {
    fetchTickets();
  }, [statusFilter, searchTerm]);

  useEffect(() => {
    const paramId = Number(searchParams.get('ticket'));
    if (paramId && paramId !== selectedId) {
      setSelectedId(paramId);
    }
  }, [searchParams]);

  useEffect(() => {
    if (selectedId) {
      fetchTicketThread(selectedId);
    }
  }, [selectedId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeTicket?.messages?.length]);

  const handleSelectTicket = (id) => {
    setSelectedId(id);
    setSearchParams({ ticket: String(id) });
  };

  const handleSendReply = async (nextStatus = 'pending') => {
    if (!activeTicket || !replyBody.trim()) return;
    try {
      setSendingReply(true);
      const res = await api.post(`/api/support/admin/tickets/${activeTicket.id}/reply`, {
        message: replyBody.trim(),
        status: nextStatus,
        send_email: sendEmailCopy,
      });
      if (res.data?.status === 'success') {
        setActiveTicket((prev) => ({
          ...prev,
          ...res.data.data,
          merchant: prev?.merchant,
        }));
        setReplyBody('');
        addToast(
          sendEmailCopy
            ? 'Reply sent in-app and delivered via email!'
            : 'Reply posted to merchant dashboard!',
          'success'
        );
        fetchTickets(true);
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to send reply', 'error');
    } finally {
      setSendingReply(false);
    }
  };

  const handleUpdateMeta = async (patch) => {
    if (!activeTicket) return;
    try {
      const res = await api.patch(`/api/support/admin/tickets/${activeTicket.id}`, patch);
      if (res.data?.status === 'success') {
        setActiveTicket((prev) => ({ ...prev, ...res.data.data, merchant: prev?.merchant }));
        fetchTickets(true);
        addToast('Ticket updated', 'success');
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update ticket', 'error');
    }
  };

  const handleRunRemindersNow = async () => {
    try {
      setRunningReminders(true);
      const res = await api.post('/api/kasisalienceadministration/run-reminders');
      const d = res.data?.data || {};
      addToast(
        `Reminder check complete — ${d.abandoned_reminders_sent || 0} abandoned setup & ${d.inactive_reminders_sent || 0} inactive user reminders sent.`,
        'success'
      );
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to trigger reminder check', 'error');
    } finally {
      setRunningReminders(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Monetra Editorial Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[30px] font-extrabold text-[#0B0F0C] tracking-tight">
            Support & Helpdesk
          </h1>
          <p className="text-sm text-[#6B756D] mt-1">
            Read merchant tickets and public contact inquiries, and reply directly to their dashboard & email.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B756D]" />
            <input
              type="text"
              placeholder="Search subject, business, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-white rounded-full text-sm text-[#0B0F0C] placeholder-[#8A948D] shadow-[0_4px_18px_rgba(11,15,12,0.04)] focus:outline-none focus:ring-2 focus:ring-[#1A7A4A]/20 transition-all"
            />
          </div>

          <button
            type="button"
            onClick={handleRunRemindersNow}
            disabled={runningReminders}
            title="Daily cron runs automatically via Celery Beat; click to run an immediate check"
            className="px-4 py-2.5 bg-white hover:bg-[#ECEFE8] text-[#0B0F0C] rounded-full text-xs font-extrabold shadow-[0_4px_18px_rgba(11,15,12,0.04)] flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 shrink-0"
          >
            {runningReminders ? <Loader2 size={15} className="animate-spin" /> : <BellRinging size={15} weight="bold" />}
            <span>Run Account Reminders</span>
          </button>

          <button
            type="button"
            onClick={() => fetchTickets()}
            className="w-10 h-10 bg-white hover:bg-[#ECEFE8] text-[#0B0F0C] rounded-full shadow-[0_4px_18px_rgba(11,15,12,0.04)] flex items-center justify-center transition-all cursor-pointer shrink-0"
            title="Refresh Inbox"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* Monetra Bento KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-[24px] p-5 shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-[#DBF361] text-[#0B0F0C] flex items-center justify-center">
                <Headset size={18} weight="bold" />
              </span>
              <span className="text-xs font-bold text-[#4E5851]">Unread Messages</span>
            </div>
            <DotsThree size={20} className="text-[#8A948D]" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-[#0B0F0C]">{counts.unread || 0}</span>
            <span className="text-[11px] font-bold text-[#1A7A4A] bg-[#CCF4E8]/70 px-2.5 py-0.5 rounded-full">
              Needs reply
            </span>
          </div>
        </div>

        <div className="bg-white rounded-[24px] p-5 shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-[#FEF6E6] text-[#B45309] flex items-center justify-center">
                <ChatCircleText size={18} weight="bold" />
              </span>
              <span className="text-xs font-bold text-[#4E5851]">Open Tickets</span>
            </div>
            <DotsThree size={20} className="text-[#8A948D]" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-[#0B0F0C]">{counts.open || 0}</span>
            <span className="text-[11px] font-bold text-[#6B756D]">Active queue</span>
          </div>
        </div>

        <div className="bg-white rounded-[24px] p-5 shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-[#E6F89C] text-[#0B0F0C] flex items-center justify-center">
                <Clock size={18} weight="bold" />
              </span>
              <span className="text-xs font-bold text-[#4E5851]">Awaiting User</span>
            </div>
            <DotsThree size={20} className="text-[#8A948D]" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-[#0B0F0C]">{counts.pending || 0}</span>
            <span className="text-[11px] font-bold text-[#6B756D]">Replied</span>
          </div>
        </div>

        <div className="bg-white rounded-[24px] p-5 shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center">
                <CheckCircle size={18} weight="bold" />
              </span>
              <span className="text-xs font-bold text-[#4E5851]">Resolved</span>
            </div>
            <DotsThree size={20} className="text-[#8A948D]" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-[#1A7A4A]">
              {(counts.resolved || 0) + (counts.closed || 0)}
            </span>
            <span className="text-[11px] font-bold text-[#6B756D]">Completed</span>
          </div>
        </div>
      </div>

      {/* Two-Column Monetra Helpdesk Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT PANE: Ticket List */}
        <div className="lg:col-span-5 bg-white rounded-[28px] p-5 shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col max-h-[740px]">
          <div className="flex flex-wrap items-center gap-1.5 pb-4 border-b border-[#F4F6F1]">
            {[
              { id: 'all', label: `All (${counts.all || 0})` },
              { id: 'unread', label: `Unread (${counts.unread || 0})` },
              { id: 'open', label: 'Open' },
              { id: 'pending', label: 'Replied' },
              { id: 'resolved', label: 'Resolved' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-[#0B0F0C] text-[#DBF361]'
                    : 'bg-[#F4F6F1]/70 text-[#6B756D] hover:text-[#0B0F0C]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#F4F6F1] mt-2 pr-1">
            {loading ? (
              <div className="py-16 flex justify-center">
                <Loader2 className="w-7 h-7 animate-spin text-[#1A7A4A]" />
              </div>
            ) : tickets.length === 0 ? (
              <div className="py-16 text-center px-4">
                <div className="w-12 h-12 rounded-full bg-[#F4F6F1] text-[#6B756D] flex items-center justify-center mx-auto mb-3">
                  <Headset size={22} />
                </div>
                <p className="text-sm font-bold text-[#0B0F0C]">No support messages here</p>
                <p className="text-xs text-[#6B756D] mt-1">
                  Tickets submitted from Help, Settings, or the public Contact page appear here automatically.
                </p>
              </div>
            ) : (
              tickets.map((t) => {
                const isSelected = selectedId === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleSelectTicket(t.id)}
                    className={`w-full text-left p-4 rounded-2xl transition-all my-1 cursor-pointer block ${
                      isSelected
                        ? 'bg-[#F4F6F1]'
                        : 'hover:bg-[#F4F6F1]/55'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {t.unread_by_admin && (
                          <span className="w-2.5 h-2.5 rounded-full bg-[#1A7A4A] shrink-0" />
                        )}
                        <span className="text-sm font-extrabold text-[#0B0F0C] truncate">
                          {t.business_name || t.name || t.email || `Ticket #${t.id}`}
                        </span>
                      </div>
                      <span
                        className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full shrink-0 ${
                          STATUS_BADGES[t.status] || STATUS_BADGES.open
                        }`}
                      >
                        {t.status}
                      </span>
                    </div>

                    <p className="text-xs font-bold text-[#2C352E] truncate mt-1">
                      #{t.id} · {t.subject}
                    </p>
                    <p className="text-xs text-[#6B756D] line-clamp-2 mt-1 leading-relaxed">
                      {t.last_message_sender === 'admin' ? 'You: ' : ''}
                      {t.last_message_preview || 'No preview'}
                    </p>

                    <div className="flex items-center justify-between gap-2 mt-2.5">
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white text-[#4E5851]">
                        {CATEGORY_LABELS[t.category] || t.category}
                      </span>
                      <span className="text-[10px] text-[#8A948D] font-medium">
                        {t.last_message_at ? new Date(t.last_message_at).toLocaleString() : ''}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT PANE: Active Conversation & Direct Reply Composer */}
        <div className="lg:col-span-7 bg-white rounded-[28px] shadow-[0_10px_32px_rgba(11,15,12,0.04)] overflow-hidden flex flex-col min-h-[640px] max-h-[740px]">
          {loadingThread ? (
            <div className="flex-1 flex items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-[#1A7A4A]" />
            </div>
          ) : !activeTicket ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
              <div className="w-14 h-14 rounded-full bg-[#F4F6F1] text-[#1A7A4A] flex items-center justify-center mb-3">
                <ChatCircleText size={26} weight="bold" />
              </div>
              <h3 className="text-base font-extrabold text-[#0B0F0C]">Select a conversation</h3>
              <p className="text-xs text-[#6B756D] mt-1 max-w-xs">
                Click any support ticket on the left to read the full thread and reply directly.
              </p>
            </div>
          ) : (
            <>
              {/* Thread Header */}
              <div className="p-5 sm:p-6 border-b border-[#F4F6F1] space-y-3 shrink-0">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#F4F6F1] text-[#0B0F0C]">
                        Ticket #{activeTicket.id}
                      </span>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#CCF4E8] text-[#0F5533]">
                        {CATEGORY_LABELS[activeTicket.category] || activeTicket.category}
                      </span>
                      {activeTicket.source === 'contact_form' && (
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#E6F89C] text-[#0B0F0C]">
                          Public Contact Form
                        </span>
                      )}
                    </div>
                    <h2 className="text-lg font-extrabold text-[#0B0F0C] mt-2 leading-snug">
                      {activeTicket.subject}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={activeTicket.status || 'open'}
                      onChange={(e) => handleUpdateMeta({ status: e.target.value })}
                      className="px-3.5 py-1.5 rounded-full bg-[#F4F6F1] text-xs font-extrabold text-[#0B0F0C] outline-none cursor-pointer"
                    >
                      <option value="open">Open</option>
                      <option value="pending">Pending User</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>

                    <select
                      value={activeTicket.priority || 'normal'}
                      onChange={(e) => handleUpdateMeta({ priority: e.target.value })}
                      className="px-3.5 py-1.5 rounded-full bg-[#F4F6F1] text-xs font-bold text-[#4E5851] outline-none cursor-pointer"
                    >
                      <option value="low">Low Priority</option>
                      <option value="normal">Normal</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                </div>

                {/* Sender / Merchant Context Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F4F6F1] px-4 py-2.5 rounded-2xl text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-full bg-[#0B0F0C] text-[#DBF361] font-extrabold flex items-center justify-center shrink-0">
                      {(activeTicket.business_name || activeTicket.name || activeTicket.email || 'U')
                        .charAt(0)
                        .toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="font-extrabold text-[#0B0F0C] truncate">
                        {activeTicket.business_name || activeTicket.name || 'Visitor'}
                      </p>
                      <p className="text-[11px] text-[#6B756D] truncate">
                        {activeTicket.email}
                        {activeTicket.phone ? ` · ${activeTicket.phone}` : ''}
                      </p>
                    </div>
                  </div>

                  {activeTicket.merchant ? (
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-white text-[11px] font-bold text-[#0B0F0C] capitalize">
                        {(activeTicket.merchant.subscription_tier || 'free_trial').replace('_', ' ')} ·{' '}
                        {activeTicket.merchant.business_type || 'product'}
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate('/kasisalienceadministration/users')}
                        className="px-3 py-1 rounded-full bg-white hover:bg-[#DBF361] text-[#0B0F0C] text-[11px] font-extrabold inline-flex items-center gap-1 transition-colors cursor-pointer"
                      >
                         Vendors <ArrowUpRight size={12} />
                      </button>
                    </div>
                  ) : (
                    <span className="text-[11px] font-semibold text-[#6B756D]">Guest / Non-registered visitor</span>
                  )}
                </div>
              </div>

              {/* Message Thread */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 bg-[#FAFBF8]">
                {(activeTicket.messages || []).map((msg) => {
                  const isAdmin = msg.sender_type === 'admin';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-center gap-2 mb-1 px-1">
                        <span className="text-[11px] font-bold text-[#4E5851]">
                          {isAdmin ? msg.sender_name || 'Kasi Support' : msg.sender_name || 'Merchant'}
                        </span>
                        <span className="text-[10px] text-[#8A948D]">
                          {msg.created_at ? new Date(msg.created_at).toLocaleString() : ''}
                        </span>
                      </div>
                      <div
                        className={`max-w-[85%] rounded-[22px] px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                          isAdmin
                            ? 'bg-[#0B0F0C] text-white rounded-br-md shadow-xs'
                            : 'bg-white text-[#0B0F0C] rounded-bl-md shadow-[0_4px_16px_rgba(11,15,12,0.04)]'
                        }`}
                      >
                        {msg.body}
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Direct Reply Composer */}
              <div className="p-4 sm:p-5 border-t border-[#F4F6F1] bg-white space-y-3 shrink-0">
                <textarea
                  value={replyBody}
                  onChange={(e) => setReplyBody(e.target.value)}
                  rows={3}
                  placeholder={`Reply directly to ${activeTicket.business_name || activeTicket.name || activeTicket.email}...`}
                  className="w-full px-4 py-3 rounded-2xl bg-[#F4F6F1] focus:bg-white focus:ring-2 focus:ring-[#1A7A4A]/20 outline-none text-sm text-[#0B0F0C] resize-none transition-all"
                />

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#4E5851] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={sendEmailCopy}
                      onChange={(e) => setSendEmailCopy(e.target.checked)}
                      className="w-4 h-4 rounded text-[#1A7A4A] focus:ring-[#1A7A4A]"
                    />
                    <Mail size={14} className="text-[#1A7A4A]" />
                    <span>Also email reply to {activeTicket.email || 'user'}</span>
                  </label>

                  <div className="flex items-center gap-2 justify-end">
                    <button
                      type="button"
                      disabled={sendingReply || !replyBody.trim()}
                      onClick={() => handleSendReply('resolved')}
                      className="px-4 py-2.5 rounded-full bg-[#F4F6F1] hover:bg-[#CCF4E8] text-[#0B0F0C] text-xs font-extrabold transition-all disabled:opacity-40 cursor-pointer"
                    >
                      Reply & Resolve
                    </button>
                    <button
                      type="button"
                      disabled={sendingReply || !replyBody.trim()}
                      onClick={() => handleSendReply('pending')}
                      className="px-5 py-2.5 rounded-full bg-[#DBF361] hover:brightness-95 text-[#0B0F0C] text-xs font-extrabold inline-flex items-center gap-1.5 transition-all disabled:opacity-40 cursor-pointer shadow-2xs"
                    >
                      {sendingReply ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Send size={14} weight="bold" />
                      )}
                      <span>Send Reply</span>
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminSupport;
