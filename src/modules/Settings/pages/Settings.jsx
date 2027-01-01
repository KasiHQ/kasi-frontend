import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useTheme } from '../../../context/ThemeContext';
import api from '../../../api/axios';
import {
  FloppyDisk as Save,
  Buildings as Building,
  MapPin,
  CreditCard,
  Check,
  ClockCounterClockwise as History,
  Lightning as Zap,
  Question as HelpCircle,
  ArrowSquareOut as ExternalLink,
  Wallet,
  ShieldCheck,
  Bank as Landmark,
  CheckCircle,
  Warning as AlertTriangle,
  Truck,
  X,
  Plus,
  Trash,
  Star,
  Palette,
  Sun,
  Moon,
  Desktop,
} from '@phosphor-icons/react';
import { SiWhatsapp, SiTelegram, SiInstagram, SiMessenger } from 'react-icons/si';
import ActivityLogsTable from '../components/ActivityLogsTable';
import IntegrationsTab from '../components/IntegrationsTab';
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

const INPUT_CLASS =
  'w-full h-10 px-3.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:bg-[var(--card)] focus:border-[var(--primary)] outline-none transition-colors';

const TEXTAREA_CLASS =
  'w-full px-3.5 py-2.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:bg-[var(--card)] focus:border-[var(--primary)] outline-none transition-colors resize-none';

/* ── Tab Button ───────────────────────────────────── */
const TabButton = ({ active, icon: Icon, label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer shrink-0 border ${
      active
        ? 'bg-[var(--nav-active-bg)] text-[var(--nav-active-text)] border-[var(--nav-active-border)]'
        : 'bg-transparent text-[var(--text-muted)] border-transparent hover:bg-[var(--surface-muted)] hover:text-[var(--text)]'
    }`}
  >
    <Icon size={14} className={active ? 'text-[var(--accent)] shrink-0' : 'shrink-0'} />
    <span>{label}</span>
  </button>
);

/* ── Integration Platform Row ─────────────────────── */
const PlatformCard = ({
  icon: Icon,
  iconColor = 'text-[var(--text)]',
  name,
  description,
  connected,
  onConnect,
  onDisconnect,
  loading: cardLoading,
}) => (
  <div className="flex items-center justify-between py-3.5 border-b border-[var(--border)] last:border-b-0 gap-3">
    <div className="flex items-center gap-3 min-w-0">
      <Icon size={18} className={`${iconColor} shrink-0`} />
      <div className="min-w-0">
        <p className="font-semibold text-[var(--text)] text-xs sm:text-sm truncate">{name}</p>
        <p className="text-[11px] text-[var(--text-muted)] truncate">{description}</p>
      </div>
    </div>
    <div className="flex items-center gap-2 shrink-0">
      {connected ? (
        <>
          <AppBadge tone="success" dot>
            Connected
          </AppBadge>
          <PillButton variant="dangerSoft" size="xs" onClick={onDisconnect} disabled={cardLoading}>
            Disconnect
          </PillButton>
        </>
      ) : (
        <PillButton variant="dark" size="xs" onClick={onConnect} disabled={cardLoading}>
          Connect
        </PillButton>
      )}
    </div>
  </div>
);

/* ── Integration Modal (Portalled) ────────────────── */
const PlatformModal = ({ isOpen, onClose, platform }) => {
  if (!isOpen || !platform || typeof document === 'undefined') return null;
  return createPortal(
    <div
      className="kasi-portal fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="relative bg-[var(--card)] text-[var(--text)] rounded-xl border border-[var(--border)] shadow-[0_20px_50px_rgba(0,0,0,0.22)] w-full max-w-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[var(--border)] flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-[var(--text)] capitalize tracking-[-0.02em]">
            {platform} Integration
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>
        <div className="p-5">
          <IntegrationsTab standalone={false} focusedPlatform={platform} />
        </div>
      </div>
    </div>,
    document.body
  );
};

/* ── Appearance Tab Component ─────────────────────── */
const AppearanceTab = () => {
  const { appearance, setAppearance, resolvedTheme, systemDark } = useTheme();

  const options = [
    {
      id: 'light',
      label: 'Light',
      badge: 'Default',
      description: 'Clean warm-paper canvas and crisp white cards matched to the Kasi Dashboard.',
      icon: Sun,
      preview: {
        bg: '#F4F6F1',
        sidebar: '#FFFFFF',
        card: '#FFFFFF',
        border: '#E4E8DF',
        heroBg: '#0B0F0C',
        heroAccent: '#DBF361',
        navBg: '#0B0F0C',
        text: '#0B0F0C',
        muted: '#4E5851',
        bar: '#1A7A4A',
      },
    },
    {
      id: 'dark',
      label: 'Dark',
      description: 'Low-glare forest charcoal surfaces with high-contrast emerald and lime details.',
      icon: Moon,
      preview: {
        bg: '#121412',
        sidebar: '#191c1a',
        card: '#1d211e',
        border: '#2a2f2b',
        heroBg: '#17271e',
        heroAccent: '#dcf576',
        navBg: '#17271e',
        text: '#e9e8e2',
        muted: '#a3a8a2',
        bar: '#4cc38a',
      },
    },
    {
      id: 'system',
      label: 'System',
      description: `Follows your device colour scheme automatically (currently ${systemDark ? 'Dark' : 'Light'}).`,
      icon: Desktop,
      isSplit: true,
    },
  ];

  return (
    <AppCard className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <AppSectionLabel className="block mb-1">Workspace Theme</AppSectionLabel>
          <h2 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">
            Appearance
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Choose how the Kasi dashboard looks when you are signed in. Applies immediately and persists across sessions.
          </p>
        </div>
        <AppBadge tone="mint" dot>
          Active: {appearance === 'system' ? `System (${resolvedTheme === 'dark' ? 'Dark' : 'Light'})` : appearance === 'dark' ? 'Dark' : 'Light'}
        </AppBadge>
      </div>

      <div
        role="radiogroup"
        aria-label="Appearance mode"
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        {options.map((opt) => {
          const selected = appearance === opt.id;
          const Icon = opt.icon;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setAppearance(opt.id)}
              className={`text-left rounded-xl p-4 border transition-all cursor-pointer flex flex-col justify-between gap-3.5 ${
                selected
                  ? 'bg-[var(--primary-soft)] border-[var(--primary)] ring-1 ring-[var(--primary)]/40'
                  : 'bg-[var(--surface-subtle)] border-[var(--border)] hover:border-[var(--border-strong)]'
              }`}
            >
              {/* Miniature App Shell Preview */}
              <div className="w-full h-24 rounded-lg overflow-hidden border border-[var(--border)] relative select-none">
                {opt.isSplit ? (
                  <div className="grid grid-cols-2 w-full h-full">
                    {/* Left half: Light */}
                    <div className="p-2 flex gap-1.5" style={{ backgroundColor: '#F4F6F1', borderRight: '1px solid #E4E8DF' }}>
                      <div className="w-5 h-full rounded p-1 flex flex-col gap-1" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E4E8DF' }}>
                        <div className="h-1.5 rounded-full" style={{ backgroundColor: '#0B0F0C' }} />
                        <div className="h-1 rounded-full" style={{ backgroundColor: '#ECEFE8' }} />
                      </div>
                      <div className="flex-1 flex flex-col gap-1.5">
                        <div className="h-7 rounded p-1.5 flex flex-col justify-between" style={{ backgroundColor: '#0B0F0C' }}>
                          <div className="w-4 h-1 rounded-full" style={{ backgroundColor: '#DBF361' }} />
                          <div className="w-8 h-1.5 rounded-full" style={{ backgroundColor: '#FFFFFF' }} />
                        </div>
                        <div className="flex-1 rounded p-1.5 flex items-end gap-1" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E4E8DF' }}>
                          <div className="w-2 h-3 rounded-t-xs" style={{ backgroundColor: '#1A7A4A' }} />
                          <div className="w-2 h-5 rounded-t-xs" style={{ backgroundColor: '#1A7A4A' }} />
                          <div className="w-2 h-4 rounded-t-xs" style={{ backgroundColor: '#1A7A4A' }} />
                        </div>
                      </div>
                    </div>
                    {/* Right half: Dark */}
                    <div className="p-2 flex gap-1.5" style={{ backgroundColor: '#121412' }}>
                      <div className="w-5 h-full rounded p-1 flex flex-col gap-1" style={{ backgroundColor: '#191c1a', border: '1px solid #2a2f2b' }}>
                        <div className="h-1.5 rounded-full" style={{ backgroundColor: '#17271e', border: '1px solid #dcf576' }} />
                        <div className="h-1 rounded-full" style={{ backgroundColor: '#242925' }} />
                      </div>
                      <div className="flex-1 flex flex-col gap-1.5">
                        <div className="h-7 rounded p-1.5 flex flex-col justify-between" style={{ backgroundColor: '#17271e', borderTop: '2px solid #dcf576' }}>
                          <div className="w-4 h-1 rounded-full" style={{ backgroundColor: '#dcf576' }} />
                          <div className="w-8 h-1.5 rounded-full" style={{ backgroundColor: '#e9e8e2' }} />
                        </div>
                        <div className="flex-1 rounded p-1.5 flex items-end gap-1" style={{ backgroundColor: '#1d211e', border: '1px solid #2a2f2b' }}>
                          <div className="w-2 h-3 rounded-t-xs" style={{ backgroundColor: '#4cc38a' }} />
                          <div className="w-2 h-5 rounded-t-xs" style={{ backgroundColor: '#4cc38a' }} />
                          <div className="w-2 h-4 rounded-t-xs" style={{ backgroundColor: '#4cc38a' }} />
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-full p-2 flex gap-2" style={{ backgroundColor: opt.preview.bg }}>
                    <div
                      className="w-10 h-full rounded p-1.5 flex flex-col gap-1"
                      style={{ backgroundColor: opt.preview.sidebar, border: `1px solid ${opt.preview.border}` }}
                    >
                      <div
                        className="h-2 rounded-full"
                        style={{
                          backgroundColor: opt.preview.navBg,
                          border: opt.id === 'dark' ? '1px solid rgba(220,245,118,0.45)' : 'none',
                        }}
                      />
                      <div className="h-1.5 rounded-full opacity-30" style={{ backgroundColor: opt.preview.muted }} />
                      <div className="h-1.5 rounded-full opacity-30" style={{ backgroundColor: opt.preview.muted }} />
                    </div>
                    <div className="flex-1 flex flex-col gap-1.5">
                      <div className="grid grid-cols-2 gap-1.5">
                        <div
                          className="h-8 rounded p-1.5 flex flex-col justify-between"
                          style={{
                            backgroundColor: opt.preview.heroBg,
                            borderTop: opt.id === 'dark' ? `2px solid ${opt.preview.heroAccent}` : 'none',
                          }}
                        >
                          <div className="w-5 h-1 rounded-full" style={{ backgroundColor: opt.preview.heroAccent }} />
                          <div
                            className="w-10 h-1.5 rounded-full"
                            style={{ backgroundColor: opt.id === 'dark' ? '#e9e8e2' : '#FFFFFF' }}
                          />
                        </div>
                        <div
                          className="h-8 rounded p-1.5 flex flex-col justify-between"
                          style={{ backgroundColor: opt.preview.card, border: `1px solid ${opt.preview.border}` }}
                        >
                          <div className="w-5 h-1 rounded-full opacity-45" style={{ backgroundColor: opt.preview.muted }} />
                          <div className="w-8 h-1.5 rounded-full" style={{ backgroundColor: opt.preview.text }} />
                        </div>
                      </div>
                      <div
                        className="flex-1 rounded px-2 py-1 flex items-end gap-1.5"
                        style={{ backgroundColor: opt.preview.card, border: `1px solid ${opt.preview.border}` }}
                      >
                        <div className="w-2.5 h-3 rounded-t-xs" style={{ backgroundColor: opt.preview.bar }} />
                        <div className="w-2.5 h-5 rounded-t-xs" style={{ backgroundColor: opt.preview.bar }} />
                        <div className="w-2.5 h-4 rounded-t-xs" style={{ backgroundColor: opt.preview.bar }} />
                        <div className="w-2.5 h-6 rounded-t-xs" style={{ backgroundColor: opt.preview.bar }} />
                        <div className="w-2.5 h-3.5 rounded-t-xs" style={{ backgroundColor: opt.preview.bar }} />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Icon size={15} className={selected ? 'text-[var(--primary)]' : 'text-[var(--text-muted)]'} />
                    <span className="font-display text-sm font-semibold text-[var(--text)]">{opt.label}</span>
                    {opt.badge && (
                      <span className="font-mono-labels text-[9px] uppercase tracking-[0.06em] px-1.5 py-0.5 rounded bg-[var(--surface-muted)] text-[var(--text-muted)] border border-[var(--border)]">
                        {opt.badge}
                      </span>
                    )}
                  </div>
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center border ${
                      selected
                        ? 'bg-[var(--primary)] text-[var(--on-primary)] border-[var(--primary)]'
                        : 'border-[var(--border-strong)] bg-[var(--card)]'
                    }`}
                  >
                    {selected && <Check size={10} weight="bold" />}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">{opt.description}</p>
              </div>
            </button>
          );
        })}
      </div>
    </AppCard>
  );
};

