import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useTheme, THEMES } from '../../../context/ThemeContext';
import Button from '../../../components/ui/Button';
import api from '../../../api/axios';
import { FloppyDisk as Save, Buildings as Building, Phone, MapPin, CreditCard, Image as ImageIcon, Palette, User, Check, Brain, ClockCounterClockwise as History, WifiHigh as Wifi, WifiSlash as WifiOff, ChatCircle as MessageCircle, InstagramLogo as Instagram, CalendarBlank as Calendar, Lightning as Zap, Question as HelpCircle, FileText, ArrowSquareOut as ExternalLink, PaperPlaneRight as Send, FacebookLogo as Facebook, Layout, Wallet, ShieldCheck, Bank as Landmark, CheckCircle, Warning as AlertTriangle, Truck, Storefront as Store, X, Plus, Trash, Bicycle as Bike, Star } from '@phosphor-icons/react';
import { SiWhatsapp, SiTelegram, SiInstagram, SiMessenger } from 'react-icons/si';
import ActivityLogsTable from '../components/ActivityLogsTable';
import IntegrationsTab from '../components/IntegrationsTab';


const CITY_AREAS = {
  'Lagos': ["Ikeja", "Lekki", "Victoria Island", "Surulere", "Yaba", "Ajah", "Gbagada", "Maryland", "Ikoyi", "Apapa", "Ogba", "Agege"],
  'Abuja': ["Wuse", "Garki", "Maitama", "Asokoro", "Gwarinpa", "Kubwa", "Apo", "Lugbe"],
  'Port Harcourt': ["GRA Phase 1-3", "Choba", "Diobu", "Trans Amadi", "Rumuokwuta", "Rumuola", "Rumuigbo", "Ada George"],
  'Ibadan': ["Bodija", "Akobo", "Samonda", "Apata", "Challenge", "Ring Road", "Oluyole", "UI / Agbowo"]
};

/* ── Tab Button ───────────────────────────────────── */
const TabButton = ({ active, icon: Icon, label, onClick }) => (
    <button
        onClick={onClick}
        className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer shrink-0
            ${active
                ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-xs'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200'
            }`}
    >
        <Icon size={15} className="shrink-0" />
        <span>{label}</span>
    </button>
);

/* ── Theme Card ───────────────────────────────────── */
const ThemeCard = ({ theme, isSelected, onSelect }) => (
    <button
        onClick={() => onSelect(theme.id)}
        className={`relative group rounded-2xl overflow-hidden border-2 transition-all
            ${isSelected ? 'border-primary ring-2 ring-primary/20' : 'border-gray-200 hover:border-gray-300'}`}
        style={{ width: '100%' }}
    >
        <div className="p-3" style={{ backgroundColor: theme.body }}>
            <div className="h-2 rounded-full mb-2" style={{ backgroundColor: theme.accent, width: '60%', opacity: 0.8 }} />
            <div className="rounded-lg p-2 mb-1.5" style={{ backgroundColor: theme.card }}>
                <div className="h-1.5 rounded-full mb-1" style={{ backgroundColor: theme.isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)', width: '80%' }} />
                <div className="h-1.5 rounded-full" style={{ backgroundColor: theme.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)', width: '50%' }} />
            </div>
            <div className="space-y-1">
                <div className="h-1 rounded-full" style={{ backgroundColor: theme.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)', width: '100%' }} />
                <div className="h-1 rounded-full" style={{ backgroundColor: theme.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)', width: '70%' }} />
            </div>
        </div>
        <div className={`px-3 py-2 text-center text-xs font-semibold border-t
            ${isSelected ? 'bg-green-50 text-green-700 border-green-100' : 'bg-white text-gray-600 border-gray-100'}`}>
            <span className="inline-block w-2.5 h-2.5 rounded-full mr-1.5 align-middle" style={{ backgroundColor: theme.accent }} />
            {theme.name}
        </div>
        {isSelected && (
            <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center">
                <Check size={12} strokeWidth={3} />
            </div>
        )}
    </button>
);

/* ── Integration Platform Card ──────────────────── */
const PlatformCard = ({ icon: Icon, iconColor = "text-[#101828]", iconBg = "bg-gray-100", name, description, connected, onConnect, onDisconnect, loading: cardLoading }) => (
    <div className="flex items-center justify-between py-3.5 border-b border-gray-100 dark:border-gray-800 last:border-b-0">
        <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-lg ${iconBg} ${iconColor} flex items-center justify-center shrink-0 border border-black/5`}>
                <Icon size={18} />
            </div>
            <div>
                <p className="font-semibold text-gray-900 dark:text-white text-xs sm:text-sm">{name}</p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400">{description}</p>
            </div>
        </div>
        <div className="flex items-center gap-2">
            {connected ? (
                <>
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Connected
                    </span>
                    <button
                        onClick={onDisconnect}
                        disabled={cardLoading}
                        className="px-3 py-1 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-md transition-colors disabled:opacity-50 border border-red-200/60"
                    >
                        Disconnect
                    </button>
                </>
            ) : (
                <button
                    onClick={onConnect}
                    disabled={cardLoading}
                    className="px-3.5 py-1.5 text-xs font-medium text-white bg-gray-900 hover:bg-black dark:bg-white dark:text-gray-900 dark:hover:bg-gray-100 rounded-md transition-colors disabled:opacity-50 shadow-xs"
                >
                    Connect
                </button>
            )}
        </div>
    </div>
);
/* ── Integration Modal ──────────────────────────── */
const PlatformModal = ({ isOpen, onClose, platform }) => {
    if (!isOpen || !platform) return null;
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={onClose}>
            <div className="absolute inset-0 bg-black/40 backdrop-blur-xs" />
            <div className="relative bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95" onClick={(e) => e.stopPropagation()}>
                <div className="p-4 border-b dark:border-gray-700 flex items-center justify-between">
                    <h3 className="text-base font-semibold text-gray-900 dark:text-white capitalize">{platform} Integration</h3>
                    <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-all">
                        <X size={18} />
                    </button>
                </div>
                <div className="p-5">
                    <IntegrationsTab standalone={false} focusedPlatform={platform} />
                </div>
            </div>
        </div>
    );
};

/* ── Support Ticket Tab Component ────────────────── */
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
                message: message.trim()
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
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 text-center space-y-4 animate-in fade-in duration-300">
                <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle size={36} />
                </div>
                <h3 className="text-xl font-bold text-dark">Ticket Submitted!</h3>
                <p className="text-gray-500 max-w-md mx-auto text-sm leading-relaxed">
                    Thank you for reaching out. We have created a ticket for <strong>{user?.email}</strong> and sent the details to our support team. We'll get back to you shortly.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                        onClick={() => {
                            setSubject('');
                            setMessage('');
                            setSubmitted(false);
                        }}
                        className="px-6 py-2.5 bg-primary hover:bg-green-700 text-white rounded-xl font-semibold text-sm transition-all shadow-md shadow-green-100 cursor-pointer"
                    >
                        Submit Another Ticket
                    </button>
                    <a
                        href="/help"
                        className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl font-semibold text-sm transition-all no-underline"
                    >
                        View Replies in Support Inbox
                    </a>
                </div>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmitTicket} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                    <h2 className="text-lg font-bold text-dark mb-1">Open a Support Ticket</h2>
                    <p className="text-xs text-gray-400">Need help or found a bug? Send us a ticket and track replies directly in your Support Inbox.</p>
                </div>
                <a
                    href="/help"
                    className="text-xs font-bold text-primary hover:underline shrink-0"
                >
                    View Past Tickets & Replies →
                </a>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Ticket Type</label>
                <select
                    value={ticketType}
                    onChange={(e) => setTicketType(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-green-500 focus:ring-0 transition-all text-sm font-medium"
                >
                    <option value="bug">Report a Bug</option>
                    <option value="billing">Billing & Subscriptions</option>
                    <option value="integration">Integration Issues</option>
                    <option value="feature">Request a Feature</option>
                    <option value="other">Other Support Inquiry</option>
                </select>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Subject</label>
                <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. WhatsApp integration disconnecting frequently"
                    className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-green-500 focus:ring-0 transition-all text-sm font-medium"
                />
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Message / Description</label>
                <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={6}
                    placeholder="Please provide details about your issue. If reporting a bug, describe the steps to reproduce it."
                    className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-green-500 focus:ring-0 transition-all text-sm"
                />
            </div>

            <Button
                type="submit"
                disabled={submitting}
                className="w-full bg-primary hover:bg-green-700 text-white py-3 rounded-xl font-semibold"
            >
                {submitting ? 'Submitting Ticket...' : 'Submit Ticket'}
            </Button>
        </form>
    );
};

