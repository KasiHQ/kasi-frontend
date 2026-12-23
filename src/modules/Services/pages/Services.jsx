import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Briefcase,
  Plus,
  PencilSimple as Pencil,
  Trash as Trash2,
  X,
  UploadSimple as Upload,
  ImageSquare as ImageIcon,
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
  {
    id: 'in_shop',
    label: 'In-Shop / Studio',
    sub: 'Client visits your location',
    icon: Buildings,
  },
  {
    id: 'home_service',
    label: 'Home Service',
    sub: 'You travel to client address',
    icon: House,
  },
  {
    id: 'both',
    label: 'Both Options',
    sub: 'AI asks client which they prefer',
    icon: ArrowsLeftRight,
  },
  {
    id: 'online',
    label: 'Online / Virtual',
    sub: 'Remote call or online delivery',
    icon: Globe,
  },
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

const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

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
      return { label: 'Home Service', cls: 'bg-amber-50 text-amber-700 border-amber-200/70' };
    case 'both':
      return { label: 'In-Shop & Home', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200/70' };
    case 'online':
      return { label: 'Online Session', cls: 'bg-sky-50 text-sky-700 border-sky-200/70' };
    default:
      return { label: 'In-Shop', cls: 'bg-gray-100 text-gray-700 border-gray-200' };
  }
};