/* ── Support Ticket Tab Component ─────────────────── */
const SupportTab = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [ticketType, setTicketType] = useState('bug');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      addToast('Subject and message are required', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/api/auth/support/ticket', {
        ticket_type: ticketType,
        subject: subject.trim(),
        message: message.trim(),
      });
      setSubmitted(true);
      addToast('Ticket submitted successfully!', 'success');
    } catch (err) {
      console.error(err);
      addToast(err.response?.data?.message || 'Failed to submit support ticket', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <AppCard className="p-8 text-center space-y-4">
        <AppBadge tone="lime">Ticket Received</AppBadge>
        <h3 className="font-display text-lg font-semibold text-[var(--text)] tracking-[-0.02em]">Ticket Submitted</h3>
        <p className="text-[var(--text-muted)] max-w-md mx-auto text-xs leading-relaxed">
          Thank you for reaching out. We created a ticket for <strong className="text-[var(--text)]">{user?.email}</strong>{' '}
          and notified our support team.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <PillButton
            variant="primary"
            onClick={() => {
              setSubject('');
              setMessage('');
              setSubmitted(false);
            }}
          >
            Submit Another Ticket
          </PillButton>
          <Link to="/help" className="no-underline">
            <PillButton variant="outline" type="button">
              View Replies in Support Inbox
            </PillButton>
          </Link>
        </div>
      </AppCard>
    );
  }

  return (
    <form onSubmit={handleSubmitTicket}>
      <AppCard className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <AppSectionLabel className="block mb-1">Help Desk</AppSectionLabel>
            <h2 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">
              Open a Support Ticket
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Need help or found a bug? Send us a ticket and track replies directly in your Support Inbox.
            </p>
          </div>
          <Link to="/help" className="text-xs font-semibold text-[var(--primary)] hover:underline shrink-0">
            View Past Tickets &amp; Replies →
          </Link>
        </div>

        <div>
          <AppSectionLabel as="label" className="block mb-1.5">
            Ticket Type
          </AppSectionLabel>
          <select value={ticketType} onChange={(e) => setTicketType(e.target.value)} className={INPUT_CLASS}>
            <option value="bug">Report a Bug</option>
            <option value="billing">Billing &amp; Subscriptions</option>
            <option value="integration">Integration Issues</option>
            <option value="feature">Request a Feature</option>
            <option value="other">Other Support Inquiry</option>
          </select>
        </div>

        <div>
          <AppSectionLabel as="label" className="block mb-1.5">
            Subject
          </AppSectionLabel>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. WhatsApp integration disconnecting frequently"
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <AppSectionLabel as="label" className="block mb-1.5">
            Message / Description
          </AppSectionLabel>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={5}
            placeholder="Please provide details about your issue. If reporting a bug, describe the steps to reproduce it."
            className={TEXTAREA_CLASS}
          />
        </div>

        <div className="flex justify-end">
          <PillButton type="submit" variant="primary" disabled={submitting}>
            {submitting ? 'Submitting Ticket...' : 'Submit Ticket'}
          </PillButton>
        </div>
      </AppCard>
    </form>
  );
};