/* ── Main Settings Page ───────────────────────────── */
const Settings = () => {
    const { user, token, fetchUser } = useAuth();
    const { addToast } = useToast();
    const { theme: currentTheme, setTheme } = useTheme();
    const [loading, setLoading] = useState(false);
    const [searchParams, setSearchParams] = useSearchParams();
    const activeTab = searchParams.get('tab') || 'integrations';
    const setActiveTab = (tab) => {
        setSearchParams({ tab });
    };
    const [selectedPlatform, setSelectedPlatform] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Logistics, Pickup & Rider Dispatch states (100% Automated Bolt-calibrated Google Distance + Traffic)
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
            setStoreLongitude(user.store_longitude !== null && user.store_longitude !== undefined ? user.store_longitude : '');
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
                        store_google_maps_link: `https://maps.google.com/?q=${lat},${lon}`
                    });
                    if (fetchUser) await fetchUser();
                    addToast('Store GPS location detected & saved! Google Maps link generated for pickup & delivery.', 'success');
                } catch (saveErr) {
                    console.error('Auto-save error:', saveErr);
                    addToast('GPS coordinates detected. Click "Save Logistics Settings" below to finalize.', 'info');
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
                store_google_maps_link: formData.store_google_maps_link || (storeLatitude !== '' && storeLongitude !== '' ? `https://maps.google.com/?q=${storeLatitude},${storeLongitude}` : ''),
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
    const [paystackStatus, setPaystackStatus] = useState({ connected: false });
    const [loadingIntegrations, setLoadingIntegrations] = useState(true);

    // Subscription & Billing details states
    const [billingDetails, setBillingDetails] = useState(null);
    const [billingLoading, setBillingLoading] = useState(true);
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
        marketplace_enabled: true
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
    const [disableMethod, setDisableMethod] = useState('code'); // 'code' or 'password'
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
                code: totpCode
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
                new_password: newPassword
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
                marketplace_enabled: user.marketplace_enabled !== undefined ? Boolean(user.marketplace_enabled) : true
            });
        }
    }, [user]);

    useEffect(() => {
        fetchIntegrationStatuses();
        fetchBillingDetails();
    }, []);

    const fetchBillingDetails = async () => {
        setBillingLoading(true);
        try {
            const res = await api.get('/api/billing/subscription-details');
            if (res.data && res.data.data) {
                setBillingDetails(res.data.data);
                // Pre-verify bank if details and Paystack subaccount exist in response
                if (res.data.data.account_number && res.data.data.bank_name) {
                    setIsBankVerified(true);
                    if (res.data.data.bank_code) {
                        setBankCode(res.data.data.bank_code);
                    }
                }
            }
        } catch (err) {
            console.error('Failed to fetch billing details:', err);
        } finally {
            setBillingLoading(false);
        }
    };

    // Load Nigeria Banks list for Payment Settlement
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
                callback_url: window.location.origin + '/billing/callback'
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
        if (!window.confirm('Are you sure you want to cancel your active subscription? You will retain access until the end of your billing cycle.')) {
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
            // Check for Instagram & Facebook integrations
            const integrations = res.data.integrations || [];
            const igInt = integrations.find(i => i.platform === 'instagram');
            setIgStatus({ connected: igInt?.connection_status === 'connected' });
            const fbInt = integrations.find(i => i.platform === 'facebook');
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
            <div>
                <h1 className="text-2xl font-bold text-dark mb-1">Settings</h1>
                <p className="text-gray-500 text-sm">Manage integrations, AI persona, and account details.</p>
            </div>

            {/* Horizontal Top Navigation Bar */}
            <div className="w-full bg-white dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700/80 rounded-xl p-1.5 flex flex-row gap-1 overflow-x-auto scrollbar-hide select-none shadow-xs">
                <TabButton active={activeTab === 'integrations'} icon={Zap} label="Integrations" onClick={() => setActiveTab('integrations')} />
                <TabButton active={activeTab === 'general'} icon={Building} label="General" onClick={() => setActiveTab('general')} />
                <TabButton active={activeTab === 'security'} icon={ShieldCheck} label="Security & 2FA" onClick={() => setActiveTab('security')} />
                <TabButton active={activeTab === 'payment'} icon={Wallet} label="Settlement & Payouts" onClick={() => setActiveTab('payment')} />
                <TabButton active={activeTab === 'billing'} icon={CreditCard} label="Billing & Subscriptions" onClick={() => setActiveTab('billing')} />
                {/* AI Rules merged into General tab */}
                <TabButton active={activeTab === 'logistics'} icon={Truck} label="Logistics Settings" onClick={() => setActiveTab('logistics')} />
                <TabButton active={activeTab === 'activity'} icon={History} label="Activity" onClick={() => setActiveTab('activity')} />
                <TabButton active={activeTab === 'support'} icon={HelpCircle} label="Support & Help" onClick={() => setActiveTab('support')} />
            </div>

            {/* Main Settings Content Area */}
            <div className="w-full space-y-6">

            {/* Platform Modal */}
            <PlatformModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                platform={selectedPlatform}
            />

            {/* 2FA Setup Modal */}
            {show2FaSetupModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={() => setShow2FaSetupModal(false)}>
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
                    <div className="relative bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95" onClick={(e) => e.stopPropagation()}>
                        <div className="p-5 border-b dark:border-gray-700 flex items-center justify-between">
                            <h3 className="text-lg font-bold text-dark dark:text-white">Enable Two-Factor Authentication</h3>
                            <button onClick={() => setShow2FaSetupModal(false)} className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-all">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleConfirmEnable2Fa} className="p-6 space-y-6">
                            <div className="space-y-4">
                                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                                    Scan the QR code below using your authenticator app (Google Authenticator, Duo, or 1Password) to enroll.
                                </p>
                                
                                <div className="flex justify-center py-2 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-gray-100 dark:border-gray-800">
                                    <img src={qrCodeData} alt="2FA QR Code" className="w-44 h-44 rounded-xl border border-gray-100" />
                                </div>
                                
                                <div className="space-y-1">
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">CAN'T SCAN? SETUP KEY</span>
                                    <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-900/30 px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700">
                                        <code className="text-xs font-mono font-bold text-dark dark:text-white flex-1 select-all break-all">{backupSecret}</code>
                                        <button 
                                            type="button" 
                                            onClick={() => {
                                                navigator.clipboard.writeText(backupSecret);
                                                addToast('Secret key copied to clipboard!', 'success');
                                            }}
                                            className="px-2.5 py-1 text-xs font-bold text-primary bg-primary/10 rounded-lg hover:bg-primary/25 transition-colors cursor-pointer border-0"
                                        >
                                            Copy
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block">ENTER 6-DIGIT VERIFICATION CODE</label>
                                    <input
                                        type="text"
                                        required
                                        maxLength={6}
                                        pattern="[0-9]*"
                                        inputMode="numeric"
                                        className="w-full h-11 px-3.5 border border-gray-200 dark:border-gray-755 bg-gray-50 dark:bg-gray-900/30 rounded-xl text-center font-mono text-sm tracking-[0.2em] text-[#101828] dark:text-white focus:bg-white focus:border-primary focus:ring-0 outline-none transition-all"
                                        placeholder="000000"
                                        value={totpCode}
                                        onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                                        autoFocus
                                    />
                                </div>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShow2FaSetupModal(false)}
                                    className="flex-1 h-11 border border-gray-200 hover:bg-slate-50 text-gray-700 text-sm font-bold rounded-xl transition-colors cursor-pointer bg-white"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={totpLoading || totpCode.length !== 6}
                                    className="flex-1 h-11 bg-primary text-white text-sm font-bold rounded-xl hover:bg-green-700 transition-colors shadow-sm disabled:opacity-50 cursor-pointer border-0"
                                >
                                    {totpLoading ? 'Enabling...' : 'Verify & Enable'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* 2FA Disable Modal */}
            {show2FaDisableModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={() => setShow2FaDisableModal(false)}>
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
                    <div className="relative bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95" onClick={(e) => e.stopPropagation()}>
                        <div className="p-5 border-b dark:border-gray-700 flex items-center justify-between">
                            <h3 className="text-lg font-bold text-dark dark:text-white">Disable Two-Factor Authentication</h3>
                            <button onClick={() => setShow2FaDisableModal(false)} className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-all">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleConfirmDisable2Fa} className="p-6 space-y-6">
                            <div className="space-y-4">
                                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                                    To turn off two-factor authentication, please confirm your identity using either your authenticator code or account password.
                                </p>

                                {/* Method Selector tabs */}
                                <div className="flex bg-gray-50 dark:bg-gray-900/50 p-1 rounded-xl border border-gray-100 dark:border-gray-800">
                                    <button
                                        type="button"
                                        onClick={() => setDisableMethod('code')}
                                        className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all border-0 cursor-pointer ${disableMethod === 'code' ? 'bg-white text-dark shadow-sm dark:bg-gray-700 dark:text-white' : 'bg-transparent text-gray-400 hover:text-gray-600'}`}
                                    >
                                        Authenticator Code
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setDisableMethod('password')}
                                        className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all border-0 cursor-pointer ${disableMethod === 'password' ? 'bg-white text-dark shadow-sm dark:bg-gray-700 dark:text-white' : 'bg-transparent text-gray-400 hover:text-gray-600'}`}
                                    >
                                        Account Password
                                    </button>
                                </div>

                                {disableMethod === 'code' ? (
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block">6-DIGIT CODE</label>
                                        <input
                                            type="text"
                                            required
                                            maxLength={6}
                                            pattern="[0-9]*"
                                            inputMode="numeric"
                                            className="w-full h-11 px-3.5 border border-gray-200 dark:border-gray-750 bg-gray-50 dark:bg-gray-900/30 rounded-xl text-center font-mono text-sm tracking-[0.2em] text-[#101828] dark:text-white focus:bg-white focus:border-primary focus:ring-0 outline-none transition-all"
                                            placeholder="000000"
                                            value={disableCode}
                                            onChange={(e) => setDisableCode(e.target.value.replace(/\D/g, ''))}
                                            autoFocus
                                        />
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block">PASSWORD</label>
                                        <input
                                            type="password"
                                            required
                                            className="w-full h-11 px-3.5 border border-gray-200 dark:border-gray-755 bg-gray-50 dark:bg-gray-900/30 rounded-xl text-sm text-[#101828] dark:text-white focus:bg-white focus:border-primary focus:ring-0 outline-none transition-all"
                                            placeholder="••••••••"
                                            value={disablePassword}
                                            onChange={(e) => setDisablePassword(e.target.value)}
                                            autoFocus
                                        />
                                    </div>
                                )}
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShow2FaDisableModal(false)}
                                    className="flex-1 h-11 border border-gray-200 hover:bg-slate-50 text-gray-700 text-sm font-bold rounded-xl transition-colors cursor-pointer bg-white"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={disableLoading || (disableMethod === 'code' && disableCode.length !== 6) || (disableMethod === 'password' && !disablePassword)}
                                    className="flex-1 h-11 bg-red-600 text-white text-sm font-bold rounded-xl hover:bg-red-700 transition-colors shadow-sm disabled:opacity-50 cursor-pointer border-0"
                                >
                                    {disableLoading ? 'Disabling...' : 'Confirm & Disable'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ── INTEGRATIONS TAB ─────────────────────── */}
            {activeTab === 'integrations' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                    <IntegrationsTab />
                </div>
            )}
            {activeTab === 'general' && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Connected Platforms */}
                        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-xs border border-gray-200 dark:border-gray-700/80">
                            <h2 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Connected platforms</h2>
                            <div>
                                <PlatformCard
                                    icon={SiWhatsapp}
                                    iconColor="text-[#25D366]"
                                    iconBg="bg-[#25D366]/10"
                                    name="WhatsApp Business"
                                    description="Handle customer DMs and sales on WhatsApp"
                                    connected={waStatus.connected}
                                    onConnect={() => { setSelectedPlatform('whatsapp'); setIsModalOpen(true); }}
                                    onDisconnect={() => { setSelectedPlatform('whatsapp'); setIsModalOpen(true); }}
                                    loading={loadingIntegrations}
                                />
                                <PlatformCard
                                    icon={SiInstagram}
                                    iconColor="text-[#E1306C]"
                                    iconBg="bg-[#E1306C]/10"
                                    name="Instagram"
                                    description="Respond to DMs and story mentions on Instagram"
                                    connected={igStatus.connected}
                                    onConnect={() => { setSelectedPlatform('instagram'); setIsModalOpen(true); }}
                                    onDisconnect={() => { setSelectedPlatform('instagram'); setIsModalOpen(true); }}
                                    loading={loadingIntegrations}
                                />
                                <PlatformCard
                                    icon={SiTelegram}
                                    iconColor="text-[#229ED9]"
                                    iconBg="bg-[#229ED9]/10"
                                    name="Telegram"
                                    description="Connect a Telegram bot for automated service"
                                    connected={false}
                                    onConnect={() => { setSelectedPlatform('telegram'); setIsModalOpen(true); }}
                                    onDisconnect={() => { setSelectedPlatform('telegram'); setIsModalOpen(true); }}
                                    loading={false}
                                />
                                <PlatformCard
                                    icon={SiMessenger}
                                    iconColor="text-[#0084FF]"
                                    iconBg="bg-[#0084FF]/10"
                                    name="Facebook Messenger"
                                    description="Respond to Facebook Page messages"
                                    connected={fbStatus.connected}
                                    onConnect={() => { setSelectedPlatform('facebook'); setIsModalOpen(true); }}
                                    onDisconnect={() => { setSelectedPlatform('facebook'); setIsModalOpen(true); }}
                                    loading={loadingIntegrations}
                                />
                                <PlatformCard
                                    icon={CreditCard}
                                    iconColor="text-blue-600"
                                    iconBg="bg-blue-50"
                                    name="Paystack"
                                    description="Payment links and webhook confirmation"
                                    connected={paystackStatus.connected}
                                    onConnect={() => addToast('Paystack integration coming soon', 'info')}
                                    onDisconnect={() => {}}
                                    loading={false}
                                />
                            </div>
                        </div>

                        {/* AI Configuration & Business Model */}
                        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-5">
                            <h2 className="text-lg font-bold text-dark">Business model</h2>

                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, business_type: 'product' })}
                                    className={`p-4 rounded-xl border-2 transition-all text-left ${formData.business_type === 'product' ? 'border-primary bg-green-50' : 'border-gray-100 hover:border-gray-200'}`}
                                >
                                    <p className="font-bold text-sm text-dark">Product Seller</p>
                                    <p className="text-[10px] text-gray-500">I sell physical goods</p>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, business_type: 'service' })}
                                    className={`p-4 rounded-xl border-2 transition-all text-left ${formData.business_type === 'service' ? 'border-primary bg-green-50' : 'border-gray-100 hover:border-gray-200'}`}
                                >
                                    <p className="font-bold text-sm text-dark">Service Provider</p>
                                    <p className="text-[10px] text-gray-500">I offer appointments</p>
                                </button>
                            </div>

                            {/* Kasi Marketplace Visibility Card */}
                            <div className="border border-gray-100 bg-gray-50/70 rounded-2xl p-5 space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-xs">
                                            <Store size={18} />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-bold text-dark">Kasi Marketplace Visibility</h3>
                                            <p className="text-[11px] text-gray-500">Display your store profile & products on usekasi.com/market</p>
                                        </div>
                                    </div>
                                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                                        formData.marketplace_enabled
                                            ? 'bg-emerald-100 text-emerald-800'
                                            : 'bg-gray-200 text-gray-600'
                                    }`}>
                                        {formData.marketplace_enabled ? 'Store Listed' : 'Store Hidden'}
                                    </span>
                                </div>

                                <p className="text-xs text-gray-500 leading-relaxed">
                                    Turn this off if you do not want your store or products shown on the public marketplace. Your AI sales agent will still actively sell your products in private WhatsApp, Instagram, or TikTok DM conversations.
                                </p>

                                <label className="flex items-center gap-3 p-3 bg-white border border-gray-200 hover:border-gray-300 rounded-xl cursor-pointer transition-all select-none">
                                    <input
                                        type="checkbox"
                                        checked={Boolean(formData.marketplace_enabled)}
                                        onChange={(e) => setFormData({ ...formData, marketplace_enabled: e.target.checked })}
                                        className="w-4 h-4 rounded text-primary focus:ring-primary border-gray-300 cursor-pointer"
                                    />
                                    <div className="flex-1">
                                        <span className="text-xs font-semibold text-gray-800 block">
                                            Enable public Kasi Marketplace listing
                                        </span>
                                        <span className="text-[11px] text-gray-400 block">
                                            {formData.marketplace_enabled 
                                                ? 'Your store and listed products are live and searchable by shoppers.'
                                                : 'Your store is private. Products are hidden from the marketplace.'}
                                        </span>
                                    </div>
                                </label>
                            </div>

                            <h2 className="text-lg font-bold text-dark pt-2">AI configuration</h2>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">Agent name</label>
                                <input
                                    type="text"
                                    name="agent_name"
                                    value={formData.agent_name}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-green-500 focus:ring-0 transition-all text-sm font-medium"
                                    placeholder="e.g. Kasi"
                                />
                                <p className="text-xs text-gray-400">How your custom AI sales manager introduces itself to customers.</p>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">Business description</label>
                                <textarea
                                    name="business_bio"
                                    value={formData.business_bio}
                                    onChange={handleChange}
                                    rows={4}
                                    className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-green-500 focus:ring-0 transition-all text-sm"
                                    placeholder="We sell premium authentic electronics — phones, laptops, audio gear — all with warranty."
                                />
                                <p className="text-xs text-gray-400">Kasi reads this to understand your brand voice.</p>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">Custom AI Instructions</label>
                                <p className="text-xs text-gray-400 -mt-1">Teach Kasi how to talk to your customers. Add return policies, delivery times, or brand tone rules.</p>
                                <textarea
                                    name="ai_instructions"
                                    value={formData.ai_instructions}
                                    onChange={handleChange}
                                    rows={6}
                                    className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-green-500 focus:ring-0 transition-all text-sm"
                                    placeholder="E.g., 'We do not offer refunds, only exchanges. Standard delivery takes 3-5 days in Lagos for ₦3,000. Always end your messages with: Stay Beautiful!'"
                                />
                            </div>

                             <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">Physical store address (optional)</label>
                                <input
                                    type="text"
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-green-500 focus:ring-0 transition-all text-sm"
                                    placeholder="e.g. Shop 4, Ikeja Computer Village, Lagos"
                                />
                            </div>

                             <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">Store Google Maps Link (optional)</label>
                                <input
                                    type="text"
                                    name="store_google_maps_link"
                                    value={formData.store_google_maps_link}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-green-500 focus:ring-0 transition-all text-sm"
                                    placeholder="e.g. https://maps.app.goo.gl/..."
                                />
                                <p className="text-xs text-gray-400">Shared by Kasi when customers choose store pickup.</p>
                            </div>

                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-700">Pickup Contact Person (optional)</label>
                                    <input
                                        type="text"
                                        name="pickup_contact_name"
                                        value={formData.pickup_contact_name}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-green-500 focus:ring-0 transition-all text-sm"
                                        placeholder="e.g. Tunde (Front Desk)"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-700">Pickup / Enquiry Phone Line (optional)</label>
                                    <input
                                        type="text"
                                        name="general_enquiry_phone"
                                        value={formData.general_enquiry_phone}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-green-500 focus:ring-0 transition-all text-sm"
                                        placeholder="e.g. +234 803 123 4567"
                                    />
                                </div>
                            </div>
                            <p className="text-xs text-gray-400 -mt-2">Shared automatically by Kasi when customers choose Store Pickup.</p>

                            <Button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-primary hover:bg-green-700 text-white py-3 rounded-xl font-semibold"
                            >
                                {loading ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </form>
                    </div>

                    {/* Subscription Quick Info */}
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                        <h2 className="text-lg font-bold text-dark mb-2">Subscription & Plan</h2>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="font-semibold text-dark capitalize">{billingDetails?.subscription_tier === 'free_trial' ? '7-Day Free Trial' : `${billingDetails?.subscription_tier || 'starter'} Plan`}</p>
                                <p className="text-sm text-gray-500">
                                    {billingDetails?.subscription_status === 'trialing' 
                                        ? `${billingDetails?.days_remaining} days remaining in trial` 
                                        : `Active billing plan managed via Paystack`
                                    }
                                </p>
                            </div>
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 capitalize">{billingDetails?.subscription_status || 'trialing'}</span>
                        </div>
                        <div className="flex gap-3 mt-4">
                            <button onClick={() => setActiveTab('billing')} className="px-4 py-2 text-sm font-semibold border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors">
                                Manage Billing & Upgrades
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── SETTLEMENT & PAYOUTS TAB ─────────────────────── */}
            {activeTab === 'payment' && (
                <div className="space-y-6 animate-in fade-in duration-300">
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-6">
                        <h2 className="text-xl font-bold text-dark flex items-center gap-2">
                            <Wallet className="text-primary" size={24} />
                            Settlement & Payouts
                        </h2>
                        <p className="text-sm text-gray-500 -mt-3">
                            When customers buy from your WhatsApp catalog or AI agents, payments are split instantly. Your revenue lands directly in your bank account.
                        </p>

                        {(() => {
                            const savedAccNum = billingDetails?.account_number || user?.account_number;
                            const savedBankName = billingDetails?.bank_name || user?.bank_name;
                            const savedAccName = billingDetails?.account_name || user?.account_name;
                            const hasCompleteSavedBank = Boolean(savedAccNum && savedBankName);
                            return hasCompleteSavedBank && !isEditingPayout ? (
                            <div className="space-y-6">
                                {billingDetails?.subaccount_connected === false ? (
                                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-amber-900">
                                        <div className="flex gap-4">
                                            <AlertTriangle size={24} className="shrink-0 mt-0.5 text-amber-600" />
                                            <div className="space-y-1">
                                                <h4 className="font-bold text-base">Paystack Split Subaccount Needs Sync</h4>
                                                <p className="text-xs text-amber-800/90 leading-relaxed">
                                                    Your bank details are saved, but no active Paystack split subaccount is linked yet. Click Re-sync Split Subaccount so 98% of every sale settles directly to your bank.
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setIsEditingPayout(true);
                                                setIsBankVerified(false);
                                                setFormData(prev => ({
                                                    ...prev,
                                                    bank_name: savedBankName || prev.bank_name,
                                                    account_number: savedAccNum || prev.account_number,
                                                    account_name: savedAccName || prev.account_name
                                                }));
                                                const matchedBank = banksList.find(b => b.name?.toLowerCase() === savedBankName?.toLowerCase());
                                                if (billingDetails?.bank_code) setBankCode(billingDetails.bank_code);
                                                else if (matchedBank) setBankCode(matchedBank.code);
                                            }}
                                            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-colors shrink-0 cursor-pointer"
                                        >
                                            Re-sync Split Subaccount
                                        </button>
                                    </div>
                                ) : (
                                    <div className="bg-[#ECFDF3] border border-[#B0D9C1] rounded-2xl p-5 flex gap-4 text-sm text-[#027A48]">
                                        <ShieldCheck size={24} className="shrink-0 mt-0.5" />
                                        <div className="space-y-1">
                                            <h4 className="font-bold text-base">Direct Settlement Enabled (98% Vendor / 2% Platform)</h4>
                                            <p className="text-xs text-[#027A48]/80 leading-relaxed">
                                                Your bank account is verified and linked to Paystack Subaccount{billingDetails?.subaccount_code ? ` (${billingDetails.subaccount_code})` : ''}. Payments made by your customers split automatically at the processor level.
                                            </p>
                                        </div>
                                    </div>
                                )}

                                <div className="border border-gray-100 rounded-2xl p-5 space-y-4 bg-gray-50/50">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-200/60 pb-3">
                                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Settlement Bank Details</h3>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setIsEditingPayout(true);
                                                setIsBankVerified(false);
                                                setFormData(prev => ({
                                                    ...prev,
                                                    bank_name: savedBankName || prev.bank_name,
                                                    account_number: savedAccNum || prev.account_number,
                                                    account_name: savedAccName || prev.account_name
                                                }));
                                                const matchedBank = banksList.find(b => b.name?.toLowerCase() === savedBankName?.toLowerCase());
                                                if (billingDetails?.bank_code) setBankCode(billingDetails.bank_code);
                                                else if (matchedBank) setBankCode(matchedBank.code);
                                            }}
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100/70 dark:bg-emerald-950/40 text-[#1C774E] dark:text-[#DBF361] border border-emerald-200/60 dark:border-emerald-800/50 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs w-fit"
                                        >
                                            <Landmark size={13} />
                                            Change Payout Destination
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                                        <div className="space-y-1">
                                            <p className="text-gray-400 text-xs">Bank Name</p>
                                            <p className="font-bold text-gray-800">{savedBankName}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-gray-400 text-xs">Account Number</p>
                                            <p className="font-bold text-gray-800 font-mono tracking-wider">{savedAccNum}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-gray-400 text-xs">Resolved Account Name</p>
                                            <p className="font-bold text-gray-800">{savedAccName}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {hasCompleteSavedBank && isEditingPayout ? (
                                    <div className="bg-sky-50 border border-sky-200 rounded-2xl p-5 flex gap-4 text-sm text-sky-800">
                                        <Landmark size={24} className="shrink-0 mt-0.5 text-sky-600" />
                                        <div className="space-y-1">
                                            <h4 className="font-bold text-base">Update Payout Destination</h4>
                                            <p className="text-xs text-sky-700/80 leading-relaxed">
                                                Select your new bank and enter the 10-digit account number. Once verified via NIBSS, click save to immediately update your Paystack subaccount.
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="bg-[#FEF3F2] border border-[#FECDCA] rounded-2xl p-5 flex gap-4 text-sm text-[#B42318]">
                                        <AlertTriangle size={24} className="shrink-0 mt-0.5" />
                                        <div className="space-y-1">
                                            <h4 className="font-bold text-base">No Settlement Bank Connected</h4>
                                            <p className="text-xs text-[#B42318]/80 leading-relaxed">
                                                You must set up a settlement account to start collecting payments. Kasi cannot initialize checkout links for your items without a payout destination.
                                            </p>
                                        </div>
                                    </div>
                                )}

                                <div className="space-y-4 border border-gray-100 rounded-2xl p-6 bg-white shadow-xs">
                                    <h3 className="font-bold text-gray-800 text-sm">
                                        {isEditingPayout ? 'Enter New Bank Details' : 'Connect settlement destination'}
                                    </h3>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-semibold text-[#344054]">SELECT BANK</label>
                                            <select
                                                value={bankCode}
                                                onChange={(e) => {
                                                    setBankCode(e.target.value);
                                                    const selected = banksList.find(b => b.code === e.target.value);
                                                    setFormData({ ...formData, bank_name: selected ? selected.name : '' });
                                                    setIsBankVerified(false);
                                                    setFormData(prev => ({ ...prev, account_name: '' }));
                                                }}
                                                className="w-full h-11 px-3.5 border border-[#D0D5DD] bg-white rounded-xl text-sm text-[#101828] focus:border-[#1A7A4A] focus:ring-4 focus:ring-[#1A7A4A]/12 outline-none transition-all"
                                            >
                                                <option value="">Choose bank...</option>
                                                {banksList.map(b => (
                                                    <option key={b.code} value={b.code}>{b.name}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-xs font-semibold text-[#344054]">ACCOUNT NUMBER (10 DIGITS)</label>
                                            <input
                                                type="text"
                                                maxLength={10}
                                                value={formData.account_number}
                                                onChange={(e) => {
                                                    setFormData({ ...formData, account_number: e.target.value.replace(/\D/g, '') });
                                                    setIsBankVerified(false);
                                                    setFormData(prev => ({ ...prev, account_name: '' }));
                                                }}
                                                placeholder="e.g. 0123456789"
                                                className="w-full h-11 px-3.5 border border-[#D0D5DD] bg-white rounded-xl text-sm text-[#101828] focus:border-[#1A7A4A] focus:ring-4 focus:ring-[#1A7A4A]/12 outline-none transition-all font-mono tracking-widest"
                                            />
                                        </div>
                                    </div>

                                    {formData.account_name && (
                                        <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 flex justify-between items-center animate-in fade-in duration-300">
                                            <div className="space-y-0.5">
                                                <span className="text-[10px] font-semibold text-[#667085] tracking-wider uppercase font-sans">RESOLVED ACCOUNT NAME</span>
                                                <div className="text-sm font-bold text-slate-800 flex items-center gap-1.5 font-sans">
                                                    <CheckCircle size={14} className="text-[#1A7A4A]" />
                                                    {formData.account_name}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {!isBankVerified ? (
                                        <button
                                            type="button"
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
                                                        bank_code: bankCode
                                                    });
                                                    if (res.data && res.data.data) {
                                                        setFormData(prev => ({ ...prev, account_name: res.data.data.account_name }));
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
                                            className="w-full h-11 bg-white border border-[#D0D5DD] hover:bg-slate-50 text-[#344054] text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-xs disabled:opacity-50 cursor-pointer"
                                        >
                                            {verifyingBank ? 'Resolving NIBSS Details...' : 'Verify Bank Details'}
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={async () => {
                                                setConnectingSubaccount(true);
                                                try {
                                                    await api.post('/api/onboarding/paystack/connect', {
                                                        bank_code: bankCode,
                                                        account_number: formData.account_number,
                                                        bank_name: formData.bank_name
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
                                            className="w-full h-11 bg-[#1C774E] text-white text-sm font-bold rounded-xl hover:bg-[#15603A] transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 cursor-pointer"
                                        >
                                            {connectingSubaccount ? 'Connecting Payout Subaccount...' : (isEditingPayout ? 'Save New Payout Destination' : 'Save & Enable Split Payouts')}
                                        </button>
                                    )}

                                    {isEditingPayout && (
                                        <button
                                            type="button"
                                            onClick={() => setIsEditingPayout(false)}
                                            className="w-full h-11 bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                                        >
                                            Cancel & Keep Current Destination
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                        })()}
                    </div>
                </div>
            )}

            {/* ── AI RULES TAB ─────────────────────── */}
            {activeTab === 'ai_rules' && (
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-6">
                        <h2 className="text-xl font-bold text-dark flex items-center gap-2">
                            <Brain className="text-primary" size={24} />
                            Custom AI Instructions
                        </h2>
                        <p className="text-sm text-gray-500 -mt-3">Teach Kasi how to talk to your customers. Add your specific return policies, delivery times, or brand tone here.</p>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Business Context & Rules</label>
                            <textarea
                                name="ai_instructions"
                                value={formData.ai_instructions}
                                onChange={handleChange}
                                rows={8}
                                className="w-full px-4 py-3 rounded-xl bg-gray-50 border-transparent focus:bg-white focus:border-green-500 focus:ring-0 transition-all font-medium text-sm"
                                placeholder="E.g., 'We do not offer refunds, only exchanges. Standard delivery takes 3-5 days in Lagos for ₦3,000. Always end your messages with: Stay Beautiful!'"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Instagram Handle</label>
                            <input type="text" name="instagram_handle" value={formData.instagram_handle} onChange={handleChange}
                                className="w-full px-4 py-3 rounded-xl bg-gray-50 border-transparent focus:bg-white focus:border-green-500 focus:ring-0 transition-all font-medium text-sm"
                                placeholder="@yourstore" />
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <Button type="submit" disabled={loading}
                            className="bg-primary hover:bg-green-700 text-white px-8 py-3 rounded-xl inline-flex items-center gap-2">
                            {loading ? 'Saving...' : 'Save Changes'}
                            <Save size={20} className="ml-2" />
                        </Button>
                    </div>
                </form>
            )}

            {/* ── APPEARANCE TAB ──────────────────── */}
            {/*
            activeTab === 'appearance' && (
                <div className="space-y-6">
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-6">
                        <div>
                            <h2 className="text-xl font-bold text-dark flex items-center gap-2">
                                <Palette className="text-primary" size={24} />
                                Theme
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">Choose a theme that matches your vibe. Changes apply instantly.</p>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                            {THEMES.map((t) => (
                                <ThemeCard key={t.id} theme={t} isSelected={currentTheme === t.id} onSelect={setTheme} />
                            ))}
                        </div>
                    </div>
                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                        <p className="text-sm text-gray-500">
                            <span className="font-semibold text-dark">Pro tip:</span> Your selected theme is saved automatically and persists across sessions.
                        </p>
                    </div>
                </div>
            )
            */}

            {/* ── SECURITY & 2FA TAB ───────────────── */}
            {activeTab === 'security' && (
                <div className="space-y-6 animate-in fade-in duration-300">
                    
                    {/* Two-Factor Authentication Card */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 space-y-6">
                        <div>
                            <h2 className="text-xl font-bold text-dark dark:text-white flex items-center gap-2">
                                <ShieldCheck className="text-primary" size={24} />
                                Two-Factor Authentication (2FA)
                            </h2>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                Secure your account by requiring an authenticator code alongside your password when logging in.
                            </p>
                        </div>

                        {user?.two_factor_enabled ? (
                            <div className="space-y-4">
                                <div className="bg-[#ECFDF3] border border-[#B0D9C1] rounded-2xl p-5 flex gap-4 text-sm text-[#027A48]">
                                    <ShieldCheck size={24} className="shrink-0 mt-0.5" />
                                    <div className="space-y-1">
                                        <h4 className="font-bold text-base">Two-Factor Authentication is Active</h4>
                                        <p className="text-xs text-[#027A48]/80 leading-relaxed">
                                            Your account is currently protected by standard TOTP two-factor authentication. Each time you log in, you will be prompted to enter a 6-digit code generated by your Authenticator app.
                                        </p>
                                    </div>
                                </div>
                                <div className="flex pt-2">
                                    <button
                                        type="button"
                                        onClick={handleStartDisable2Fa}
                                        className="px-5 py-2.5 border border-red-200 hover:bg-red-50 text-red-600 rounded-xl text-sm font-bold transition-all shadow-xs cursor-pointer bg-white"
                                    >
                                        Disable 2FA
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="bg-slate-50 dark:bg-slate-900/50 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 flex gap-4 text-sm text-gray-600 dark:text-gray-300">
                                    <AlertTriangle size={24} className="shrink-0 mt-0.5 text-gray-400" />
                                    <div className="space-y-1">
                                        <h4 className="font-bold text-base text-dark dark:text-white">Two-Factor Authentication is Disabled</h4>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                                            We strongly recommend enabling 2FA to defend your business from credential stuffing or unauthorized payouts.
                                        </p>
                                    </div>
                                </div>
                                <div className="flex pt-2">
                                    <button
                                        type="button"
                                        onClick={handleStart2FaSetup}
                                        disabled={totpLoading}
                                        className="px-5 py-2.5 bg-primary text-white hover:bg-green-700 rounded-xl text-sm font-bold transition-all shadow-md shadow-green-100 cursor-pointer border-0"
                                    >
                                        {totpLoading ? 'Initializing Setup...' : 'Set up 2FA'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Change Password Card */}
                    <form onSubmit={handleChangePassword} className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 space-y-5">
                        <div>
                            <h2 className="text-xl font-bold text-dark dark:text-white">Change Account Password</h2>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Update the password used to access your Kasi admin panel.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-[#344054] dark:text-gray-300">CURRENT PASSWORD</label>
                                <input
                                    type="password"
                                    required
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full h-11 px-3.5 border border-[#D0D5DD] dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl text-sm text-[#101828] dark:text-white focus:border-[#1A7A4A] focus:ring-4 focus:ring-[#1A7A4A]/12 outline-none transition-all"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-[#344054] dark:text-gray-300">NEW PASSWORD</label>
                                <input
                                    type="password"
                                    required
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full h-11 px-3.5 border border-[#D0D5DD] dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl text-sm text-[#101828] dark:text-white focus:border-[#1A7A4A] focus:ring-4 focus:ring-[#1A7A4A]/12 outline-none transition-all"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-[#344054] dark:text-gray-300">CONFIRM NEW PASSWORD</label>
                                <input
                                    type="password"
                                    required
                                    value={confirmNewPassword}
                                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full h-11 px-3.5 border border-[#D0D5DD] dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl text-sm text-[#101828] dark:text-white focus:border-[#1A7A4A] focus:ring-4 focus:ring-[#1A7A4A]/12 outline-none transition-all"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end pt-2">
                            <Button
                                type="submit"
                                disabled={changePasswordLoading}
                                className="bg-primary hover:bg-green-700 text-white px-8 py-3 rounded-xl inline-flex items-center gap-2 font-semibold"
                            >
                                {changePasswordLoading ? 'Updating...' : 'Update Password'}
                                <Save size={20} className="ml-2" />
                            </Button>
                        </div>
                    </form>
                </div>
            )}
            
            {/* ── ACTIVITY LOGS TAB ──────────────────── */}
            {activeTab === 'activity' && (
                <ActivityLogsTable />
            )}

            {/* ── LOGISTICS, PICKUP & RIDER DISPATCH TAB ─────────────────────── */}
            {activeTab === 'logistics' && (
                <div className="space-y-6 animate-in fade-in duration-300">
                    {/* 1. Automated Bolt-Calibrated Road + Live Traffic Pricing Card */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 space-y-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-gray-100 dark:border-gray-700">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2.5">
                                    <div className="p-2 rounded-xl bg-[#1C774E]/10 text-[#1C774E]">
                                        <Truck size={22} />
                                    </div>
                                    Automated Delivery & Store Pickup
                                </h2>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                    Kasi prices deliveries automatically using live Google road distance and real-time traffic — whether the buyer shares a WhatsApp GPS pin or types their street address.
                                </p>
                            </div>
                            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-[#1C774E] dark:text-[#DBF361] shrink-0">
                                <span className="w-2 h-2 rounded-full bg-[#1C774E]" />
                                Bolt-Calibrated Engine Active
                            </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="bg-gray-50/80 dark:bg-gray-700/30 p-4 rounded-xl border border-gray-200/80 dark:border-gray-700">
                                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1">
                                    Primary City / State
                                </label>
                                <p className="text-[11px] text-gray-500 dark:text-gray-400 mb-3">
                                    Used to accurately match street & landmark names when buyers type their address instead of dropping a pin.
                                </p>
                                <input
                                    type="text"
                                    value={deliveryCity}
                                    onChange={(e) => setDeliveryCity(e.target.value)}
                                    placeholder="e.g. Lagos, Abuja, Port Harcourt, Ibadan"
                                    className="w-full px-3.5 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-semibold text-gray-900 dark:text-white focus:border-[#1C774E] outline-none"
                                />
                            </div>

                            <div className="bg-gray-50/80 dark:bg-gray-700/30 p-4 rounded-xl border border-gray-200/80 dark:border-gray-700">
                                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1">
                                    Max Automatic Delivery Radius
                                </label>
                                <p className="text-[11px] text-gray-500 dark:text-gray-400 mb-3">
                                    Orders beyond this road distance are flagged for your manual review or offered Store Pickup.
                                </p>
                                <div className="relative">
                                    <input
                                        type="number"
                                        value={deliveryMaxRadiusKm}
                                        onChange={(e) => setDeliveryMaxRadiusKm(e.target.value)}
                                        placeholder="25"
                                        className="w-full pl-3.5 pr-10 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-bold text-gray-900 dark:text-white focus:border-[#1C774E] outline-none"
                                        min="1"
                                    />
                                    <span className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 text-xs font-bold">km</span>
                                </div>
                            </div>
                        </div>

                        {/* Store Location & Pickup Contact */}
                        <div className="p-5 rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/40 dark:bg-gray-900/30 space-y-5">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div>
                                    <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                        <MapPin size={16} className="text-[#1C774E]" />
                                        Store Origin & Pickup Contact Details
                                    </h3>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                        Origin point for delivery pricing AND shared with customers when they choose Store Pickup.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleDetectLocation}
                                    disabled={detectingLocation}
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 text-xs font-bold rounded-xl border border-gray-300 dark:border-gray-600 shadow-xs transition-all shrink-0 cursor-pointer"
                                >
                                    <MapPin size={14} className="text-[#1C774E]" />
                                    {detectingLocation ? 'Detecting GPS...' : 'Pin My Current Store GPS'}
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                                        Physical Store Address
                                    </label>
                                    <input
                                        type="text"
                                        name="address"
                                        value={formData.address}
                                        onChange={handleChange}
                                        placeholder="e.g. Shop 14, Banex Plaza, Wuse 2, Abuja"
                                        className="w-full px-3.5 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-xs font-medium text-gray-900 dark:text-white outline-none focus:border-[#1C774E]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                                        Store Google Maps Link
                                    </label>
                                    <input
                                        type="text"
                                        name="store_google_maps_link"
                                        value={formData.store_google_maps_link}
                                        onChange={handleChange}
                                        placeholder="e.g. https://maps.google.com/?q=9.0765,7.3986"
                                        className="w-full px-3.5 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-xs font-medium text-gray-900 dark:text-white outline-none focus:border-[#1C774E]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                                        Store Latitude
                                    </label>
                                    <input
                                        type="number"
                                        step="0.000001"
                                        value={storeLatitude}
                                        onChange={(e) => setStoreLatitude(e.target.value)}
                                        placeholder="e.g. 6.4281"
                                        className="w-full px-3.5 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-xs font-mono font-semibold text-gray-900 dark:text-white outline-none focus:border-[#1C774E]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                                        Store Longitude
                                    </label>
                                    <input
                                        type="number"
                                        step="0.000001"
                                        value={storeLongitude}
                                        onChange={(e) => setStoreLongitude(e.target.value)}
                                        placeholder="e.g. 3.4219"
                                        className="w-full px-3.5 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-xs font-mono font-semibold text-gray-900 dark:text-white outline-none focus:border-[#1C774E]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                                        Pickup Contact Person Name
                                    </label>
                                    <input
                                        type="text"
                                        value={pickupContactName}
                                        onChange={(e) => setPickupContactName(e.target.value)}
                                        placeholder="e.g. Chidinma (Store Attendant)"
                                        className="w-full px-3.5 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-xs font-medium text-gray-900 dark:text-white outline-none focus:border-[#1C774E]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                                        Pickup Contact Phone Number
                                    </label>
                                    <input
                                        type="tel"
                                        name="general_enquiry_phone"
                                        value={formData.general_enquiry_phone}
                                        onChange={handleChange}
                                        placeholder="e.g. 0803 123 4567"
                                        className="w-full px-3.5 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-xs font-medium text-gray-900 dark:text-white outline-none focus:border-[#1C774E]"
                                    />
                                </div>
                            </div>

                            {storeLatitude && storeLongitude && (
                                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-800 flex items-center justify-between gap-3 text-xs">
                                    <div className="flex items-center gap-2 text-[#1C774E] dark:text-emerald-300 font-semibold">
                                        <CheckCircle size={15} />
                                        <span>Store GPS active ({storeLatitude}, {storeLongitude})</span>
                                    </div>
                                    <a
                                        href={`https://maps.google.com/?q=${storeLatitude},${storeLongitude}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="underline text-[#1C774E] dark:text-[#DBF361] inline-flex items-center gap-1 font-bold"
                                    >
                                        Open on Google Maps <ExternalLink size={12} />
                                    </a>
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end">
                            <button
                                onClick={handleSaveLogistics}
                                disabled={loading}
                                className="px-7 py-3 bg-[#1C774E] hover:bg-[#15603A] text-white text-xs font-bold rounded-xl shadow-xs transition-all inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                            >
                                <Save size={16} />
                                {loading ? 'Saving...' : 'Save Store & Pickup Settings'}
                            </button>
                        </div>
                    </div>

                    {/* 2. Delivery Riders Roster & Automated vs Manual Dispatch Toggle */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 space-y-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-gray-100 dark:border-gray-700">
                            <div>
                                <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2.5">
                                    <div className="p-2 rounded-xl bg-[#1C774E]/10 text-[#1C774E]">
                                        <Bike size={20} />
                                    </div>
                                    Delivery Riders & Dispatch Automation
                                </h2>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                    Choose whether Kasi dispatches your default rider on WhatsApp automatically when an order is paid, or waits for you to assign manually in Fulfilment.
                                </p>
                            </div>
                        </div>

                        {/* Dispatch Mode Selector Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <button
                                type="button"
                                onClick={() => handleToggleAutoDispatch(true)}
                                className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                                    autoDispatchRiders
                                        ? 'border-[#1C774E] bg-[#1C774E]/5 dark:bg-[#1C774E]/15'
                                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                                }`}
                            >
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-sm font-bold text-gray-900 dark:text-white">Automated WhatsApp Dispatch</span>
                                    {autoDispatchRiders && <CheckCircle size={18} className="text-[#1C774E]" />}
                                </div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                                    As soon as a delivery order is paid, Kasi WhatsApps your default rider the store pickup pin, items, customer phone, and drop-off map pin.
                                </p>
                            </button>

                            <button
                                type="button"
                                onClick={() => handleToggleAutoDispatch(false)}
                                className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                                    !autoDispatchRiders
                                        ? 'border-[#1C774E] bg-[#1C774E]/5 dark:bg-[#1C774E]/15'
                                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                                }`}
                            >
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-sm font-bold text-gray-900 dark:text-white">Manual Assignment per Order</span>
                                    {!autoDispatchRiders && <CheckCircle size={18} className="text-[#1C774E]" />}
                                </div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                                    You pack the order first, then pick a saved rider (or type a new rider) in Fulfilment when ready to send.
                                </p>
                            </button>
                        </div>

                        {/* Add Rider Form */}
                        <form onSubmit={handleAddRider} className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
                            <input
                                type="text"
                                placeholder="Rider name (e.g. Musa)"
                                value={newRiderName}
                                onChange={(e) => setNewRiderName(e.target.value)}
                                className="px-3.5 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-medium text-gray-900 dark:text-white outline-none focus:border-[#1C774E]"
                            />
                            <input
                                type="tel"
                                placeholder="WhatsApp phone (e.g. 0803...)"
                                value={newRiderPhone}
                                onChange={(e) => setNewRiderPhone(e.target.value)}
                                className="px-3.5 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-medium text-gray-900 dark:text-white outline-none focus:border-[#1C774E]"
                            />
                            <select
                                value={newRiderVehicle}
                                onChange={(e) => setNewRiderVehicle(e.target.value)}
                                className="px-3.5 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-medium text-gray-900 dark:text-white outline-none focus:border-[#1C774E]"
                            >
                                <option value="Motorbike">Motorbike</option>
                                <option value="Car / Van">Car / Van</option>
                                <option value="Bicycle">Bicycle</option>
                            </select>
                            <button
                                type="submit"
                                disabled={riderSaving}
                                className="px-4 py-2.5 bg-gray-900 hover:bg-black dark:bg-white dark:text-gray-900 text-white rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                            >
                                <Plus size={14} />
                                {riderSaving ? 'Adding...' : 'Add Rider'}
                            </button>
                        </form>

                        {/* Saved Riders List */}
                        {ridersList.length === 0 ? (
                            <div className="p-6 rounded-2xl border border-dashed border-gray-200 dark:border-gray-700 text-center text-xs text-gray-500">
                                No delivery riders saved yet. Add your go-to dispatch riders above for automated or 1-click assignment.
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-100 dark:divide-gray-700 border border-gray-100 dark:border-gray-700 rounded-2xl overflow-hidden">
                                {ridersList.map((r) => (
                                    <div key={r.id} className="p-3.5 flex items-center justify-between gap-3 bg-white dark:bg-gray-800">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-xl bg-[#1C774E]/10 text-[#1C774E] flex items-center justify-center">
                                                <Bike size={16} />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-bold text-gray-900 dark:text-white">{r.name}</span>
                                                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 font-semibold">
                                                        {r.vehicle_type}
                                                    </span>
                                                    {r.is_default && (
                                                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-[#1C774E] dark:text-[#DBF361] font-bold border border-emerald-200/70">
                                                            Default Auto-Rider
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-[11px] font-mono text-gray-500 mt-0.5">{r.phone}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {!r.is_default && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleSetDefaultRider(r.id)}
                                                    className="px-2.5 py-1.5 text-[11px] font-semibold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                                                >
                                                    <Star size={12} /> Set default
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteRider(r.id)}
                                                className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg cursor-pointer"
                                                title="Remove rider"
                                            >
                                                <Trash size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ── BILLING & SUBSCRIPTIONS TAB ─────────────────────── */}
            {activeTab === 'billing' && (
                <div className="space-y-6 animate-in fade-in duration-300">
                    {/* Active Plan Banner */}
                    <div className="bg-[#0F1F0F] rounded-3xl p-7 sm:p-8 text-white border border-[#1E3326] select-none">
                        
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                            <div className="space-y-2.5">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-[10px] font-bold tracking-wider text-[#DBF361] uppercase bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 rounded-full">
                                        Current Subscription Status
                                    </span>
                                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full capitalize ${
                                        billingDetails?.subscription_status === 'active'
                                            ? 'bg-emerald-400/20 text-emerald-300 border border-emerald-400/30'
                                            : 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                                    }`}>
                                        {billingDetails?.subscription_status || 'trialing'}
                                    </span>
                                </div>
                                <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight capitalize text-white">
                                    {billingDetails?.subscription_tier === 'free_trial' ? '7-Day Free Trial' : `${billingDetails?.subscription_tier || 'starter'} Plan`}
                                </h2>
                                <p className="text-emerald-100/70 text-xs sm:text-sm max-w-xl leading-relaxed">
                                    {billingDetails?.subscription_status === 'trialing' ? (
                                        <>Your free trial has <strong className="text-white font-bold">{billingDetails?.days_remaining || 0} days</strong> remaining. Upgrade below to keep your automated sales engine running without interruption.</>
                                    ) : billingDetails?.subscription_status === 'active' ? (
                                        <>Renews on <strong className="text-white font-bold">{billingDetails?.subscription_expires_at ? new Date(billingDetails.subscription_expires_at).toLocaleDateString() : 'N/A'}</strong>. Automatically managed and protected via Paystack.</>
                                    ) : billingDetails?.subscription_status === 'cancelled' ? (
                                        <>Your plan is cancelled but remains active until <strong className="text-white font-bold">{billingDetails?.subscription_expires_at ? new Date(billingDetails.subscription_expires_at).toLocaleDateString() : 'N/A'}</strong>.</>
                                    ) : (
                                        <>No active subscription. Upgrade to a premium plan below to keep closing sales across channels.</>
                                    )}
                                </p>
                            </div>
                            
                            {billingDetails?.subscription_status === 'active' && (
                                <button
                                    onClick={handleCancelSubscription}
                                    disabled={loading}
                                    className="px-4 py-2.5 border border-white/20 hover:border-red-400/60 hover:bg-red-500/10 text-white/80 hover:text-red-300 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer shadow-sm"
                                >
                                    Cancel Subscription
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Subscription Plans Selection Card Grid */}
                    <div className="space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                                <h3 className="text-base font-bold text-gray-900 dark:text-white">
                                    Available Plans ({billingDetails?.subscription_type === 'service' ? 'Service Kasi' : 'Product Kasi'})
                                </h3>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Upgrade to unlock advanced conversational AI capabilities</p>
                            </div>
                            <span className="text-xs text-gray-400 dark:text-gray-500 font-semibold shrink-0">Monthly auto-renew billing via Paystack</span>
                        </div>

                        {/* Automated Billing Disclaimer Banner */}
                        <div className="bg-amber-50/80 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/50 rounded-2xl p-4.5 flex gap-3.5 text-xs text-amber-900 dark:text-amber-200 leading-relaxed shadow-2xs">
                            <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                                <AlertTriangle size={16} />
                            </div>
                            <div>
                                <span className="font-bold text-xs block mb-0.5 text-amber-950 dark:text-amber-100">
                                    Recurring Auto-Debit Notice
                                </span>
                                <span>
                                    Selecting a plan below activates a secure <strong>automated monthly subscription</strong> via Paystack. Your card will be charged automatically every 30 days. You have full self-service control and can cancel this auto-renewal at any time instantly.
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                            {[
                                {
                                    id: 'starter',
                                    name: 'Starter',
                                    price: billingDetails?.subscription_type === 'service' ? '₦15,000' : '₦18,000',
                                    features: billingDetails?.subscription_type === 'service' ? [
                                        'AI booking agent on WhatsApp',
                                        '1 Active Booking Schedule/Calendar',
                                        'Appointment booking directly in DM',
                                        'Paystack subaccount integration',
                                        'Basic analytics & dashboard summary'
                                    ] : [
                                        'AI sales agent on WhatsApp',
                                        'Unlimited catalog with voice pitch',
                                        'Automatic inventory tracking',
                                        'Paystack subaccount integration',
                                        'Basic analytics & dashboard summary'
                                    ]
                                },
                                {
                                    id: 'growth',
                                    name: 'Growth',
                                    price: billingDetails?.subscription_type === 'service' ? '₦24,000' : '₦29,000',
                                    badge: 'RECOMMENDED',
                                    isPopular: true,
                                    features: billingDetails?.subscription_type === 'service' ? [
                                        'Everything in Starter',
                                        'Connect all DMs (WhatsApp, IG, Messenger)',
                                        'Google Calendar two-way sync',
                                        'Automated booking reminders',
                                        'Broadcast marketing campaigns'
                                    ] : [
                                        'Everything in Starter',
                                        'Connect all DMs (WhatsApp, IG, Messenger)',
                                        'Full margin & deal value analytics',
                                        'Voice pitch audio generation',
                                        'Broadcast marketing campaigns'
                                    ]
                                },
                                {
                                    id: 'premium',
                                    name: 'Premium',
                                    price: billingDetails?.subscription_type === 'service' ? '₦32,000' : '₦40,000',
                                    features: billingDetails?.subscription_type === 'service' ? [
                                        'Everything in Growth',
                                        'Full client interaction database',
                                        'Proactive lead re-engagement in DM',
                                        'Social comments auto-outreach',
                                        '24/7 dedicated hosting & priority support'
                                    ] : [
                                        'Everything in Growth',
                                        'Full customer interaction database',
                                        'Proactive lead re-engagement in DM',
                                        'Social comments auto-outreach',
                                        '24/7 dedicated hosting & priority support'
                                    ]
                                }
                            ].map((plan) => {
                                const isCurrent = billingDetails?.subscription_tier === plan.id;
                                return (
                                    <div
                                        key={plan.id}
                                        className={`rounded-3xl p-6 sm:p-7 flex flex-col justify-between text-left transition-all duration-300 relative border ${
                                            isCurrent
                                                ? 'bg-white dark:bg-gray-800 border-[#1C774E] ring-2 ring-[#1C774E]/30 shadow-md'
                                                : plan.isPopular
                                                    ? 'bg-emerald-50/20 dark:bg-emerald-950/20 border-[#1C774E] ring-1 ring-[#1C774E]/40 shadow-sm'
                                                    : 'bg-white dark:bg-gray-800 border-gray-200/80 dark:border-gray-700/80 hover:border-gray-300 dark:hover:border-gray-600 shadow-xs'
                                        }`}
                                    >
                                        {plan.badge && (
                                            <span className="absolute top-0 right-7 -translate-y-1/2 bg-[#1C774E] text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider shadow-xs">
                                                {plan.badge}
                                            </span>
                                        )}

                                        <div className="space-y-4">
                                            <div>
                                                <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider block">{plan.name}</span>
                                                <div className="flex items-baseline mt-1">
                                                    <span className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">{plan.price}</span>
                                                    <span className="text-xs text-gray-400 dark:text-gray-500 ml-1.5 font-semibold">/ month</span>
                                                </div>
                                            </div>

                                            {isCurrent ? (
                                                <div className="w-full py-2.5 bg-emerald-50 dark:bg-emerald-950/40 text-[#1C774E] dark:text-[#DBF361] font-bold text-xs rounded-xl border border-emerald-200/60 dark:border-emerald-800/60 text-center select-none shadow-2xs">
                                                    Current Active Plan
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={() => handleInitializeSubscription(plan.id)}
                                                    disabled={loading}
                                                    className={`w-full py-2.5 font-bold text-xs rounded-xl transition-all shadow-xs cursor-pointer ${
                                                        plan.isPopular
                                                            ? 'bg-[#1C774E] hover:bg-[#15603A] text-white shadow-emerald-700/20'
                                                            : 'bg-gray-900 hover:bg-black text-white dark:bg-white dark:text-gray-900 dark:hover:bg-gray-100'
                                                    }`}
                                                >
                                                    Upgrade to {plan.name}
                                                </button>
                                            )}

                                            <hr className="border-t border-gray-100 dark:border-gray-700/60" />

                                            <ul className="space-y-2.5">
                                                {plan.features.map((f, idx) => (
                                                    <li key={idx} className="flex gap-2 items-start text-xs text-gray-600 dark:text-gray-300 leading-normal">
                                                        <Check size={14} className="text-[#1C774E] dark:text-[#DBF361] shrink-0 mt-0.5" strokeWidth={2.5} />
                                                        <span>{f}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Ledger Entries Audit Logs */}
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
                        <div>
                            <h3 className="text-base font-bold text-gray-800">Billing History & Audit Ledger</h3>
                            <p className="text-xs text-gray-400 mt-0.5">Every transaction is recorded transparently on our system immutable database.</p>
                        </div>

                        {billingDetails?.ledger_entries && billingDetails.ledger_entries.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-gray-100 text-gray-400 text-xs font-semibold uppercase tracking-wider">
                                            <th className="py-3 px-1">Date</th>
                                            <th className="py-3 px-1">Description</th>
                                            <th className="py-3 px-1">Amount</th>
                                            <th className="py-3 px-1">Reference ID</th>
                                            <th className="py-3 px-1 text-right">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {billingDetails.ledger_entries.map((entry) => (
                                            <tr key={entry.id} className="text-xs text-gray-600 hover:bg-gray-50/50">
                                                <td className="py-3 px-1 font-medium">{new Date(entry.created_at).toLocaleDateString()}</td>
                                                <td className="py-3 px-1">{entry.description}</td>
                                                <td className="py-3 px-1 font-bold text-gray-800">
                                                    {entry.currency === 'NGN' ? '₦' : entry.currency}{entry.amount.toLocaleString()}
                                                </td>
                                                <td className="py-3 px-1 font-mono">{entry.reference_id}</td>
                                                <td className="py-3 px-1 text-right">
                                                    <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-50 text-green-700 capitalize">
                                                        {entry.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="text-center py-8 text-gray-400 text-xs bg-gray-50/50 rounded-xl border border-dashed border-gray-200 select-none">
                                No billing records found.
                            </div>
                        )}
                    </div>
                </div>
            )}

            {activeTab === 'support' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                    <SupportTab />
                </div>
            )}
            </div>
        </div>
    );
};

export default Settings;