const Services = () => {
  const { addToast } = useToast();
  const isOnline = useNetwork();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTab, setFilterTab] = useState('All');

  // Operating Hours Drawer
  const [showHoursDrawer, setShowHoursDrawer] = useState(false);
  const [schedule, setSchedule] = useState([]);
  const [loadingHours, setLoadingHours] = useState(true);
  const [savingHours, setSavingHours] = useState(false);

  // Marketplace Bulk Menu
  const [showBulkMenu, setShowBulkMenu] = useState(false);
  const bulkMenuRef = useRef(null);

  // Add / Edit Modal
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null); // service.id or null
  const [submitting, setSubmitting] = useState(false);
  const [activeFormTab, setActiveFormTab] = useState('basic'); // 'basic' | 'pricing' | 'rules' | 'intake'

  // Portfolio Images (supports both existing uploaded images & queued files on brand-new service creation!)
  const fileInputRef = useRef(null);
  const [images, setImages] = useState([]); // uploaded ServiceImage rows when editing
  const [queuedFiles, setQueuedFiles] = useState([]); // [{ file, previewUrl }] when creating new service
  const [uploadingImages, setUploadingImages] = useState(false);

  // Delete confirmation
  const [deletingService, setDeletingService] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Custom intake question & category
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
    payment_preference: 'upfront', // 'upfront' | 'at_appointment'
    deposit_type: 'none', // 'none' | 'percentage' | 'fixed'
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
      } catch {
        // ignore
      }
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
      } catch {
        // ignore
      }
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
      const effectiveDepositType =
        form.payment_preference === 'at_appointment' ? 'none' : form.deposit_type;

      const payload = {
        name: form.name.trim(),
        category: form.category.trim() || 'Consulting',
        description: form.description.trim(),
        price: parseFloat(form.price),
        duration: Math.max(5, parseInt(form.duration, 10) || 60),
        service_type: form.service_type,
        is_negotiable: Boolean(form.is_negotiable),
        happy_price:
          form.is_negotiable && form.happy_price !== '' ? parseFloat(form.happy_price) : null,
        lowest_price:
          form.is_negotiable && form.lowest_price !== '' ? parseFloat(form.lowest_price) : null,
        payment_preference: form.payment_preference,
        deposit_type: effectiveDepositType,
        deposit_value:
          effectiveDepositType !== 'none' && form.deposit_value !== ''
            ? parseFloat(form.deposit_value)
            : null,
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

  // Image gallery handlers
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
      // Queue locally with instant preview so vendor can upload right while creating a brand-new service!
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
        } catch {
          // ignore
        }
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
        next
          ? `"${service.name}" listed on Kasi Marketplace`
          : `"${service.name}" set to AI DMs only`,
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

  // Operating hours handlers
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
        d.day_of_week < 5
          ? { ...d, start_time: mon.start_time, end_time: mon.end_time, is_active: true }
          : d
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

  // Intake questions helpers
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

  // Live deposit preview inside Pricing tab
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
    <div>
      {!isOnline && (
        <div className="bg-yellow-50 text-yellow-800 px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-center shadow-sm border border-yellow-200 mb-6">
          Services catalog is unavailable in Offline Mode.
        </div>
      )}

      {/* Header (matches Products.jsx design system) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-dark dark:text-white">Services</h1>
          <p className="text-gray-500 text-sm mt-1">
            Manage your service catalog, deposits, intake questions, and booking hours for your AI assistant
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Operating Hours Drawer Trigger */}
          <button
            type="button"
            onClick={() => setShowHoursDrawer(true)}
            className="flex items-center gap-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 px-3.5 py-2.5 rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <Clock size={16} className="text-primary" />
            <span>Operating Hours</span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
              {loadingHours ? '...' : `${openDaysCount}d open`}
            </span>
          </button>

          {services.length > 0 && (
            <div className="relative" ref={bulkMenuRef}>
              <button
                type="button"
                onClick={() => setShowBulkMenu(!showBulkMenu)}
                className="flex items-center gap-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 text-gray-700 dark:text-gray-200 px-3.5 py-2.5 rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer"
              >
                <Store size={15} className="text-primary" />
                <span>Marketplace</span>
                <ChevronDown size={14} className="text-gray-400" />
              </button>
              {showBulkMenu && (
                <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 py-2 z-30 animate-in fade-in zoom-in-95">
                  <div className="px-3 py-1.5 border-b border-gray-100 dark:border-gray-700 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Bulk Marketplace Visibility
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowBulkMenu(false);
                      handleBulkMarketplaceToggle(true);
                    }}
                    className="w-full text-left px-3.5 py-2.5 text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-emerald-50 hover:text-emerald-700 flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <Eye size={14} className="text-emerald-600" />
                    <span>List All Services on Market</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowBulkMenu(false);
                      handleBulkMarketplaceToggle(false);
                    }}
                    className="w-full text-left px-3.5 py-2.5 text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-amber-50 hover:text-amber-700 flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <EyeOff size={14} className="text-amber-600" />
                    <span>Unlist All from Market</span>
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={handleOpenCreate}
            className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-xl hover:bg-green-700 transition-colors text-sm font-semibold shadow-sm cursor-pointer"
          >
            <Plus size={18} weight="bold" />
            Add Service
          </button>
        </div>
      </div>

      {/* Control Bar (Filters + Search — identical polish to Products.jsx) */}
      {services.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            {[
              { label: 'All', count: services.length },
              { label: 'Active', count: services.filter((s) => s.is_active !== false).length },
              { label: 'Hidden', count: services.filter((s) => s.is_active === false).length },
              { label: 'Negotiable', count: services.filter((s) => s.is_negotiable).length },
              {
                label: 'Deposit Required',
                count: services.filter((s) => s.deposit_type && s.deposit_type !== 'none').length,
              },
            ].map((f) => (
              <button
                key={f.label}
                type="button"
                onClick={() => setFilterTab(f.label)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  filterTab === f.label
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-200'
                }`}
              >
                {f.label} {f.count > 0 && `(${f.count})`}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Search services..."
              className="w-full pl-9 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all shadow-sm dark:text-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      )}

      {/* Services 3-Column Visual Grid */}
      {loading ? (
        <ProductGridSkeleton />
      ) : services.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-700">
          <Briefcase size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-dark dark:text-white mb-2">No services yet</h3>
          <p className="text-gray-500 text-sm mb-5 max-w-md mx-auto">
            Add your services with portfolio photos, duration, and deposit rules so Kasi can answer client questions and book appointments 24/7.
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-xl hover:bg-green-700 transition-colors text-sm font-semibold shadow-sm cursor-pointer"
            >
              <Plus size={18} weight="bold" />
              Add Your First Service
            </button>
            <button
              type="button"
              onClick={() => setShowHoursDrawer(true)}
              className="inline-flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer"
            >
              <Clock size={17} />
              Set Operating Hours
            </button>
          </div>
        </div>
      ) : filteredServices.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
          <Search size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-dark dark:text-white mb-2">No matching services</h3>
          <p className="text-gray-500 text-sm">Try adjusting your search query or active filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredServices.map((service) => {
            const locBadge = getLocationBadge(service.service_type);
            const intakeCount = Array.isArray(service.client_questions) ? service.client_questions.length : 0;
            const photoCount = Array.isArray(service.images) ? service.images.length : service.image_url ? 1 : 0;

            let paymentPill = 'Full Payment Upfront';
            if (service.payment_preference === 'at_appointment' && (!service.deposit_type || service.deposit_type === 'none')) {
              paymentPill = 'Pay at Session';
            } else if (service.deposit_type === 'percentage' && service.deposit_value) {
              paymentPill = `${service.deposit_value}% Deposit`;
            } else if (service.deposit_type === 'fixed' && service.deposit_value) {
              paymentPill = `₦${Number(service.deposit_value).toLocaleString()} Deposit`;
            }

            return (
              <div
                key={service.id}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col group hover:shadow-md transition-shadow"
              >
                {/* Cover Image Area */}
                <div
                  className="relative h-48 bg-gradient-to-br from-emerald-50/70 via-gray-50 to-stone-100 dark:from-gray-800 dark:to-gray-900 flex items-center justify-center cursor-pointer overflow-hidden"
                  onClick={() => handleEdit(service)}
                >
                  {service.image_url ? (
                    <img
                      src={service.image_url}
                      alt={service.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex flex-col items-center text-gray-400">
                      <div className="w-12 h-12 rounded-2xl bg-white/90 dark:bg-gray-700 shadow-2xs flex items-center justify-center text-primary mb-2">
                        <Briefcase size={24} />
                      </div>
                      <span className="text-[11px] font-medium text-gray-400">Click to add portfolio photos</span>
                    </div>
                  )}

                  {/* Category Pill Top-Left */}
                  {service.category && (
                    <span className="absolute top-3 left-3 bg-white/90 dark:bg-gray-900/85 backdrop-blur-xs text-dark dark:text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-2xs">
                      {service.category}
                    </span>
                  )}

                  {/* Multi-image badge Top-Right */}
                  {photoCount > 1 && (
                    <div className="absolute top-3 right-3 bg-black/65 backdrop-blur-xs text-white text-xs font-medium px-2 py-1 rounded-md flex items-center gap-1 shadow-sm">
                      <ImageIcon2 size={12} />
                      {photoCount}
                    </div>
                  )}

                  {/* Hover edit hint */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors duration-300 flex items-center justify-center">
                    <div className="opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300 bg-white/95 backdrop-blur-xs text-dark text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-sm flex items-center gap-1.5">
                      <Pencil size={12} />
                      Edit Service
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 flex flex-col flex-1">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-dark dark:text-white text-base leading-tight truncate">
                        {service.name}
                      </h3>
                      {service.description && (
                        <p className="text-gray-500 dark:text-gray-400 text-xs mt-1 line-clamp-2">
                          {service.description}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleToggleActive(service, e)}
                      title="Click to toggle whether Kasi AI can book this service"
                      className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider shrink-0 cursor-pointer transition-colors ${
                        service.is_active !== false
                          ? 'bg-green-100 text-green-700 hover:bg-green-200'
                          : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                      }`}
                    >
                      {service.is_active !== false ? 'Active' : 'Hidden'}
                    </button>
                  </div>

                  {/* Metadata Chips: Duration, Location Mode, Payment Rule */}
                  <div className="flex flex-wrap items-center gap-1.5 my-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200">
                      <Clock size={12} className="text-primary" />
                      {formatDuration(service.duration)}
                    </span>
                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${locBadge.cls}`}>
                      {locBadge.label}
                    </span>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">
                      {paymentPill}
                    </span>
                    {intakeCount > 0 && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-50 text-purple-700">
                        {intakeCount} AI {intakeCount === 1 ? 'question' : 'questions'}
                      </span>
                    )}
                  </div>

                  {/* Exact Naira Price & Negotiation Floor */}
                  <div className="flex items-baseline justify-between gap-2 mt-auto pt-2">
                    <span className="text-lg font-bold text-primary">
                      ₦{Number(service.price || 0).toLocaleString()}
                    </span>
                    {service.is_negotiable && service.lowest_price ? (
                      <span className="text-[11px] font-semibold text-gray-400">
                        Floor: ₦{Number(service.lowest_price).toLocaleString()}
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium text-gray-400">Fixed price</span>
                    )}
                  </div>

                  {/* Marketplace Visibility Toggle */}
                  <div className="mt-3 pt-2.5 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={(e) => handleToggleMarketplace(service, e)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                        service.is_marketplace_listed !== false
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200/80'
                          : 'bg-gray-100 text-gray-500 hover:bg-gray-200 border border-gray-200'
                      }`}
                    >
                      <Store
                        size={12}
                        className={service.is_marketplace_listed !== false ? 'text-emerald-600' : 'text-gray-400'}
                      />
                      <span>
                        {service.is_marketplace_listed !== false ? 'Market: Listed' : 'Market: Unlisted'}
                      </span>
                    </button>
                    <span className="text-[10px] text-gray-400 font-medium">
                      {service.is_marketplace_listed !== false ? 'Public' : 'AI DMs only'}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 border-t border-gray-100 dark:border-gray-700 mt-3 pt-3">
                    <button
                      type="button"
                      onClick={() => handleEdit(service)}
                      className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 hover:text-primary hover:bg-primary/5 py-1.5 rounded-lg transition-colors cursor-pointer"
                    >
                      <Pencil size={14} />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingService(service)}
                      className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium text-red-500 hover:text-red-700 hover:bg-red-50 py-1.5 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ────────────────── ADD / EDIT SERVICE TWO-COLUMN MODAL (Matches Products.jsx) ────────────────── */}
      {showModal && (
        <div className="fixed inset-0 z-[999] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <Briefcase size={20} weight="bold" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-dark dark:text-white leading-tight">
                    {editing ? 'Edit Service' : 'Add New Service'}
                  </h2>
                  <p className="text-xs text-gray-400">
                    Configure how Kasi pitches, prices, and books this service
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={resetForm}
                className="text-gray-400 hover:text-gray-600 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 p-2 rounded-full transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto p-6 flex-1">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                {/* LEFT 7 COLUMNS: Tabbed Service Form */}
                <div className="md:col-span-7 flex flex-col">
                  <div className="flex border-b border-gray-100 dark:border-gray-800 pb-2 mb-5 gap-5 overflow-x-auto scrollbar-hide shrink-0 select-none">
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
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveFormTab(tab.id)}
                          className={`pb-2 text-sm font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                            activeFormTab === tab.id
                              ? 'text-primary border-b-2 border-primary font-bold'
                              : 'text-gray-400 hover:text-gray-600'
                          }`}
                        >
                          <TabIcon size={15} />
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <form id="serviceForm" onSubmit={handleSubmit} className="space-y-4">
                    {/* TAB 1: BASIC INFO */}
                    {activeFormTab === 'basic' && (
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                            Service Name *
                          </label>
                          <input
                            type="text"
                            required
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            placeholder="e.g. Bridal Makeup & Gele, Knotless Braids, Studio Portrait Shoot"
                            className="w-full px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white focus:border-primary focus:ring-2 focus:ring-primary/10 rounded-xl text-sm outline-none transition-all"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                              Category
                            </label>
                            <select
                              value={SERVICE_CATEGORIES.includes(form.category) ? form.category : '__custom__'}
                              onChange={(e) => {
                                const val = e.target.value;
                                setForm({ ...form, category: val === '__custom__' ? '' : val });
                              }}
                              className="w-full px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white focus:border-primary rounded-xl text-sm font-medium outline-none bg-white"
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
                                className="mt-2 w-full px-3.5 py-2 border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white focus:border-primary rounded-xl text-xs outline-none"
                              />
                            )}
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                              Session Duration (Minutes) *
                            </label>
                            <input
                              type="number"
                              min="5"
                              required
                              value={form.duration}
                              onChange={(e) => setForm({ ...form, duration: e.target.value })}
                              className="w-full px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white focus:border-primary rounded-xl text-sm font-semibold outline-none"
                            />
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {DURATION_PRESETS.map((p) => (
                                <button
                                  key={p.value}
                                  type="button"
                                  onClick={() => setForm({ ...form, duration: p.value })}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                                    Number(form.duration) === p.value
                                      ? 'bg-primary text-white'
                                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200'
                                  }`}
                                >
                                  {p.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Service Location / Delivery Mode */}
                        <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                            Where is this service delivered?
                          </label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {LOCATION_MODES.map((mode) => {
                              const ModeIcon = mode.icon;
                              const selected = form.service_type === mode.id;
                              return (
                                <button
                                  key={mode.id}
                                  type="button"
                                  onClick={() => setForm({ ...form, service_type: mode.id })}
                                  className={`p-3 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                                    selected
                                      ? 'border-primary bg-emerald-50/50 dark:bg-emerald-950/20 ring-1 ring-primary'
                                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                                  }`}
                                >
                                  <div
                                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                      selected ? 'bg-primary text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'
                                    }`}
                                  >
                                    <ModeIcon size={16} weight="bold" />
                                  </div>
                                  <div>
                                    <p className="text-xs font-bold text-dark dark:text-white">{mode.label}</p>
                                    <p className="text-[11px] text-gray-500 mt-0.5">{mode.sub}</p>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                            What's Included (Description)
                          </label>
                          <textarea
                            rows={3}
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                            placeholder="Describe what the client gets, deliverables, preparation tips, or what's included in the session..."
                            className="w-full px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white focus:border-primary focus:ring-2 focus:ring-primary/10 rounded-xl text-sm outline-none resize-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                            AI Sales Pitch (Optional)
                          </label>
                          <input
                            type="text"
                            value={form.voice_pitch}
                            onChange={(e) => setForm({ ...form, voice_pitch: e.target.value })}
                            placeholder="e.g. Mention we use 100% hypoallergenic skin prep and include complimentary lashes!"
                            className="w-full px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white focus:border-primary rounded-xl text-sm outline-none"
                          />
                        </div>
                      </div>
                    )}

                    {/* TAB 2: PRICING & DEPOSITS */}
                    {activeFormTab === 'pricing' && (
                      <div className="space-y-4">
                        {/* Fixed vs Negotiable */}
                        <label className="flex items-center justify-between gap-3 p-3.5 border border-gray-200 dark:border-gray-700 rounded-xl cursor-pointer hover:bg-gray-50/50 transition-all select-none">
                          <div>
                            <span className="text-sm font-semibold text-dark dark:text-white block">
                              Allow AI Price Negotiation
                            </span>
                            <span className="text-xs text-gray-400">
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
                            className="w-4 h-4 rounded text-primary focus:ring-primary border-gray-300 cursor-pointer"
                          />
                        </label>

                        {/* Price Inputs */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className={!form.is_negotiable ? 'sm:col-span-3' : ''}>
                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                              {form.is_negotiable ? 'Starting Price (₦) *' : 'Service Price (₦) *'}
                            </label>
                            <input
                              type="number"
                              min="0"
                              required
                              value={form.price}
                              onChange={(e) => setForm({ ...form, price: e.target.value })}
                              placeholder="25000"
                              className="w-full px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white focus:border-primary rounded-xl text-sm font-bold outline-none"
                            />
                          </div>

                          {form.is_negotiable && (
                            <>
                              <div>
                                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                                  Happy Price (₦)
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  value={form.happy_price}
                                  onChange={(e) => setForm({ ...form, happy_price: e.target.value })}
                                  placeholder="22000"
                                  className="w-full px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white focus:border-primary rounded-xl text-sm font-semibold outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                                  Last Price Floor (₦)
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  value={form.lowest_price}
                                  onChange={(e) => setForm({ ...form, lowest_price: e.target.value })}
                                  placeholder="20000"
                                  className="w-full px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white focus:border-primary rounded-xl text-sm font-semibold outline-none"
                                />
                              </div>
                            </>
                          )}
                        </div>

                        {form.is_negotiable && (
                          <div className="bg-gray-50 dark:bg-gray-800/70 border border-gray-200/70 dark:border-gray-700 rounded-xl p-3 text-[11px] text-gray-500 leading-relaxed">
                            <strong className="text-dark dark:text-white block mb-0.5">
                              How Kasi negotiates this service:
                            </strong>
                            · Quotes <strong>Starting Price</strong> first, defends your margin around{' '}
                            <strong>Happy Price</strong>, and never accepts below <strong>Last Price</strong>.
                          </div>
                        )}

                        {/* Payment & Deposit Structure */}
                        <div className="pt-2 border-t border-gray-100 dark:border-gray-800 space-y-3">
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">
                            Booking Payment & Deposit Policy
                          </label>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <button
                              type="button"
                              onClick={() => setForm({ ...form, payment_preference: 'upfront' })}
                              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                                form.payment_preference === 'upfront'
                                  ? 'border-primary bg-emerald-50/50 dark:bg-emerald-950/20 ring-1 ring-primary'
                                  : 'border-gray-200 dark:border-gray-700'
                              }`}
                            >
                              <p className="text-xs font-bold text-dark dark:text-white">
                                Collect Payment via Paystack
                              </p>
                              <p className="text-[11px] text-gray-500 mt-0.5">
                                Require full payment or a deposit link to confirm the slot
                              </p>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setForm({ ...form, payment_preference: 'at_appointment', deposit_type: 'none' })
                              }
                              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                                form.payment_preference === 'at_appointment'
                                  ? 'border-primary bg-emerald-50/50 dark:bg-emerald-950/20 ring-1 ring-primary'
                                  : 'border-gray-200 dark:border-gray-700'
                              }`}
                            >
                              <p className="text-xs font-bold text-dark dark:text-white">
                                Pay at Appointment
                              </p>
                              <p className="text-[11px] text-gray-500 mt-0.5">
                                Confirm booking immediately; client pays in person
                              </p>
                            </button>
                          </div>

                          {form.payment_preference === 'upfront' && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                              <div>
                                <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">
                                  Upfront Amount Type
                                </label>
                                <select
                                  value={form.deposit_type}
                                  onChange={(e) => setForm({ ...form, deposit_type: e.target.value })}
                                  className="w-full px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-xl text-sm font-medium outline-none bg-white"
                                >
                                  <option value="none">Full Service Price (100%)</option>
                                  <option value="percentage">Percentage Deposit (%)</option>
                                  <option value="fixed">Fixed Deposit Amount (₦)</option>
                                </select>
                              </div>

                              {form.deposit_type !== 'none' && (
                                <div>
                                  <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">
                                    {form.deposit_type === 'percentage' ? 'Deposit Percentage (%)' : 'Deposit Amount (₦)'}
                                  </label>
                                  <input
                                    type="number"
                                    min="1"
                                    max={form.deposit_type === 'percentage' ? '99' : undefined}
                                    value={form.deposit_value}
                                    onChange={(e) => setForm({ ...form, deposit_value: e.target.value })}
                                    placeholder={form.deposit_type === 'percentage' ? '50' : '10000'}
                                    className="w-full px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-xl text-sm font-bold outline-none focus:border-primary"
                                  />
                                </div>
                              )}
                            </div>
                          )}

                          {depositPreview && (
                            <div className="bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/70 rounded-xl p-3.5 flex items-center justify-between text-xs">
                              <div>
                                <p className="font-bold text-emerald-900 dark:text-emerald-300">
                                  {depositPreview.label}
                                </p>
                                <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5">
                                  Due to book: <strong>₦{depositPreview.dueNow.toLocaleString()}</strong> · Balance at session:{' '}
                                  <strong>₦{depositPreview.balance.toLocaleString()}</strong>
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* TAB 3: BOOKING RULES & VISIBILITY */}
                    {activeFormTab === 'rules' && (
                      <div className="space-y-4">
                        <label className="flex items-start gap-3 p-3.5 border border-gray-200 dark:border-gray-700 rounded-xl cursor-pointer hover:bg-gray-50/50 select-none">
                          <input
                            type="checkbox"
                            checked={form.is_active}
                            onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                            className="w-4 h-4 mt-0.5 rounded text-primary focus:ring-primary cursor-pointer"
                          />
                          <div>
                            <span className="text-sm font-semibold text-dark dark:text-white block">
                              Active & Available for AI Booking
                            </span>
                            <span className="text-xs text-gray-500 block mt-0.5">
                              Turn off temporarily if you are fully booked or pausing this service.
                            </span>
                          </div>
                        </label>

                        <label className="flex items-start gap-3 p-3.5 border border-gray-200 dark:border-gray-700 rounded-xl cursor-pointer hover:bg-gray-50/50 select-none">
                          <input
                            type="checkbox"
                            checked={form.is_marketplace_listed}
                            onChange={(e) => setForm({ ...form, is_marketplace_listed: e.target.checked })}
                            className="w-4 h-4 mt-0.5 rounded text-primary focus:ring-primary cursor-pointer"
                          />
                          <div>
                            <span className="text-sm font-semibold text-dark dark:text-white block">
                              Show on Public Storefront / Marketplace
                            </span>
                            <span className="text-xs text-gray-500 block mt-0.5">
                              When unchecked, this service stays private and is only offered in your WhatsApp/Instagram DMs.
                            </span>
                          </div>
                        </label>

                        <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                            Special Scheduling Rules (Optional)
                          </label>
                          <textarea
                            rows={2}
                            value={form.availability_preferences}
                            onChange={(e) => setForm({ ...form, availability_preferences: e.target.value })}
                            placeholder="e.g. Requires 24 hours advance notice, or Saturday home services attract extra transport..."
                            className="w-full px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-xl text-sm outline-none focus:border-primary resize-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                            Portfolio / Instagram Links (comma separated)
                          </label>
                          <input
                            type="text"
                            value={form.social_links}
                            onChange={(e) => setForm({ ...form, social_links: e.target.value })}
                            placeholder="https://instagram.com/p/..."
                            className="w-full px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-xl text-sm outline-none focus:border-primary"
                          />
                        </div>
                      </div>
                    )}

                    {/* TAB 4: AI CLIENT INTAKE QUESTIONS */}
                    {activeFormTab === 'intake' && (
                      <div className="space-y-4">
                        <div className="bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 rounded-xl p-3.5 text-xs text-gray-600 dark:text-gray-300">
                          <strong className="text-dark dark:text-white block mb-0.5">
                            Client Intake Questions
                          </strong>
                          Kasi will naturally ask the client these questions in chat and attach their answers right onto your Booking card.
                        </div>

                        {form.client_questions.length > 0 && (
                          <div className="flex flex-wrap gap-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200/70 dark:border-gray-700">
                            {form.client_questions.map((q) => (
                              <span
                                key={q}
                                className="px-3 py-1.5 rounded-full bg-white dark:bg-gray-700 text-primary text-xs font-semibold flex items-center gap-1.5 border border-primary/25 shadow-2xs"
                              >
                                {q}
                                <button
                                  type="button"
                                  onClick={() => toggleQuestion(q)}
                                  className="text-gray-400 hover:text-red-500 cursor-pointer"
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
                            className="flex-1 px-3.5 py-2.5 border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-xl text-xs outline-none focus:border-primary"
                          />
                          <button
                            type="button"
                            onClick={addCustomQuestion}
                            disabled={!customQuestion.trim()}
                            className="px-4 py-2.5 bg-dark text-white rounded-xl text-xs font-bold hover:bg-black disabled:opacity-40 cursor-pointer"
                          >
                            Add
                          </button>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-2">
                            Quick-Add Suggestions
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {CLIENT_QUESTION_SUGGESTIONS.map((q) => {
                              const active = form.client_questions.includes(q);
                              return (
                                <button
                                  key={q}
                                  type="button"
                                  onClick={() => toggleQuestion(q)}
                                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                                    active
                                      ? 'bg-primary text-white border-primary'
                                      : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-primary'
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

                {/* RIGHT 5 COLUMNS: Portfolio & Work Sample Photos */}
                <div className="md:col-span-5 border-t md:border-t-0 md:border-l border-gray-100 dark:border-gray-800 pt-6 md:pt-0 md:pl-8">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-dark dark:text-white flex items-center gap-2">
                      <ImageIcon2 size={16} className="text-primary" />
                      Portfolio & Work Photos
                    </h3>
                    <span className="text-[11px] font-semibold text-gray-400">
                      {(editing ? images.length : queuedFiles.length)} / {MAX_IMAGES}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mb-4 leading-relaxed">
                    When clients ask to see samples of your work in WhatsApp or Instagram DMs, Kasi sends these photos automatically.
                  </p>

                  {/* Dropzone — works both on New Service AND Edit Service! */}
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
                      className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors mb-4 ${
                        uploadingImages
                          ? 'border-primary/50 bg-primary/5'
                          : 'border-gray-200 dark:border-gray-700 hover:border-primary/60 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer'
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
                          <div className="w-7 h-7 border-2 border-gray-200 border-t-primary rounded-full animate-spin mb-2" />
                          <p className="text-xs font-semibold text-dark dark:text-white">
                            Uploading portfolio photos...
                          </p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center">
                          <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-primary mb-2">
                            <Upload size={20} />
                          </div>
                          <p className="text-sm font-semibold text-dark dark:text-white">
                            Click or drag photos here
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            PNG, JPG, WEBP up to {MAX_IMAGE_SIZE_MB}MB each
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Queued Previews (New Service Creation) */}
                  {!editing && queuedFiles.length > 0 && (
                    <div className="grid grid-cols-2 gap-3">
                      {queuedFiles.map((item, idx) => (
                        <div
                          key={idx}
                          className={`relative aspect-square rounded-xl overflow-hidden border-2 ${
                            idx === 0 ? 'border-primary' : 'border-gray-100'
                          }`}
                        >
                          <img src={item.previewUrl} alt="Preview" className="w-full h-full object-cover" />
                          {idx === 0 && (
                            <span className="absolute top-2 left-2 bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                              Cover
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

                  {/* Uploaded Gallery (Editing Existing Service) */}
                  {editing && images.length > 0 && (
                    <div className="grid grid-cols-2 gap-3">
                      {images.map((img) => (
                        <div
                          key={img.id}
                          className={`group relative aspect-square rounded-xl overflow-hidden border-2 ${
                            img.is_primary ? 'border-primary shadow-xs' : 'border-transparent bg-gray-100'
                          }`}
                        >
                          <img src={img.image_url} alt="Service portfolio" className="w-full h-full object-cover" />
                          {img.is_primary && (
                            <span className="absolute top-2 left-2 bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                              <Star size={10} weight="fill" /> Cover
                            </span>
                          )}
                          <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                            {!img.is_primary && (
                              <button
                                type="button"
                                onClick={() => handleSetPrimaryImage(img.id)}
                                className="bg-white text-dark text-[11px] font-bold px-2.5 py-1 rounded-lg hover:bg-emerald-50 cursor-pointer"
                              >
                                Set Cover
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteImage(img.id)}
                              className="bg-red-600 text-white p-1.5 rounded-lg hover:bg-red-700 cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-800/50 shrink-0">
              <button
                type="button"
                onClick={resetForm}
                className="px-5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="serviceForm"
                disabled={submitting || uploadingImages}
                className="px-6 py-2.5 rounded-xl bg-primary hover:bg-green-700 text-white text-sm font-bold shadow-sm transition-colors disabled:opacity-50 flex items-center gap-2 cursor-pointer"
              >
                <CheckCircle size={18} weight="bold" />
                <span>
                  {submitting
                    ? 'Saving Service...'
                    : editing
                      ? 'Save Changes'
                      : 'Add Service'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ────────────────── OPERATING HOURS SLIDE-OVER DRAWER ────────────────── */}
      <Offcanvas
        isOpen={showHoursDrawer}
        onClose={() => setShowHoursDrawer(false)}
        maxWidthClass="max-w-md"
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Clock size={20} weight="bold" />
            </div>
            <div>
              <h2 className="text-base font-bold text-dark dark:text-white">Operating Hours</h2>
              <p className="text-xs text-gray-400">Kasi AI books appointments strictly within these hours</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowHoursDrawer(false)}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Weekly Schedule
            </span>
            <button
              type="button"
              onClick={copyMondayToWeekdays}
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Copy size={13} /> Copy Mon to Mon–Fri
            </button>
          </div>

          <div className="space-y-2.5">
            {schedule.map((day, idx) => (
              <div
                key={day.day_of_week ?? idx}
                className={`p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                  day.is_active
                    ? 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-2xs'
                    : 'bg-gray-50/70 dark:bg-gray-900 border-gray-100 dark:border-gray-800 opacity-65'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={Boolean(day.is_active)}
                    onChange={(e) => handleUpdateDay(idx, 'is_active', e.target.checked)}
                    className="w-4 h-4 rounded text-primary focus:ring-primary cursor-pointer"
                  />
                  <span className="text-sm font-bold text-dark dark:text-white w-24">
                    {DAYS_OF_WEEK[day.day_of_week] || DAYS_OF_WEEK[idx]}
                  </span>
                </div>

                {day.is_active ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="time"
                      value={(day.start_time || '09:00').slice(0, 5)}
                      onChange={(e) => handleUpdateDay(idx, 'start_time', e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-xs font-bold text-dark dark:text-white outline-none focus:border-primary"
                    />
                    <span className="text-gray-400 text-xs font-bold">–</span>
                    <input
                      type="time"
                      value={(day.end_time || '17:00').slice(0, 5)}
                      onChange={(e) => handleUpdateDay(idx, 'end_time', e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-xs font-bold text-dark dark:text-white outline-none focus:border-primary"
                    />
                  </div>
                ) : (
                  <span className="text-xs font-bold uppercase text-gray-400">Closed</span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900 shrink-0">
          <button
            type="button"
            onClick={handleSaveHours}
            disabled={savingHours}
            className="w-full py-3 bg-primary hover:bg-green-700 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Save size={17} weight="bold" />
            <span>{savingHours ? 'Saving Hours...' : 'Save Operating Hours'}</span>
          </button>
        </div>
      </Offcanvas>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(deletingService)}
        onClose={() => setDeletingService(null)}
        onConfirm={confirmDelete}
        isDeleting={isDeleting}
        title="Delete Service"
        message={`Are you sure you want to delete "${deletingService?.name}"?`}
      />
    </div>
  );
};

export default Services;
