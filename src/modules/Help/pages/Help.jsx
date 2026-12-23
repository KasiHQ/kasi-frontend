import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Question as HelpCircle,
  PaperPlaneRight as Send,
  ChatCircleText,
  Plus,
  CheckCircle,
  CircleNotch as Loader2,
  CaretDown,
} from '@phosphor-icons/react';
import api from '../../../api/axios';
import { useToast } from '../../../context/ToastContext';

const FAQS = [
  {
    question: 'How does Kasi receive and settle customer payments?',
    answer:
      'Connect your settlement bank account under Settings → Payments. When a customer orders or books a service, Kasi generates a Paystack checkout link that splits 98% directly to your bank account and 2% platform fee automatically.',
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
      'Go to Settings → Business Details and upload your brand logo. It will automatically appear on generated invoices and payment receipts.',
  },
];

const STATUS_STYLE = {
  open: 'bg-amber-50 text-amber-700 border-amber-200',
  pending: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  resolved: 'bg-gray-100 text-gray-700 border-gray-200',
  closed: 'bg-gray-100 text-gray-500 border-gray-200',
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-dark dark:text-white">Help & Support</h1>
          <p className="text-gray-500 text-sm mt-1">
            Message the Kasi support team directly and track replies in real time.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNewForm(true)}
          className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-green-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition-colors cursor-pointer"
        >
          <Plus size={18} weight="bold" />
          New Support Message
        </button>
      </div>

      {/* Support Inbox & Composer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Ticket List */}
        <div className="lg:col-span-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
            <h2 className="text-sm font-bold text-dark dark:text-white flex items-center gap-2">
              <ChatCircleText size={18} className="text-primary" />
              Your Conversations
            </h2>
            <span className="text-xs font-bold bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2.5 py-0.5 rounded-full">
              {tickets.length}
            </span>
          </div>

          <div className="divide-y divide-gray-100 dark:divide-gray-700 max-h-[480px] overflow-y-auto">
            {loading ? (
              <div className="py-12 flex justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : tickets.length === 0 ? (
              <div className="p-6 text-center">
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">No messages yet</p>
                <p className="text-xs text-gray-400 mt-1">
                  Need help with payments, WhatsApp, products, or bookings? Click "New Support Message".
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
                      ? 'bg-emerald-50/60 dark:bg-gray-700/60'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-700/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-dark dark:text-white truncate flex items-center gap-1.5">
                      {t.unread_by_user && <span className="w-2 h-2 rounded-full bg-primary shrink-0" />}
                      #{t.id} · {t.subject}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border shrink-0 ${
                        STATUS_STYLE[t.status] || STATUS_STYLE.open
                      }`}
                    >
                      {t.status === 'pending' ? 'Replied' : t.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 truncate mt-1">
                    {t.last_message_sender === 'admin' ? 'Kasi Support: ' : 'You: '}
                    {t.last_message_preview}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right Panel: New Ticket Form OR Active Thread */}
        <div className="lg:col-span-8 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-xs overflow-hidden">
          {showNewForm || (!loading && tickets.length === 0) ? (
            <form onSubmit={handleCreateTicket} className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-dark dark:text-white">Send a Message to Kasi Support</h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Our team replies directly in this inbox and sends an email notification.
                  </p>
                </div>
                {tickets.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowNewForm(false)}
                    className="text-xs font-semibold text-gray-500 hover:text-dark cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                    Category
                  </label>
                  <select
                    value={ticketType}
                    onChange={(e) => setTicketType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm font-medium outline-none focus:border-primary"
                  >
                    <option value="general">General Question</option>
                    <option value="bug">Report a Bug</option>
                    <option value="billing">Billing & Plans</option>
                    <option value="integration">WhatsApp / Instagram</option>
                    <option value="feature">Feature Request</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                    Subject
                  </label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Question about booking deposits on Paystack"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                  How can we help?
                </label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe what you need help with..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm outline-none focus:border-primary resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-green-700 text-white px-6 py-3 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
              >
                {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} weight="bold" />}
                <span>{submitting ? 'Sending...' : 'Send Support Message'}</span>
              </button>
            </form>
          ) : loadingThread ? (
            <div className="py-20 flex justify-center">
              <Loader2 className="w-7 h-7 animate-spin text-primary" />
            </div>
          ) : selectedTicket ? (
            <div className="flex flex-col h-[520px]">
              <div className="p-5 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-gray-400">Ticket #{selectedTicket.id}</span>
                  <h3 className="text-base font-bold text-dark dark:text-white">{selectedTicket.subject}</h3>
                </div>
                <span
                  className={`text-xs font-bold uppercase px-3 py-1 rounded-full border ${
                    STATUS_STYLE[selectedTicket.status] || STATUS_STYLE.open
                  }`}
                >
                  {selectedTicket.status === 'pending' ? 'Support Replied' : selectedTicket.status}
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-gray-50/60 dark:bg-gray-900/40">
                {(selectedTicket.messages || []).map((m) => {
                  const isSupport = m.sender_type === 'admin';
                  return (
                    <div key={m.id} className={`flex flex-col ${isSupport ? 'items-start' : 'items-end'}`}>
                      <span className="text-[11px] font-semibold text-gray-400 mb-1 px-1">
                        {isSupport ? 'Kasi Support' : 'You'} ·{' '}
                        {m.created_at ? new Date(m.created_at).toLocaleString() : ''}
                      </span>
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                          isSupport
                            ? 'bg-white dark:bg-gray-800 text-dark dark:text-white border border-emerald-200 shadow-2xs'
                            : 'bg-primary text-white'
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
                className="p-4 border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 flex gap-2.5"
              >
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a follow-up reply..."
                  className="flex-1 px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm outline-none focus:border-primary"
                />
                <button
                  type="submit"
                  disabled={sendingReply || !replyText.trim()}
                  className="px-5 py-2.5 bg-primary hover:bg-green-700 text-white rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  {sendingReply ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} weight="bold" />}
                  <span>Reply</span>
                </button>
              </form>
            </div>
          ) : null}
        </div>
      </div>

      {/* FAQs */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xs border border-gray-100 dark:border-gray-700">
        <h2 className="text-lg font-bold text-dark dark:text-white mb-4 flex items-center gap-2">
          <HelpCircle className="text-primary" size={22} />
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {FAQS.map((faq, idx) => (
            <div
              key={idx}
              className="border border-gray-100 dark:border-gray-700 rounded-xl overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="w-full flex items-center justify-between p-4 text-left font-semibold text-sm text-dark dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700/40 cursor-pointer"
              >
                <span>{faq.question}</span>
                <CaretDown
                  size={16}
                  className={`text-gray-400 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-4 pb-4 text-sm text-gray-500 dark:text-gray-300 leading-relaxed">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Help;
