import React, { useState, useEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Offcanvas from '../common/Offcanvas';
import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import ImpersonationBanner from './ImpersonationBanner';
import BroadcastBanner from './BroadcastBanner';
import { useLayout } from '../../context/LayoutContext';
import { useAuth } from '../../context/AuthContext';
import { MagnifyingGlass as Search, Bell, X, CurrencyDollar as DollarSign, CalendarBlank as Calendar, Warning as AlertTriangle, User, Truck, GearSix as Settings, SignOut as LogOut, Lightning as Zap, Wallet } from '@phosphor-icons/react';
import { PiSidebarSimple } from 'react-icons/pi';
import api from '../../api/axios';

const MainLayout = () => {
  const [sidebarWidth, setSidebarWidth] = useState(240);
  const { sidebarCollapsed, toggleSidebar } = useLayout();
  const { user, loading: authLoading, fetchUser, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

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
        const phones = trimmed.split(',').map(p => p.trim()).filter(Boolean);
        if (phones.length > 0) {
          setLegacyRiders(phones.map(phone => ({ name: '', phone })));
          setShowRiderMigrator(true);
        }
      }
    }
  }, [user]);

  const handleMigrateRiders = async (e) => {
    e.preventDefault();
    if (legacyRiders.some(r => !r.name.trim())) {
      alert("Please enter names for all riders.");
      return;
    }
    try {
      const ridersJSON = JSON.stringify(legacyRiders.map(r => ({ name: r.name.trim(), phone: r.phone })));
      await api.patch('/api/auth/profile', { logistics_phone: ridersJSON });
      await fetchUser();
      setShowRiderMigrator(false);
    } catch (err) {
      console.error("Failed to migrate legacy riders:", err);
      alert("Failed to save riders. Please try again.");
    }
  };

  // Notification States (single unified poller for bell drawer + desktop alerts)
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationTab, setNotificationTab] = useState('all');
  const notifiedIdsRef = useRef(new Set());
  const initialNotiSeededRef = useRef(false);

  const filteredNotifications = notifications.filter(noti => {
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
        setUnreadCount(data.filter(n => !n.is_read).length);

        data.forEach(noti => {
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
      // Update local state
      setNotifications(prev => prev.map(n => n.id === noti.id ? { ...n, is_read: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
      
      // Route if link exists
      if (noti.type === 'invoice_paid' || (noti.link && noti.link.startsWith('/invoices'))) {
        navigate('/payments');
      } else if (noti.link) {
        navigate(noti.link);
      }
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
    }
    setShowNotifications(false);
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.post('/api/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error("Failed to mark all as read:", err);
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
    } catch (e) {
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

    if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true) {
      setIsInstallable(false);
    }

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsInstallable(false);
      console.log('Kasi PWA was installed successfully!');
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
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User choice: ${outcome}`);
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
    if (path.startsWith('/products')) return 'Products';
    if (path.startsWith('/fulfilment')) return 'Fulfilment';
    if (path.startsWith('/logistics')) return 'Logistics';
    if (path.startsWith('/customers') || path.startsWith('/clients')) return 'Customers';
    if (path.startsWith('/analytics')) return 'Analytics';
    if (path.startsWith('/settings')) return 'Settings';
    if (path.startsWith('/invoices')) return 'Invoices';
    if (path.startsWith('/payments')) return 'Payments';
    if (path.startsWith('/sales')) return 'Sales Notebook';
    if (path.startsWith('/bookings')) return 'Bookings';
    if (path.startsWith('/services')) return 'Services';
    if (path.startsWith('/billing')) return 'Billing';
    if (path.startsWith('/help')) return 'Help & Support';
    return '';
  };

  return (
    <div className="min-h-screen bg-[#F4F6F1] dark:bg-[#111411] kasi-app text-[#0B0F0C] dark:text-[#E8ECE6] flex flex-col w-full overflow-x-hidden">
      <ImpersonationBanner />
      <BroadcastBanner />
      <div className="flex flex-1 min-w-0">
        <Sidebar onWidthChange={setSidebarWidth} />
        
        {/* Main Content Area wrapper with dynamic margin-left for desktop only */}
        <div 
          className="flex-1 flex flex-col min-w-0 min-h-screen main-content-area"
          style={{ marginLeft: undefined }}
        >
          <style>{`@media(min-width:768px){.main-content-area{margin-left:${sidebarWidth}px !important;transition:margin-left 0.25s ease}}`}</style>
          
          {isInstallable && (
            <div className="bg-[#DBF361] border-b border-[#0B0F0C]/15 py-2.5 px-4 md:px-10 flex items-center justify-between text-xs font-semibold text-[#0B0F0C] animate-in slide-in-from-top-4 duration-300 select-none shrink-0">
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
                  className="text-[#0B0F0C]/60 hover:text-[#0B0F0C] cursor-pointer shrink-0 p-1 rounded-full hover:bg-black/5 transition-colors"
                  title="Dismiss"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          )}
          
          {/* Top Bar of Main Content */}
          <header className="h-16 bg-white/90 dark:bg-[#181B18]/90 backdrop-blur-md border-b border-[#E4E8DF] dark:border-[#2B302B] px-4 md:px-8 flex items-center justify-between sticky top-0 z-40 shrink-0">
            <div className="flex items-center gap-3">
              {/* Sidebar Toggle Button (visible on desktop when sidebar is collapsed) */}
              {sidebarCollapsed && (
                <button
                  onClick={toggleSidebar}
                  className="hidden md:flex p-2 text-[#4E5851] hover:text-[#0B0F0C] hover:bg-[#ECEFE8] rounded-full transition-colors cursor-pointer border border-[#E4E8DF]"
                  title="Open sidebar"
                >
                  <PiSidebarSimple size={18} />
                </button>
              )}

              {isDashboard ? (
                <div className="flex items-center gap-2">
                  <img src="/kasi.png" alt="Kasi" className="h-6 md:h-7 w-auto object-contain select-none" />
                </div>
              ) : (
                <span className="font-display text-[15px] font-semibold text-[#0B0F0C] dark:text-white tracking-[-0.02em] capitalize">
                  {getPageTitle()}
                </span>
              )}
            </div>
            
            <div className="flex items-center gap-3">
              {/* Search input (global) */}
              <div className="relative hidden sm:block">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B756D]" size={15} />
                <input
                  type="text"
                  placeholder="Search products, invoices..."
                  className="w-[240px] pl-9 pr-4 py-2 bg-[#ECEFE8] border border-transparent rounded-full text-xs outline-none text-[#0B0F0C] placeholder-[#6B756D] focus:border-[#CFD6C8] focus:ring-1 focus:ring-[#1A7A4A] focus:bg-white transition-all"
                />
              </div>
              
              {/* Notification bell icon container */}
              <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#4E5851] hover:bg-[#ECEFE8] hover:text-[#0B0F0C] transition-colors shrink-0 relative cursor-pointer border border-[#E4E8DF] bg-white"
                >
                  <Bell size={17} />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#1A7A4A] ring-2 ring-white animate-pulse" />
                  )}
                </button>
              </div>
              
              {/* User Profile Avatar & Dropdown Menu */}
              <div className="relative" ref={profileMenuRef}>
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="w-9 h-9 rounded-full bg-[#0B0F0C] text-[#DBF361] hover:ring-2 hover:ring-[#1A7A4A]/30 flex items-center justify-center font-bold text-xs shrink-0 select-none cursor-pointer transition-all"
                >
                  {user?.business_name ? user.business_name.charAt(0).toUpperCase() : (user?.email ? user.email.charAt(0).toUpperCase() : 'U')}
                </button>

                {showProfileMenu && (
                  <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-[#1E211E] rounded-2xl shadow-lg border border-[#E4E8DF] dark:border-gray-700/80 py-1.5 z-50 animate-in fade-in zoom-in-95 origin-top-right select-none">
                    {/* User Identity Header */}
                    <div className="px-3.5 py-2.5 flex items-center gap-2.5 border-b border-gray-100 dark:border-gray-700/80 mb-1">
                      <div className="w-8 h-8 rounded-full bg-[#0D7043] text-white flex items-center justify-center font-bold text-xs shrink-0">
                        {user?.business_name ? user.business_name.charAt(0).toUpperCase() : (user?.email ? user.email.charAt(0).toUpperCase() : 'U')}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                          {user?.business_name || 'My Business'}
                        </p>
                        <p className="text-[11px] text-gray-400 dark:text-gray-500 truncate">
                          {user?.email}
                        </p>
                      </div>
                    </div>

                    {/* 3 Major Settings Options */}
                    <div className="px-1.5 space-y-0.5">
                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          navigate('/settings?tab=integrations');
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100/70 dark:hover:bg-gray-700/60 rounded-lg transition-colors cursor-pointer text-left"
                      >
                        <Zap size={15} className="text-gray-400 shrink-0" />
                        <span>Integrations</span>
                      </button>

                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          navigate('/settings?tab=logistics');
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100/70 dark:hover:bg-gray-700/60 rounded-lg transition-colors cursor-pointer text-left"
                      >
                        <Truck size={15} className="text-gray-400 shrink-0" />
                        <span>Store & logistics</span>
                      </button>

                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          navigate('/settings?tab=payment');
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100/70 dark:hover:bg-gray-700/60 rounded-lg transition-colors cursor-pointer text-left"
                      >
                        <Wallet size={15} className="text-gray-400 shrink-0" />
                        <span>Settlement & payouts</span>
                      </button>
                    </div>

                    {/* Divider */}
                    <div className="my-1 border-t border-gray-100 dark:border-gray-700/80" />

                    {/* Log out */}
                    <div className="px-1.5">
                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors cursor-pointer text-left"
                      >
                        <LogOut size={15} className="shrink-0 text-red-500" />
                        <span>Log out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>
          
          <main className="flex-1 min-w-0 p-6 md:p-8 pb-20 md:pb-8">
            <div className="max-w-7xl mx-auto">
              <Outlet />
            </div>
          </main>
        </div>
        <BottomNav />
      </div>

      {/* Notifications Off-Canvas Panel */}
      <Offcanvas
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
        maxWidthClass="max-w-[430px]"
        surfaceClassName="bg-white border-[#E4E8DF]"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E4E8DF] select-none shrink-0">
          <div className="flex items-center justify-between gap-3">
            <h2 className="min-w-0 font-display text-base font-semibold text-[#0B0F0C] flex items-center gap-2 tracking-[-0.02em]">
              <span className="w-7 h-7 rounded-full bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center shrink-0">
                <Bell size={15} />
              </span>
              <span className="truncate">Notifications</span>
              {unreadCount > 0 && (
                <span className="bg-[#0B0F0C] text-[#DBF361] text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">
                  {unreadCount}
                </span>
              )}
            </h2>
            <div className="flex items-center gap-2 shrink-0">
              {unreadCount > 0 && (
                <button 
                  onClick={handleMarkAllAsRead}
                  className="px-2.5 py-1 rounded-full text-xs font-semibold text-[#1A7A4A] hover:text-[#0F5533] hover:bg-[#CCF4E8]/60 whitespace-nowrap transition-colors cursor-pointer"
                >
                  Mark all read
                </button>
              )}
              <button 
                onClick={() => setShowNotifications(false)}
                className="w-8 h-8 hover:bg-[#ECEFE8] rounded-full text-[#4E5851] hover:text-[#0B0F0C] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
          </div>
          <p className="text-xs text-[#4E5851] mt-1.5">Stay updated with customer activity and system alerts</p>
        </div>

              {/* Compartment Tabs: all | unread | attention | paid */}
              <div className="px-6 py-3 border-b border-[#E4E8DF] bg-[#F4F6F1] flex gap-1.5 overflow-x-auto select-none no-scrollbar shrink-0">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'unread', label: 'Unread', count: unreadCount },
                  { id: 'attention', label: 'Attention', count: notifications.filter(n => !n.is_read && n.type === 'attention_needed').length },
                  { id: 'paid', label: 'Invoice Paid', count: notifications.filter(n => !n.is_read && n.type === 'invoice_paid').length }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setNotificationTab(tab.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                      notificationTab === tab.id
                        ? 'bg-[#0B0F0C] text-white'
                        : 'text-[#4E5851] hover:text-[#0B0F0C] hover:bg-[#ECEFE8]'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      {tab.label}
                      {tab.count > 0 && (
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                          notificationTab === tab.id ? 'bg-[#DBF361] text-[#0B0F0C]' : 'bg-[#CCF4E8] text-[#1A7A4A]'
                        }`}>
                          {tab.count}
                        </span>
                      )}
                    </span>
                  </button>
                ))}
              </div>

              {/* Notification Items List */}
              <div className="flex-1 overflow-y-auto divide-y divide-[#E4E8DF] custom-scrollbar">
                {filteredNotifications.length === 0 ? (
                  <div className="py-24 px-6 text-center text-[#4E5851] flex flex-col items-center justify-center space-y-3 select-none">
                    <div className="w-12 h-12 rounded-full bg-[#ECEFE8] flex items-center justify-center">
                      <Bell size={20} className="text-[#4E5851]" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#0B0F0C]">No notifications found</p>
                      <p className="text-xs text-[#4E5851] mt-1">
                        {notificationTab === 'unread' ? "You have read all notifications."
                         : notificationTab === 'attention' ? "No alerts requiring attention."
                         : notificationTab === 'paid' ? "No invoice payment events."
                         : "Check back later for client activity."}
                      </p>
                    </div>
                  </div>
                ) : (
                  filteredNotifications.map((noti, idx) => {
                    const Icon = noti.type === 'invoice_paid' ? DollarSign 
                               : noti.type === 'booking_created' ? Calendar
                               : noti.type === 'attention_needed' ? AlertTriangle
                               : Bell;
                    const bgClass = noti.type === 'invoice_paid' ? 'bg-[#CCF4E8] text-[#1A7A4A]'
                                  : noti.type === 'booking_created' ? 'bg-[#E6F89C] text-[#0B0F0C]'
                                  : noti.type === 'attention_needed' ? 'bg-[#FDE1D3] text-[#9A3412]'
                                  : 'bg-[#ECEFE8] text-[#4E5851]';
                    return (
                      <motion.div
                        key={noti.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, delay: Math.min(idx * 0.03, 0.24), ease: 'easeOut' }}
                        onClick={() => handleNotificationClick(noti)}
                        className={`px-6 py-4 hover:bg-[#F4F6F1]/75 transition-colors cursor-pointer flex gap-3.5 ${!noti.is_read ? 'bg-[#F4F6F1]/45' : ''}`}
                      >
                        <div className={`w-9 h-9 rounded-full ${bgClass} flex items-center justify-center shrink-0`}>
                          <Icon size={16} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className={`text-xs leading-normal ${!noti.is_read ? 'font-bold text-[#0B0F0C]' : 'font-semibold text-[#2C352E]'}`}>
                              {cleanNotificationTitle(noti.title)}
                            </p>
                            {!noti.is_read && (
                              <span className="w-1.5 h-1.5 rounded-full bg-[#1A7A4A] shrink-0 mt-1" />
                            )}
                          </div>
                          <p className="text-[11px] text-[#4E5851] mt-1 leading-relaxed">
                            {noti.message}
                          </p>
                          <span className="text-[10px] text-[#8A948D] mt-1.5 block font-medium">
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
        <div className="fixed inset-0 z-50 bg-[#0B0F0C]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-md border border-[#E4E8DF] p-6 animate-in scale-in duration-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center shrink-0">
                <AlertTriangle size={20} />
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold text-[#0B0F0C]">Logistics Update</h3>
                <p className="text-xs text-[#4E5851]">Add names to your existing riders list</p>
              </div>
            </div>
            
            <form onSubmit={handleMigrateRiders} className="space-y-4">
              <div className="max-h-[300px] overflow-y-auto pr-1 space-y-3 custom-scrollbar">
                {legacyRiders.map((rider, idx) => (
                  <div key={idx} className="p-3 bg-[#F4F6F1] border border-[#E4E8DF] rounded-2xl space-y-2">
                    <label className="text-[10px] font-semibold text-[#4E5851] block">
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
                      className="w-full px-3.5 py-2.5 bg-white border border-[#CFD6C8] rounded-xl text-xs outline-none focus:ring-1 focus:ring-[#1A7A4A] transition-all"
                      required
                    />
                  </div>
                ))}
              </div>
              
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="submit"
                  disabled={legacyRiders.some(r => !r.name.trim())}
                  className="w-full py-2.5 bg-[#0B0F0C] text-white hover:bg-[#1E241F] disabled:bg-[#E4E8DF] disabled:text-[#8A948D] disabled:cursor-not-allowed rounded-full transition-colors font-semibold text-xs cursor-pointer text-center"
                >
                  Save & Update Riders
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MainLayout;
