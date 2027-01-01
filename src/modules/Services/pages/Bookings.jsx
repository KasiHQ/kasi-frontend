import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarBlank as CalendarIcon,
  CalendarDots as CalendarDays,
  Clock,
  MapPin,
  CheckCircle,
  XCircle,
  CaretRight as ChevronRight,
  CaretLeft as ChevronLeft,
  CreditCard,
  Pen,
  X,
  Wallet,
  Plus,
  MagnifyingGlass as Search,
  ListBullets as ListIcon,
  Rows as TimelineIcon,
  Copy,
  WhatsappLogo,
  Phone,
  Link as LinkIcon,
  Lightning as Sparkles,
  CircleNotch as Loader2,
  Briefcase,
} from '@phosphor-icons/react';
import clsx from 'clsx';
import api from '../../../api/axios';
import { useToast } from '../../../context/ToastContext';
import Offcanvas from '../../../components/common/Offcanvas';
import useNetwork from '../../../hooks/useNetwork';

// Local-timezone safe YYYY-MM-DD helpers (avoids UTC midnight day-shift bugs)
const toLocalDateStr = (d = new Date()) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const parseLocalDate = (ymd) => {
  if (!ymd) return new Date();
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};

const formatReadableDate = (ymd, opts = { weekday: 'short', month: 'short', day: 'numeric' }) => {
  if (!ymd) return '';
  return parseLocalDate(ymd).toLocaleDateString('en-US', opts);
};

const formatTime12 = (timeStr) => {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':');
  const hour = parseInt(h, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;
  return `${hour12}:${m} ${ampm}`;
};

const getLocationMeta = (booking) => {
  const loc = booking?.location_type;
  if (loc === 'home_service') {
    return {
      label: 'Home Service (Visit Client)',
      detail: booking?.customer_address || booking?.customer?.address || 'Client address on file',
      cls: 'bg-amber-50 text-amber-700 border-amber-200',
    };
  }
  if (loc === 'online') {
    return {
      label: 'Online / Virtual Session',
      detail: 'Remote appointment',
      cls: 'bg-sky-50 text-sky-700 border-sky-200',
    };
  }
  return {
    label: 'In-Shop Appointment',
    detail: 'Client visits your studio/shop',
    cls: 'bg-gray-100 text-gray-700 border-gray-200',
  };
};

