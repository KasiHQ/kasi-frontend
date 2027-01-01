import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  PaperPlaneRight as Send,
  Plus,
  CircleNotch as Loader2,
  CaretDown,
} from '@phosphor-icons/react';
import api from '../../../api/axios';
import { useToast } from '../../../context/ToastContext';
import {
  AppSectionLabel,
  AppCard,
  AppPageHeader,
  PillButton,
  AppBadge,
} from '../../../components/ui/AppUI';

const FAQS = [
  {
    question: 'How does Kasi receive and settle customer payments?',
    answer:
      'Connect your settlement bank account under Settings → Settlement & Payouts. When a customer orders or books a service, Kasi generates a Paystack checkout link that settles directly to your bank account.',
  },
  {
    question: 'How do I set up Services, Deposits, and Operating Hours?',
    answer:
      'Open Services to add each offering with duration, portfolio photos, negotiation floor, deposit rules, and intake questions. Click Operating Hours to set the days and hours Kasi can offer clients.',
  },
  {
    question: 'Can I take over a conversation from the AI agent?',
    answer:
      'Yes! Open Chats anytime to pause Kasi on a specific conversation, reply directly to the customer, or leave internal instructions for the AI.',
  },
  {
    question: 'How do I add my business logo to invoices and receipts?',
    answer:
      'Go to Settings → General and update your business profile details. Your branding automatically appears on generated invoices and payment receipts.',
  },
];

const getTicketTone = (status) => {
  if (status === 'pending') return 'success';
  if (status === 'open') return 'warning';
  return 'neutral';
};

