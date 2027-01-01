import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Briefcase,
  Plus,
  PencilSimple as Pencil,
  Trash as Trash2,
  X,
  UploadSimple as Upload,
  Image as ImageIcon2,
  Star,
  MagnifyingGlass as Search,
  Info,
  Coins,
  Clock,
  Storefront as Store,
  Eye,
  EyeSlash as EyeOff,
  CaretDown as ChevronDown,
  MapPin,
  Lightning as Zap,
  FloppyDisk as Save,
  CheckCircle,
  Globe,
  House,
  Buildings,
  ArrowsLeftRight,
  Copy,
} from '@phosphor-icons/react';
import api from '../../../api/axios';
import { useToast } from '../../../context/ToastContext';
import { ProductGridSkeleton } from '../../../components/ui/Skeleton';
import DeleteConfirmModal from '../../../components/ui/DeleteConfirmModal';
import Offcanvas from '../../../components/common/Offcanvas';
import useNetwork from '../../../hooks/useNetwork';
import {
  AppSectionLabel,
  AppCard,
  AppPageHeader,
  PillButton,
  AppBadge,
} from '../../../components/ui/AppUI';

const INPUT_CLASS =
  'w-full h-10 px-3.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:bg-[var(--card)] focus:border-[var(--primary)] outline-none transition-colors';

const TEXTAREA_CLASS =
  'w-full px-3.5 py-2.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:bg-[var(--card)] focus:border-[var(--primary)] outline-none transition-colors resize-none';

const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE_MB = 5;
const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];

const SERVICE_CATEGORIES = [
  'Hair & Beauty',
  'Makeup & Gele',
  'Photography & Video',
  'Fashion & Tailoring',
  'Consulting & Coaching',
  'Lessons & Tutoring',
  'Events & Catering',
  'Fitness & Wellness',
  'Home & Cleaning',
  'Tech & Design',
  'Health & Therapy',
];

const DURATION_PRESETS = [
  { label: '30m', value: 30 },
  { label: '45m', value: 45 },
  { label: '1 hr', value: 60 },
  { label: '1.5 hrs', value: 90 },
  { label: '2 hrs', value: 120 },
  { label: '3 hrs', value: 180 },
];

const LOCATION_MODES = [
  { id: 'in_shop', label: 'In-Shop / Studio', sub: 'Client visits your location', icon: Buildings },
  { id: 'home_service', label: 'Home Service', sub: 'You travel to client address', icon: House },
  { id: 'both', label: 'Both Options', sub: 'AI asks client which they prefer', icon: ArrowsLeftRight },
  { id: 'online', label: 'Online / Virtual', sub: 'Remote call or online delivery', icon: Globe },
];

const CLIENT_QUESTION_SUGGESTIONS = [
  'Preferred style or look',
  'Reference / inspiration photo',
  'Number of people / guests',
  'Any allergies or sensitivities?',
  'Hair length or texture',
  'Event date & occasion',
  'Experience level',
  'Special requests or notes',
  'Nearest landmark (for home service)',
];

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const formatDuration = (mins) => {
  const m = Number(mins) || 60;
  if (m < 60) return `${m} mins`;
  const hrs = Math.floor(m / 60);
  const rem = m % 60;
  return rem > 0 ? `${hrs}h ${rem}m` : `${hrs} ${hrs === 1 ? 'hr' : 'hrs'}`;
};

const getLocationBadge = (serviceType) => {
  switch (serviceType) {
    case 'home_service':
      return { label: 'Home Service', tone: 'warning' };
    case 'both':
      return { label: 'In-Shop & Home', tone: 'mint' };
    case 'online':
      return { label: 'Online Session', tone: 'info' };
    default:
      return { label: 'In-Shop', tone: 'neutral' };
  }
};