const getPaymentMeta = (booking) => {
  const ps = booking?.payment_status || 'unpaid';
  if (ps === 'paid') {
    return { label: 'Paid Full', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
  }
  if (ps === 'deposit_paid') {
    return { label: 'Deposit Paid', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
  }
  if (ps === 'pay_at_appointment') {
    return { label: 'Pay at Session', cls: 'bg-blue-50 text-blue-700 border-blue-200' };
  }
  return { label: 'Awaiting Payment', cls: 'bg-amber-50 text-amber-700 border-amber-200' };
};

const getStatusBadge = (status) => {
  switch (status) {
    case 'Confirmed':
      return 'bg-emerald-100 text-emerald-800';
    case 'Pending':
      return 'bg-amber-100 text-amber-800';
    case 'Completed':
      return 'bg-sky-100 text-sky-800';
    case 'Cancelled':
      return 'bg-red-100 text-red-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
};

const Bookings = () => {
  const { addToast } = useToast();
  const isOnline = useNetwork();

  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const todayStr = useMemo(() => toLocalDateStr(new Date()), []);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [weekOffset, setWeekOffset] = useState(0);
  const [viewMode, setViewMode] = useState('agenda'); // 'agenda' | 'timeline'
  const [filterTab, setFilterTab] = useState('upcoming'); // 'upcoming' | 'day' | 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'all'
  const [searchTerm, setSearchTerm] = useState('');

  // Selected booking drawer
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [generatingLink, setGeneratingLink] = useState(false);

  // Real Reschedule Modal state
  const [isRescheduleOpen, setIsRescheduleOpen] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');
  const [rescheduleNotify, setRescheduleNotify] = useState(true);
  const [rescheduling, setRescheduling] = useState(false);

  // Manual New Booking Modal state
  const [showNewModal, setShowNewModal] = useState(false);
  const [creatingBooking, setCreatingBooking] = useState(false);
  const [newBookingForm, setNewBookingForm] = useState({
    service_id: '',
    booking_date: todayStr,
    booking_time: '10:00',
    location_type: 'in_shop',
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    customer_address: '',
    agreed_price: '',
    notes: '',
    generate_payment_link: false,
    notify_client: true,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [bkRes, svcRes] = await Promise.all([
        api.get('/api/services/bookings'),
        api.get('/api/services/').catch(() => ({ data: [] })),
      ]);
      const bks = Array.isArray(bkRes.data) ? bkRes.data : [];
      const svcs = Array.isArray(svcRes.data) ? svcRes.data : [];
      setBookings(bks);
      setServices(svcs);
      if (svcs.length > 0 && !newBookingForm.service_id) {
        setNewBookingForm((prev) => ({
          ...prev,
          service_id: String(svcs[0].id),
          agreed_price: String(svcs[0].price || ''),
          location_type: svcs[0].service_type === 'both' ? 'in_shop' : svcs[0].service_type || 'in_shop',
        }));
      }
    } catch (error) {
      console.error('Fetch bookings error:', error);
      addToast('Failed to load bookings', 'error');
    } finally {
      setLoading(false);
    }
  };

  const syncUpdatedBooking = (updated) => {
    setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
    if (selectedBooking?.id === updated.id) {
      setSelectedBooking(updated);
    }
  };

  const handleStatusUpdate = async (booking, newStatus, extra = {}) => {
    setUpdatingId(booking.id);
    try {
      const res = await api.patch(`/api/services/bookings/${booking.id}/status`, {
        status: newStatus,
        notify_client: true,
        ...extra,
      });
      syncUpdatedBooking(res.data);
      addToast(`Booking marked as ${newStatus}`, 'success');
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to update booking status', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const openRescheduleModal = (booking) => {
    setRescheduleDate(booking.booking_date || todayStr);
    setRescheduleTime((booking.booking_time || '10:00').slice(0, 5));
    setRescheduleNotify(true);
    setIsRescheduleOpen(true);
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedBooking || !rescheduleDate || !rescheduleTime) return;
    setRescheduling(true);
    try {
      const res = await api.post(`/api/services/bookings/${selectedBooking.id}/reschedule`, {
        booking_date: rescheduleDate,
        booking_time: rescheduleTime,
        notify_client: rescheduleNotify,
      });
      syncUpdatedBooking(res.data);
      setIsRescheduleOpen(false);
      addToast(
        res.data?.client_notified
          ? 'Appointment rescheduled & client notified!'
          : 'Appointment rescheduled!',
        'success'
      );
    } catch (err) {
      addToast(err.response?.data?.error || 'Could not reschedule appointment', 'error');
    } finally {
      setRescheduling(false);
    }
  };

  const handleGeneratePaymentLink = async (booking) => {
    setGeneratingLink(true);
    try {
      const res = await api.post(`/api/services/bookings/${booking.id}/payment-link`);
      if (res.data?.booking) {
        syncUpdatedBooking(res.data.booking);
      }
      if (res.data?.payment_link) {
        await navigator.clipboard?.writeText(res.data.payment_link).catch(() => {});
        addToast('Paystack payment link generated & copied!', 'success');
      }
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to generate payment link', 'error');
    } finally {
      setGeneratingLink(false);
    }
  };

  const handleCreateManualBooking = async (e) => {
    e.preventDefault();
    if (!newBookingForm.service_id) {
      addToast('Please select a service first', 'warning');
      return;
    }
    setCreatingBooking(true);
    try {
      const res = await api.post('/api/services/bookings', {
        ...newBookingForm,
        service_id: Number(newBookingForm.service_id),
        agreed_price: newBookingForm.agreed_price !== '' ? Number(newBookingForm.agreed_price) : undefined,
      });
      setBookings((prev) => [res.data, ...prev]);
      setShowNewModal(false);
      setSelectedBooking(res.data);
      addToast('Booking created!', 'success');
    } catch (err) {
      addToast(err.response?.data?.error || 'Could not create booking', 'error');
    } finally {
      setCreatingBooking(false);
    }
  };

  const weekDates = useMemo(() => {
    const today = new Date();
    const day = today.getDay();
    const mondayDiff = day === 0 ? -6 : 1 - day;
    const startOfWeek = new Date(today.getFullYear(), today.getMonth(), today.getDate() + mondayDiff + weekOffset * 7);

    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(startOfWeek.getFullYear(), startOfWeek.getMonth(), startOfWeek.getDate() + i);
      const ymd = toLocalDateStr(d);
      return {
        date: ymd,
        dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNum: d.getDate(),
        count: bookings.filter((b) => b.booking_date === ymd && b.status !== 'Cancelled').length,
      };
    });
  }, [weekOffset, bookings]);

  // Metrics
  const stats = useMemo(() => {
    const upcomingConfirmed = bookings.filter(
      (b) => b.status === 'Confirmed' && b.booking_date >= todayStr
    ).length;
    const awaitingPayment = bookings.filter(
      (b) => b.status === 'Pending' || (b.status !== 'Cancelled' && b.payment_status === 'unpaid')
    ).length;
    const completed = bookings.filter((b) => b.status === 'Completed').length;
    const confirmedValue = bookings
      .filter((b) => b.status === 'Confirmed' || b.status === 'Completed')
      .reduce((sum, b) => sum + Number(b.agreed_price ?? b.service?.price ?? 0), 0);
    return { upcomingConfirmed, awaitingPayment, completed, confirmedValue };
  }, [bookings, todayStr]);

  const displayedBookings = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    return bookings
      .filter((b) => {
        if (term) {
          const hit =
            (b.customer?.name || '').toLowerCase().includes(term) ||
            (b.customer?.phone || '').toLowerCase().includes(term) ||
            (b.service?.name || '').toLowerCase().includes(term) ||
            (b.reference || '').toLowerCase().includes(term);
          if (!hit) return false;
        }

        if (viewMode === 'timeline' || filterTab === 'day') {
          return b.booking_date === selectedDate;
        }
        if (filterTab === 'upcoming') {
          return b.status !== 'Cancelled' && b.status !== 'Completed' && b.booking_date >= todayStr;
        }
        if (filterTab === 'pending') {
          return b.status === 'Pending' || (b.status !== 'Cancelled' && b.payment_status === 'unpaid');
        }
        if (filterTab === 'confirmed') return b.status === 'Confirmed';
        if (filterTab === 'completed') return b.status === 'Completed';
        if (filterTab === 'cancelled') return b.status === 'Cancelled';
        return true;
      })
      .sort((a, b) => {
        if (filterTab === 'upcoming' || filterTab === 'day' || viewMode === 'timeline') {
          if (a.booking_date !== b.booking_date) return (a.booking_date || '').localeCompare(b.booking_date || '');
          return (a.booking_time || '').localeCompare(b.booking_time || '');
        }
        if (a.booking_date !== b.booking_date) return (b.booking_date || '').localeCompare(a.booking_date || '');
        return (b.booking_time || '').localeCompare(a.booking_time || '');
      });
  }, [bookings, searchTerm, filterTab, viewMode, selectedDate, todayStr]);

  // Dynamic timeline hour span (expands automatically for early/late appointments)
  const timelineHours = useMemo(() => {
    let minH = 8;
    let maxH = 20;
    displayedBookings.forEach((b) => {
      if (b.booking_time) {
        const h = parseInt(b.booking_time.split(':')[0], 10);
        if (!Number.isNaN(h)) {
          minH = Math.min(minH, h);
          maxH = Math.max(maxH, h + 1);
        }
      }
    });
    return Array.from({ length: maxH - minH + 1 }, (_, i) => minH + i);
  }, [displayedBookings]);

  const getInitials = (name) => {
    const raw = String(name || '').trim();
    if (!raw) return 'CL';
    const stripped = raw
      .replace(/\([^)]*\)|\[[^\]]*\]|\{[^}]*\}|<[^>]*>/g, ' ')
      .replace(/@\S+/g, ' ');
    let words = stripped.match(/[A-Za-z\u00C0-\u024F]+/g) || [];
    if (words.length === 0) {
      words = raw.replace(/@/g, ' ').match(/[A-Za-z\u00C0-\u024F]+/g) || [];
    }
    if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return 'CL';
  };

  return (
    <div className="space-y-6">
      {!isOnline && (
        <div className="bg-yellow-50 text-yellow-800 px-4 py-3 rounded-xl text-sm font-medium text-center border border-yellow-200">
          Offline Mode — showing cached state only.
        </div>
      )}

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-dark dark:text-white">Bookings & Schedule</h1>
          <p className="text-gray-500 text-sm mt-1">
            Track AI-booked appointments, deposits, client intake notes, and daily sessions
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* View Mode Toggle */}
          <div className="inline-flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setViewMode('agenda')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'agenda'
                  ? 'bg-white dark:bg-gray-700 text-dark dark:text-white shadow-2xs'
                  : 'text-gray-500 hover:text-dark'
              }`}
            >
              <ListIcon size={14} /> Agenda
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('timeline');
                setFilterTab('day');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'timeline'
                  ? 'bg-white dark:bg-gray-700 text-dark dark:text-white shadow-2xs'
                  : 'text-gray-500 hover:text-dark'
              }`}
            >
              <TimelineIcon size={14} /> Day Timeline
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="flex items-center gap-2 bg-primary hover:bg-green-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <Plus size={18} weight="bold" />
            New Booking
          </button>
        </div>
      </div>

      {/* KPI ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 shadow-2xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-emerald-50 text-primary flex items-center justify-center shrink-0">
            <CalendarDays size={19} weight="bold" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
              Upcoming Confirmed
            </p>
            <p className="text-xl font-bold text-dark dark:text-white mt-0.5">{stats.upcomingConfirmed}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 shadow-2xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <CreditCard size={19} weight="bold" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
              Awaiting Payment
            </p>
            <p className="text-xl font-bold text-dark dark:text-white mt-0.5">{stats.awaitingPayment}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 shadow-2xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
            <CheckCircle size={19} weight="bold" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
              Completed Sessions
            </p>
            <p className="text-xl font-bold text-dark dark:text-white mt-0.5">{stats.completed}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 shadow-2xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-[#E6F89C] text-[#0B0F0C] flex items-center justify-center shrink-0">
            <Wallet size={19} weight="bold" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
              Confirmed Value
            </p>
            <p className="text-xl font-bold text-dark dark:text-white mt-0.5">
              ₦{stats.confirmedValue.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* WEEK STRIP */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 sm:p-5 border border-gray-100 dark:border-gray-700 shadow-2xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <CalendarIcon size={17} className="text-primary" />
            <span className="text-sm font-bold text-dark dark:text-white">
              {formatReadableDate(weekDates[0]?.date, { month: 'short', day: 'numeric' })} –{' '}
              {formatReadableDate(weekDates[6]?.date, { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setWeekOffset((p) => p - 1)}
              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => {
                setWeekOffset(0);
                setSelectedDate(todayStr);
                setFilterTab('day');
              }}
              className="px-3 py-1 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 text-xs font-bold text-dark dark:text-white cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setWeekOffset((p) => p + 1)}
              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {weekDates.map((d) => {
            const isSelected = selectedDate === d.date && (filterTab === 'day' || viewMode === 'timeline');
            const isToday = d.date === todayStr;
            return (
              <button
                key={d.date}
                type="button"
                onClick={() => {
                  setSelectedDate(d.date);
                  setFilterTab('day');
                }}
                className={clsx(
                  'flex flex-col items-center py-2.5 px-1 rounded-xl transition-all cursor-pointer border',
                  isSelected
                    ? 'bg-primary text-white border-primary shadow-sm'
                    : isToday
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/30 text-primary border-emerald-200'
                      : 'bg-gray-50/70 dark:bg-gray-900/40 text-gray-600 dark:text-gray-300 border-transparent hover:bg-gray-100'
                )}
              >
                <span className="text-[10px] font-bold uppercase opacity-80">{d.dayName}</span>
                <span className="text-sm font-extrabold mt-0.5">{d.dayNum}</span>
                {d.count > 0 ? (
                  <span
                    className={`mt-1 text-[10px] font-bold px-1.5 rounded-full ${
                      isSelected ? 'bg-white/25 text-white' : 'bg-primary/15 text-primary'
                    }`}
                  >
                    {d.count}
                  </span>
                ) : (
                  <span className="mt-1 h-3.5" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* FILTER BAR + SEARCH */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex gap-1.5 overflow-x-auto scrollbar-hide">
          {[
            { id: 'upcoming', label: 'Upcoming' },
            { id: 'day', label: `Day (${formatReadableDate(selectedDate, { month: 'short', day: 'numeric' })})` },
            { id: 'pending', label: 'Pending Payment' },
            { id: 'confirmed', label: 'Confirmed' },
            { id: 'completed', label: 'Completed' },
            { id: 'cancelled', label: 'Cancelled' },
            { id: 'all', label: 'All' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setFilterTab(tab.id);
                if (tab.id !== 'day' && viewMode === 'timeline') {
                  setViewMode('agenda');
                }
              }}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                filterTab === tab.id
                  ? 'bg-primary text-white shadow-2xs'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search client or service..."
            className="w-full pl-9 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs outline-none focus:ring-2 focus:ring-primary/20 dark:text-white"
          />
        </div>
      </div>

      {/* MAIN CONTENT: AGENDA VIEW OR TIMELINE VIEW */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-white dark:bg-gray-800 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : services.length === 0 && bookings.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-12 text-center">
          <Briefcase size={44} className="mx-auto text-gray-300 mb-3" />
          <h3 className="text-lg font-bold text-dark dark:text-white">Set up your services first</h3>
          <p className="text-sm text-gray-500 mt-1 mb-5 max-w-md mx-auto">
            Add your service offerings and operating hours so clients can start booking slots with Kasi AI.
          </p>
          <Link
            to="/services"
            className="inline-flex items-center gap-2 bg-primary hover:bg-green-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold no-underline"
          >
            Go to Services Catalog →
          </Link>
        </div>
      ) : viewMode === 'agenda' ? (
        displayedBookings.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-14 text-center">
            <CalendarDays size={44} className="mx-auto text-gray-300 mb-3" />
            <h3 className="text-base font-bold text-dark dark:text-white">No bookings in this view</h3>
            <p className="text-xs text-gray-500 mt-1">
              Switch filter tabs above or click <strong>New Booking</strong> to add a walk-in appointment.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayedBookings.map((b) => {
              const locMeta = getLocationMeta(b);
              const payMeta = getPaymentMeta(b);
              const price = Number(b.agreed_price ?? b.service?.price ?? 0);

              return (
                <div
                  key={b.id}
                  onClick={() => setSelectedBooking(b)}
                  className="bg-white dark:bg-gray-800 rounded-2xl p-4 sm:p-5 border border-gray-100 dark:border-gray-700 hover:border-primary/40 shadow-2xs transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-primary font-extrabold text-sm flex items-center justify-center shrink-0">
                      {getInitials(b.customer?.name)}
                    </div>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-dark dark:text-white text-base">
                          {b.customer?.name || 'Client'}
                        </h3>
                        <span className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${getStatusBadge(b.status)}`}>
                          {b.status}
                        </span>
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${payMeta.cls}`}>
                          {payMeta.label}
                        </span>
                      </div>

                      <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                        {b.service?.name || 'Service'} ·{' '}
                        <span className="text-primary font-bold">₦{price.toLocaleString()}</span>
                      </p>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 pt-0.5">
                        <span className="inline-flex items-center gap-1 font-semibold text-dark dark:text-gray-200">
                          <CalendarIcon size={13} className="text-primary" />
                          {formatReadableDate(b.booking_date, {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Clock size={13} className="text-primary" />
                          {formatTime12(b.booking_time)} – {formatTime12(b.end_time)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={13} />
                          {locMeta.label}
                        </span>
                      </div>

                      {b.ai_summary && (
                        <p className="text-xs text-gray-500 line-clamp-1 pt-0.5 italic">
                          "{b.ai_summary}"
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Quick Inline Operational Buttons */}
                  <div
                    className="flex flex-wrap items-center gap-2 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {b.status === 'Pending' && (
                      <button
                        type="button"
                        disabled={updatingId === b.id}
                        onClick={() => handleStatusUpdate(b, 'Confirmed')}
                        className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold transition-colors cursor-pointer"
                      >
                        Confirm
                      </button>
                    )}
                    {b.status === 'Confirmed' && (
                      <button
                        type="button"
                        disabled={updatingId === b.id}
                        onClick={() => handleStatusUpdate(b, 'Completed', { mark_paid: true })}
                        className="px-3.5 py-2 rounded-xl bg-primary hover:bg-green-700 text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        Mark Done
                      </button>
                    )}
                    {b.status !== 'Completed' && b.status !== 'Cancelled' && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedBooking(b);
                          openRescheduleModal(b);
                        }}
                        className="px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 text-xs font-semibold text-gray-600 dark:text-gray-300 cursor-pointer"
                      >
                        Reschedule
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedBooking(b)}
                      className="p-2 rounded-xl bg-gray-50 dark:bg-gray-700 text-gray-500 hover:text-dark cursor-pointer"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        /* DAY TIMELINE VIEW */
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-2xs">
          <h3 className="text-lg font-bold text-dark dark:text-white mb-6">
            {formatReadableDate(selectedDate, { weekday: 'long', month: 'long', day: 'numeric' })} — Timeline
          </h3>

          <div className="relative">
            {timelineHours.map((hour) => {
              const hourBookings = displayedBookings.filter((b) => {
                if (!b.booking_time) return false;
                return parseInt(b.booking_time.split(':')[0], 10) === hour;
              });
              const displayHour = hour % 12 || 12;
              const ampm = hour >= 12 ? 'PM' : 'AM';

              return (
                <div
                  key={hour}
                  className="relative min-h-[72px] border-t border-gray-100 dark:border-gray-700/70 py-4"
                >
                  <span className="absolute -top-2.5 left-0 bg-white dark:bg-gray-800 pr-3 text-xs font-bold text-gray-400">
                    {displayHour} {ampm}
                  </span>

                  <div className="pl-16 space-y-2.5">
                    {hourBookings.map((b) => {
                      const payMeta = getPaymentMeta(b);
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setSelectedBooking(b)}
                          className="w-full text-left p-4 rounded-xl bg-emerald-50/50 dark:bg-gray-700/60 border border-emerald-200/70 dark:border-gray-600 hover:border-primary flex items-center justify-between gap-4 transition-all cursor-pointer"
                        >
                          <div className="flex items-center gap-4 min-w-0">
                            <div className="text-primary font-extrabold text-xs shrink-0">
                              <div>{formatTime12(b.booking_time)}</div>
                              <div className="text-[10px] opacity-70">{formatTime12(b.end_time)}</div>
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-sm text-dark dark:text-white truncate">
                                {b.customer?.name || 'Client'} — {b.service?.name}
                              </p>
                              <p className="text-xs text-gray-500 truncate">
                                {getLocationMeta(b).label}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${payMeta.cls}`}>
                              {payMeta.label}
                            </span>
                            <span className="text-sm font-bold text-dark dark:text-white">
                              ₦{Number(b.agreed_price ?? b.service?.price ?? 0).toLocaleString()}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ────────────────── BOOKING DETAILS OFFCANVAS DRAWER ────────────────── */}
      <Offcanvas
        isOpen={Boolean(selectedBooking)}
        onClose={() => setSelectedBooking(null)}
        maxWidthClass="max-w-lg"
      >
        {selectedBooking && (() => {
          const locMeta = getLocationMeta(selectedBooking);
          const payMeta = getPaymentMeta(selectedBooking);
          const totalPrice = Number(selectedBooking.agreed_price ?? selectedBooking.service?.price ?? 0);
          const depositAmt = Number(selectedBooking.deposit_amount ?? totalPrice);
          const balanceDue = Number(selectedBooking.balance_due ?? Math.max(0, totalPrice - depositAmt));
          const cleanWaPhone = (selectedBooking.customer?.phone || '').replace(/[^0-9]/g, '');

          return (
            <>
              <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-800 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-primary/10 text-primary font-extrabold flex items-center justify-center">
                    {getInitials(selectedBooking.customer?.name)}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-dark dark:text-white leading-tight">
                      {selectedBooking.customer?.name || 'Client'}
                    </h2>
                    <p className="text-xs text-gray-400">
                      {selectedBooking.reference || `Booking #${selectedBooking.id}`}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedBooking(null)}
                  className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-5">
                {/* Status & Payment Pills */}
                <div className="flex flex-wrap items-center justify-between gap-2 bg-gray-50 dark:bg-gray-800 p-4 rounded-2xl">
                  <div>
                    <p className="text-xs font-semibold text-gray-400">Service</p>
                    <p className="text-base font-bold text-dark dark:text-white">
                      {selectedBooking.service?.name || 'Service Session'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${getStatusBadge(selectedBooking.status)}`}>
                      {selectedBooking.status}
                    </span>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full border ${payMeta.cls}`}>
                      {payMeta.label}
                    </span>
                  </div>
                </div>

                {/* Date, Time & Location Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-4 rounded-xl border border-gray-100 dark:border-gray-700">
                    <p className="text-[11px] font-bold text-gray-400 uppercase flex items-center gap-1.5">
                      <CalendarIcon size={13} className="text-primary" /> Date & Time
                    </p>
                    <p className="text-sm font-bold text-dark dark:text-white mt-1">
                      {formatReadableDate(selectedBooking.booking_date, {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                    <p className="text-xs font-semibold text-primary mt-0.5">
                      {formatTime12(selectedBooking.booking_time)} – {formatTime12(selectedBooking.end_time)}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl border border-gray-100 dark:border-gray-700">
                    <p className="text-[11px] font-bold text-gray-400 uppercase flex items-center gap-1.5">
                      <MapPin size={13} className="text-primary" /> Appointment Mode
                    </p>
                    <p className="text-sm font-bold text-dark dark:text-white mt-1">{locMeta.label}</p>
                    <p className="text-xs text-gray-500 mt-0.5 break-words">{locMeta.detail}</p>
                  </div>
                </div>

                {/* Client Contact Strip */}
                {(selectedBooking.customer?.phone || selectedBooking.customer?.email) && (
                  <div className="p-4 rounded-xl border border-gray-100 dark:border-gray-700 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-gray-400 uppercase">Client Contact</p>
                      {selectedBooking.customer?.phone && (
                        <p className="text-sm font-bold text-dark dark:text-white flex items-center gap-1.5 mt-0.5">
                          <Phone size={14} className="text-primary" />
                          {selectedBooking.customer.phone}
                        </p>
                      )}
                      {selectedBooking.customer?.email && (
                        <p className="text-xs text-gray-500 truncate">{selectedBooking.customer.email}</p>
                      )}
                    </div>
                    {cleanWaPhone && (
                      <a
                        href={`https://wa.me/${cleanWaPhone}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold no-underline shrink-0"
                      >
                        <WhatsappLogo size={16} weight="fill" />
                        WhatsApp
                      </a>
                    )}
                  </div>
                )}

                {/* Financial Summary & Paystack Link */}
                <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800 space-y-2.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-medium">Agreed Session Price</span>
                    <span className="font-bold text-dark dark:text-white">₦{totalPrice.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-medium">Upfront / Deposit</span>
                    <span className="font-bold text-primary">₦{depositAmt.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
                    <span className="font-bold text-dark dark:text-white">Remaining Balance</span>
                    <span className="font-extrabold text-dark dark:text-white">₦{balanceDue.toLocaleString()}</span>
                  </div>

                  {selectedBooking.payment_link ? (
                    <div className="pt-2 flex items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={selectedBooking.payment_link}
                        className="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-[11px] font-mono text-gray-600"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(selectedBooking.payment_link);
                          addToast('Payment link copied!', 'success');
                        }}
                        className="px-3 py-2 rounded-lg bg-dark text-white font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Copy size={13} /> Copy
                      </button>
                    </div>
                  ) : (
                    selectedBooking.payment_status === 'unpaid' &&
                    selectedBooking.status !== 'Cancelled' && (
                      <button
                        type="button"
                        disabled={generatingLink}
                        onClick={() => handleGeneratePaymentLink(selectedBooking)}
                        className="w-full mt-2 py-2.5 rounded-xl border border-primary text-primary hover:bg-primary hover:text-white font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        {generatingLink ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <LinkIcon size={14} />
                        )}
                        <span>Generate & Copy Paystack Link</span>
                      </button>
                    )
                  )}
                </div>

                {/* AI Conversation & Client Intake Insights */}
                {(selectedBooking.ai_summary ||
                  selectedBooking.notes ||
                  (selectedBooking.specific_details &&
                    Object.keys(selectedBooking.specific_details).length > 0) ||
                  (selectedBooking.images && selectedBooking.images.length > 0)) && (
                  <div className="bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900 rounded-2xl p-4 space-y-3">
                    <h4 className="text-xs font-extrabold text-primary uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles size={14} weight="fill" /> AI Intake & Notes
                    </h4>

                    {selectedBooking.ai_summary && (
                      <p className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
                        {selectedBooking.ai_summary}
                      </p>
                    )}

                    {selectedBooking.notes && (
                      <p className="text-xs text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-800 p-3 rounded-xl">
                        <strong>Notes:</strong> {selectedBooking.notes}
                      </p>
                    )}

                    {selectedBooking.specific_details &&
                      Object.keys(selectedBooking.specific_details).length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {Object.entries(selectedBooking.specific_details).map(([k, v]) => (
                            <div
                              key={k}
                              className="bg-white dark:bg-gray-800 rounded-xl p-3 border border-emerald-100/80 dark:border-gray-700"
                            >
                              <span className="text-[10px] font-bold text-gray-400 uppercase block">
                                {k.replace(/_/g, ' ')}
                              </span>
                              <span className="text-xs font-bold text-dark dark:text-white mt-0.5 block">
                                {String(v)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                    {selectedBooking.images && selectedBooking.images.length > 0 && (
                      <div className="flex gap-2 overflow-x-auto pt-1">
                        {selectedBooking.images.map((img, idx) => (
                          <img
                            key={idx}
                            src={img}
                            alt="Client inspo"
                            className="w-20 h-20 object-cover rounded-xl border border-gray-200 shrink-0"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Drawer Footer Operational Controls */}
              <div className="p-5 border-t border-gray-100 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-900 space-y-2.5 shrink-0">
                <div className="flex gap-2.5">
                  {selectedBooking.status === 'Pending' && (
                    <button
                      type="button"
                      disabled={updatingId === selectedBooking.id}
                      onClick={() => handleStatusUpdate(selectedBooking, 'Confirmed')}
                      className="flex-1 py-3 bg-primary hover:bg-green-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle size={16} weight="bold" /> Confirm Appointment
                    </button>
                  )}

                  {selectedBooking.status === 'Confirmed' && (
                    <button
                      type="button"
                      disabled={updatingId === selectedBooking.id}
                      onClick={() =>
                        handleStatusUpdate(selectedBooking, 'Completed', { mark_paid: true })
                      }
                      className="flex-1 py-3 bg-primary hover:bg-green-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle size={16} weight="bold" /> Mark Session Completed
                    </button>
                  )}

                  {selectedBooking.status !== 'Completed' && (
                    <button
                      type="button"
                      onClick={() => openRescheduleModal(selectedBooking)}
                      className="flex-1 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 text-dark dark:text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Pen size={15} /> Reschedule
                    </button>
                  )}
                </div>

                {selectedBooking.status !== 'Cancelled' && selectedBooking.status !== 'Completed' && (
                  <button
                    type="button"
                    disabled={updatingId === selectedBooking.id}
                    onClick={() => {
                      if (window.confirm('Cancel this appointment and notify the client?')) {
                        handleStatusUpdate(selectedBooking, 'Cancelled');
                      }
                    }}
                    className="w-full py-2.5 text-red-600 hover:bg-red-50 rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <XCircle size={15} /> Cancel Appointment
                  </button>
                )}
              </div>
            </>
          );
        })()}
      </Offcanvas>

      {/* ────────────────── REAL RESCHEDULE MODAL ────────────────── */}
      {isRescheduleOpen && selectedBooking && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
          <form
            onSubmit={handleRescheduleSubmit}
            className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-md border border-gray-100 dark:border-gray-800 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95"
          >
            <div className="flex justify-between items-center p-5 border-b border-gray-100 dark:border-gray-800">
              <h3 className="font-bold text-base text-dark dark:text-white">Reschedule Appointment</h3>
              <button
                type="button"
                onClick={() => setIsRescheduleOpen(false)}
                className="p-1.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                    New Date
                  </label>
                  <input
                    type="date"
                    required
                    value={rescheduleDate}
                    onChange={(e) => setRescheduleDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm font-semibold dark:text-white outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                    New Start Time
                  </label>
                  <input
                    type="time"
                    required
                    value={rescheduleTime}
                    onChange={(e) => setRescheduleTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm font-semibold dark:text-white outline-none focus:border-primary"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-100 text-xs font-medium text-gray-700 dark:text-gray-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rescheduleNotify}
                  onChange={(e) => setRescheduleNotify(e.target.checked)}
                  className="w-4 h-4 rounded text-primary"
                />
                <span>
                  Automatically message <strong>{selectedBooking.customer?.name}</strong> with the new date & time
                </span>
              </label>

              <button
                type="submit"
                disabled={rescheduling}
                className="w-full py-3 bg-primary hover:bg-green-700 text-white font-bold rounded-xl text-sm transition-colors disabled:opacity-50 cursor-pointer"
              >
                {rescheduling ? 'Saving & Checking Conflicts...' : 'Save & Update Schedule'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ────────────────── MANUAL NEW BOOKING MODAL ────────────────── */}
      {showNewModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
          <form
            onSubmit={handleCreateManualBooking}
            className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col border border-gray-100 dark:border-gray-800 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95"
          >
            <div className="flex justify-between items-center p-5 border-b border-gray-100 dark:border-gray-800 shrink-0">
              <div>
                <h3 className="font-bold text-base text-dark dark:text-white">New Manual Booking</h3>
                <p className="text-xs text-gray-400">Log a walk-in, phone, or direct DM appointment</p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="p-1.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto flex-1">
              {services.length === 0 ? (
                <div className="p-4 rounded-xl bg-amber-50 text-amber-800 text-xs">
                  You haven't created any services yet.{' '}
                  <Link to="/services" className="font-bold underline">
                    Add a service first
                  </Link>
                  .
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                      Service *
                    </label>
                    <select
                      required
                      value={newBookingForm.service_id}
                      onChange={(e) => {
                        const sid = e.target.value;
                        const svc = services.find((s) => String(s.id) === sid);
                        setNewBookingForm((prev) => ({
                          ...prev,
                          service_id: sid,
                          agreed_price: svc ? String(svc.price) : prev.agreed_price,
                          location_type:
                            svc && svc.service_type !== 'both'
                              ? svc.service_type || 'in_shop'
                              : prev.location_type,
                        }));
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm font-semibold dark:text-white outline-none"
                    >
                      {services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} — ₦{Number(s.price).toLocaleString()} ({s.duration}m)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                        Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={newBookingForm.booking_date}
                        onChange={(e) =>
                          setNewBookingForm({ ...newBookingForm, booking_date: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm font-semibold dark:text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                        Start Time *
                      </label>
                      <input
                        type="time"
                        required
                        value={newBookingForm.booking_time}
                        onChange={(e) =>
                          setNewBookingForm({ ...newBookingForm, booking_time: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm font-semibold dark:text-white outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                        Client Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={newBookingForm.customer_name}
                        onChange={(e) =>
                          setNewBookingForm({ ...newBookingForm, customer_name: e.target.value })
                        }
                        placeholder="e.g. Zainab Musa"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm dark:text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                        WhatsApp Phone
                      </label>
                      <input
                        type="tel"
                        value={newBookingForm.customer_phone}
                        onChange={(e) =>
                          setNewBookingForm({ ...newBookingForm, customer_phone: e.target.value })
                        }
                        placeholder="08012345678"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm dark:text-white outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                        Appointment Mode
                      </label>
                      <select
                        value={newBookingForm.location_type}
                        onChange={(e) =>
                          setNewBookingForm({ ...newBookingForm, location_type: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm dark:text-white outline-none"
                      >
                        <option value="in_shop">In-Shop</option>
                        <option value="home_service">Home Service</option>
                        <option value="online">Online / Virtual</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                        Agreed Price (₦)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={newBookingForm.agreed_price}
                        onChange={(e) =>
                          setNewBookingForm({ ...newBookingForm, agreed_price: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm font-bold dark:text-white outline-none"
                      />
                    </div>
                  </div>

                  {newBookingForm.location_type === 'home_service' && (
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                        Client Home Address
                      </label>
                      <input
                        type="text"
                        value={newBookingForm.customer_address}
                        onChange={(e) =>
                          setNewBookingForm({ ...newBookingForm, customer_address: e.target.value })
                        }
                        placeholder="Full street address & landmark"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm dark:text-white outline-none"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                      Session Notes (Optional)
                    </label>
                    <input
                      type="text"
                      value={newBookingForm.notes}
                      onChange={(e) => setNewBookingForm({ ...newBookingForm, notes: e.target.value })}
                      placeholder="Style preference, deposit notes, etc."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm dark:text-white outline-none"
                    />
                  </div>

                  <div className="space-y-2 pt-1">
                    <label className="flex items-center gap-2.5 text-xs font-medium text-gray-700 dark:text-gray-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newBookingForm.generate_payment_link}
                        onChange={(e) =>
                          setNewBookingForm({
                            ...newBookingForm,
                            generate_payment_link: e.target.checked,
                          })
                        }
                        className="w-4 h-4 rounded text-primary"
                      />
                      <span>Generate Paystack payment link for this booking</span>
                    </label>

                    <label className="flex items-center gap-2.5 text-xs font-medium text-gray-700 dark:text-gray-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newBookingForm.notify_client}
                        onChange={(e) =>
                          setNewBookingForm({ ...newBookingForm, notify_client: e.target.checked })
                        }
                        className="w-4 h-4 rounded text-primary"
                      />
                      <span>Send WhatsApp confirmation to client (if phone provided)</span>
                    </label>
                  </div>
                </>
              )}
            </div>

            <div className="p-5 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creatingBooking || services.length === 0}
                className="px-5 py-2.5 rounded-xl bg-primary hover:bg-green-700 text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
              >
                {creatingBooking ? 'Creating...' : 'Create Booking'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Bookings;