/* ── Main Settings Page ───────────────────────────── */
const Settings = () => {
  const { user, fetchUser } = useAuth();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'integrations';
  const setActiveTab = (tab) => {
    setSearchParams({ tab });
  };
  const [selectedPlatform, setSelectedPlatform] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Logistics, Pickup & Rider Dispatch states
  const [deliveryMaxRadiusKm, setDeliveryMaxRadiusKm] = useState(25.0);
  const [storeLatitude, setStoreLatitude] = useState('');
  const [storeLongitude, setStoreLongitude] = useState('');
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [deliveryCity, setDeliveryCity] = useState('');
  const [pickupContactName, setPickupContactName] = useState('');
  const [autoDispatchRiders, setAutoDispatchRiders] = useState(false);
  const [ridersList, setRidersList] = useState([]);
  const [newRiderName, setNewRiderName] = useState('');
  const [newRiderPhone, setNewRiderPhone] = useState('');
  const [newRiderVehicle, setNewRiderVehicle] = useState('Motorbike');
  const [riderSaving, setRiderSaving] = useState(false);

  const fetchRiders = async () => {
    try {
      const res = await api.get('/api/delivery/riders');
      if (res.data) {
        setRidersList(res.data.riders || []);
        if (res.data.auto_dispatch_riders !== undefined) {
          setAutoDispatchRiders(Boolean(res.data.auto_dispatch_riders));
        }
      }
    } catch (err) {
      console.error('Failed to load riders:', err);
    }
  };

  useEffect(() => {
    if (user) {
      setDeliveryMaxRadiusKm(user.delivery_max_radius_km !== undefined ? user.delivery_max_radius_km : 25.0);
      setStoreLatitude(user.store_latitude !== null && user.store_latitude !== undefined ? user.store_latitude : '');
      setStoreLongitude(
        user.store_longitude !== null && user.store_longitude !== undefined ? user.store_longitude : ''
      );
      setDeliveryCity(user.delivery_city || '');
      setPickupContactName(user.pickup_contact_name || '');
      setAutoDispatchRiders(Boolean(user.auto_dispatch_riders));
    }
  }, [user]);

  useEffect(() => {
    fetchRiders();
  }, []);

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      addToast('Geolocation is not supported by your browser', 'error');
      return;
    }
    setDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = Number(position.coords.latitude.toFixed(6));
        const lon = Number(position.coords.longitude.toFixed(6));
        setStoreLatitude(lat);
        setStoreLongitude(lon);

        try {
          await api.patch('/api/auth/profile', {
            store_latitude: lat,
            store_longitude: lon,
            store_google_maps_link: `https://maps.google.com/?q=${lat},${lon}`,
          });
          if (fetchUser) await fetchUser();
          addToast(
            'Store GPS location detected & saved! Google Maps link generated for pickup & delivery.',
            'success'
          );
        } catch (saveErr) {
          console.error('Auto-save error:', saveErr);
          addToast('GPS coordinates detected. Click "Save Store & Pickup Settings" below to finalize.', 'info');
        } finally {
          setDetectingLocation(false);
        }
      },
      (error) => {
        console.error(error);
        setDetectingLocation(false);
        addToast('Unable to detect location. Please allow browser location access.', 'error');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleAddRider = async (e) => {
    e?.preventDefault?.();
    if (!newRiderName.trim() || !newRiderPhone.trim()) {
      addToast('Enter both the rider name and WhatsApp phone number', 'warning');
      return;
    }
    setRiderSaving(true);
    try {
      await api.post('/api/delivery/riders', {
        name: newRiderName.trim(),
        phone: newRiderPhone.trim(),
        vehicle_type: newRiderVehicle,
      });
      setNewRiderName('');
      setNewRiderPhone('');
      await fetchRiders();
      addToast('Rider added to your dispatch roster', 'success');
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to add rider', 'error');
    } finally {
      setRiderSaving(false);
    }
  };

  const handleSetDefaultRider = async (riderId) => {
    try {
      await api.patch(`/api/delivery/riders/${riderId}`, { is_default: true });
      await fetchRiders();
      addToast('Default dispatch rider updated', 'success');
    } catch {
      addToast('Could not update default rider', 'error');
    }
  };

  const handleDeleteRider = async (riderId) => {
    try {
      await api.delete(`/api/delivery/riders/${riderId}`);
      await fetchRiders();
      addToast('Rider removed', 'success');
    } catch {
      addToast('Could not remove rider', 'error');
    }
  };

  const handleToggleAutoDispatch = async (nextVal) => {
    setAutoDispatchRiders(nextVal);
    try {
      await api.patch('/api/auth/profile', { auto_dispatch_riders: nextVal });
      if (fetchUser) await fetchUser();
      addToast(
        nextVal
          ? 'Automated rider WhatsApp dispatch enabled'
          : 'Switched to manual rider assignment in Fulfilment',
        'success'
      );
    } catch {
      setAutoDispatchRiders(!nextVal);
      addToast('Failed to update rider dispatch mode', 'error');
    }
  };

  const handleSaveLogistics = async (e) => {
    e?.preventDefault?.();
    setLoading(true);
    try {
      await api.patch('/api/auth/profile', {
        delivery_pricing_enabled: true,
        delivery_max_radius_km: Number(deliveryMaxRadiusKm) || 25.0,
        store_latitude: storeLatitude !== '' ? Number(storeLatitude) : null,
        store_longitude: storeLongitude !== '' ? Number(storeLongitude) : null,
        store_google_maps_link:
          formData.store_google_maps_link ||
          (storeLatitude !== '' && storeLongitude !== ''
            ? `https://maps.google.com/?q=${storeLatitude},${storeLongitude}`
            : ''),
        address: formData.address,
        delivery_city: deliveryCity,
        pickup_contact_name: pickupContactName,
        general_enquiry_phone: formData.general_enquiry_phone,
        auto_dispatch_riders: autoDispatchRiders,
      });
      if (fetchUser) await fetchUser();
      addToast('Logistics, pickup & rider settings updated successfully', 'success');
    } catch (err) {
      console.error(err);
      addToast('Failed to save logistics settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Integration states
  const [waStatus, setWaStatus] = useState({ connected: false });
  const [igStatus, setIgStatus] = useState({ connected: false });
  const [fbStatus, setFbStatus] = useState({ connected: false });
  const [paystackStatus] = useState({ connected: false });
  const [loadingIntegrations, setLoadingIntegrations] = useState(true);

  // Subscription & Billing details states
  const [billingDetails, setBillingDetails] = useState(null);
  const [banksList, setBanksList] = useState([]);
  const [bankCode, setBankCode] = useState('');
  const [verifyingBank, setVerifyingBank] = useState(false);
  const [isBankVerified, setIsBankVerified] = useState(false);
  const [connectingSubaccount, setConnectingSubaccount] = useState(false);
  const [isEditingPayout, setIsEditingPayout] = useState(false);

  const [formData, setFormData] = useState({
    business_name: '',
    phone: '',
    address: '',
    logo_url: '',
    bank_name: '',
    account_number: '',
    account_name: '',
    ai_instructions: '',
    business_bio: '',
    instagram_handle: '',
    whatsapp_link: '',
    social_links: '',
    delivery_details: '',
    payment_details: '',
    opening_hours: '',
    business_type: '',
    agent_name: '',
    logistics_phone: '',
    store_google_maps_link: '',
    general_enquiry_phone: '',
    pickup_contact_name: '',
    marketplace_enabled: true,
  });

  // Change Password states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [changePasswordLoading, setChangePasswordLoading] = useState(false);

  // 2FA Setup states
  const [show2FaSetupModal, setShow2FaSetupModal] = useState(false);
  const [qrCodeData, setQrCodeData] = useState('');
  const [backupSecret, setBackupSecret] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [totpLoading, setTotpLoading] = useState(false);

  // 2FA Disable states
  const [show2FaDisableModal, setShow2FaDisableModal] = useState(false);
  const [disableCode, setDisableCode] = useState('');
  const [disablePassword, setDisablePassword] = useState('');
  const [disableMethod, setDisableMethod] = useState('code');
  const [disableLoading, setDisableLoading] = useState(false);

  const handleStart2FaSetup = async () => {
    setTotpLoading(true);
    try {
      const res = await api.post('/api/auth/2fa/setup');
      setQrCodeData(res.data.qr_code);
      setBackupSecret(res.data.secret);
      setTotpCode('');
      setShow2FaSetupModal(true);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to initialize 2FA setup', 'error');
    } finally {
      setTotpLoading(false);
    }
  };

  const handleConfirmEnable2Fa = async (e) => {
    e.preventDefault();
    if (totpCode.length !== 6) {
      addToast('Please enter a 6-digit code', 'warning');
      return;
    }
    setTotpLoading(true);
    try {
      await api.post('/api/auth/2fa/enable', {
        secret: backupSecret,
        code: totpCode,
      });
      addToast('Two-factor authentication enabled successfully!', 'success');
      setShow2FaSetupModal(false);
      if (fetchUser) await fetchUser();
    } catch (err) {
      addToast(err.response?.data?.message || 'Verification failed. Please try again.', 'error');
    } finally {
      setTotpLoading(false);
    }
  };

  const handleStartDisable2Fa = () => {
    setDisableCode('');
    setDisablePassword('');
    setDisableMethod('code');
    setShow2FaDisableModal(true);
  };

  const handleConfirmDisable2Fa = async (e) => {
    e.preventDefault();
    setDisableLoading(true);
    try {
      const payload = {};
      if (disableMethod === 'code') {
        if (!disableCode) {
          addToast('Verification code is required', 'warning');
          setDisableLoading(false);
          return;
        }
        payload.code = disableCode;
      } else {
        if (!disablePassword) {
          addToast('Password is required', 'warning');
          setDisableLoading(false);
          return;
        }
        payload.password = disablePassword;
      }

      await api.post('/api/auth/2fa/disable', payload);
      addToast('Two-factor authentication disabled successfully.', 'success');
      setShow2FaDisableModal(false);
      if (fetchUser) await fetchUser();
    } catch (err) {
      addToast(err.response?.data?.message || 'Verification failed. Please try again.', 'error');
    } finally {
      setDisableLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      addToast('All password fields are required', 'warning');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      addToast('New passwords do not match', 'error');
      return;
    }
    if (newPassword.length < 8) {
      addToast('New password must be at least 8 characters long', 'error');
      return;
    }

    setChangePasswordLoading(true);
    try {
      await api.post('/api/auth/change-password', {
        current_password: currentPassword,
        new_password: newPassword,
      });
      addToast('Password changed successfully!', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to change password', 'error');
    } finally {
      setChangePasswordLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      setFormData({
        business_name: user.business_name || '',
        phone: user.phone || '',
        address: user.address || '',
        logo_url: user.logo_url || '',
        bank_name: user.bank_name || '',
        account_number: user.account_number || '',
        account_name: user.account_name || '',
        ai_instructions: user.ai_instructions || '',
        business_bio: user.business_bio || '',
        instagram_handle: user.instagram_handle || '',
        whatsapp_link: user.whatsapp_link || '',
        social_links: user.social_links || '',
        delivery_details: user.delivery_details || '',
        payment_details: user.payment_details || '',
        opening_hours: user.opening_hours || '',
        business_type: user.business_type || 'product',
        agent_name: user.agent_name || 'Kasi',
        logistics_phone: user.logistics_phone || '',
        store_google_maps_link: user.store_google_maps_link || '',
        general_enquiry_phone: user.general_enquiry_phone || '',
        pickup_contact_name: user.pickup_contact_name || '',
        marketplace_enabled: user.marketplace_enabled !== undefined ? Boolean(user.marketplace_enabled) : true,
      });
    }
  }, [user]);

  useEffect(() => {
    fetchIntegrationStatuses();
    fetchBillingDetails();
  }, []);

  const fetchBillingDetails = async () => {
    try {
      const res = await api.get('/api/billing/subscription-details');
      if (res.data && res.data.data) {
        setBillingDetails(res.data.data);
        if (res.data.data.account_number && res.data.data.bank_name) {
          setIsBankVerified(true);
          if (res.data.data.bank_code) {
            setBankCode(res.data.data.bank_code);
          }
        }
      }
    } catch (err) {
      console.error('Failed to fetch billing details:', err);
    }
  };

  useEffect(() => {
    if (activeTab === 'payment' && banksList.length === 0) {
      const fetchBanks = async () => {
        try {
          const res = await api.get('/api/billing/banks');
          if (res.data && res.data.data) {
            setBanksList(res.data.data);
          }
        } catch (err) {
          console.error('Failed to load banks:', err);
        }
      };
      fetchBanks();
    }
  }, [activeTab, banksList.length]);

  const handleInitializeSubscription = async (tier) => {
    setLoading(true);
    try {
      const res = await api.post('/api/billing/initialize-subscription', {
        tier,
        type: billingDetails?.subscription_type || formData.business_type || 'product',
        callback_url: window.location.origin + '/billing/callback',
      });
      if (res.data && res.data.authorization_url) {
        window.location.href = res.data.authorization_url;
      } else {
        addToast('Failed to initialize subscription checkout.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast(err.response?.data?.error || 'Failed to initialize subscription.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (
      !window.confirm(
        'Are you sure you want to cancel your active subscription? You will retain access until the end of your billing cycle.'
      )
    ) {
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/api/billing/cancel');
      if (res.data && res.data.status === 'success') {
        addToast('Subscription successfully cancelled.', 'success');
        fetchBillingDetails();
      }
    } catch (err) {
      console.error(err);
      addToast(err.response?.data?.error || 'Failed to cancel subscription.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchIntegrationStatuses = async () => {
    try {
      const res = await api.get('/api/whatsapp/status');
      setWaStatus({ connected: res.data.connected });
      const integrations = res.data.integrations || [];
      const igInt = integrations.find((i) => i.platform === 'instagram');
      setIgStatus({ connected: igInt?.connection_status === 'connected' });
      const fbInt = integrations.find((i) => i.platform === 'facebook');
      setFbStatus({ connected: fbInt?.connection_status === 'connected' });
    } catch {
      // silent
    } finally {
      setLoadingIntegrations(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.patch('/api/auth/profile', formData);
      if (fetchUser) await fetchUser();
      addToast('Settings updated successfully', 'success');
    } catch (error) {
      console.error('Error updating settings:', error);
      addToast('Failed to update settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <AppPageHeader title="Settings" subtitle="Manage integrations, AI persona, payouts, and account details." />

      {/* Horizontal Top Navigation Bar */}
      <div className="w-full bg-[var(--card)] border border-[var(--border)] rounded-xl p-1.5 flex flex-row gap-1 overflow-x-auto scrollbar-hide select-none shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
        <TabButton
          active={activeTab === 'integrations'}
          icon={Zap}
          label="Integrations"
          onClick={() => setActiveTab('integrations')}
        />
        <TabButton
          active={activeTab === 'general'}
          icon={Building}
          label="General"
          onClick={() => setActiveTab('general')}
        />
        <TabButton
          active={activeTab === 'appearance'}
          icon={Palette}
          label="Appearance"
          onClick={() => setActiveTab('appearance')}
        />
        <TabButton
          active={activeTab === 'security'}
          icon={ShieldCheck}
          label="Security & 2FA"
          onClick={() => setActiveTab('security')}
        />
        <TabButton
          active={activeTab === 'payment'}
          icon={Wallet}
          label="Settlement & Payouts"
          onClick={() => setActiveTab('payment')}
        />
        <TabButton
          active={activeTab === 'billing'}
          icon={CreditCard}
          label="Billing & Subscriptions"
          onClick={() => setActiveTab('billing')}
        />
        <TabButton
          active={activeTab === 'logistics'}
          icon={Truck}
          label="Logistics Settings"
          onClick={() => setActiveTab('logistics')}
        />
        <TabButton
          active={activeTab === 'activity'}
          icon={History}
          label="Activity"
          onClick={() => setActiveTab('activity')}
        />
        <TabButton
          active={activeTab === 'support'}
          icon={HelpCircle}
          label="Support & Help"
          onClick={() => setActiveTab('support')}
        />
      </div>

      {/* Main Settings Content Area */}
      <div className="w-full space-y-6">
        {/* Platform Modal */}
        <PlatformModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} platform={selectedPlatform} />

        {/* 2FA Setup Modal (Portalled) */}
        {show2FaSetupModal &&
          typeof document !== 'undefined' &&
          createPortal(
            <div
              className="kasi-portal fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
              onClick={() => setShow2FaSetupModal(false)}
            >
              <div
                className="relative bg-[var(--card)] text-[var(--text)] rounded-xl border border-[var(--border)] shadow-[0_20px_50px_rgba(0,0,0,0.22)] w-full max-w-md overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="px-6 py-4 border-b border-[var(--border)] flex items-center justify-between">
                  <h3 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">
                    Enable Two-Factor Authentication
                  </h3>
                  <button
                    onClick={() => setShow2FaSetupModal(false)}
                    className="w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>
                <form onSubmit={handleConfirmEnable2Fa} className="p-6 space-y-5">
                  <div className="space-y-4">
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                      Scan the QR code below using your authenticator app (Google Authenticator, Duo, or 1Password) to
                      enroll.
                    </p>

                    <div className="flex justify-center py-3 bg-white rounded-xl border border-[var(--border)]">
                      <img src={qrCodeData} alt="2FA QR Code" className="w-40 h-40 rounded-lg" />
                    </div>

                    <div>
                      <AppSectionLabel className="block mb-1.5">Can&apos;t Scan? Setup Key</AppSectionLabel>
                      <div className="flex items-center gap-2 bg-[var(--surface-subtle)] px-3 py-2 rounded-lg border border-[var(--border)]">
                        <code className="text-xs font-mono font-semibold text-[var(--text)] flex-1 select-all break-all">
                          {backupSecret}
                        </code>
                        <PillButton
                          type="button"
                          variant="secondary"
                          size="xs"
                          onClick={() => {
                            navigator.clipboard.writeText(backupSecret);
                            addToast('Secret key copied to clipboard!', 'success');
                          }}
                        >
                          Copy
                        </PillButton>
                      </div>
                    </div>

                    <div>
                      <AppSectionLabel as="label" className="block mb-1.5">
                        Enter 6-Digit Verification Code
                      </AppSectionLabel>
                      <input
                        type="text"
                        required
                        maxLength={6}
                        pattern="[0-9]*"
                        inputMode="numeric"
                        className="w-full h-11 px-3.5 border border-[var(--border)] bg-[var(--surface-subtle)] rounded-lg text-center font-mono text-sm tracking-[0.2em] text-[var(--text)] focus:bg-[var(--card)] focus:border-[var(--primary)] outline-none transition-colors"
                        placeholder="000000"
                        value={totpCode}
                        onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                        autoFocus
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2.5 pt-1">
                    <PillButton type="button" variant="outline" onClick={() => setShow2FaSetupModal(false)}>
                      Cancel
                    </PillButton>
                    <PillButton type="submit" variant="primary" disabled={totpLoading || totpCode.length !== 6}>
                      {totpLoading ? 'Enabling...' : 'Verify & Enable'}
                    </PillButton>
                  </div>
                </form>
              </div>
            </div>,
            document.body
          )}

        {/* 2FA Disable Modal (Portalled) */}
        {show2FaDisableModal &&
          typeof document !== 'undefined' &&
          createPortal(
            <div
              className="kasi-portal fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
              onClick={() => setShow2FaDisableModal(false)}
            >
              <div
                className="relative bg-[var(--card)] text-[var(--text)] rounded-xl border border-[var(--border)] shadow-[0_20px_50px_rgba(0,0,0,0.22)] w-full max-w-md overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="px-6 py-4 border-b border-[var(--border)] flex items-center justify-between">
                  <h3 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">
                    Disable Two-Factor Authentication
                  </h3>
                  <button
                    onClick={() => setShow2FaDisableModal(false)}
                    className="w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>
                <form onSubmit={handleConfirmDisable2Fa} className="p-6 space-y-5">
                  <div className="space-y-4">
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                      To turn off two-factor authentication, confirm your identity using either your authenticator code
                      or account password.
                    </p>

                    <div className="flex bg-[var(--surface-subtle)] p-1 rounded-lg border border-[var(--border)]">
                      <button
                        type="button"
                        onClick={() => setDisableMethod('code')}
                        className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                          disableMethod === 'code'
                            ? 'bg-[var(--card)] text-[var(--text)] shadow-2xs'
                            : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                        }`}
                      >
                        Authenticator Code
                      </button>
                      <button
                        type="button"
                        onClick={() => setDisableMethod('password')}
                        className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                          disableMethod === 'password'
                            ? 'bg-[var(--card)] text-[var(--text)] shadow-2xs'
                            : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                        }`}
                      >
                        Account Password
                      </button>
                    </div>

                    {disableMethod === 'code' ? (
                      <div>
                        <AppSectionLabel as="label" className="block mb-1.5">
                          6-Digit Code
                        </AppSectionLabel>
                        <input
                          type="text"
                          required
                          maxLength={6}
                          pattern="[0-9]*"
                          inputMode="numeric"
                          className="w-full h-11 px-3.5 border border-[var(--border)] bg-[var(--surface-subtle)] rounded-lg text-center font-mono text-sm tracking-[0.2em] text-[var(--text)] focus:bg-[var(--card)] focus:border-[var(--primary)] outline-none transition-colors"
                          placeholder="000000"
                          value={disableCode}
                          onChange={(e) => setDisableCode(e.target.value.replace(/\D/g, ''))}
                          autoFocus
                        />
                      </div>
                    ) : (
                      <div>
                        <AppSectionLabel as="label" className="block mb-1.5">
                          Password
                        </AppSectionLabel>
                        <input
                          type="password"
                          required
                          className={INPUT_CLASS}
                          placeholder="••••••••"
                          value={disablePassword}
                          onChange={(e) => setDisablePassword(e.target.value)}
                          autoFocus
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end gap-2.5 pt-1">
                    <PillButton type="button" variant="outline" onClick={() => setShow2FaDisableModal(false)}>
                      Cancel
                    </PillButton>
                    <PillButton
                      type="submit"
                      variant="danger"
                      disabled={
                        disableLoading ||
                        (disableMethod === 'code' && disableCode.length !== 6) ||
                        (disableMethod === 'password' && !disablePassword)
                      }
                    >
                      {disableLoading ? 'Disabling...' : 'Confirm & Disable'}
                    </PillButton>
                  </div>
                </form>
              </div>
            </div>,
            document.body
          )}

        {/* ── INTEGRATIONS TAB ─────────────────────── */}
        {activeTab === 'integrations' && <IntegrationsTab />}

        {/* ── GENERAL TAB ──────────────────────────── */}
        {activeTab === 'general' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
              {/* Connected Platforms */}
              <AppCard>
                <AppSectionLabel className="block mb-1">Channels</AppSectionLabel>
                <h2 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em] mb-3">
                  Connected platforms
                </h2>
                <div>
                  <PlatformCard
                    icon={SiWhatsapp}
                    iconColor="text-[#25D366]"
                    name="WhatsApp Business"
                    description="Handle customer DMs and sales on WhatsApp"
                    connected={waStatus.connected}
                    onConnect={() => {
                      setSelectedPlatform('whatsapp');
                      setIsModalOpen(true);
                    }}
                    onDisconnect={() => {
                      setSelectedPlatform('whatsapp');
                      setIsModalOpen(true);
                    }}
                    loading={loadingIntegrations}
                  />
                  <PlatformCard
                    icon={SiInstagram}
                    iconColor="text-[#E1306C]"
                    name="Instagram"
                    description="Respond to DMs and story mentions on Instagram"
                    connected={igStatus.connected}
                    onConnect={() => {
                      setSelectedPlatform('instagram');
                      setIsModalOpen(true);
                    }}
                    onDisconnect={() => {
                      setSelectedPlatform('instagram');
                      setIsModalOpen(true);
                    }}
                    loading={loadingIntegrations}
                  />
                  <PlatformCard
                    icon={SiTelegram}
                    iconColor="text-[#229ED9]"
                    name="Telegram"
                    description="Connect a Telegram bot for automated service"
                    connected={false}
                    onConnect={() => {
                      setSelectedPlatform('telegram');
                      setIsModalOpen(true);
                    }}
                    onDisconnect={() => {
                      setSelectedPlatform('telegram');
                      setIsModalOpen(true);
                    }}
                    loading={false}
                  />
                  <PlatformCard
                    icon={SiMessenger}
                    iconColor="text-[#0084FF]"
                    name="Facebook Messenger"
                    description="Respond to Facebook Page messages"
                    connected={fbStatus.connected}
                    onConnect={() => {
                      setSelectedPlatform('facebook');
                      setIsModalOpen(true);
                    }}
                    onDisconnect={() => {
                      setSelectedPlatform('facebook');
                      setIsModalOpen(true);
                    }}
                    loading={loadingIntegrations}
                  />
                  <PlatformCard
                    icon={CreditCard}
                    iconColor="text-[var(--primary)]"
                    name="Paystack"
                    description="Payment links and webhook confirmation"
                    connected={paystackStatus.connected}
                    onConnect={() => addToast('Paystack integration coming soon', 'info')}
                    onDisconnect={() => {}}
                    loading={false}
                  />
                </div>
              </AppCard>

              {/* AI Configuration & Business Model */}
              <form onSubmit={handleSubmit}>
                <AppCard className="space-y-5">
                  <div>
                    <AppSectionLabel className="block mb-1">Store Profile</AppSectionLabel>
                    <h2 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">
                      Business model
                    </h2>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, business_type: 'product' })}
                      className={`p-3.5 rounded-xl border transition-colors text-left cursor-pointer ${
                        formData.business_type === 'product'
                          ? 'border-[var(--primary)] bg-[var(--primary-soft)]'
                          : 'border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <p className="font-semibold text-xs text-[var(--text)]">Product Seller</p>
                      <p className="text-[11px] text-[var(--text-muted)] mt-0.5">I sell physical goods</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, business_type: 'service' })}
                      className={`p-3.5 rounded-xl border transition-colors text-left cursor-pointer ${
                        formData.business_type === 'service'
                          ? 'border-[var(--primary)] bg-[var(--primary-soft)]'
                          : 'border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <p className="font-semibold text-xs text-[var(--text)]">Service Provider</p>
                      <p className="text-[11px] text-[var(--text-muted)] mt-0.5">I offer appointments</p>
                    </button>
                  </div>

                  {/* Kasi Marketplace Visibility Card — flat card without decorative Store icon box */}
                  <div className="border border-[var(--border)] bg-[var(--surface-subtle)] rounded-xl p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-xs font-semibold text-[var(--text)]">Kasi Marketplace Visibility</h3>
                        <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                          Display your store profile &amp; products on usekasi.com/market
                        </p>
                      </div>
                      <AppBadge tone={formData.marketplace_enabled ? 'lime' : 'neutral'}>
                        {formData.marketplace_enabled ? 'Store Listed' : 'Store Hidden'}
                      </AppBadge>
                    </div>

                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                      Turn this off if you do not want your store or products shown on the public marketplace. Your AI
                      sales agent will still actively sell your products in private DM conversations.
                    </p>

                    <label className="flex items-center gap-3 p-3 bg-[var(--card)] border border-[var(--border)] hover:border-[var(--border-strong)] rounded-lg cursor-pointer transition-colors select-none">
                      <input
                        type="checkbox"
                        checked={Boolean(formData.marketplace_enabled)}
                        onChange={(e) => setFormData({ ...formData, marketplace_enabled: e.target.checked })}
                        className="w-4 h-4 rounded accent-[var(--primary)] cursor-pointer"
                      />
                      <div className="flex-1">
                        <span className="text-xs font-semibold text-[var(--text)] block">
                          Enable public Kasi Marketplace listing
                        </span>
                        <span className="text-[11px] text-[var(--text-muted)] block">
                          {formData.marketplace_enabled
                            ? 'Your store and listed products are live and searchable by shoppers.'
                            : 'Your store is private. Products are hidden from the marketplace.'}
                        </span>
                      </div>
                    </label>
                  </div>

                  <div className="pt-1">
                    <AppSectionLabel className="block mb-1">Persona &amp; Rules</AppSectionLabel>
                    <h2 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">
                      AI configuration
                    </h2>
                  </div>

                  <div>
                    <AppSectionLabel as="label" className="block mb-1.5">
                      Agent Name
                    </AppSectionLabel>
                    <input
                      type="text"
                      name="agent_name"
                      value={formData.agent_name}
                      onChange={handleChange}
                      className={INPUT_CLASS}
                      placeholder="e.g. Kasi"
                    />
                    <p className="text-[11px] text-[var(--text-muted)] mt-1">
                      How your custom AI sales manager introduces itself to customers.
                    </p>
                  </div>

                  <div>
                    <AppSectionLabel as="label" className="block mb-1.5">
                      Business Description
                    </AppSectionLabel>
                    <textarea
                      name="business_bio"
                      value={formData.business_bio}
                      onChange={handleChange}
                      rows={3}
                      className={TEXTAREA_CLASS}
                      placeholder="We sell premium authentic electronics — phones, laptops, audio gear — all with warranty."
                    />
                    <p className="text-[11px] text-[var(--text-muted)] mt-1">
                      Kasi reads this to understand your brand voice.
                    </p>
                  </div>

                  <div>
                    <AppSectionLabel as="label" className="block mb-1.5">
                      Custom AI Instructions
                    </AppSectionLabel>
                    <textarea
                      name="ai_instructions"
                      value={formData.ai_instructions}
                      onChange={handleChange}
                      rows={5}
                      className={TEXTAREA_CLASS}
                      placeholder="E.g., 'We do not offer refunds, only exchanges. Standard delivery takes 3-5 days in Lagos for ₦3,000.'"
                    />
                  </div>

                  <div>
                    <AppSectionLabel as="label" className="block mb-1.5">
                      Physical Store Address (Optional)
                    </AppSectionLabel>
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      className={INPUT_CLASS}
                      placeholder="e.g. Shop 4, Ikeja Computer Village, Lagos"
                    />
                  </div>

                  <div>
                    <AppSectionLabel as="label" className="block mb-1.5">
                      Store Google Maps Link (Optional)
                    </AppSectionLabel>
                    <input
                      type="text"
                      name="store_google_maps_link"
                      value={formData.store_google_maps_link}
                      onChange={handleChange}
                      className={INPUT_CLASS}
                      placeholder="e.g. https://maps.app.goo.gl/..."
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <AppSectionLabel as="label" className="block mb-1.5">
                        Pickup Contact Person (Optional)
                      </AppSectionLabel>
                      <input
                        type="text"
                        name="pickup_contact_name"
                        value={formData.pickup_contact_name}
                        onChange={handleChange}
                        className={INPUT_CLASS}
                        placeholder="e.g. Tunde (Front Desk)"
                      />
                    </div>
                    <div>
                      <AppSectionLabel as="label" className="block mb-1.5">
                        Pickup / Enquiry Phone (Optional)
                      </AppSectionLabel>
                      <input
                        type="text"
                        name="general_enquiry_phone"
                        value={formData.general_enquiry_phone}
                        onChange={handleChange}
                        className={INPUT_CLASS}
                        placeholder="e.g. +234 803 123 4567"
                      />
                    </div>
                  </div>

                  <PillButton type="submit" variant="primary" className="w-full" disabled={loading}>
                    {loading ? 'Saving...' : 'Save Changes'}
                  </PillButton>
                </AppCard>
              </form>
            </div>

            {/* Subscription Quick Info */}
            <AppCard className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <AppSectionLabel className="block mb-1">Subscription &amp; Plan</AppSectionLabel>
                <div className="flex items-center gap-2">
                  <p className="font-display font-semibold text-[var(--text)] text-base capitalize">
                    {billingDetails?.subscription_tier === 'free_trial'
                      ? '7-Day Free Trial'
                      : `${billingDetails?.subscription_tier || 'starter'} Plan`}
                  </p>
                  <AppBadge tone="success">
                    {billingDetails?.subscription_status || 'trialing'}
                  </AppBadge>
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  {billingDetails?.subscription_status === 'trialing'
                    ? `${billingDetails?.days_remaining} days remaining in trial`
                    : 'Active billing plan managed via Paystack'}
                </p>
              </div>
              <PillButton variant="outline" onClick={() => setActiveTab('billing')}>
                Manage Billing &amp; Upgrades
              </PillButton>
            </AppCard>
          </div>
        )}

        {/* ── SETTLEMENT & PAYOUTS TAB ─────────────── */}
        {activeTab === 'payment' && (
          <AppCard className="space-y-5">
            <div>
              <AppSectionLabel className="block mb-1">Payout Destination</AppSectionLabel>
              <h2 className="font-display text-lg font-semibold text-[var(--text)] tracking-[-0.02em]">
                Settlement &amp; Payouts
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                When customers buy from your WhatsApp catalog or AI agents, payments are split instantly. Your revenue
                lands directly in your bank account.
              </p>
            </div>

            {(() => {
              const savedAccNum = billingDetails?.account_number || user?.account_number;
              const savedBankName = billingDetails?.bank_name || user?.bank_name;
              const savedAccName = billingDetails?.account_name || user?.account_name;
              const hasCompleteSavedBank = Boolean(savedAccNum && savedBankName);

              return hasCompleteSavedBank && !isEditingPayout ? (
                <div className="space-y-5">
                  {billingDetails?.subaccount_connected === false ? (
                    <div className="bg-[var(--badge-warning-bg)] border border-[var(--badge-warning-dot)]/35 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[var(--badge-warning-text)]">
                      <div className="flex gap-3">
                        <AlertTriangle size={18} className="shrink-0 mt-0.5" />
                        <div className="space-y-0.5">
                          <h4 className="font-semibold text-sm">Paystack Split Subaccount Needs Sync</h4>
                          <p className="leading-relaxed opacity-90">
                            Your bank details are saved, but no active split subaccount is linked yet. Click Re-sync so
                            payouts settle directly to your bank.
                          </p>
                        </div>
                      </div>
                      <PillButton
                        type="button"
                        variant="dark"
                        size="sm"
                        onClick={() => {
                          setIsEditingPayout(true);
                          setIsBankVerified(false);
                          setFormData((prev) => ({
                            ...prev,
                            bank_name: savedBankName || prev.bank_name,
                            account_number: savedAccNum || prev.account_number,
                            account_name: savedAccName || prev.account_name,
                          }));
                          const matchedBank = banksList.find(
                            (b) => b.name?.toLowerCase() === savedBankName?.toLowerCase()
                          );
                          if (billingDetails?.bank_code) setBankCode(billingDetails.bank_code);
                          else if (matchedBank) setBankCode(matchedBank.code);
                        }}
                      >
                        Re-sync Split Subaccount
                      </PillButton>
                    </div>
                  ) : (
                    <div className="bg-[var(--badge-success-bg)] rounded-xl p-4 flex gap-3 text-xs text-[var(--badge-success-text)]">
                      <ShieldCheck size={18} className="shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-sm">Direct Settlement Enabled</h4>
                        <p className="leading-relaxed opacity-90 mt-0.5">
                          Your bank account is verified and linked for direct payouts.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="border border-[var(--border)] rounded-xl p-5 space-y-4 bg-[var(--surface-subtle)]">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border)] pb-3">
                      <AppSectionLabel>Settlement Bank Details</AppSectionLabel>
                      <PillButton
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => {
                          setIsEditingPayout(true);
                          setIsBankVerified(false);
                          setFormData((prev) => ({
                            ...prev,
                            bank_name: savedBankName || prev.bank_name,
                            account_number: savedAccNum || prev.account_number,
                            account_name: savedAccName || prev.account_name,
                          }));
                          const matchedBank = banksList.find(
                            (b) => b.name?.toLowerCase() === savedBankName?.toLowerCase()
                          );
                          if (billingDetails?.bank_code) setBankCode(billingDetails.bank_code);
                          else if (matchedBank) setBankCode(matchedBank.code);
                        }}
                      >
                        <Landmark size={13} />
                        Change Payout Destination
                      </PillButton>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
                      <div className="space-y-1">
                        <AppSectionLabel className="block">Bank Name</AppSectionLabel>
                        <p className="font-semibold text-[var(--text)] text-sm">{savedBankName}</p>
                      </div>
                      <div className="space-y-1">
                        <AppSectionLabel className="block">Account Number</AppSectionLabel>
                        <p className="font-semibold text-[var(--text)] text-sm font-mono tracking-wider">
                          {savedAccNum}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <AppSectionLabel className="block">Resolved Account Name</AppSectionLabel>
                        <p className="font-semibold text-[var(--text)] text-sm">{savedAccName}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {hasCompleteSavedBank && isEditingPayout ? (
                    <div className="bg-[var(--badge-info-bg)] rounded-xl p-4 flex gap-3 text-xs text-[var(--badge-info-text)]">
                      <Landmark size={18} className="shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-sm">Update Payout Destination</h4>
                        <p className="leading-relaxed opacity-90 mt-0.5">
                          Select your new bank and enter the 10-digit account number. Once verified via NIBSS, click
                          save to update your payout destination.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-[var(--badge-danger-bg)] rounded-xl p-4 flex gap-3 text-xs text-[var(--badge-danger-text)]">
                      <AlertTriangle size={18} className="shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-sm">No Settlement Bank Connected</h4>
                        <p className="leading-relaxed opacity-90 mt-0.5">
                          Set up a settlement account to start collecting payments. Kasi cannot initialize checkout
                          links without a payout destination.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="space-y-4 border border-[var(--border)] rounded-xl p-5 bg-[var(--surface-subtle)]">
                    <h3 className="font-display font-semibold text-[var(--text)] text-sm">
                      {isEditingPayout ? 'Enter New Bank Details' : 'Connect settlement destination'}
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <AppSectionLabel as="label" className="block mb-1.5">
                          Select Bank
                        </AppSectionLabel>
                        <select
                          value={bankCode}
                          onChange={(e) => {
                            setBankCode(e.target.value);
                            const selected = banksList.find((b) => b.code === e.target.value);
                            setFormData({
                              ...formData,
                              bank_name: selected ? selected.name : '',
                              account_name: '',
                            });
                            setIsBankVerified(false);
                          }}
                          className={`${INPUT_CLASS} bg-[var(--card)]`}
                        >
                          <option value="">Choose bank...</option>
                          {banksList.map((b) => (
                            <option key={b.code} value={b.code}>
                              {b.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <AppSectionLabel as="label" className="block mb-1.5">
                          Account Number (10 Digits)
                        </AppSectionLabel>
                        <input
                          type="text"
                          maxLength={10}
                          value={formData.account_number}
                          onChange={(e) => {
                            setFormData({
                              ...formData,
                              account_number: e.target.value.replace(/\D/g, ''),
                              account_name: '',
                            });
                            setIsBankVerified(false);
                          }}
                          placeholder="e.g. 0123456789"
                          className={`${INPUT_CLASS} bg-[var(--card)] font-mono tracking-widest`}
                        />
                      </div>
                    </div>

                    {formData.account_name && (
                      <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-3.5 flex justify-between items-center">
                        <div>
                          <AppSectionLabel className="block mb-0.5">Resolved Account Name</AppSectionLabel>
                          <div className="text-xs font-semibold text-[var(--text)] flex items-center gap-1.5">
                            <CheckCircle size={14} className="text-[var(--primary)]" />
                            {formData.account_name}
                          </div>
                        </div>
                      </div>
                    )}

                    {!isBankVerified ? (
                      <PillButton
                        type="button"
                        variant="outline"
                        className="w-full h-10"
                        onClick={async () => {
                          if (formData.account_number.length !== 10) {
                            addToast('Nigerian bank account numbers must be 10 digits.', 'error');
                            return;
                          }
                          if (!bankCode) {
                            addToast('Please select a bank first.', 'error');
                            return;
                          }
                          setVerifyingBank(true);
                          try {
                            const res = await api.post('/api/billing/resolve-bank', {
                              account_number: formData.account_number,
                              bank_code: bankCode,
                            });
                            if (res.data && res.data.data) {
                              setFormData((prev) => ({ ...prev, account_name: res.data.data.account_name }));
                              setIsBankVerified(true);
                              addToast('Bank account successfully verified!', 'success');
                            }
                          } catch (err) {
                            addToast(err.response?.data?.error || 'Verification failed.', 'error');
                          } finally {
                            setVerifyingBank(false);
                          }
                        }}
                        disabled={verifyingBank || formData.account_number.length !== 10 || !bankCode}
                      >
                        {verifyingBank ? 'Resolving NIBSS Details...' : 'Verify Bank Details'}
                      </PillButton>
                    ) : (
                      <PillButton
                        type="button"
                        variant="primary"
                        className="w-full h-10"
                        onClick={async () => {
                          setConnectingSubaccount(true);
                          try {
                            await api.post('/api/onboarding/paystack/connect', {
                              bank_code: bankCode,
                              account_number: formData.account_number,
                              bank_name: formData.bank_name,
                            });
                            addToast('Settlement destination connected successfully!', 'success');
                            setIsEditingPayout(false);
                            if (fetchUser) await fetchUser();
                            fetchBillingDetails();
                          } catch (err) {
                            addToast(err.response?.data?.message || 'Failed to connect subaccount.', 'error');
                          } finally {
                            setConnectingSubaccount(false);
                          }
                        }}
                        disabled={connectingSubaccount}
                      >
                        {connectingSubaccount
                          ? 'Connecting Payout Account...'
                          : isEditingPayout
                          ? 'Save New Payout Destination'
                          : 'Save & Enable Split Payouts'}
                      </PillButton>
                    )}

                    {isEditingPayout && (
                      <PillButton
                        type="button"
                        variant="ghost"
                        className="w-full"
                        onClick={() => setIsEditingPayout(false)}
                      >
                        Cancel &amp; Keep Current Destination
                      </PillButton>
                    )}
                  </div>
                </div>
              );
            })()}
          </AppCard>
        )}

        {/* ── AI RULES TAB (Legacy deep-link support) ─ */}
        {activeTab === 'ai_rules' && (
          <form onSubmit={handleSubmit}>
            <AppCard className="space-y-4">
              <div>
                <AppSectionLabel className="block mb-1">Persona</AppSectionLabel>
                <h2 className="font-display text-lg font-semibold text-[var(--text)] tracking-[-0.02em]">
                  Custom AI Instructions
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Teach Kasi how to talk to your customers. Add return policies, delivery times, or brand tone here.
                </p>
              </div>

              <div>
                <AppSectionLabel as="label" className="block mb-1.5">
                  Business Context &amp; Rules
                </AppSectionLabel>
                <textarea
                  name="ai_instructions"
                  value={formData.ai_instructions}
                  onChange={handleChange}
                  rows={7}
                  className={TEXTAREA_CLASS}
                  placeholder="E.g., 'We do not offer refunds, only exchanges. Standard delivery takes 3-5 days in Lagos for ₦3,000.'"
                />
              </div>

              <div>
                <AppSectionLabel as="label" className="block mb-1.5">
                  Instagram Handle
                </AppSectionLabel>
                <input
                  type="text"
                  name="instagram_handle"
                  value={formData.instagram_handle}
                  onChange={handleChange}
                  className={INPUT_CLASS}
                  placeholder="@yourstore"
                />
              </div>

              <div className="flex justify-end">
                <PillButton type="submit" variant="primary" disabled={loading}>
                  <Save size={14} />
                  {loading ? 'Saving...' : 'Save Changes'}
                </PillButton>
              </div>
            </AppCard>
          </form>
        )}

        {/* ── SECURITY & 2FA TAB ───────────────────── */}
        {activeTab === 'security' && (
          <div className="space-y-5">
            <AppCard className="space-y-4">
              <div>
                <AppSectionLabel className="block mb-1">Account Protection</AppSectionLabel>
                <h2 className="font-display text-lg font-semibold text-[var(--text)] tracking-[-0.02em]">
                  Two-Factor Authentication (2FA)
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Secure your account by requiring an authenticator code alongside your password when logging in.
                </p>
              </div>

              {user?.two_factor_enabled ? (
                <div className="space-y-4">
                  <div className="bg-[var(--badge-success-bg)] rounded-xl p-4 flex gap-3 text-xs text-[var(--badge-success-text)]">
                    <ShieldCheck size={18} className="shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-sm">Two-Factor Authentication is Active</h4>
                      <p className="leading-relaxed opacity-90 mt-0.5">
                        Your account is protected by TOTP two-factor authentication. Each time you log in, you&apos;ll
                        enter a 6-digit code from your Authenticator app.
                      </p>
                    </div>
                  </div>
                  <div>
                    <PillButton type="button" variant="dangerSoft" onClick={handleStartDisable2Fa}>
                      Disable 2FA
                    </PillButton>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="bg-[var(--surface-subtle)] border border-[var(--border)] rounded-xl p-4 flex gap-3 text-xs text-[var(--text-muted)]">
                    <AlertTriangle size={18} className="shrink-0 mt-0.5 text-[var(--badge-warning-dot)]" />
                    <div>
                      <h4 className="font-semibold text-sm text-[var(--text)]">
                        Two-Factor Authentication is Disabled
                      </h4>
                      <p className="leading-relaxed mt-0.5">
                        We recommend enabling 2FA to defend your business from credential stuffing or unauthorized
                        payouts.
                      </p>
                    </div>
                  </div>
                  <div>
                    <PillButton type="button" variant="primary" onClick={handleStart2FaSetup} disabled={totpLoading}>
                      {totpLoading ? 'Initializing Setup...' : 'Set up 2FA'}
                    </PillButton>
                  </div>
                </div>
              )}
            </AppCard>

            <form onSubmit={handleChangePassword}>
              <AppCard className="space-y-4">
                <div>
                  <AppSectionLabel className="block mb-1">Credentials</AppSectionLabel>
                  <h2 className="font-display text-lg font-semibold text-[var(--text)] tracking-[-0.02em]">
                    Change Account Password
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Update the password used to access your Kasi dashboard.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <AppSectionLabel as="label" className="block mb-1.5">
                      Current Password
                    </AppSectionLabel>
                    <input
                      type="password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="••••••••"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <AppSectionLabel as="label" className="block mb-1.5">
                      New Password
                    </AppSectionLabel>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <AppSectionLabel as="label" className="block mb-1.5">
                      Confirm New Password
                    </AppSectionLabel>
                    <input
                      type="password"
                      required
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <PillButton type="submit" variant="primary" disabled={changePasswordLoading}>
                    <Save size={14} />
                    {changePasswordLoading ? 'Updating...' : 'Update Password'}
                  </PillButton>
                </div>
              </AppCard>
            </form>
          </div>
        )}

        {/* ── ACTIVITY LOGS TAB ────────────────────── */}
        {activeTab === 'activity' && <ActivityLogsTable />}

        {/* ── LOGISTICS, PICKUP & RIDER DISPATCH TAB ─ */}
        {activeTab === 'logistics' && (
          <div className="space-y-5">
            <AppCard className="space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
                <div>
                  <AppSectionLabel className="block mb-1">Distance &amp; Pickup</AppSectionLabel>
                  <h2 className="font-display text-lg font-semibold text-[var(--text)] tracking-[-0.02em]">
                    Automated Delivery &amp; Store Pickup
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Kasi prices deliveries automatically using live Google road distance and real-time traffic.
                  </p>
                </div>
                <AppBadge tone="lime" dot>
                  Bolt-Calibrated Engine Active
                </AppBadge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[var(--surface-subtle)] p-4 rounded-xl border border-[var(--border)]">
                  <AppSectionLabel as="label" className="block mb-1">
                    Primary City / State
                  </AppSectionLabel>
                  <p className="text-[11px] text-[var(--text-muted)] mb-2.5">
                    Used to match street &amp; landmark names when buyers type their address instead of dropping a pin.
                  </p>
                  <input
                    type="text"
                    value={deliveryCity}
                    onChange={(e) => setDeliveryCity(e.target.value)}
                    placeholder="e.g. Lagos, Abuja, Port Harcourt, Ibadan"
                    className={`${INPUT_CLASS} bg-[var(--card)]`}
                  />
                </div>

                <div className="bg-[var(--surface-subtle)] p-4 rounded-xl border border-[var(--border)]">
                  <AppSectionLabel as="label" className="block mb-1">
                    Max Automatic Delivery Radius
                  </AppSectionLabel>
                  <p className="text-[11px] text-[var(--text-muted)] mb-2.5">
                    Orders beyond this road distance are flagged for manual review or offered Store Pickup.
                  </p>
                  <div className="relative">
                    <input
                      type="number"
                      value={deliveryMaxRadiusKm}
                      onChange={(e) => setDeliveryMaxRadiusKm(e.target.value)}
                      placeholder="25"
                      min="1"
                      className={`${INPUT_CLASS} bg-[var(--card)] pr-10 font-mono font-semibold`}
                    />
                    <span className="absolute inset-y-0 right-0 pr-3 flex items-center text-[var(--text-muted)] text-xs font-mono">
                      km
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xs font-semibold text-[var(--text)]">Store Origin &amp; Pickup Contact</h3>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      Origin point for delivery pricing and shared with customers when they choose Store Pickup.
                    </p>
                  </div>
                  <PillButton
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleDetectLocation}
                    disabled={detectingLocation}
                  >
                    <MapPin size={13} className="text-[var(--primary)]" />
                    {detectingLocation ? 'Detecting GPS...' : 'Pin My Current Store GPS'}
                  </PillButton>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  <div>
                    <AppSectionLabel as="label" className="block mb-1.5">
                      Physical Store Address
                    </AppSectionLabel>
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="e.g. Shop 14, Banex Plaza, Wuse 2, Abuja"
                      className={`${INPUT_CLASS} bg-[var(--card)]`}
                    />
                  </div>
                  <div>
                    <AppSectionLabel as="label" className="block mb-1.5">
                      Store Google Maps Link
                    </AppSectionLabel>
                    <input
                      type="text"
                      name="store_google_maps_link"
                      value={formData.store_google_maps_link}
                      onChange={handleChange}
                      placeholder="e.g. https://maps.google.com/?q=9.0765,7.3986"
                      className={`${INPUT_CLASS} bg-[var(--card)]`}
                    />
                  </div>
                  <div>
                    <AppSectionLabel as="label" className="block mb-1.5">
                      Store Latitude
                    </AppSectionLabel>
                    <input
                      type="number"
                      step="0.000001"
                      value={storeLatitude}
                      onChange={(e) => setStoreLatitude(e.target.value)}
                      placeholder="e.g. 6.4281"
                      className={`${INPUT_CLASS} bg-[var(--card)] font-mono`}
                    />
                  </div>
                  <div>
                    <AppSectionLabel as="label" className="block mb-1.5">
                      Store Longitude
                    </AppSectionLabel>
                    <input
                      type="number"
                      step="0.000001"
                      value={storeLongitude}
                      onChange={(e) => setStoreLongitude(e.target.value)}
                      placeholder="e.g. 3.4219"
                      className={`${INPUT_CLASS} bg-[var(--card)] font-mono`}
                    />
                  </div>
                  <div>
                    <AppSectionLabel as="label" className="block mb-1.5">
                      Pickup Contact Person Name
                    </AppSectionLabel>
                    <input
                      type="text"
                      value={pickupContactName}
                      onChange={(e) => setPickupContactName(e.target.value)}
                      placeholder="e.g. Chidinma (Store Attendant)"
                      className={`${INPUT_CLASS} bg-[var(--card)]`}
                    />
                  </div>
                  <div>
                    <AppSectionLabel as="label" className="block mb-1.5">
                      Pickup Contact Phone Number
                    </AppSectionLabel>
                    <input
                      type="tel"
                      name="general_enquiry_phone"
                      value={formData.general_enquiry_phone}
                      onChange={handleChange}
                      placeholder="e.g. 0803 123 4567"
                      className={`${INPUT_CLASS} bg-[var(--card)]`}
                    />
                  </div>
                </div>

                {storeLatitude && storeLongitude && (
                  <div className="p-3 bg-[var(--primary-soft)] rounded-lg border border-[var(--primary-soft-border)] flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 text-[var(--primary)] font-semibold">
                      <CheckCircle size={15} />
                      <span>
                        Store GPS active ({storeLatitude}, {storeLongitude})
                      </span>
                    </div>
                    <a
                      href={`https://maps.google.com/?q=${storeLatitude},${storeLongitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline text-[var(--primary)] inline-flex items-center gap-1 font-semibold"
                    >
                      Open on Google Maps <ExternalLink size={12} />
                    </a>
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <PillButton type="button" variant="primary" onClick={handleSaveLogistics} disabled={loading}>
                  <Save size={14} />
                  {loading ? 'Saving...' : 'Save Store & Pickup Settings'}
                </PillButton>
              </div>
            </AppCard>

            {/* 2. Delivery Riders Roster & Automated vs Manual Dispatch Toggle */}
            <AppCard className="space-y-5">
              <div className="pb-4 border-b border-[var(--border)]">
                <AppSectionLabel className="block mb-1">Rider Roster</AppSectionLabel>
                <h2 className="font-display text-lg font-semibold text-[var(--text)] tracking-[-0.02em]">
                  Delivery Riders &amp; Dispatch Automation
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Choose whether Kasi dispatches your default rider on WhatsApp automatically when an order is paid, or
                  waits for manual assignment in Fulfilment.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <button
                  type="button"
                  onClick={() => handleToggleAutoDispatch(true)}
                  className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                    autoDispatchRiders
                      ? 'border-[var(--primary)] bg-[var(--primary-soft)]'
                      : 'border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-[var(--text)]">Automated WhatsApp Dispatch</span>
                    {autoDispatchRiders && <CheckCircle size={16} className="text-[var(--primary)]" />}
                  </div>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    As soon as a delivery order is paid, Kasi WhatsApps your default rider the store pickup pin, items,
                    customer phone, and drop-off map pin.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleAutoDispatch(false)}
                  className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                    !autoDispatchRiders
                      ? 'border-[var(--primary)] bg-[var(--primary-soft)]'
                      : 'border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-[var(--text)]">Manual Assignment per Order</span>
                    {!autoDispatchRiders && <CheckCircle size={16} className="text-[var(--primary)]" />}
                  </div>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    You pack the order first, then pick a saved rider (or type a new rider) in Fulfilment when ready to
                    send.
                  </p>
                </button>
              </div>

              <form onSubmit={handleAddRider} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 pt-1">
                <input
                  type="text"
                  placeholder="Rider name (e.g. Musa)"
                  value={newRiderName}
                  onChange={(e) => setNewRiderName(e.target.value)}
                  className={INPUT_CLASS}
                />
                <input
                  type="tel"
                  placeholder="WhatsApp phone (e.g. 0803...)"
                  value={newRiderPhone}
                  onChange={(e) => setNewRiderPhone(e.target.value)}
                  className={INPUT_CLASS}
                />
                <select
                  value={newRiderVehicle}
                  onChange={(e) => setNewRiderVehicle(e.target.value)}
                  className={INPUT_CLASS}
                >
                  <option value="Motorbike">Motorbike</option>
                  <option value="Car / Van">Car / Van</option>
                  <option value="Bicycle">Bicycle</option>
                </select>
                <PillButton type="submit" variant="dark" disabled={riderSaving} className="h-10">
                  <Plus size={14} />
                  {riderSaving ? 'Adding...' : 'Add Rider'}
                </PillButton>
              </form>

              {ridersList.length === 0 ? (
                <div className="p-6 rounded-xl border border-dashed border-[var(--border)] text-center text-xs text-[var(--text-muted)]">
                  No delivery riders saved yet. Add your dispatch riders above for automated or 1-click assignment.
                </div>
              ) : (
                <div className="divide-y divide-[var(--border)] border border-[var(--border)] rounded-xl overflow-hidden">
                  {ridersList.map((r) => (
                    <div
                      key={r.id}
                      className="p-3.5 flex items-center justify-between gap-3 bg-[var(--card)] hover:bg-[var(--surface-subtle)] transition-colors"
                    >
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-semibold text-[var(--text)]">{r.name}</span>
                          <AppBadge tone="neutral">{r.vehicle_type}</AppBadge>
                          {r.is_default && <AppBadge tone="lime">Default Auto-Rider</AppBadge>}
                        </div>
                        <p className="text-[11px] font-mono text-[var(--text-muted)] mt-0.5">{r.phone}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {!r.is_default && (
                          <PillButton
                            type="button"
                            variant="outline"
                            size="xs"
                            onClick={() => handleSetDefaultRider(r.id)}
                          >
                            <Star size={12} /> Set default
                          </PillButton>
                        )}
                        <PillButton
                          type="button"
                          variant="dangerSoft"
                          size="xs"
                          onClick={() => handleDeleteRider(r.id)}
                          title="Remove rider"
                        >
                          <Trash size={13} />
                        </PillButton>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </AppCard>
          </div>
        )}

        {/* ── BILLING & SUBSCRIPTIONS TAB ──────────── */}
        {activeTab === 'billing' && (
          <div className="space-y-6">
            {/* Single Dark Highlight Card for Current Subscription Status */}
            <div className="kasi-highlight-card bg-[var(--highlight-bg)] border border-[var(--highlight-border)] rounded-xl p-6 text-[var(--highlight-text)] select-none">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-5">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono-labels text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--highlight-accent)]">
                      Current Subscription Status
                    </span>
                    <AppBadge tone="lime">{billingDetails?.subscription_status || 'trialing'}</AppBadge>
                  </div>
                  <h2 className="font-display text-2xl sm:text-[28px] font-bold tracking-[-0.03em] leading-tight capitalize text-[var(--highlight-text)]">
                    {billingDetails?.subscription_tier === 'free_trial'
                      ? '7-Day Free Trial'
                      : `${billingDetails?.subscription_tier || 'starter'} Plan`}
                  </h2>
                  <p className="text-[var(--highlight-muted)] text-xs max-w-xl leading-relaxed">
                    {billingDetails?.subscription_status === 'trialing' ? (
                      <>
                        Your free trial has{' '}
                        <strong className="text-[var(--highlight-text)] font-semibold">
                          {billingDetails?.days_remaining || 0} days
                        </strong>{' '}
                        remaining. Upgrade below to keep your automated sales engine running without interruption.
                      </>
                    ) : billingDetails?.subscription_status === 'active' ? (
                      <>
                        Renews on{' '}
                        <strong className="text-[var(--highlight-text)] font-semibold">
                          {billingDetails?.subscription_expires_at
                            ? new Date(billingDetails.subscription_expires_at).toLocaleDateString()
                            : 'N/A'}
                        </strong>
                        . Automatically managed via Paystack.
                      </>
                    ) : billingDetails?.subscription_status === 'cancelled' ? (
                      <>
                        Your plan is cancelled but remains active until{' '}
                        <strong className="text-[var(--highlight-text)] font-semibold">
                          {billingDetails?.subscription_expires_at
                            ? new Date(billingDetails.subscription_expires_at).toLocaleDateString()
                            : 'N/A'}
                        </strong>
                        .
                      </>
                    ) : (
                      <>No active subscription. Upgrade to a plan below to keep closing sales across channels.</>
                    )}
                  </p>
                </div>

                {billingDetails?.subscription_status === 'active' && (
                  <PillButton variant="dangerSoft" size="sm" onClick={handleCancelSubscription} disabled={loading}>
                    Cancel Subscription
                  </PillButton>
                )}
              </div>
            </div>

            {/* Subscription Plans Selection Card Grid */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">
                    Available Plans ({billingDetails?.subscription_type === 'service' ? 'Service Kasi' : 'Product Kasi'}
                    )
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Upgrade to unlock advanced conversational AI capabilities
                  </p>
                </div>
                <AppSectionLabel>Monthly auto-renew via Paystack</AppSectionLabel>
              </div>

              <div className="bg-[var(--badge-warning-bg)] border border-[var(--badge-warning-dot)]/30 rounded-xl p-4 flex gap-3 text-xs text-[var(--badge-warning-text)] leading-relaxed">
                <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block mb-0.5">Recurring Auto-Debit Notice</span>
                  <span>
                    Selecting a plan below activates an automated monthly subscription via Paystack. Your card is
                    charged every 30 days and you can cancel auto-renewal at any time.
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
                {[
                  {
                    id: 'starter',
                    name: 'Starter',
                    price: billingDetails?.subscription_type === 'service' ? '₦15,000' : '₦18,000',
                    features:
                      billingDetails?.subscription_type === 'service'
                        ? [
                            'AI booking agent on WhatsApp',
                            '1 Active Booking Schedule/Calendar',
                            'Appointment booking directly in DM',
                            'Paystack subaccount integration',
                            'Basic analytics & dashboard summary',
                          ]
                        : [
                            'AI sales agent on WhatsApp',
                            'Unlimited catalog with voice pitch',
                            'Automatic inventory tracking',
                            'Paystack subaccount integration',
                            'Basic analytics & dashboard summary',
                          ],
                  },
                  {
                    id: 'growth',
                    name: 'Growth',
                    price: billingDetails?.subscription_type === 'service' ? '₦24,000' : '₦29,000',
                    badge: 'Recommended',
                    isPopular: true,
                    features:
                      billingDetails?.subscription_type === 'service'
                        ? [
                            'Everything in Starter',
                            'Connect all DMs (WhatsApp, IG, Messenger)',
                            'Google Calendar two-way sync',
                            'Automated booking reminders',
                            'Broadcast marketing campaigns',
                          ]
                        : [
                            'Everything in Starter',
                            'Connect all DMs (WhatsApp, IG, Messenger)',
                            'Full margin & deal value analytics',
                            'Voice pitch audio generation',
                            'Broadcast marketing campaigns',
                          ],
                  },
                  {
                    id: 'premium',
                    name: 'Premium',
                    price: billingDetails?.subscription_type === 'service' ? '₦32,000' : '₦40,000',
                    features:
                      billingDetails?.subscription_type === 'service'
                        ? [
                            'Everything in Growth',
                            'Full client interaction database',
                            'Proactive lead re-engagement in DM',
                            'Social comments auto-outreach',
                            '24/7 dedicated hosting & priority support',
                          ]
                        : [
                            'Everything in Growth',
                            'Full customer interaction database',
                            'Proactive lead re-engagement in DM',
                            'Social comments auto-outreach',
                            '24/7 dedicated hosting & priority support',
                          ],
                  },
                ].map((plan) => {
                  const isCurrent = billingDetails?.subscription_tier === plan.id;
                  return (
                    <AppCard
                      key={plan.id}
                      className={`flex flex-col justify-between relative ${
                        isCurrent || plan.isPopular ? 'border-[var(--primary)]' : ''
                      }`}
                    >
                      <div className="space-y-4">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <AppSectionLabel className="block">{plan.name}</AppSectionLabel>
                            <div className="flex items-baseline mt-1.5">
                              <span className="font-display text-2xl font-bold text-[var(--text)] tracking-[-0.03em] tabular-nums">
                                {plan.price}
                              </span>
                              <span className="text-xs text-[var(--text-muted)] ml-1">/ month</span>
                            </div>
                          </div>
                          {plan.badge && <AppBadge tone="lime">{plan.badge}</AppBadge>}
                        </div>

                        {isCurrent ? (
                          <div className="w-full py-2 bg-[var(--primary-soft)] text-[var(--primary)] font-semibold text-xs rounded-lg border border-[var(--primary-soft-border)] text-center select-none">
                            Current Active Plan
                          </div>
                        ) : (
                          <PillButton
                            variant={plan.isPopular ? 'primary' : 'dark'}
                            className="w-full"
                            onClick={() => handleInitializeSubscription(plan.id)}
                            disabled={loading}
                          >
                            Upgrade to {plan.name}
                          </PillButton>
                        )}

                        <hr className="border-t border-[var(--border)]" />

                        <ul className="space-y-2">
                          {plan.features.map((f, idx) => (
                            <li
                              key={idx}
                              className="flex gap-2 items-start text-xs text-[var(--text-secondary)] leading-normal"
                            >
                              <Check size={14} className="text-[var(--primary)] shrink-0 mt-0.5" weight="bold" />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </AppCard>
                  );
                })}
              </div>
            </div>

            {/* Ledger Entries Audit Logs */}
            <AppCard className="space-y-4">
              <div>
                <AppSectionLabel className="block mb-1">Subscription Receipts</AppSectionLabel>
                <h3 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">
                  Billing History &amp; Audit Ledger
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Every subscription transaction recorded on your account.
                </p>
              </div>

              {billingDetails?.ledger_entries && billingDetails.ledger_entries.length > 0 ? (
                <AppTable wrapperClassName="shadow-none">
                  <AppThead>
                    <tr>
                      <AppTh>Date</AppTh>
                      <AppTh>Description</AppTh>
                      <AppTh>Amount</AppTh>
                      <AppTh>Reference ID</AppTh>
                      <AppTh align="right">Status</AppTh>
                    </tr>
                  </AppThead>
                  <AppTbody>
                    {billingDetails.ledger_entries.map((entry) => (
                      <tr key={entry.id} className="hover:bg-[var(--surface-subtle)]">
                        <td className="py-3 px-4 font-medium text-[var(--text)]">
                          {new Date(entry.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 text-[var(--text-secondary)]">{entry.description}</td>
                        <td className="py-3 px-4 font-semibold text-[var(--text)] tabular-nums">
                          {entry.currency === 'NGN' ? '₦' : entry.currency}
                          {entry.amount.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 font-mono text-[var(--text-muted)]">{entry.reference_id}</td>
                        <td className="py-3 px-4 text-right">
                          <AppBadge tone="success">{entry.status}</AppBadge>
                        </td>
                      </tr>
                    ))}
                  </AppTbody>
                </AppTable>
              ) : (
                <div className="text-center py-8 text-[var(--text-muted)] text-xs bg-[var(--surface-subtle)] rounded-xl border border-dashed border-[var(--border)] select-none">
                  No billing records found.
                </div>
              )}
            </AppCard>
          </div>
        )}

        {activeTab === 'appearance' && <AppearanceTab />}

        {activeTab === 'support' && <SupportTab />}
      </div>
    </div>
  );
};

export default Settings;
