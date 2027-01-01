import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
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
  Pen,
  X,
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
import { getAvatarInitials } from '../../../utils/formatters';
import {
  AppSectionLabel,
  AppCard,
  AppStatCard,
  AppPageHeader,
  PillButton,
  AppBadge,
} from '../../../components/ui/AppUI';

const INPUT_CLASS =
  'w-full h-10 px-3.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:bg-[var(--card)] focus:border-[var(--primary)] outline-none transition-colors';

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
      tone: 'warning',
    };
  }
  if (loc === 'online') {
    return {
      label: 'Online / Virtual Session',
      detail: 'Remote appointment',
      tone: 'info',
    };
  }
  return {
    label: 'In-Shop Appointment',
    detail: 'Client visits your studio/shop',
    tone: 'neutral',
  };
};

const getPaymentMeta = (booking) => {
  const ps = booking?.payment_status || 'unpaid';
  if (ps === 'paid') {
    return { label: 'Paid Full', tone: 'success' };
  }
  if (ps === 'deposit_paid') {
    return { label: 'Deposit Paid', tone: 'mint' };
  }
  if (ps === 'pay_at_appointment') {
    return { label: 'Pay at Session', tone: 'info' };
  }
  return { label: 'Awaiting Payment', tone: 'warning' };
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
  const [viewMode, setViewMode] = useState('agenda');
  const [filterTab, setFilterTab] = useState('upcoming');
  const [searchTerm, setSearchTerm] = useState('');

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [generatingLink, setGeneratingLink] = useState(false);

  const [isRescheduleOpen, setIsRescheduleOpen] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');
  const [rescheduleNotify, setRescheduleNotify] = useState(true);
  const [rescheduling, setRescheduling] = useState(false);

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
        res.data?.client_notified ? 'Appointment rescheduled & client notified!' : 'Appointment rescheduled!',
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
    const startOfWeek = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() + mondayDiff + weekOffset * 7
    );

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

  const getInitials = (name) => getAvatarInitials(name, 'CL');

  return (
    <div className="space-y-6">
      {!isOnline && (
        <div className="bg-[var(--badge-warning-bg)] text-[var(--badge-warning-text)] px-4 py-3 rounded-xl text-xs font-medium text-center border border-[var(--badge-warning-dot)]/30">
          Offline Mode — showing cached state only.
        </div>
      )}

      {/* HEADER */}
      <AppPageHeader
        title="Bookings"
        subtitle="Track AI-booked appointments, deposits, client intake notes, and daily sessions."
        actions={
          <>
            <div className="inline-flex bg-[var(--card)] border border-[var(--border)] p-1 rounded-lg">
              <button
                type="button"
                onClick={() => setViewMode('agenda')}
                className={`px-3 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  viewMode === 'agenda'
                    ? 'bg-[var(--nav-active-bg)] text-[var(--nav-active-text)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                <ListIcon size={13} /> Agenda
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewMode('timeline');
                  setFilterTab('day');
                }}
                className={`px-3 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  viewMode === 'timeline'
                    ? 'bg-[var(--nav-active-bg)] text-[var(--nav-active-text)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                <TimelineIcon size={13} /> Day Timeline
              </button>
            </div>

            <PillButton type="button" variant="primary" onClick={() => setShowNewModal(true)}>
              <Plus size={15} weight="bold" />
              New Booking
            </PillButton>
          </>
        }
      />

      {/* KPI ROW — No decorative icon circles, Confirmed Value is the single dark highlight card */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <AppStatCard
          highlight
          label="Confirmed Value"
          value={`₦${stats.confirmedValue.toLocaleString()}`}
          sub="Confirmed & completed sessions"
        />
        <AppStatCard label="Upcoming Confirmed" value={stats.upcomingConfirmed} sub="Scheduled ahead" />
        <AppStatCard
          label="Awaiting Payment"
          value={stats.awaitingPayment}
          sub="Pending deposit or checkout"
          attention={stats.awaitingPayment > 0}
        />
        <AppStatCard label="Completed Sessions" value={stats.completed} sub="Fulfilled appointments" />
      </div>

      {/* WEEK STRIP */}
      <AppCard className="p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <CalendarIcon size={15} className="text-[var(--primary)]" />
            <span className="font-display text-sm font-semibold text-[var(--text)]">
              {formatReadableDate(weekDates[0]?.date, { month: 'short', day: 'numeric' })} –{' '}
              {formatReadableDate(weekDates[6]?.date, { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <PillButton variant="outline" size="xs" onClick={() => setWeekOffset((p) => p - 1)}>
              <ChevronLeft size={14} />
            </PillButton>
            <PillButton
              variant="secondary"
              size="xs"
              onClick={() => {
                setWeekOffset(0);
                setSelectedDate(todayStr);
                setFilterTab('day');
              }}
            >
              Today
            </PillButton>
            <PillButton variant="outline" size="xs" onClick={() => setWeekOffset((p) => p + 1)}>
              <ChevronRight size={14} />
            </PillButton>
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
                  'flex flex-col items-center py-2.5 px-1 rounded-lg transition-colors cursor-pointer border',
                  isSelected
                    ? 'bg-[var(--primary)] text-[var(--on-primary)] border-[var(--primary)]'
                    : isToday
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)] border-[var(--primary-soft-border)]'
                    : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--border-strong)]'
                )}
              >
                <span className="font-mono-labels text-[10px] uppercase opacity-80">{d.dayName}</span>
                <span className="font-display text-sm font-bold mt-0.5 tabular-nums">{d.dayNum}</span>
                {d.count > 0 ? (
                  <span
                    className={`mt-1 text-[10px] font-mono font-bold px-1.5 rounded-full ${
                      isSelected ? 'bg-black/15 text-current' : 'bg-[var(--accent)] text-[var(--on-accent)]'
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
      </AppCard>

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
          ].map((tab) => {
            const active = filterTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setFilterTab(tab.id);
                  if (tab.id !== 'day' && viewMode === 'timeline') {
                    setViewMode('agenda');
                  }
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--nav-active-bg)] text-[var(--nav-active-text)] border-[var(--nav-active-border)]'
                    : 'bg-[var(--card)] text-[var(--text-muted)] border-[var(--border)] hover:text-[var(--text)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={14} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search client or service..."
            className="w-full h-9 pl-8.5 pr-3.5 bg-[var(--card)] border border-[var(--border)] rounded-lg text-xs text-[var(--text)] placeholder-[var(--text-muted)] outline-none focus:border-[var(--primary)]"
          />
        </div>
      </div>

      {/* MAIN CONTENT */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 bg-[var(--card)] border border-[var(--border)] rounded-xl animate-pulse"
            />
          ))}
        </div>
      ) : services.length === 0 && bookings.length === 0 ? (
        <AppCard className="p-12 text-center space-y-3">
          <Briefcase size={36} className="mx-auto text-[var(--text-muted)] opacity-50" />
          <h3 className="font-display text-base font-semibold text-[var(--text)]">Set up your services first</h3>
          <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
            Add your service offerings and operating hours so clients can start booking slots with Kasi AI.
          </p>
          <div className="pt-2">
            <Link to="/services" className="no-underline inline-block">
              <PillButton variant="primary">Go to Services Catalog →</PillButton>
            </Link>
          </div>
        </AppCard>
      ) : viewMode === 'agenda' ? (
        displayedBookings.length === 0 ? (
          <AppCard className="p-12 text-center space-y-2">
            <CalendarDays size={36} className="mx-auto text-[var(--text-muted)] opacity-50 mb-1" />
            <h3 className="font-display text-base font-semibold text-[var(--text)]">No bookings in this view</h3>
            <p className="text-xs text-[var(--text-muted)]">
              Switch filter tabs above or click <strong>New Booking</strong> to add a walk-in appointment.
            </p>
          </AppCard>
        ) : (
          <div className="space-y-3">
            {displayedBookings.map((b) => {
              const locMeta = getLocationMeta(b);
              const payMeta = getPaymentMeta(b);
              const price = Number(b.agreed_price ?? b.service?.price ?? 0);

              return (
                <AppCard
                  key={b.id}
                  padded={false}
                  hoverable
                  onClick={() => setSelectedBooking(b)}
                  className="p-4 sm:p-5 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-[var(--primary)] text-[var(--on-primary)] font-bold text-xs flex items-center justify-center shrink-0">
                      {getInitials(b.customer?.name)}
                    </div>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display font-semibold text-[var(--text)] text-sm sm:text-base">
                          {b.customer?.name || 'Client'}
                        </h3>
                        <AppBadge status={b.status} dot />
                        <AppBadge tone={payMeta.tone}>{payMeta.label}</AppBadge>
                      </div>

                      <p className="text-xs sm:text-sm font-medium text-[var(--text-secondary)]">
                        {b.service?.name || 'Service'} ·{' '}
                        <span className="text-[var(--primary)] font-semibold tabular-nums">
                          ₦{price.toLocaleString()}
                        </span>
                      </p>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)] pt-0.5">
                        <span className="inline-flex items-center gap-1 font-medium text-[var(--text)]">
                          <CalendarIcon size={13} className="text-[var(--primary)]" />
                          {formatReadableDate(b.booking_date, {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium">
                          <Clock size={13} className="text-[var(--primary)]" />
                          {formatTime12(b.booking_time)} – {formatTime12(b.end_time)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={13} />
                          {locMeta.label}
                        </span>
                      </div>

                      {b.ai_summary && (
                        <p className="text-xs text-[var(--text-muted)] line-clamp-1 pt-0.5 italic">
                          &ldquo;{b.ai_summary}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                    {b.status === 'Pending' && (
                      <PillButton
                        type="button"
                        variant="secondary"
                        size="sm"
                        disabled={updatingId === b.id}
                        onClick={() => handleStatusUpdate(b, 'Confirmed')}
                      >
                        Confirm
                      </PillButton>
                    )}
                    {b.status === 'Confirmed' && (
                      <PillButton
                        type="button"
                        variant="primary"
                        size="sm"
                        disabled={updatingId === b.id}
                        onClick={() => handleStatusUpdate(b, 'Completed', { mark_paid: true })}
                      >
                        Mark Done
                      </PillButton>
                    )}
                    {b.status !== 'Completed' && b.status !== 'Cancelled' && (
                      <PillButton
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedBooking(b);
                          openRescheduleModal(b);
                        }}
                      >
                        Reschedule
                      </PillButton>
                    )}
                    <PillButton type="button" variant="ghost" size="xs" onClick={() => setSelectedBooking(b)}>
                      <ChevronRight size={15} />
                    </PillButton>
                  </div>
                </AppCard>
              );
            })}
          </div>
        )
      ) : (
        /* DAY TIMELINE VIEW */
        <AppCard>
          <h3 className="font-display text-base font-semibold text-[var(--text)] mb-5">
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
                <div key={hour} className="relative min-h-[68px] border-t border-[var(--border)] py-3.5">
                  <span className="absolute -top-2.5 left-0 bg-[var(--card)] pr-3 font-mono text-[11px] font-semibold text-[var(--text-muted)]">
                    {displayHour} {ampm}
                  </span>

                  <div className="pl-16 space-y-2">
                    {hourBookings.map((b) => {
                      const payMeta = getPaymentMeta(b);
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setSelectedBooking(b)}
                          className="w-full text-left p-3.5 rounded-xl bg-[var(--primary-soft)] border border-[var(--primary-soft-border)] hover:border-[var(--primary)] flex items-center justify-between gap-4 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="text-[var(--primary)] font-mono font-bold text-xs shrink-0">
                              <div>{formatTime12(b.booking_time)}</div>
                              <div className="text-[10px] opacity-75">{formatTime12(b.end_time)}</div>
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-xs sm:text-sm text-[var(--text)] truncate">
                                {b.customer?.name || 'Client'} — {b.service?.name}
                              </p>
                              <p className="text-xs text-[var(--text-muted)] truncate">{getLocationMeta(b).label}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <AppBadge tone={payMeta.tone}>{payMeta.label}</AppBadge>
                            <span className="text-xs sm:text-sm font-bold text-[var(--text)] tabular-nums">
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
        </AppCard>
      )}

      {/* BOOKING DETAILS OFFCANVAS DRAWER */}
      <Offcanvas
        isOpen={Boolean(selectedBooking)}
        onClose={() => setSelectedBooking(null)}
        maxWidthClass="max-w-lg"
      >
        {selectedBooking &&
          (() => {
            const locMeta = getLocationMeta(selectedBooking);
            const payMeta = getPaymentMeta(selectedBooking);
            const totalPrice = Number(selectedBooking.agreed_price ?? selectedBooking.service?.price ?? 0);
            const depositAmt = Number(selectedBooking.deposit_amount ?? totalPrice);
            const balanceDue = Number(selectedBooking.balance_due ?? Math.max(0, totalPrice - depositAmt));
            const cleanWaPhone = (selectedBooking.customer?.phone || '').replace(/[^0-9]/g, '');

            return (
              <>
                <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)] shrink-0 bg-[var(--card)]">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[var(--primary)] text-[var(--on-primary)] font-bold text-xs flex items-center justify-center">
                      {getInitials(selectedBooking.customer?.name)}
                    </div>
                    <div>
                      <h2 className="font-display text-base font-semibold text-[var(--text)] leading-tight">
                        {selectedBooking.customer?.name || 'Client'}
                      </h2>
                      <p className="text-xs font-mono text-[var(--text-muted)]">
                        {selectedBooking.reference || `Booking #${selectedBooking.id}`}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedBooking(null)}
                    className="w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] flex items-center justify-center cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--surface-subtle)] border border-[var(--border)] p-4 rounded-xl">
                    <div>
                      <AppSectionLabel className="block">Service</AppSectionLabel>
                      <p className="font-display text-sm sm:text-base font-semibold text-[var(--text)] mt-0.5">
                        {selectedBooking.service?.name || 'Service Session'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <AppBadge status={selectedBooking.status} dot />
                      <AppBadge tone={payMeta.tone}>{payMeta.label}</AppBadge>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--card)]">
                      <AppSectionLabel className="block mb-1">Date &amp; Time</AppSectionLabel>
                      <p className="text-xs font-semibold text-[var(--text)]">
                        {formatReadableDate(selectedBooking.booking_date, {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                      <p className="text-xs font-semibold text-[var(--primary)] mt-0.5">
                        {formatTime12(selectedBooking.booking_time)} – {formatTime12(selectedBooking.end_time)}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--card)]">
                      <AppSectionLabel className="block mb-1">Appointment Mode</AppSectionLabel>
                      <p className="text-xs font-semibold text-[var(--text)]">{locMeta.label}</p>
                      <p className="text-[11px] text-[var(--text-muted)] mt-0.5 break-words">{locMeta.detail}</p>
                    </div>
                  </div>

                  {(selectedBooking.customer?.phone || selectedBooking.customer?.email) && (
                    <div className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--card)] flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <AppSectionLabel className="block mb-1">Client Contact</AppSectionLabel>
                        {selectedBooking.customer?.phone && (
                          <p className="text-xs font-mono font-semibold text-[var(--text)] flex items-center gap-1.5">
                            <Phone size={13} className="text-[var(--primary)]" />
                            {selectedBooking.customer.phone}
                          </p>
                        )}
                        {selectedBooking.customer?.email && (
                          <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
                            {selectedBooking.customer.email}
                          </p>
                        )}
                      </div>
                      {cleanWaPhone && (
                        <a
                          href={`https://wa.me/${cleanWaPhone}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="no-underline shrink-0"
                        >
                          <PillButton variant="primary" size="sm" type="button">
                            <WhatsappLogo size={14} weight="fill" />
                            WhatsApp
                          </PillButton>
                        </a>
                      )}
                    </div>
                  )}

                  <div className="p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[var(--text-muted)]">Agreed Session Price</span>
                      <span className="font-semibold text-[var(--text)] tabular-nums">
                        ₦{totalPrice.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--text-muted)]">Upfront / Deposit</span>
                      <span className="font-semibold text-[var(--primary)] tabular-nums">
                        ₦{depositAmt.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-[var(--border)]">
                      <span className="font-semibold text-[var(--text)]">Remaining Balance</span>
                      <span className="font-bold text-[var(--text)] tabular-nums">₦{balanceDue.toLocaleString()}</span>
                    </div>

                    {selectedBooking.payment_link ? (
                      <div className="pt-2 flex items-center gap-2">
                        <input
                          type="text"
                          readOnly
                          value={selectedBooking.payment_link}
                          className="flex-1 h-9 px-3 rounded-lg bg-[var(--card)] border border-[var(--border)] text-[11px] font-mono text-[var(--text-secondary)]"
                        />
                        <PillButton
                          type="button"
                          variant="dark"
                          size="sm"
                          onClick={() => {
                            navigator.clipboard?.writeText(selectedBooking.payment_link);
                            addToast('Payment link copied!', 'success');
                          }}
                        >
                          <Copy size={13} /> Copy
                        </PillButton>
                      </div>
                    ) : (
                      selectedBooking.payment_status === 'unpaid' &&
                      selectedBooking.status !== 'Cancelled' && (
                        <PillButton
                          type="button"
                          variant="outline"
                          className="w-full mt-2"
                          disabled={generatingLink}
                          onClick={() => handleGeneratePaymentLink(selectedBooking)}
                        >
                          {generatingLink ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <LinkIcon size={14} />
                          )}
                          <span>Generate &amp; Copy Paystack Link</span>
                        </PillButton>
                      )
                    )}
                  </div>

                  {(selectedBooking.ai_summary ||
                    selectedBooking.notes ||
                    (selectedBooking.specific_details &&
                      Object.keys(selectedBooking.specific_details).length > 0) ||
                    (selectedBooking.images && selectedBooking.images.length > 0)) && (
                    <div className="bg-[var(--primary-soft)] border border-[var(--primary-soft-border)] rounded-xl p-4 space-y-3">
                      <AppSectionLabel className="text-[var(--primary)] flex items-center gap-1.5">
                        <Sparkles size={13} weight="fill" /> AI Intake &amp; Notes
                      </AppSectionLabel>

                      {selectedBooking.ai_summary && (
                        <p className="text-xs text-[var(--text)] leading-relaxed">{selectedBooking.ai_summary}</p>
                      )}

                      {selectedBooking.notes && (
                        <p className="text-xs text-[var(--text-secondary)] bg-[var(--card)] border border-[var(--border)] p-3 rounded-lg">
                          <strong>Notes:</strong> {selectedBooking.notes}
                        </p>
                      )}

                      {selectedBooking.specific_details &&
                        Object.keys(selectedBooking.specific_details).length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {Object.entries(selectedBooking.specific_details).map(([k, v]) => (
                              <div
                                key={k}
                                className="bg-[var(--card)] rounded-lg p-2.5 border border-[var(--border)]"
                              >
                                <AppSectionLabel className="block">{k.replace(/_/g, ' ')}</AppSectionLabel>
                                <span className="text-xs font-semibold text-[var(--text)] mt-0.5 block">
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
                              alt="Client reference"
                              className="w-20 h-20 object-cover rounded-lg border border-[var(--border)] shrink-0"
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="px-6 py-4 border-t border-[var(--border)] bg-[var(--surface-subtle)] space-y-2 shrink-0">
                  <div className="flex gap-2.5">
                    {selectedBooking.status === 'Pending' && (
                      <PillButton
                        type="button"
                        variant="primary"
                        className="flex-1"
                        disabled={updatingId === selectedBooking.id}
                        onClick={() => handleStatusUpdate(selectedBooking, 'Confirmed')}
                      >
                        <CheckCircle size={15} weight="bold" /> Confirm Appointment
                      </PillButton>
                    )}

                    {selectedBooking.status === 'Confirmed' && (
                      <PillButton
                        type="button"
                        variant="primary"
                        className="flex-1"
                        disabled={updatingId === selectedBooking.id}
                        onClick={() => handleStatusUpdate(selectedBooking, 'Completed', { mark_paid: true })}
                      >
                        <CheckCircle size={15} weight="bold" /> Mark Session Completed
                      </PillButton>
                    )}

                    {selectedBooking.status !== 'Completed' && (
                      <PillButton
                        type="button"
                        variant="outline"
                        className="flex-1"
                        onClick={() => openRescheduleModal(selectedBooking)}
                      >
                        <Pen size={14} /> Reschedule
                      </PillButton>
                    )}
                  </div>

                  {selectedBooking.status !== 'Cancelled' && selectedBooking.status !== 'Completed' && (
                    <PillButton
                      type="button"
                      variant="dangerSoft"
                      className="w-full"
                      disabled={updatingId === selectedBooking.id}
                      onClick={() => {
                        if (window.confirm('Cancel this appointment and notify the client?')) {
                          handleStatusUpdate(selectedBooking, 'Cancelled');
                        }
                      }}
                    >
                      <XCircle size={14} /> Cancel Appointment
                    </PillButton>
                  )}
                </div>
              </>
            );
          })()}
      </Offcanvas>

      {/* RESCHEDULE MODAL (Portalled) */}
      {isRescheduleOpen &&
        selectedBooking &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="kasi-portal fixed inset-0 z-[120] flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4">
            <form
              onSubmit={handleRescheduleSubmit}
              className="bg-[var(--card)] text-[var(--text)] rounded-xl w-full max-w-md border border-[var(--border)] shadow-[0_20px_50px_rgba(0,0,0,0.22)] overflow-hidden"
            >
              <div className="flex justify-between items-center px-6 py-4 border-b border-[var(--border)]">
                <h3 className="font-display font-semibold text-base text-[var(--text)]">Reschedule Appointment</h3>
                <button
                  type="button"
                  onClick={() => setIsRescheduleOpen(false)}
                  className="w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] flex items-center justify-center cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <AppSectionLabel as="label" className="block mb-1.5">
                      New Date
                    </AppSectionLabel>
                    <input
                      type="date"
                      required
                      value={rescheduleDate}
                      onChange={(e) => setRescheduleDate(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <AppSectionLabel as="label" className="block mb-1.5">
                      New Start Time
                    </AppSectionLabel>
                    <input
                      type="time"
                      required
                      value={rescheduleTime}
                      onChange={(e) => setRescheduleTime(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2.5 p-3 rounded-lg bg-[var(--primary-soft)] border border-[var(--primary-soft-border)] text-xs text-[var(--text)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rescheduleNotify}
                    onChange={(e) => setRescheduleNotify(e.target.checked)}
                    className="w-4 h-4 rounded accent-[var(--primary)]"
                  />
                  <span>
                    Automatically message <strong>{selectedBooking.customer?.name}</strong> with the new date &amp; time
                  </span>
                </label>

                <PillButton type="submit" variant="primary" className="w-full h-10" disabled={rescheduling}>
                  {rescheduling ? 'Saving & Checking Conflicts...' : 'Save & Update Schedule'}
                </PillButton>
              </div>
            </form>
          </div>,
          document.body
        )}

      {/* MANUAL NEW BOOKING MODAL (Portalled) */}
      {showNewModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="kasi-portal fixed inset-0 z-[120] flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4">
            <form
              onSubmit={handleCreateManualBooking}
              className="bg-[var(--card)] text-[var(--text)] rounded-xl w-full max-w-lg max-h-[90vh] flex flex-col border border-[var(--border)] shadow-[0_20px_50px_rgba(0,0,0,0.22)] overflow-hidden"
            >
              <div className="flex justify-between items-start px-6 py-4 border-b border-[var(--border)] shrink-0">
                <div>
                  <h3 className="font-display font-semibold text-base text-[var(--text)]">New Manual Booking</h3>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Log a walk-in, phone, or direct DM appointment
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] flex items-center justify-center cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="p-6 space-y-4 overflow-y-auto flex-1">
                {services.length === 0 ? (
                  <div className="p-4 rounded-xl bg-[var(--badge-warning-bg)] text-[var(--badge-warning-text)] text-xs">
                    You haven&apos;t created any services yet.{' '}
                    <Link to="/services" className="font-bold underline">
                      Add a service first
                    </Link>
                    .
                  </div>
                ) : (
                  <>
                    <div>
                      <AppSectionLabel as="label" className="block mb-1.5">
                        Service *
                      </AppSectionLabel>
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
                        className={INPUT_CLASS}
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
                        <AppSectionLabel as="label" className="block mb-1.5">
                          Date *
                        </AppSectionLabel>
                        <input
                          type="date"
                          required
                          value={newBookingForm.booking_date}
                          onChange={(e) =>
                            setNewBookingForm({ ...newBookingForm, booking_date: e.target.value })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <AppSectionLabel as="label" className="block mb-1.5">
                          Start Time *
                        </AppSectionLabel>
                        <input
                          type="time"
                          required
                          value={newBookingForm.booking_time}
                          onChange={(e) =>
                            setNewBookingForm({ ...newBookingForm, booking_time: e.target.value })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <AppSectionLabel as="label" className="block mb-1.5">
                          Client Name *
                        </AppSectionLabel>
                        <input
                          type="text"
                          required
                          value={newBookingForm.customer_name}
                          onChange={(e) =>
                            setNewBookingForm({ ...newBookingForm, customer_name: e.target.value })
                          }
                          placeholder="e.g. Zainab Musa"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <AppSectionLabel as="label" className="block mb-1.5">
                          WhatsApp Phone
                        </AppSectionLabel>
                        <input
                          type="tel"
                          value={newBookingForm.customer_phone}
                          onChange={(e) =>
                            setNewBookingForm({ ...newBookingForm, customer_phone: e.target.value })
                          }
                          placeholder="08012345678"
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <AppSectionLabel as="label" className="block mb-1.5">
                          Appointment Mode
                        </AppSectionLabel>
                        <select
                          value={newBookingForm.location_type}
                          onChange={(e) =>
                            setNewBookingForm({ ...newBookingForm, location_type: e.target.value })
                          }
                          className={INPUT_CLASS}
                        >
                          <option value="in_shop">In-Shop</option>
                          <option value="home_service">Home Service</option>
                          <option value="online">Online / Virtual</option>
                        </select>
                      </div>
                      <div>
                        <AppSectionLabel as="label" className="block mb-1.5">
                          Agreed Price (₦)
                        </AppSectionLabel>
                        <input
                          type="number"
                          min="0"
                          value={newBookingForm.agreed_price}
                          onChange={(e) =>
                            setNewBookingForm({ ...newBookingForm, agreed_price: e.target.value })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    {newBookingForm.location_type === 'home_service' && (
                      <div>
                        <AppSectionLabel as="label" className="block mb-1.5">
                          Client Home Address
                        </AppSectionLabel>
                        <input
                          type="text"
                          value={newBookingForm.customer_address}
                          onChange={(e) =>
                            setNewBookingForm({ ...newBookingForm, customer_address: e.target.value })
                          }
                          placeholder="Full street address & landmark"
                          className={INPUT_CLASS}
                        />
                      </div>
                    )}

                    <div>
                      <AppSectionLabel as="label" className="block mb-1.5">
                        Session Notes (Optional)
                      </AppSectionLabel>
                      <input
                        type="text"
                        value={newBookingForm.notes}
                        onChange={(e) => setNewBookingForm({ ...newBookingForm, notes: e.target.value })}
                        placeholder="Style preference, deposit notes, etc."
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div className="space-y-2 pt-1">
                      <label className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newBookingForm.generate_payment_link}
                          onChange={(e) =>
                            setNewBookingForm({
                              ...newBookingForm,
                              generate_payment_link: e.target.checked,
                            })
                          }
                          className="w-4 h-4 rounded accent-[var(--primary)]"
                        />
                        <span>Generate Paystack payment link for this booking</span>
                      </label>

                      <label className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newBookingForm.notify_client}
                          onChange={(e) =>
                            setNewBookingForm({ ...newBookingForm, notify_client: e.target.checked })
                          }
                          className="w-4 h-4 rounded accent-[var(--primary)]"
                        />
                        <span>Send WhatsApp confirmation to client (if phone provided)</span>
                      </label>
                    </div>
                  </>
                )}
              </div>

              <div className="px-6 py-4 border-t border-[var(--border)] bg-[var(--surface-subtle)] flex justify-end gap-2.5 shrink-0">
                <PillButton type="button" variant="outline" onClick={() => setShowNewModal(false)}>
                  Cancel
                </PillButton>
                <PillButton
                  type="submit"
                  variant="primary"
                  disabled={creatingBooking || services.length === 0}
                >
                  {creatingBooking ? 'Creating...' : 'Create Booking'}
                </PillButton>
              </div>
            </form>
          </div>,
          document.body
        )}
    </div>
  );
};

export default Bookings;