const Services = () => {
  const { addToast } = useToast();
  const isOnline = useNetwork();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterTab, setFilterTab] = useState('All');

  const [showHoursDrawer, setShowHoursDrawer] = useState(false);
  const [schedule, setSchedule] = useState([]);
  const [loadingHours, setLoadingHours] = useState(true);
  const [savingHours, setSavingHours] = useState(false);

  const [showBulkMenu, setShowBulkMenu] = useState(false);
  const bulkMenuRef = useRef(null);

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [activeFormTab, setActiveFormTab] = useState('basic');

  const fileInputRef = useRef(null);
  const [images, setImages] = useState([]);
  const [queuedFiles, setQueuedFiles] = useState([]);
  const [uploadingImages, setUploadingImages] = useState(false);

  const [deletingService, setDeletingService] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [customQuestion, setCustomQuestion] = useState('');

  const initialForm = {
    name: '',
    category: 'Hair & Beauty',
    description: '',
    price: '',
    duration: 60,
    service_type: 'in_shop',
    is_negotiable: false,
    happy_price: '',
    lowest_price: '',
    payment_preference: 'upfront',
    deposit_type: 'none',
    deposit_value: '',
    voice_pitch: '',
    availability_preferences: '',
    social_links: '',
    client_questions: [],
    is_active: true,
    is_marketplace_listed: true,
  };

  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    fetchServices();
    fetchSchedule();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (bulkMenuRef.current && !bulkMenuRef.current.contains(event.target)) {
        setShowBulkMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchServices = async () => {
    try {
      setLoading(true);
      if (!isOnline) {
        setLoading(false);
        return;
      }
      const res = await api.get(`/api/services/?t=${Date.now()}`);
      setServices(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Fetch services error:', err);
      addToast('Failed to load services', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchSchedule = async () => {
    try {
      setLoadingHours(true);
      const res = await api.get('/api/services/schedule');
      setSchedule(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Fetch schedule error:', err);
    } finally {
      setLoadingHours(false);
    }
  };

  const resetForm = () => {
    queuedFiles.forEach((q) => {
      try {
        URL.revokeObjectURL(q.previewUrl);
      } catch {}
    });
    setForm(initialForm);
    setEditing(null);
    setImages([]);
    setQueuedFiles([]);
    setCustomQuestion('');
    setActiveFormTab('basic');
    setShowModal(false);
  };

  const handleOpenCreate = () => {
    resetForm();
    setShowModal(true);
  };

  const handleEdit = (service) => {
    queuedFiles.forEach((q) => {
      try {
        URL.revokeObjectURL(q.previewUrl);
      } catch {}
    });
    setQueuedFiles([]);
    setForm({
      name: service.name || '',
      category: service.category || 'Hair & Beauty',
      description: service.description || '',
      price: service.price ?? '',
      duration: service.duration || 60,
      service_type: service.service_type || 'in_shop',
      is_negotiable: Boolean(service.is_negotiable),
      happy_price: service.happy_price ?? '',
      lowest_price: service.lowest_price ?? '',
      payment_preference: service.payment_preference || 'upfront',
      deposit_type: service.deposit_type || 'none',
      deposit_value: service.deposit_value ?? '',
      voice_pitch: service.voice_pitch || '',
      availability_preferences: service.availability_preferences || '',
      social_links: Array.isArray(service.social_links)
        ? service.social_links.join(', ')
        : service.social_links || '',
      client_questions: Array.isArray(service.client_questions) ? service.client_questions : [],
      is_active: service.is_active !== undefined ? Boolean(service.is_active) : true,
      is_marketplace_listed:
        service.is_marketplace_listed !== undefined ? Boolean(service.is_marketplace_listed) : true,
    });
    setEditing(service.id);
    setImages(Array.isArray(service.images) ? service.images : []);
    setActiveFormTab('basic');
    setShowModal(true);
  };

  const uploadFilesToService = async (serviceId, files) => {
    const uploaded = [];
    for (const file of files) {
      const fd = new FormData();
      fd.append('file', file);
      try {
        const res = await api.post(`/api/services/${serviceId}/images`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (res.data?.image) {
          uploaded.push(res.data.image);
        }
      } catch (err) {
        const msg = err.response?.data?.error || `Could not upload ${file.name}`;
        addToast(msg, 'error');
      }
    }
    return uploaded;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || form.price === '' || Number(form.price) < 0) {
      addToast('Please enter a valid service name and price.', 'warning');
      setActiveFormTab('basic');
      return;
    }

    if (form.is_negotiable && form.lowest_price && Number(form.lowest_price) > Number(form.price)) {
      addToast('Last Price (floor) cannot be higher than Starting Price.', 'warning');
      setActiveFormTab('pricing');
      return;
    }

    setSubmitting(true);
    try {
      const effectiveDepositType = form.payment_preference === 'at_appointment' ? 'none' : form.deposit_type;

      const payload = {
        name: form.name.trim(),
        category: form.category.trim() || 'Consulting',
        description: form.description.trim(),
        price: parseFloat(form.price),
        duration: Math.max(5, parseInt(form.duration, 10) || 60),
        service_type: form.service_type,
        is_negotiable: Boolean(form.is_negotiable),
        happy_price: form.is_negotiable && form.happy_price !== '' ? parseFloat(form.happy_price) : null,
        lowest_price: form.is_negotiable && form.lowest_price !== '' ? parseFloat(form.lowest_price) : null,
        payment_preference: form.payment_preference,
        deposit_type: effectiveDepositType,
        deposit_value:
          effectiveDepositType !== 'none' && form.deposit_value !== '' ? parseFloat(form.deposit_value) : null,
        voice_pitch: form.voice_pitch.trim() || null,
        availability_preferences: form.availability_preferences.trim() || null,
        social_links: form.social_links
          ? form.social_links
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          : [],
        client_questions: form.client_questions,
        is_active: Boolean(form.is_active),
        is_marketplace_listed: Boolean(form.is_marketplace_listed),
      };

      if (editing) {
        await api.patch(`/api/services/${editing}`, payload);
        addToast('Service updated!', 'success');
      } else {
        const res = await api.post('/api/services/', payload);
        const newServiceId = res.data?.id;
        if (newServiceId && queuedFiles.length > 0) {
          setUploadingImages(true);
          await uploadFilesToService(
            newServiceId,
            queuedFiles.map((q) => q.file)
          );
          setUploadingImages(false);
        }
        addToast('Service added to your catalog!', 'success');
      }

      resetForm();
      fetchServices();
    } catch (err) {
      console.error('Save service error:', err);
      addToast(err.response?.data?.error || 'Failed to save service', 'error');
    } finally {
      setSubmitting(false);
      setUploadingImages(false);
    }
  };

  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const currentTotal = editing ? images.length : queuedFiles.length;
    if (currentTotal + files.length > MAX_IMAGES) {
      addToast(`Maximum ${MAX_IMAGES} portfolio images allowed per service.`, 'error');
      return;
    }

    const invalidType = files.find((f) => !ALLOWED_IMAGE_TYPES.includes(f.type));
    if (invalidType) {
      addToast(`${invalidType.name} is not supported. Use PNG, JPG, GIF, or WEBP.`, 'error');
      return;
    }

    const oversized = files.find((f) => f.size > MAX_IMAGE_SIZE_BYTES);
    if (oversized) {
      addToast(`${oversized.name} exceeds ${MAX_IMAGE_SIZE_MB}MB limit.`, 'error');
      return;
    }

    if (!editing) {
      const nextQueued = files.map((file) => ({
        file,
        previewUrl: URL.createObjectURL(file),
      }));
      setQueuedFiles((prev) => [...prev, ...nextQueued]);
    } else {
      setUploadingImages(true);
      const uploaded = await uploadFilesToService(editing, files);
      if (uploaded.length) {
        setImages((prev) => [...prev, ...uploaded]);
        fetchServices();
      }
      setUploadingImages(false);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveQueuedFile = (idx) => {
    setQueuedFiles((prev) => {
      const target = prev[idx];
      if (target?.previewUrl) {
        try {
          URL.revokeObjectURL(target.previewUrl);
        } catch {}
      }
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleDeleteImage = async (imageId) => {
    if (!editing) return;
    try {
      await api.delete(`/api/services/${editing}/images/${imageId}`);
      setImages((prev) => prev.filter((img) => img.id !== imageId));
      fetchServices();
    } catch {
      addToast('Failed to delete image', 'error');
    }
  };

  const handleSetPrimaryImage = async (imageId) => {
    if (!editing) return;
    try {
      await api.patch(`/api/services/${editing}/images/${imageId}/primary`);
      setImages((prev) =>
        prev.map((img) => ({
          ...img,
          is_primary: img.id === imageId,
        }))
      );
      fetchServices();
    } catch {
      addToast('Failed to set cover photo', 'error');
    }
  };

  const handleToggleActive = async (service, e) => {
    if (e) e.stopPropagation();
    const next = !service.is_active;
    try {
      await api.patch(`/api/services/${service.id}`, { is_active: next });
      setServices((prev) => prev.map((s) => (s.id === service.id ? { ...s, is_active: next } : s)));
      addToast(
        next ? `"${service.name}" is now active for bookings` : `"${service.name}" hidden from AI bookings`,
        'success'
      );
    } catch {
      addToast('Failed to update service status', 'error');
    }
  };

  const handleToggleMarketplace = async (service, e) => {
    if (e) e.stopPropagation();
    const currentVal =
      service.is_marketplace_listed !== undefined ? Boolean(service.is_marketplace_listed) : true;
    const next = !currentVal;
    try {
      await api.patch(`/api/services/${service.id}`, { is_marketplace_listed: next });
      setServices((prev) =>
        prev.map((s) => (s.id === service.id ? { ...s, is_marketplace_listed: next } : s))
      );
      addToast(
        next ? `"${service.name}" listed on Kasi Marketplace` : `"${service.name}" set to AI DMs only`,
        'success'
      );
    } catch {
      addToast('Failed to update marketplace visibility', 'error');
    }
  };

  const handleBulkMarketplaceToggle = async (listed) => {
    try {
      setLoading(true);
      await api.post('/api/services/bulk-marketplace-toggle', { is_marketplace_listed: listed });
      addToast(
        listed ? 'All services listed on Kasi Marketplace' : 'All services unlisted from Marketplace',
        'success'
      );
      await fetchServices();
    } catch {
      addToast('Failed to update marketplace visibility', 'error');
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (!deletingService) return;
    setIsDeleting(true);
    try {
      await api.delete(`/api/services/${deletingService.id}`);
      addToast('Service deleted', 'success');
      setDeletingService(null);
      fetchServices();
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to delete service', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleUpdateDay = (index, field, value) => {
    setSchedule((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const copyMondayToWeekdays = () => {
    if (!schedule.length) return;
    const mon = schedule.find((d) => d.day_of_week === 0) || schedule[0];
    setSchedule((prev) =>
      prev.map((d) =>
        d.day_of_week < 5 ? { ...d, start_time: mon.start_time, end_time: mon.end_time, is_active: true } : d
      )
    );
    addToast('Copied Monday hours to Mon–Fri', 'info');
  };

  const handleSaveHours = async () => {
    setSavingHours(true);
    try {
      await api.post('/api/services/schedule', schedule);
      addToast('Operating hours saved! Kasi AI will now use this schedule.', 'success');
      setShowHoursDrawer(false);
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to save operating hours', 'error');
    } finally {
      setSavingHours(false);
    }
  };

  const addCustomQuestion = () => {
    const q = customQuestion.trim();
    if (!q) return;
    if (!form.client_questions.includes(q)) {
      setForm((prev) => ({ ...prev, client_questions: [...prev.client_questions, q] }));
    }
    setCustomQuestion('');
  };

  const toggleQuestion = (q) => {
    setForm((prev) => {
      const exists = prev.client_questions.includes(q);
      return {
        ...prev,
        client_questions: exists
          ? prev.client_questions.filter((item) => item !== q)
          : [...prev.client_questions, q],
      };
    });
  };

  const depositPreview = useMemo(() => {
    const base = parseFloat(form.price) || 0;
    if (base <= 0) return null;
    if (form.payment_preference === 'at_appointment') {
      return { dueNow: 0, balance: base, label: 'Client books free & pays at session' };
    }
    if (form.deposit_type === 'percentage' && parseFloat(form.deposit_value) > 0) {
      const pct = Math.min(100, Math.max(1, parseFloat(form.deposit_value)));
      const due = Math.round(base * (pct / 100));
      return { dueNow: due, balance: Math.max(0, base - due), label: `${pct}% upfront deposit via Paystack` };
    }
    if (form.deposit_type === 'fixed' && parseFloat(form.deposit_value) > 0) {
      const due = Math.min(base, parseFloat(form.deposit_value));
      return { dueNow: due, balance: Math.max(0, base - due), label: 'Fixed upfront deposit via Paystack' };
    }
    return { dueNow: base, balance: 0, label: '100% upfront payment via Paystack' };
  }, [form.price, form.payment_preference, form.deposit_type, form.deposit_value]);

  const openDaysCount = schedule.filter((d) => d.is_active).length;

  const filteredServices = useMemo(() => {
    return services.filter((s) => {
      const term = searchTerm.toLowerCase();
      const matchesSearch =
        (s.name || '').toLowerCase().includes(term) ||
        (s.category || '').toLowerCase().includes(term) ||
        (s.description || '').toLowerCase().includes(term);

      if (!matchesSearch) return false;
      if (filterTab === 'Active') return s.is_active !== false;
      if (filterTab === 'Hidden') return s.is_active === false;
      if (filterTab === 'Negotiable') return Boolean(s.is_negotiable);
      if (filterTab === 'Deposit Required') return s.deposit_type && s.deposit_type !== 'none';
      if (filterTab === 'Market Listed') return s.is_marketplace_listed !== false;
      return true;
    });
  }, [services, searchTerm, filterTab]);

  return (
    <div className="space-y-6">
      {!isOnline && (
        <div className="bg-[var(--badge-warning-bg)] text-[var(--badge-warning-text)] px-4 py-3 rounded-xl text-xs font-medium flex items-center justify-center border border-[var(--badge-warning-dot)]/30">
          Services catalog is unavailable in Offline Mode.
        </div>
      )}

      {/* Header */}
      <AppPageHeader
        title="Services"
        subtitle="Manage your service catalog, deposits, intake questions, and booking hours for your AI assistant."
        actions={
          <>
            <PillButton type="button" variant="outline" onClick={() => setShowHoursDrawer(true)}>
              <Clock size={14} className="text-[var(--primary)]" />
              <span>Operating Hours</span>
              <AppBadge tone="lime">{loadingHours ? '...' : `${openDaysCount}d open`}</AppBadge>
            </PillButton>

            {services.length > 0 && (
              <div className="relative" ref={bulkMenuRef}>
                <PillButton type="button" variant="outline" onClick={() => setShowBulkMenu(!showBulkMenu)}>
                  <Store size={14} className="text-[var(--primary)]" />
                  <span>Marketplace</span>
                  <ChevronDown size={13} className="text-[var(--text-muted)]" />
                </PillButton>
                {showBulkMenu && (
                  <div className="absolute right-0 mt-1.5 w-60 bg-[var(--card)] rounded-xl shadow-[0_16px_38px_rgba(0,0,0,0.16)] border border-[var(--border)] py-1.5 z-30">
                    <div className="px-3.5 py-1.5 border-b border-[var(--border)]">
                      <AppSectionLabel>Bulk Marketplace Visibility</AppSectionLabel>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setShowBulkMenu(false);
                        handleBulkMarketplaceToggle(true);
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)] flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Eye size={14} className="text-[var(--primary)]" />
                      <span>List All Services on Market</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowBulkMenu(false);
                        handleBulkMarketplaceToggle(false);
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)] flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <EyeOff size={14} className="text-[var(--badge-warning-dot)]" />
                      <span>Unlist All from Market</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            <PillButton type="button" variant="primary" onClick={handleOpenCreate}>
              <Plus size={15} weight="bold" />
              Add Service
            </PillButton>
          </>
        }
      />

      {/* Filter Bar + Search */}
      {services.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex gap-1.5 overflow-x-auto scrollbar-hide">
            {[
              { label: 'All', count: services.length },
              { label: 'Active', count: services.filter((s) => s.is_active !== false).length },
              { label: 'Hidden', count: services.filter((s) => s.is_active === false).length },
              { label: 'Negotiable', count: services.filter((s) => s.is_negotiable).length },
              {
                label: 'Deposit Required',
                count: services.filter((s) => s.deposit_type && s.deposit_type !== 'none').length,
              },
            ].map((f) => {
              const active = filterTab === f.label;
              return (
                <button
                  key={f.label}
                  type="button"
                  onClick={() => setFilterTab(f.label)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--nav-active-bg)] text-[var(--nav-active-text)] border-[var(--nav-active-border)]'
                      : 'bg-[var(--card)] text-[var(--text-muted)] border-[var(--border)] hover:text-[var(--text)]'
                  }`}
                >
                  <span>{f.label}</span>
                  {f.count > 0 && <span className="font-mono text-[11px] opacity-75">({f.count})</span>}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={14} />
            <input
              type="text"
              placeholder="Search services..."
              className="w-full h-9 pl-8.5 pr-3.5 bg-[var(--card)] border border-[var(--border)] rounded-lg text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--primary)]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      )}

      {/* Services Grid */}
      {loading ? (
        <ProductGridSkeleton />
      ) : services.length === 0 ? (
        <AppCard className="py-16 text-center space-y-4">
          <Briefcase size={38} className="mx-auto text-[var(--text-muted)] opacity-45" />
          <div>
            <h3 className="font-display text-base font-semibold text-[var(--text)]">No services yet</h3>
            <p className="text-[var(--text-muted)] text-xs mt-1 max-w-md mx-auto leading-relaxed">
              Add your services with portfolio photos, duration, and deposit rules so Kasi can answer client questions
              and book appointments 24/7.
            </p>
          </div>
          <div className="flex items-center justify-center gap-2.5">
            <PillButton type="button" variant="primary" onClick={handleOpenCreate}>
              <Plus size={15} weight="bold" />
              Add Your First Service
            </PillButton>
            <PillButton type="button" variant="outline" onClick={() => setShowHoursDrawer(true)}>
              <Clock size={15} />
              Set Operating Hours
            </PillButton>
          </div>
        </AppCard>
      ) : filteredServices.length === 0 ? (
        <AppCard className="py-16 text-center space-y-2">
          <Search size={36} className="mx-auto text-[var(--text-muted)] opacity-45 mb-1" />
          <h3 className="font-display text-base font-semibold text-[var(--text)]">No matching services</h3>
          <p className="text-[var(--text-muted)] text-xs">Try adjusting your search query or active filter.</p>
        </AppCard>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredServices.map((service) => {
            const locBadge = getLocationBadge(service.service_type);
            const intakeCount = Array.isArray(service.client_questions) ? service.client_questions.length : 0;
            const photoCount = Array.isArray(service.images) ? service.images.length : service.image_url ? 1 : 0;

            let paymentPill = 'Full Payment Upfront';
            if (
              service.payment_preference === 'at_appointment' &&
              (!service.deposit_type || service.deposit_type === 'none')
            ) {
              paymentPill = 'Pay at Session';
            } else if (service.deposit_type === 'percentage' && service.deposit_value) {
              paymentPill = `${service.deposit_value}% Deposit`;
            } else if (service.deposit_type === 'fixed' && service.deposit_value) {
              paymentPill = `₦${Number(service.deposit_value).toLocaleString()} Deposit`;
            }

            return (
              <AppCard key={service.id} padded={false} hoverable className="overflow-hidden flex flex-col group">
                {/* Cover Image Area */}
                <div
                  className="relative h-44 bg-[var(--surface-subtle)] border-b border-[var(--border)] flex items-center justify-center cursor-pointer overflow-hidden"
                  onClick={() => handleEdit(service)}
                >
                  {service.image_url ? (
                    <img
                      src={service.image_url}
                      alt={service.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-103"
                    />
                  ) : (
                    <div className="flex flex-col items-center text-[var(--text-muted)]">
                      <Briefcase size={24} className="opacity-50 mb-1.5" />
                      <span className="text-[11px] font-medium">Click to add portfolio photos</span>
                    </div>
                  )}

                  {service.category && (
                    <span className="absolute top-2.5 left-2.5">
                      <AppBadge tone="neutral">{service.category}</AppBadge>
                    </span>
                  )}

                  {photoCount > 1 && (
                    <div className="absolute top-2.5 right-2.5 bg-black/70 text-white text-[11px] font-mono px-2 py-0.5 rounded-md flex items-center gap-1">
                      <ImageIcon2 size={12} />
                      {photoCount}
                    </div>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-4 flex flex-col flex-1">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="min-w-0">
                      <h3 className="font-display font-semibold text-[var(--text)] text-sm sm:text-base leading-tight truncate">
                        {service.name}
                      </h3>
                      {service.description && (
                        <p className="text-[var(--text-muted)] text-xs mt-1 line-clamp-2">{service.description}</p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleToggleActive(service, e)}
                      title="Toggle whether Kasi AI can book this service"
                      className="cursor-pointer shrink-0"
                    >
                      <AppBadge tone={service.is_active !== false ? 'success' : 'neutral'} dot>
                        {service.is_active !== false ? 'Active' : 'Hidden'}
                      </AppBadge>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 my-2">
                    <AppBadge tone="neutral">
                      <Clock size={11} className="mr-1 text-[var(--primary)]" />
                      {formatDuration(service.duration)}
                    </AppBadge>
                    <AppBadge tone={locBadge.tone}>{locBadge.label}</AppBadge>
                    <AppBadge tone="mint">{paymentPill}</AppBadge>
                    {intakeCount > 0 && (
                      <AppBadge tone="lime">
                        {intakeCount} AI {intakeCount === 1 ? 'question' : 'questions'}
                      </AppBadge>
                    )}
                  </div>

                  <div className="flex items-baseline justify-between gap-2 mt-auto pt-2">
                    <span className="font-display text-lg font-bold text-[var(--text)] tabular-nums">
                      ₦{Number(service.price || 0).toLocaleString()}
                    </span>
                    {service.is_negotiable && service.lowest_price ? (
                      <span className="text-[11px] font-mono text-[var(--text-muted)]">
                        Floor: ₦{Number(service.lowest_price).toLocaleString()}
                      </span>
                    ) : (
                      <span className="text-[11px] text-[var(--text-muted)]">Fixed price</span>
                    )}
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[var(--border)] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={(e) => handleToggleMarketplace(service, e)}
                      className="cursor-pointer"
                    >
                      <AppBadge tone={service.is_marketplace_listed !== false ? 'mint' : 'neutral'}>
                        <Store size={11} className="mr-1" />
                        {service.is_marketplace_listed !== false ? 'Market: Listed' : 'Market: Unlisted'}
                      </AppBadge>
                    </button>
                    <span className="text-[10px] font-mono text-[var(--text-muted)]">
                      {service.is_marketplace_listed !== false ? 'Public' : 'AI DMs only'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 border-t border-[var(--border)] mt-3 pt-3">
                    <PillButton
                      type="button"
                      variant="outline"
                      size="xs"
                      className="flex-1"
                      onClick={() => handleEdit(service)}
                    >
                      <Pencil size={13} />
                      Edit
                    </PillButton>
                    <PillButton
                      type="button"
                      variant="dangerSoft"
                      size="xs"
                      className="flex-1"
                      onClick={() => setDeletingService(service)}
                    >
                      <Trash2 size={13} />
                      Delete
                    </PillButton>
                  </div>
                </div>
              </AppCard>
            );
          })}
        </div>
      )}

      {/* ADD / EDIT SERVICE TWO-COLUMN MODAL (Portalled, clean header without decorative Briefcase icon square) */}
      {showModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="kasi-portal fixed inset-0 z-[110] bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
            <div className="bg-[var(--card)] text-[var(--text)] border border-[var(--border)] rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.22)] w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
              {/* Modal Header */}
              <div className="flex items-start justify-between px-6 py-4 border-b border-[var(--border)] shrink-0">
                <div>
                  <h2 className="font-display text-base font-semibold text-[var(--text)] leading-tight tracking-[-0.02em]">
                    {editing ? 'Edit Service' : 'Add New Service'}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Configure how Kasi pitches, prices, and books this service
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetForm}
                  className="w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="overflow-y-auto p-6 flex-1">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                  {/* LEFT 7 COLUMNS */}
                  <div className="md:col-span-7 flex flex-col">
                    <div className="flex border-b border-[var(--border)] pb-2 mb-5 gap-4 overflow-x-auto scrollbar-hide shrink-0 select-none">
                      {[
                        { id: 'basic', label: 'Basic Info', icon: Info },
                        { id: 'pricing', label: 'Pricing & Deposit', icon: Coins },
                        { id: 'rules', label: 'Booking Rules', icon: MapPin },
                        {
                          id: 'intake',
                          label: `AI Intake${form.client_questions.length ? ` (${form.client_questions.length})` : ''}`,
                          icon: Zap,
                        },
                      ].map((tab) => {
                        const TabIcon = tab.icon;
                        const active = activeFormTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveFormTab(tab.id)}
                            className={`pb-2 text-xs font-semibold transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                              active
                                ? 'text-[var(--primary)] border-b-2 border-[var(--primary)]'
                                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                            }`}
                          >
                            <TabIcon size={14} />
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>

                    <form id="serviceForm" onSubmit={handleSubmit} className="space-y-4">
                      {activeFormTab === 'basic' && (
                        <div className="space-y-4">
                          <div>
                            <AppSectionLabel as="label" className="block mb-1.5">
                              Service Name *
                            </AppSectionLabel>
                            <input
                              type="text"
                              required
                              value={form.name}
                              onChange={(e) => setForm({ ...form, name: e.target.value })}
                              placeholder="e.g. Bridal Makeup & Gele, Knotless Braids, Studio Portrait Shoot"
                              className={INPUT_CLASS}
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <AppSectionLabel as="label" className="block mb-1.5">
                                Category
                              </AppSectionLabel>
                              <select
                                value={SERVICE_CATEGORIES.includes(form.category) ? form.category : '__custom__'}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setForm({ ...form, category: val === '__custom__' ? '' : val });
                                }}
                                className={INPUT_CLASS}
                              >
                                {SERVICE_CATEGORIES.map((c) => (
                                  <option key={c} value={c}>
                                    {c}
                                  </option>
                                ))}
                                <option value="__custom__">Other (Custom Category)...</option>
                              </select>
                              {!SERVICE_CATEGORIES.includes(form.category) && (
                                <input
                                  type="text"
                                  value={form.category}
                                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                                  placeholder="Type custom category..."
                                  className={`${INPUT_CLASS} mt-2`}
                                />
                              )}
                            </div>

                            <div>
                              <AppSectionLabel as="label" className="block mb-1.5">
                                Session Duration (Minutes) *
                              </AppSectionLabel>
                              <input
                                type="number"
                                min="5"
                                required
                                value={form.duration}
                                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                                className={`${INPUT_CLASS} font-mono font-semibold`}
                              />
                              <div className="flex flex-wrap gap-1.5 mt-2">
                                {DURATION_PRESETS.map((p) => (
                                  <button
                                    key={p.value}
                                    type="button"
                                    onClick={() => setForm({ ...form, duration: p.value })}
                                    className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer border ${
                                      Number(form.duration) === p.value
                                        ? 'bg-[var(--primary)] text-[var(--on-primary)] border-[var(--primary)]'
                                        : 'bg-[var(--surface-subtle)] text-[var(--text-muted)] border-[var(--border)] hover:text-[var(--text)]'
                                    }`}
                                  >
                                    {p.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>

                          <div>
                            <AppSectionLabel className="block mb-2">Where is this service delivered?</AppSectionLabel>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              {LOCATION_MODES.map((mode) => {
                                const ModeIcon = mode.icon;
                                const selected = form.service_type === mode.id;
                                return (
                                  <button
                                    key={mode.id}
                                    type="button"
                                    onClick={() => setForm({ ...form, service_type: mode.id })}
                                    className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-colors cursor-pointer ${
                                      selected
                                        ? 'border-[var(--primary)] bg-[var(--primary-soft)]'
                                        : 'border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--border-strong)]'
                                    }`}
                                  >
                                    <ModeIcon size={16} className="text-[var(--primary)] shrink-0 mt-0.5" />
                                    <div>
                                      <p className="text-xs font-semibold text-[var(--text)]">{mode.label}</p>
                                      <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{mode.sub}</p>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div>
                            <AppSectionLabel as="label" className="block mb-1.5">
                              What&apos;s Included (Description)
                            </AppSectionLabel>
                            <textarea
                              rows={3}
                              value={form.description}
                              onChange={(e) => setForm({ ...form, description: e.target.value })}
                              placeholder="Describe what the client gets, deliverables, preparation tips, or what's included..."
                              className={TEXTAREA_CLASS}
                            />
                          </div>

                          <div>
                            <AppSectionLabel as="label" className="block mb-1.5">
                              AI Sales Pitch (Optional)
                            </AppSectionLabel>
                            <input
                              type="text"
                              value={form.voice_pitch}
                              onChange={(e) => setForm({ ...form, voice_pitch: e.target.value })}
                              placeholder="e.g. Mention we use 100% hypoallergenic skin prep and include complimentary lashes!"
                              className={INPUT_CLASS}
                            />
                          </div>
                        </div>
                      )}

                      {activeFormTab === 'pricing' && (
                        <div className="space-y-4">
                          <label className="flex items-center justify-between gap-3 p-3.5 border border-[var(--border)] bg-[var(--surface-subtle)] rounded-xl cursor-pointer select-none">
                            <div>
                              <span className="text-xs font-semibold text-[var(--text)] block">
                                Allow AI Price Negotiation
                              </span>
                              <span className="text-[11px] text-[var(--text-muted)]">
                                Let Kasi negotiate down toward your Happy Price while protecting your Last Price floor
                              </span>
                            </div>
                            <input
                              type="checkbox"
                              checked={form.is_negotiable}
                              onChange={(e) =>
                                setForm((prev) => ({
                                  ...prev,
                                  is_negotiable: e.target.checked,
                                  happy_price: e.target.checked ? prev.happy_price : '',
                                  lowest_price: e.target.checked ? prev.lowest_price : '',
                                }))
                              }
                              className="w-4 h-4 rounded accent-[var(--primary)] cursor-pointer"
                            />
                          </label>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className={!form.is_negotiable ? 'sm:col-span-3' : ''}>
                              <AppSectionLabel as="label" className="block mb-1.5">
                                {form.is_negotiable ? 'Starting Price (₦) *' : 'Service Price (₦) *'}
                              </AppSectionLabel>
                              <input
                                type="number"
                                min="0"
                                required
                                value={form.price}
                                onChange={(e) => setForm({ ...form, price: e.target.value })}
                                placeholder="25000"
                                className={`${INPUT_CLASS} font-semibold`}
                              />
                            </div>

                            {form.is_negotiable && (
                              <>
                                <div>
                                  <AppSectionLabel as="label" className="block mb-1.5">
                                    Happy Price (₦)
                                  </AppSectionLabel>
                                  <input
                                    type="number"
                                    min="0"
                                    value={form.happy_price}
                                    onChange={(e) => setForm({ ...form, happy_price: e.target.value })}
                                    placeholder="22000"
                                    className={INPUT_CLASS}
                                  />
                                </div>
                                <div>
                                  <AppSectionLabel as="label" className="block mb-1.5">
                                    Last Price Floor (₦)
                                  </AppSectionLabel>
                                  <input
                                    type="number"
                                    min="0"
                                    value={form.lowest_price}
                                    onChange={(e) => setForm({ ...form, lowest_price: e.target.value })}
                                    placeholder="20000"
                                    className={INPUT_CLASS}
                                  />
                                </div>
                              </>
                            )}
                          </div>

                          <div className="pt-2 border-t border-[var(--border)] space-y-3">
                            <AppSectionLabel className="block">Booking Payment &amp; Deposit Policy</AppSectionLabel>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              <button
                                type="button"
                                onClick={() => setForm({ ...form, payment_preference: 'upfront' })}
                                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                                  form.payment_preference === 'upfront'
                                    ? 'border-[var(--primary)] bg-[var(--primary-soft)]'
                                    : 'border-[var(--border)] bg-[var(--surface-subtle)]'
                                }`}
                              >
                                <p className="text-xs font-semibold text-[var(--text)]">
                                  Collect Payment via Paystack
                                </p>
                                <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                                  Require full payment or a deposit link to confirm the slot
                                </p>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  setForm({ ...form, payment_preference: 'at_appointment', deposit_type: 'none' })
                                }
                                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                                  form.payment_preference === 'at_appointment'
                                    ? 'border-[var(--primary)] bg-[var(--primary-soft)]'
                                    : 'border-[var(--border)] bg-[var(--surface-subtle)]'
                                }`}
                              >
                                <p className="text-xs font-semibold text-[var(--text)]">Pay at Appointment</p>
                                <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                                  Confirm booking immediately; client pays in person
                                </p>
                              </button>
                            </div>

                            {form.payment_preference === 'upfront' && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                <div>
                                  <AppSectionLabel as="label" className="block mb-1.5">
                                    Upfront Amount Type
                                  </AppSectionLabel>
                                  <select
                                    value={form.deposit_type}
                                    onChange={(e) => setForm({ ...form, deposit_type: e.target.value })}
                                    className={INPUT_CLASS}
                                  >
                                    <option value="none">Full Service Price (100%)</option>
                                    <option value="percentage">Percentage Deposit (%)</option>
                                    <option value="fixed">Fixed Deposit Amount (₦)</option>
                                  </select>
                                </div>

                                {form.deposit_type !== 'none' && (
                                  <div>
                                    <AppSectionLabel as="label" className="block mb-1.5">
                                      {form.deposit_type === 'percentage'
                                        ? 'Deposit Percentage (%)'
                                        : 'Deposit Amount (₦)'}
                                    </AppSectionLabel>
                                    <input
                                      type="number"
                                      min="1"
                                      max={form.deposit_type === 'percentage' ? '99' : undefined}
                                      value={form.deposit_value}
                                      onChange={(e) => setForm({ ...form, deposit_value: e.target.value })}
                                      placeholder={form.deposit_type === 'percentage' ? '50' : '10000'}
                                      className={INPUT_CLASS}
                                    />
                                  </div>
                                )}
                              </div>
                            )}

                            {depositPreview && (
                              <div className="bg-[var(--primary-soft)] border border-[var(--primary-soft-border)] rounded-xl p-3.5 text-xs">
                                <p className="font-semibold text-[var(--text)]">{depositPreview.label}</p>
                                <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                                  Due to book: <strong>₦{depositPreview.dueNow.toLocaleString()}</strong> · Balance at
                                  session: <strong>₦{depositPreview.balance.toLocaleString()}</strong>
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {activeFormTab === 'rules' && (
                        <div className="space-y-4">
                          <label className="flex items-start gap-3 p-3.5 border border-[var(--border)] bg-[var(--surface-subtle)] rounded-xl cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={form.is_active}
                              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                              className="w-4 h-4 mt-0.5 rounded accent-[var(--primary)] cursor-pointer"
                            />
                            <div>
                              <span className="text-xs font-semibold text-[var(--text)] block">
                                Active &amp; Available for AI Booking
                              </span>
                              <span className="text-[11px] text-[var(--text-muted)] block mt-0.5">
                                Turn off temporarily if you are fully booked or pausing this service.
                              </span>
                            </div>
                          </label>

                          <label className="flex items-start gap-3 p-3.5 border border-[var(--border)] bg-[var(--surface-subtle)] rounded-xl cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={form.is_marketplace_listed}
                              onChange={(e) => setForm({ ...form, is_marketplace_listed: e.target.checked })}
                              className="w-4 h-4 mt-0.5 rounded accent-[var(--primary)] cursor-pointer"
                            />
                            <div>
                              <span className="text-xs font-semibold text-[var(--text)] block">
                                Show on Public Storefront / Marketplace
                              </span>
                              <span className="text-[11px] text-[var(--text-muted)] block mt-0.5">
                                When unchecked, this service stays private and is only offered in your WhatsApp/Instagram
                                DMs.
                              </span>
                            </div>
                          </label>

                          <div>
                            <AppSectionLabel as="label" className="block mb-1.5">
                              Special Scheduling Rules (Optional)
                            </AppSectionLabel>
                            <textarea
                              rows={2}
                              value={form.availability_preferences}
                              onChange={(e) => setForm({ ...form, availability_preferences: e.target.value })}
                              placeholder="e.g. Requires 24 hours advance notice, or Saturday home services attract extra transport..."
                              className={TEXTAREA_CLASS}
                            />
                          </div>

                          <div>
                            <AppSectionLabel as="label" className="block mb-1.5">
                              Portfolio / Instagram Links (Comma Separated)
                            </AppSectionLabel>
                            <input
                              type="text"
                              value={form.social_links}
                              onChange={(e) => setForm({ ...form, social_links: e.target.value })}
                              placeholder="https://instagram.com/p/..."
                              className={INPUT_CLASS}
                            />
                          </div>
                        </div>
                      )}

                      {activeFormTab === 'intake' && (
                        <div className="space-y-4">
                          <div className="bg-[var(--primary-soft)] border border-[var(--primary-soft-border)] rounded-xl p-3.5 text-xs text-[var(--text-secondary)]">
                            <strong className="text-[var(--text)] block mb-0.5">Client Intake Questions</strong>
                            Kasi will naturally ask the client these questions in chat and attach their answers right
                            onto your Booking card.
                          </div>

                          {form.client_questions.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 p-3 bg-[var(--surface-subtle)] rounded-xl border border-[var(--border)]">
                              {form.client_questions.map((q) => (
                                <span
                                  key={q}
                                  className="px-2.5 py-1 rounded-full bg-[var(--card)] text-[var(--primary)] text-xs font-semibold flex items-center gap-1.5 border border-[var(--border)]"
                                >
                                  {q}
                                  <button
                                    type="button"
                                    onClick={() => toggleQuestion(q)}
                                    className="text-[var(--text-muted)] hover:text-[var(--badge-danger-text)] cursor-pointer"
                                  >
                                    <X size={12} />
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={customQuestion}
                              onChange={(e) => setCustomQuestion(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  addCustomQuestion();
                                }
                              }}
                              placeholder="Type a custom intake question (e.g. What hair color do you want?)"
                              className={INPUT_CLASS}
                            />
                            <PillButton
                              type="button"
                              variant="dark"
                              onClick={addCustomQuestion}
                              disabled={!customQuestion.trim()}
                            >
                              Add
                            </PillButton>
                          </div>

                          <div>
                            <AppSectionLabel className="block mb-2">Quick-Add Suggestions</AppSectionLabel>
                            <div className="flex flex-wrap gap-1.5">
                              {CLIENT_QUESTION_SUGGESTIONS.map((q) => {
                                const active = form.client_questions.includes(q);
                                return (
                                  <button
                                    key={q}
                                    type="button"
                                    onClick={() => toggleQuestion(q)}
                                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                                      active
                                        ? 'bg-[var(--primary)] text-[var(--on-primary)] border-[var(--primary)]'
                                        : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--primary)]'
                                    }`}
                                  >
                                    {active ? '✓ ' : '+ '}
                                    {q}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}
                    </form>
                  </div>

                  {/* RIGHT 5 COLUMNS: Portfolio Photos */}
                  <div className="md:col-span-5 border-t md:border-t-0 md:border-l border-[var(--border)] pt-6 md:pt-0 md:pl-8">
                    <div className="flex items-center justify-between mb-2">
                      <AppSectionLabel className="text-[var(--text)]">Portfolio &amp; Work Photos</AppSectionLabel>
                      <span className="text-[11px] font-mono text-[var(--text-muted)]">
                        {editing ? images.length : queuedFiles.length} / {MAX_IMAGES}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mb-4 leading-relaxed">
                      When clients ask to see samples of your work in WhatsApp or Instagram DMs, Kasi sends these photos
                      automatically.
                    </p>

                    {(editing ? images.length : queuedFiles.length) < MAX_IMAGES && (
                      <div
                        onDrop={(e) => {
                          e.preventDefault();
                          if (e.dataTransfer.files?.length) {
                            handleFileSelect({ target: { files: e.dataTransfer.files } });
                          }
                        }}
                        onDragOver={(e) => e.preventDefault()}
                        onClick={() => !uploadingImages && fileInputRef.current?.click()}
                        className={`border border-dashed rounded-xl p-6 text-center transition-colors mb-4 ${
                          uploadingImages
                            ? 'border-[var(--primary)] bg-[var(--primary-soft)]'
                            : 'border-[var(--border-strong)] bg-[var(--surface-subtle)] hover:border-[var(--primary)] cursor-pointer'
                        }`}
                      >
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          ref={fileInputRef}
                          onChange={handleFileSelect}
                          disabled={uploadingImages}
                          className="hidden"
                        />
                        {uploadingImages ? (
                          <div className="flex flex-col items-center py-3">
                            <div className="w-6 h-6 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin mb-2" />
                            <p className="text-xs font-semibold text-[var(--text)]">Uploading portfolio photos...</p>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center">
                            <Upload size={22} className="text-[var(--primary)] mb-2" />
                            <p className="text-xs font-semibold text-[var(--text)]">Click or drag photos here</p>
                            <p className="text-[11px] text-[var(--text-muted)] mt-1">
                              PNG, JPG, WEBP up to {MAX_IMAGE_SIZE_MB}MB each
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {!editing && queuedFiles.length > 0 && (
                      <div className="grid grid-cols-2 gap-3">
                        {queuedFiles.map((item, idx) => (
                          <div
                            key={idx}
                            className={`relative aspect-square rounded-xl overflow-hidden border ${
                              idx === 0 ? 'border-[var(--primary)]' : 'border-[var(--border)]'
                            }`}
                          >
                            <img src={item.previewUrl} alt="Preview" className="w-full h-full object-cover" />
                            {idx === 0 && (
                              <span className="absolute top-2 left-2">
                                <AppBadge tone="lime">Cover</AppBadge>
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRemoveQueuedFile(idx)}
                              className="absolute top-2 right-2 bg-black/70 hover:bg-red-600 text-white p-1.5 rounded-full transition-colors cursor-pointer"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {editing && images.length > 0 && (
                      <div className="grid grid-cols-2 gap-3">
                        {images.map((img) => (
                          <div
                            key={img.id}
                            className={`group relative aspect-square rounded-xl overflow-hidden border ${
                              img.is_primary ? 'border-[var(--primary)]' : 'border-[var(--border)] bg-[var(--surface-subtle)]'
                            }`}
                          >
                            <img src={img.image_url} alt="Service portfolio" className="w-full h-full object-cover" />
                            {img.is_primary && (
                              <span className="absolute top-2 left-2">
                                <AppBadge tone="lime">
                                  <Star size={10} weight="fill" className="mr-1" /> Cover
                                </AppBadge>
                              </span>
                            )}
                            <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                              {!img.is_primary && (
                                <PillButton
                                  type="button"
                                  variant="outline"
                                  size="xs"
                                  onClick={() => handleSetPrimaryImage(img.id)}
                                >
                                  Set Cover
                                </PillButton>
                              )}
                              <PillButton
                                type="button"
                                variant="danger"
                                size="xs"
                                onClick={() => handleDeleteImage(img.id)}
                              >
                                <Trash2 size={13} />
                              </PillButton>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-[var(--border)] bg-[var(--surface-subtle)] shrink-0">
                <PillButton type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </PillButton>
                <PillButton
                  type="submit"
                  form="serviceForm"
                  variant="primary"
                  disabled={submitting || uploadingImages}
                >
                  <CheckCircle size={15} weight="bold" />
                  <span>{submitting ? 'Saving Service...' : editing ? 'Save Changes' : 'Add Service'}</span>
                </PillButton>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* OPERATING HOURS SLIDE-OVER DRAWER — clean header without decorative Clock icon square */}
      <Offcanvas isOpen={showHoursDrawer} onClose={() => setShowHoursDrawer(false)} maxWidthClass="max-w-md">
        <div className="flex items-start justify-between px-6 py-4 border-b border-[var(--border)] shrink-0 bg-[var(--card)]">
          <div>
            <h2 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">
              Operating Hours
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Kasi AI books appointments strictly within these hours
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowHoursDrawer(false)}
            className="w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] flex items-center justify-center cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="flex items-center justify-between">
            <AppSectionLabel>Weekly Schedule</AppSectionLabel>
            <button
              type="button"
              onClick={copyMondayToWeekdays}
              className="text-xs font-semibold text-[var(--primary)] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Copy size={13} /> Copy Mon to Mon–Fri
            </button>
          </div>

          <div className="space-y-2.5">
            {schedule.map((day, idx) => (
              <div
                key={day.day_of_week ?? idx}
                className={`p-3.5 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
                  day.is_active
                    ? 'bg-[var(--card)] border-[var(--border)]'
                    : 'bg-[var(--surface-subtle)] border-[var(--border)] opacity-65'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={Boolean(day.is_active)}
                    onChange={(e) => handleUpdateDay(idx, 'is_active', e.target.checked)}
                    className="w-4 h-4 rounded accent-[var(--primary)] cursor-pointer"
                  />
                  <span className="text-xs font-semibold text-[var(--text)] w-24">
                    {DAYS_OF_WEEK[day.day_of_week] || DAYS_OF_WEEK[idx]}
                  </span>
                </div>

                {day.is_active ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="time"
                      value={(day.start_time || '09:00').slice(0, 5)}
                      onChange={(e) => handleUpdateDay(idx, 'start_time', e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] text-xs font-mono font-semibold text-[var(--text)] outline-none focus:border-[var(--primary)]"
                    />
                    <span className="text-[var(--text-muted)] text-xs font-bold">–</span>
                    <input
                      type="time"
                      value={(day.end_time || '17:00').slice(0, 5)}
                      onChange={(e) => handleUpdateDay(idx, 'end_time', e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] text-xs font-mono font-semibold text-[var(--text)] outline-none focus:border-[var(--primary)]"
                    />
                  </div>
                ) : (
                  <AppSectionLabel>Closed</AppSectionLabel>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[var(--border)] bg-[var(--surface-subtle)] shrink-0">
          <PillButton
            type="button"
            variant="primary"
            className="w-full h-10"
            onClick={handleSaveHours}
            disabled={savingHours}
          >
            <Save size={15} weight="bold" />
            <span>{savingHours ? 'Saving Hours...' : 'Save Operating Hours'}</span>
          </PillButton>
        </div>
      </Offcanvas>

      <DeleteConfirmModal
        isOpen={Boolean(deletingService)}
        onClose={() => setDeletingService(null)}
        onConfirm={confirmDelete}
        loading={isDeleting}
        title="Delete Service"
        message={`Are you sure you want to delete "${deletingService?.name}"?`}
      />
    </div>
  );
};

export default Services;