const Help = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToast } = useToast();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [loadingThread, setLoadingThread] = useState(false);

  const [showNewForm, setShowNewForm] = useState(false);
  const [ticketType, setTicketType] = useState('general');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const openTicket = async (ticketId) => {
    try {
      setLoadingThread(true);
      setShowNewForm(false);
      const res = await api.get(`/api/support/tickets/${ticketId}`);
      if (res.data?.status === 'success') {
        setSelectedTicket(res.data.data);
        setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, unread_by_user: false } : t)));
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not load ticket', 'error');
    } finally {
      setLoadingThread(false);
    }
  };

  const fetchMyTickets = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/support/tickets');
      const list = res.data?.data || [];
      setTickets(list);

      const paramId = Number(searchParams.get('ticket'));
      if (paramId) {
        openTicket(paramId);
      } else if (list.length > 0 && !selectedTicket) {
        openTicket(list[0].id);
      }
    } catch (err) {
      console.error('Failed to fetch support tickets:', err);
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchMyTickets();
  }, []);

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      addToast('Please enter both a subject and message', 'warning');
      return;
    }
    try {
      setSubmitting(true);
      const res = await api.post('/api/support/tickets', {
        ticket_type: ticketType,
        subject: subject.trim(),
        message: message.trim(),
      });
      const created = res.data?.data;
      addToast('Support ticket sent! Our team will reply right here and via email.', 'success');
      setSubject('');
      setMessage('');
      setShowNewForm(false);
      await fetchMyTickets();
      if (created?.id) {
        setSearchParams({ ticket: String(created.id) });
        setSelectedTicket(created);
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to submit support ticket', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;
    try {
      setSendingReply(true);
      const res = await api.post(`/api/support/tickets/${selectedTicket.id}/messages`, {
        message: replyText.trim(),
      });
      if (res.data?.status === 'success') {
        setSelectedTicket(res.data.data);
        setReplyText('');
        fetchMyTickets();
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to send reply', 'error');
    } finally {
      setSendingReply(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <AppPageHeader
        title="Help & Support"
        subtitle="Message the Kasi support team directly and track replies in real time."
        actions={
          <PillButton type="button" variant="primary" onClick={() => setShowNewForm(true)}>
            <Plus size={15} weight="bold" />
            New Support Message
          </PillButton>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Ticket List */}
        <AppCard padded={false} className="lg:col-span-4 overflow-hidden">
          <div className="px-4 py-3.5 border-b border-[var(--border)] flex items-center justify-between bg-[var(--surface-subtle)]">
            <AppSectionLabel>Your Conversations</AppSectionLabel>
            <AppBadge tone="neutral">{tickets.length}</AppBadge>
          </div>

          <div className="divide-y divide-[var(--border)] max-h-[480px] overflow-y-auto">
            {loading ? (
              <div className="py-12 flex justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-[var(--primary)]" />
              </div>
            ) : tickets.length === 0 ? (
              <div className="p-6 text-center">
                <p className="text-xs font-semibold text-[var(--text)]">No messages yet</p>
                <p className="text-[11px] text-[var(--text-muted)] mt-1">
                  Need help with payments, WhatsApp, products, or bookings? Click &ldquo;New Support Message&rdquo;.
                </p>
              </div>
            ) : (
              tickets.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setSearchParams({ ticket: String(t.id) });
                    openTicket(t.id);
                  }}
                  className={`w-full text-left p-4 transition-colors cursor-pointer block ${
                    !showNewForm && selectedTicket?.id === t.id
                      ? 'bg-[var(--primary-soft)]'
                      : 'hover:bg-[var(--surface-subtle)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--text)] truncate flex items-center gap-1.5">
                      {t.unread_by_user && <span className="w-2 h-2 rounded-full bg-[var(--accent)] shrink-0" />}
                      #{t.id} · {t.subject}
                    </span>
                    <AppBadge tone={getTicketTone(t.status)}>
                      {t.status === 'pending' ? 'Replied' : t.status}
                    </AppBadge>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] truncate mt-1">
                    {t.last_message_sender === 'admin' ? 'Kasi Support: ' : 'You: '}
                    {t.last_message_preview}
                  </p>
                </button>
              ))
            )}
          </div>
        </AppCard>

        {/* Right Panel: New Ticket Form OR Active Thread */}
        <AppCard padded={false} className="lg:col-span-8 overflow-hidden">
          {showNewForm || (!loading && tickets.length === 0) ? (
            <form onSubmit={handleCreateTicket} className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <AppSectionLabel className="block mb-1">New Ticket</AppSectionLabel>
                  <h2 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">
                    Send a Message to Kasi Support
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Our team replies directly in this inbox and sends an email notification.
                  </p>
                </div>
                {tickets.length > 0 && (
                  <PillButton type="button" variant="ghost" size="xs" onClick={() => setShowNewForm(false)}>
                    Cancel
                  </PillButton>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <AppSectionLabel as="label" className="block mb-1.5">
                    Category
                  </AppSectionLabel>
                  <select
                    value={ticketType}
                    onChange={(e) => setTicketType(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] text-xs text-[var(--text)] outline-none focus:bg-[var(--card)] focus:border-[var(--primary)]"
                  >
                    <option value="general">General Question</option>
                    <option value="bug">Report a Bug</option>
                    <option value="billing">Billing &amp; Plans</option>
                    <option value="integration">WhatsApp / Instagram</option>
                    <option value="feature">Feature Request</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <AppSectionLabel as="label" className="block mb-1.5">
                    Subject
                  </AppSectionLabel>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Question about booking deposits on Paystack"
                    className="w-full h-10 px-3.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] text-xs text-[var(--text)] placeholder-[var(--text-muted)] outline-none focus:bg-[var(--card)] focus:border-[var(--primary)]"
                  />
                </div>
              </div>

              <div>
                <AppSectionLabel as="label" className="block mb-1.5">
                  How can we help?
                </AppSectionLabel>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe what you need help with..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] text-xs text-[var(--text)] placeholder-[var(--text-muted)] outline-none focus:bg-[var(--card)] focus:border-[var(--primary)] resize-none"
                />
              </div>

              <div className="flex justify-end">
                <PillButton type="submit" variant="primary" disabled={submitting}>
                  {submitting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} weight="bold" />}
                  <span>{submitting ? 'Sending...' : 'Send Support Message'}</span>
                </PillButton>
              </div>
            </form>
          ) : loadingThread ? (
            <div className="py-20 flex justify-center">
              <Loader2 className="w-7 h-7 animate-spin text-[var(--primary)]" />
            </div>
          ) : selectedTicket ? (
            <div className="flex flex-col h-[520px]">
              <div className="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between gap-3">
                <div>
                  <AppSectionLabel className="block">Ticket #{selectedTicket.id}</AppSectionLabel>
                  <h3 className="font-display text-base font-semibold text-[var(--text)] mt-0.5">
                    {selectedTicket.subject}
                  </h3>
                </div>
                <AppBadge tone={getTicketTone(selectedTicket.status)}>
                  {selectedTicket.status === 'pending' ? 'Support Replied' : selectedTicket.status}
                </AppBadge>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-3.5 bg-[var(--bg)]">
                {(selectedTicket.messages || []).map((m) => {
                  const isSupport = m.sender_type === 'admin';
                  return (
                    <div key={m.id} className={`flex flex-col ${isSupport ? 'items-start' : 'items-end'}`}>
                      <span className="text-[10px] font-medium text-[var(--text-muted)] mb-1 px-1">
                        {isSupport ? 'Kasi Support' : 'You'} ·{' '}
                        {m.created_at ? new Date(m.created_at).toLocaleString() : ''}
                      </span>
                      <div
                        className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed ${
                          isSupport
                            ? 'bg-[var(--bubble-customer-bg)] text-[var(--bubble-customer-text)] border border-[var(--border)]'
                            : 'bg-[var(--bubble-ai-bg)] text-[var(--bubble-ai-text)]'
                        }`}
                      >
                        {m.body}
                      </div>
                    </div>
                  );
                })}
              </div>

              <form
                onSubmit={handleReply}
                className="p-3.5 border-t border-[var(--border)] bg-[var(--card)] flex gap-2"
              >
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a follow-up reply..."
                  className="flex-1 h-10 px-3.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] text-xs text-[var(--text)] placeholder-[var(--text-muted)] outline-none focus:bg-[var(--card)] focus:border-[var(--primary)]"
                />
                <PillButton type="submit" variant="primary" className="h-10" disabled={sendingReply || !replyText.trim()}>
                  {sendingReply ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} weight="bold" />}
                  <span>Reply</span>
                </PillButton>
              </form>
            </div>
          ) : null}
        </AppCard>
      </div>

      {/* FAQs — clean header without decorative HelpCircle icon */}
      <AppCard className="space-y-4">
        <div>
          <AppSectionLabel className="block mb-1">Knowledge Base</AppSectionLabel>
          <h2 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">
            Frequently Asked Questions
          </h2>
        </div>
        <div className="space-y-2.5">
          {FAQS.map((faq, idx) => (
            <div key={idx} className="border border-[var(--border)] rounded-xl overflow-hidden bg-[var(--surface-subtle)]">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="w-full flex items-center justify-between p-4 text-left font-semibold text-xs sm:text-sm text-[var(--text)] hover:bg-[var(--surface-muted)]/60 transition-colors cursor-pointer"
              >
                <span>{faq.question}</span>
                <CaretDown
                  size={15}
                  className={`text-[var(--text-muted)] transition-transform ${openFaq === idx ? 'rotate-180' : ''}`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-4 pb-4 text-xs text-[var(--text-muted)] leading-relaxed">{faq.answer}</div>
              )}
            </div>
          ))}
        </div>
      </AppCard>
    </div>
  );
};

export default Help;
