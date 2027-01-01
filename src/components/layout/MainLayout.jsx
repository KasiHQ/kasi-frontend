import React, { useState, useEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Offcanvas from '../common/Offcanvas';
import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import ImpersonationBanner from './ImpersonationBanner';
import BroadcastBanner from './BroadcastBanner';
import GlobalSearch from './GlobalSearch';
import { useLayout } from '../../context/LayoutContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  Bell,
  X,
  CurrencyDollar as DollarSign,
  CalendarBlank as Calendar,
  Warning as AlertTriangle,
  Truck,
  SignOut as LogOut,
  Lightning as Zap,
  Wallet,
  Palette,
} from '@phosphor-icons/react';
import { PiSidebarSimple } from 'react-icons/pi';
import api from '../../api/axios';
import { getAvatarFirstLetter } from '../../utils/formatters';

const MainLayout = ({ children }) => {
  const [sidebarWidth, setSidebarWidth] = useState(230);
  const { sidebarCollapsed, toggleSidebar } = useLayout();
  const { user, loading: authLoading, fetchUser, logout } = useAuth();
  const { setAppShellActive } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  // Activate scoped app-shell tokens only while mounted inside the signed-in app shell
  useEffect(() => {
    setAppShellActive?.(true);
    return () => {
      setAppShellActive?.(false);
    };
  }, [setAppShellActive]);

  // Profile Menu Dropdown State
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Legacy Rider Migration States
  const [showRiderMigrator, setShowRiderMigrator] = useState(false);
  const [legacyRiders, setLegacyRiders] = useState([]);

  useEffect(() => {
    if (user?.logistics_phone) {
      const trimmed = user.logistics_phone.trim();
      if (trimmed && !trimmed.startsWith('[')) {
        const phones = trimmed
          .split(',')
          .map((p) => p.trim())
          .filter(Boolean);
        if (phones.length > 0) {
          setLegacyRiders(phones.map((phone) => ({ name: '', phone })));
          setShowRiderMigrator(true);
        }
      }
    }
  }, [user]);

  const handleMigrateRiders = async (e) => {
    e.preventDefault();
    if (legacyRiders.some((r) => !r.name.trim())) {
      alert('Please enter names for all riders.');
      return;
    }
    try {
      const ridersJSON = JSON.stringify(
        legacyRiders.map((r) => ({ name: r.name.trim(), phone: r.phone }))
      );
      await api.patch('/api/auth/profile', { logistics_phone: ridersJSON });
      await fetchUser();
      setShowRiderMigrator(false);
    } catch (err) {
      console.error('Failed to migrate legacy riders:', err);
      alert('Failed to save riders. Please try again.');
    }
  };

  // Notification States (single unified poller for bell drawer + desktop alerts)
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationTab, setNotificationTab] = useState('all');
  const notifiedIdsRef = useRef(new Set());
  const initialNotiSeededRef = useRef(false);

  const filteredNotifications = notifications.filter((noti) => {
    if (notificationTab === 'all') return true;
    if (notificationTab === 'unread') return !noti.is_read;
    if (notificationTab === 'attention') return noti.type === 'attention_needed';
    if (notificationTab === 'paid') return noti.type === 'invoice_paid';
    return true;
  });

  useEffect(() => {
    if (authLoading || !user) return;

    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }

    let cancelled = false;

    const syncNotifications = async () => {
      if (cancelled || document.visibilityState === 'hidden') return;
      try {
        const response = await api.get('/api/notifications');
        if (cancelled) return;
        const data = response.data?.data || [];
        setNotifications(data);
        setUnreadCount(data.filter((n) => !n.is_read).length);

        data.forEach((noti) => {
          if (!noti.is_read && !notifiedIdsRef.current.has(noti.id)) {
            if (
              initialNotiSeededRef.current &&
              'Notification' in window &&
              Notification.permission === 'granted'
            ) {
              try {
                new Notification(noti.title, {
                  body: noti.message,
                  icon: '/kasi.png',
                  tag: `noti-${noti.id}`,
                });
              } catch {
                // ignore desktop notification restrictions
              }
            }
            notifiedIdsRef.current.add(noti.id);
          }
        });
        initialNotiSeededRef.current = true;
      } catch (err) {
        if (err?.response?.status !== 401) {
          console.error('Failed to fetch notifications:', err);
        }
      }
    };

    syncNotifications();
    const interval = setInterval(syncNotifications, 30000);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncNotifications();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelled = true;
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [authLoading, user]);

  const cleanNotificationTitle = (title) =>
    (title || '').replace(/^[\u26A0\uFE0F\u{1F300}-\u{1FAFF}\s]+/u, '').trim() || 'Notification';

  const handleNotificationClick = async (noti) => {
    try {
      await api.patch(`/api/notifications/${noti.id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === noti.id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));

      if (noti.type === 'invoice_paid' || (noti.link && noti.link.startsWith('/invoices'))) {
        navigate('/payments');
      } else if (noti.link) {
        navigate(noti.link);
      }
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
    setShowNotifications(false);
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.post('/api/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  const formatTimeAgo = (dateStr) => {
    try {
      const now = new Date();
      const date = new Date(dateStr);
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);

      if (diffMins < 1) return 'just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;

      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch {
      return '';
    }
  };

  // PWA Installation Trigger States
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstallable, setIsInstallable] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    if (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    ) {
      setIsInstallable(false);
    }

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsInstallable(false);
    };

    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setIsInstallable(false);
  };

  const isDashboard = location.pathname === '/dashboard' || location.pathname === '/';

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.startsWith('/kasisalienceadministration/blog')) return 'Admin · Blog';
    if (path.startsWith('/kasisalienceadministration/users')) return 'Admin · Users';
    if (path.startsWith('/kasisalienceadministration/invoices')) return 'Admin · Invoices';
    if (path.startsWith('/kasisalienceadministration/transactions')) return 'Admin · Transactions';
    if (path.startsWith('/kasisalienceadministration/waitlist')) return 'Admin · Waitlist';
    if (path.startsWith('/kasisalienceadministration/audit-logs')) return 'Admin · Audit Logs';
    if (path.startsWith('/kasisalienceadministration/broadcasts')) return 'Admin · Broadcasts';
    if (path.startsWith('/kasisalienceadministration/staff')) return 'Admin · Staff';
    if (path.startsWith('/kasisalienceadministration')) return 'Admin Command Center';
    if (path.startsWith('/chats')) return 'Chats';
    if (path.startsWith('/products')) return 'Store';
    if (path.startsWith('/fulfilment')) return 'Fulfilment';
    if (path.startsWith('/logistics')) return 'Logistics';
    if (path.startsWith('/customers') || path.startsWith('/clients')) return 'Customers';
    if (path.startsWith('/analytics')) return 'Analytics';
    if (path.startsWith('/market')) return 'Marketplace';
    if (path.startsWith('/settings')) return 'Settings';
    if (path.startsWith('/invoices')) return 'Invoices';
    if (path.startsWith('/payments')) return 'Finance Audit';
    if (path.startsWith('/sales')) return 'Sales Notebook';
    if (path.startsWith('/bookings') || path.startsWith('/services/bookings')) return 'Bookings';
    if (path.startsWith('/services')) return 'Services';
    if (path.startsWith('/billing')) return 'Billing';
    if (path.startsWith('/help')) return 'Help & Support';
    return '';
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] kasi-app text-[var(--text)] flex flex-col w-full overflow-x-hidden">
      <ImpersonationBanner />
      <BroadcastBanner />
      <div className="flex flex-1 min-w-0">
        <Sidebar onWidthChange={setSidebarWidth} />

        <div className="flex-1 flex flex-col min-w-0 min-h-screen main-content-area">
          <style>{`@media(min-width:768px){.main-content-area{margin-left:${sidebarWidth}px !important;transition:margin-left 0.25s ease}}`}</style>

          {isInstallable && (
            <div className="bg-[var(--accent)] border-b border-[var(--on-accent)]/15 py-2.5 px-4 md:px-10 flex items-center justify-between text-xs font-semibold text-[var(--on-accent)] select-none shrink-0">
              <div className="flex items-center gap-2">
                <span>Install Kasi on your device for real-time notifications and faster access!</span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleInstallClick}
                  className="px-3.5 py-1.5 bg-[#0B0F0C] text-white hover:bg-[#1E241F] rounded-full transition-colors font-semibold text-[11px] cursor-pointer"
                >
                  Install App
                </button>
                <button
                  onClick={() => setIsInstallable(false)}
                  className="text-[var(--on-accent)]/60 hover:text-[var(--on-accent)] cursor-pointer shrink-0 p-1 rounded-full hover:bg-black/5 transition-colors"
                  title="Dismiss"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          )}

          {/* Top Bar */}
          <header className="h-16 bg-[var(--sidebar)]/92 backdrop-blur-md border-b border-[var(--border)] px-4 md:px-8 flex items-center justify-between sticky top-0 z-40 shrink-0">
            <div className="flex items-center gap-3">
              {sidebarCollapsed && (
                <button
                  onClick={toggleSidebar}
                  className="hidden md:flex p-2 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] rounded-lg transition-colors cursor-pointer border border-[var(--border)]"
                  title="Open sidebar"
                >
                  <PiSidebarSimple size={18} />
                </button>
              )}

              {isDashboard ? (
                <div className={sidebarCollapsed ? 'flex items-center gap-2' : 'flex md:hidden items-center gap-2'}>
                  <img src="/kasi.png" alt="Kasi" className="h-6 md:h-7 w-auto object-contain select-none" />
                </div>
              ) : (
                <span className="font-display text-[15px] font-semibold text-[var(--text)] tracking-[-0.02em]">
                  {getPageTitle()}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              <div className="relative hidden sm:block w-[240px]">
                <GlobalSearch />
              </div>

              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)] transition-colors shrink-0 relative cursor-pointer border border-[var(--border)] bg-[var(--card)]"
                >
                  <Bell size={17} />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[var(--primary)] ring-2 ring-[var(--card)] animate-pulse" />
                  )}
                </button>
              </div>

              <div className="relative" ref={profileMenuRef}>
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="w-9 h-9 rounded-full bg-[var(--avatar-ink-bg)] text-[var(--avatar-ink-text)] border border-[var(--border)] hover:ring-2 hover:ring-[var(--primary)]/30 flex items-center justify-center font-bold text-xs shrink-0 select-none cursor-pointer transition-all"
                >
                  {getAvatarFirstLetter(user?.business_name || user?.email, 'U')}
                </button>

                {showProfileMenu && (
                  <div className="absolute right-0 mt-2 w-60 bg-[var(--card)] rounded-xl shadow-[0_12px_32px_rgba(11,15,12,0.14)] border border-[var(--border)] py-1.5 z-50 animate-in fade-in zoom-in-95 origin-top-right select-none">
                    <div className="px-3.5 py-2.5 flex items-center gap-2.5 border-b border-[var(--border)] mb-1">
                      <div className="w-8 h-8 rounded-full bg-[var(--primary)] text-[var(--on-primary)] flex items-center justify-center font-bold text-xs shrink-0">
                        {getAvatarFirstLetter(user?.business_name || user?.email, 'U')}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[var(--text)] truncate">
                          {user?.business_name || 'My Business'}
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)] truncate">
                          {user?.email}
                        </p>
                      </div>
                    </div>

                    <div className="px-1.5 space-y-0.5">
                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          navigate('/settings?tab=integrations');
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-muted)] rounded-lg transition-colors cursor-pointer text-left"
                      >
                        <Zap size={15} className="text-[var(--text-muted)] shrink-0" />
                        <span>Integrations</span>
                      </button>

                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          navigate('/settings?tab=logistics');
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-muted)] rounded-lg transition-colors cursor-pointer text-left"
                      >
                        <Truck size={15} className="text-[var(--text-muted)] shrink-0" />
                        <span>Store &amp; logistics</span>
                      </button>

                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          navigate('/settings?tab=payment');
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-muted)] rounded-lg transition-colors cursor-pointer text-left"
                      >
                        <Wallet size={15} className="text-[var(--text-muted)] shrink-0" />
                        <span>Settlement &amp; payouts</span>
                      </button>

                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          navigate('/settings?tab=appearance');
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-muted)] rounded-lg transition-colors cursor-pointer text-left"
                      >
                        <Palette size={15} className="text-[var(--text-muted)] shrink-0" />
                        <span>Appearance</span>
                      </button>
                    </div>

                    <div className="my-1 border-t border-[var(--border)]" />

                    <div className="px-1.5">
                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs font-medium text-[#DC2626] hover:bg-[var(--badge-danger-bg)] rounded-lg transition-colors cursor-pointer text-left"
                      >
                        <LogOut size={15} className="shrink-0 text-[#DC2626]" />
                        <span>Log out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>

          <main className="flex-1 min-w-0 p-6 md:p-8 pb-20 md:pb-8">
            <div className="max-w-7xl mx-auto">{children || <Outlet />}</div>
          </main>
        </div>
        <BottomNav />
      </div>

      {/* Notifications Off-Canvas Panel */}
      <Offcanvas
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
        maxWidthClass="max-w-[430px]"
      >
        <div className="px-5 py-4 border-b border-[var(--border)] select-none shrink-0">
          <div className="flex items-center justify-between gap-3">
            <h2 className="min-w-0 font-display text-base font-semibold text-[var(--text)] flex items-center gap-2 tracking-[-0.02em]">
              <span className="truncate">Notifications</span>
              {unreadCount > 0 && (
                <span className="bg-[var(--accent)] text-[var(--on-accent)] text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 border border-[var(--accent-border)]">
                  {unreadCount}
                </span>
              )}
            </h2>
            <div className="flex items-center gap-2 shrink-0">
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllAsRead}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold text-[var(--primary)] hover:bg-[var(--surface-muted)] whitespace-nowrap transition-colors cursor-pointer"
                >
                  Mark all read
                </button>
              )}
              <button
                onClick={() => setShowNotifications(false)}
                className="w-8 h-8 hover:bg-[var(--surface-muted)] rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Stay updated with customer activity and system alerts
          </p>
        </div>

        <div className="px-5 py-2.5 border-b border-[var(--border)] bg-[var(--surface-subtle)] flex gap-1.5 overflow-x-auto select-none no-scrollbar shrink-0">
          {[
            { id: 'all', label: 'All' },
            { id: 'unread', label: 'Unread', count: unreadCount },
            {
              id: 'attention',
              label: 'Attention',
              count: notifications.filter((n) => !n.is_read && n.type === 'attention_needed').length,
            },
            {
              id: 'paid',
              label: 'Invoice Paid',
              count: notifications.filter((n) => !n.is_read && n.type === 'invoice_paid').length,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setNotificationTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                notificationTab === tab.id
                  ? 'bg-[var(--nav-active-bg)] text-[var(--nav-active-text)] border border-[var(--nav-active-border)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)]'
              }`}
            >
              <span className="flex items-center gap-1.5">
                {tab.label}
                {tab.count > 0 && (
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                      notificationTab === tab.id
                        ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                        : 'bg-[var(--primary-soft)] text-[var(--primary)]'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </span>
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[var(--border)] custom-scrollbar">
          {filteredNotifications.length === 0 ? (
            <div className="py-20 px-6 text-center text-[var(--text-muted)] flex flex-col items-center justify-center space-y-2 select-none">
              <Bell size={22} className="text-[var(--text-muted)] opacity-60" />
              <div>
                <p className="text-sm font-semibold text-[var(--text)]">No notifications found</p>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  {notificationTab === 'unread'
                    ? 'You have read all notifications.'
                    : notificationTab === 'attention'
                      ? 'No alerts requiring attention.'
                      : notificationTab === 'paid'
                        ? 'No invoice payment events.'
                        : 'Check back later for client activity.'}
                </p>
              </div>
            </div>
          ) : (
            filteredNotifications.map((noti, idx) => {
              const Icon =
                noti.type === 'invoice_paid'
                  ? DollarSign
                  : noti.type === 'booking_created'
                    ? Calendar
                    : noti.type === 'attention_needed'
                      ? AlertTriangle
                      : Bell;
              const bgClass =
                noti.type === 'invoice_paid'
                  ? 'bg-[var(--badge-success-bg)] text-[var(--badge-success-text)]'
                  : noti.type === 'booking_created'
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)]'
                    : noti.type === 'attention_needed'
                      ? 'bg-[var(--badge-warning-bg)] text-[var(--badge-warning-text)]'
                      : 'bg-[var(--surface-muted)] text-[var(--text-muted)]';
              return (
                <motion.div
                  key={noti.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, delay: Math.min(idx * 0.03, 0.2), ease: 'easeOut' }}
                  onClick={() => handleNotificationClick(noti)}
                  className={`px-5 py-3.5 hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer flex gap-3 ${
                    !noti.is_read ? 'bg-[var(--surface-subtle)]/70' : ''
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg ${bgClass} flex items-center justify-center shrink-0`}>
                    <Icon size={15} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={`text-xs leading-normal ${
                          !noti.is_read ? 'font-bold text-[var(--text)]' : 'font-semibold text-[var(--text)]'
                        }`}
                      >
                        {cleanNotificationTitle(noti.title)}
                      </p>
                      {!noti.is_read && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] shrink-0 mt-1" />
                      )}
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-relaxed">
                      {noti.message}
                    </p>
                    <span className="font-mono-labels text-[10px] text-[var(--text-muted)] mt-1.5 block">
                      {formatTimeAgo(noti.created_at)}
                    </span>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </Offcanvas>

      {showRiderMigrator && (
        <div className="kasi-portal fixed inset-0 z-50 bg-[#0B0F0C]/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-[var(--card)] rounded-xl shadow-[0_16px_40px_rgba(11,15,12,0.16)] w-full max-w-md border border-[var(--border)] overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--border)]">
              <span className="font-mono-labels text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--text-muted)] block">
                Logistics update
              </span>
              <h3 className="font-display text-base font-semibold text-[var(--text)] mt-0.5">
                Add names to your saved riders
              </h3>
            </div>

            <form onSubmit={handleMigrateRiders} className="p-5 space-y-4">
              <div className="max-h-[280px] overflow-y-auto pr-1 space-y-3 custom-scrollbar">
                {legacyRiders.map((rider, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-[var(--surface-subtle)] border border-[var(--border)] rounded-lg space-y-1.5"
                  >
                    <label className="font-mono-labels text-[10px] font-medium uppercase text-[var(--text-muted)] block">
                      Rider Phone: {rider.phone}
                    </label>
                    <input
                      type="text"
                      placeholder="Enter Rider Name"
                      value={rider.name}
                      onChange={(e) => {
                        const updated = [...legacyRiders];
                        updated[idx].name = e.target.value;
                        setLegacyRiders(updated);
                      }}
                      className="w-full px-3 py-2 bg-[var(--card)] border border-[var(--border)] rounded-lg text-xs text-[var(--text)] outline-none focus:border-[var(--primary)] transition-all"
                      required
                    />
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={legacyRiders.some((r) => !r.name.trim())}
                className="w-full py-2.5 bg-[var(--primary)] text-[var(--on-primary)] hover:opacity-92 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors font-semibold text-xs cursor-pointer text-center"
              >
                Save &amp; Update Riders
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MainLayout;
