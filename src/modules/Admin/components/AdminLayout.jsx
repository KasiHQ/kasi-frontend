import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import {
  SquaresFour,
  Users,
  FileText,
  CreditCard,
  Article,
  Megaphone,
  CalendarCheck,
  ShieldWarning,
  GearSix,
  Bell,
  SignOut,
  Question,
  X,
  CurrencyDollar as DollarSign,
  CalendarBlank as Calendar,
  Warning as AlertTriangle,
  List,
  Storefront,
  Headset,
} from '@phosphor-icons/react';
import Offcanvas from '../../../components/common/Offcanvas';
import ImpersonationBanner from '../../../components/layout/ImpersonationBanner';
import BroadcastBanner from '../../../components/layout/BroadcastBanner';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../api/axios';

const AdminLayout = () => {
  const { user, loading: authLoading, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const rawRole = (user?.admin_role || '').trim();
  const adminRole = !rawRole || rawRole === 'None' ? 'Super Admin' : rawRole;

  const canAccessUsers = adminRole === 'Super Admin' || adminRole === 'Support Admin';
  const canAccessFinance = adminRole === 'Super Admin' || adminRole === 'Finance Admin';
  const isSuperAdmin = adminRole === 'Super Admin';

  const [unreadSupportCount, setUnreadSupportCount] = useState(0);

  // Top floating pill bar items (primary destinations — Monetra top center capsule)
  const topPillItems = [
    { label: 'Dashboard', path: '/kasisalienceadministration', end: true, show: true },
    { label: 'Vendors', path: '/kasisalienceadministration/users', show: canAccessUsers },
    { label: 'Invoices', path: '/kasisalienceadministration/invoices', show: canAccessFinance },
    { label: 'Transactions', path: '/kasisalienceadministration/transactions', show: canAccessFinance },
    { label: 'Support', path: '/kasisalienceadministration/support', show: canAccessUsers, badge: unreadSupportCount },
    { label: 'Blog', path: '/kasisalienceadministration/blog', show: canAccessUsers },
  ].filter((item) => item.show);

  // Left floating vertical icon dock items (all RBAC-permitted admin modules)
  const dockItems = [
    { icon: SquaresFour, label: 'Admin Dashboard', path: '/kasisalienceadministration', end: true, show: true },
    { icon: Users, label: 'Vendors', path: '/kasisalienceadministration/users', show: canAccessUsers },
    { icon: Headset, label: 'Support Inbox', path: '/kasisalienceadministration/support', show: canAccessUsers, badge: unreadSupportCount },
    { icon: FileText, label: 'Global Invoices', path: '/kasisalienceadministration/invoices', show: canAccessFinance },
    { icon: CreditCard, label: 'Transactions', path: '/kasisalienceadministration/transactions', show: canAccessFinance },
    { icon: Article, label: 'Blog Posts', path: '/kasisalienceadministration/blog', show: canAccessUsers },
    { icon: Megaphone, label: 'Broadcasts', path: '/kasisalienceadministration/broadcasts', show: canAccessUsers },
    { icon: ShieldWarning, label: 'Audit Logs', path: '/kasisalienceadministration/audit-logs', show: canAccessUsers },
    { icon: CalendarCheck, label: 'Beta Waitlist', path: '/kasisalienceadministration/waitlist', show: isSuperAdmin },
  ].filter((item) => item.show);

  // Profile dropdown & mobile drawer states
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [hoveredDockItem, setHoveredDockItem] = useState(null);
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

  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);

  // Unified Notifications State (matches MainLayout behavior)
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationTab, setNotificationTab] = useState('all');

  const filteredNotifications = notifications.filter((noti) => {
    if (notificationTab === 'all') return true;
    if (notificationTab === 'unread') return !noti.is_read;
    if (notificationTab === 'attention') return noti.type === 'attention_needed';
    if (notificationTab === 'paid') return noti.type === 'invoice_paid';
    return true;
  });

  useEffect(() => {
    if (authLoading || !user) return;
    let cancelled = false;

    const syncNotifications = async () => {
      if (cancelled || document.visibilityState === 'hidden') return;
      try {
        const response = await api.get('/api/notifications');
        if (cancelled) return;
        const data = response.data?.data || [];
        setNotifications(data);
        setUnreadCount(data.filter((n) => !n.is_read).length);
        if (canAccessUsers) {
          api.get('/api/support/admin/summary')
            .then((sRes) => setUnreadSupportCount(sRes.data?.data?.unread || 0))
            .catch(() => {});
        }
      } catch (err) {
        if (err?.response?.status !== 401) {
          console.error('Failed to fetch notifications:', err);
        }
      }
    };

    syncNotifications();
    const interval = setInterval(syncNotifications, 30000);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') syncNotifications();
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
      setNotifications((prev) => prev.map((n) => (n.id === noti.id ? { ...n, is_read: true } : n)));
      setUnreadCount((prev) => Math.max(0, prev - 1));
      if (noti.link) navigate(noti.link);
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
      const diffMins = Math.floor((now - date) / 60000);
      const diffHours = Math.floor((now - date) / 3600000);
      if (diffMins < 1) return 'just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch {
      return '';
    }
  };

  const handleDockHover = (e, label) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setHoveredDockItem({
      label,
      top: rect.top + rect.height / 2,
      left: rect.right + 12,
    });
  };

  const handleLogout = async () => {
    setShowProfileMenu(false);
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F4F6F1] kasi-app text-[#0B0F0C] flex flex-col w-full overflow-x-hidden relative selection:bg-[#DBF361] selection:text-[#0B0F0C]">
      {/* Subtle ambient Kasi sage/lime corner wash (Monetra atmospheric canvas feel using Kasi palette) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-72 z-0"
        style={{
          background:
            'radial-gradient(48% 90% at 6% 0%, rgba(219, 243, 97, 0.20) 0%, rgba(244, 246, 241, 0) 100%), radial-gradient(42% 85% at 95% 0%, rgba(204, 244, 232, 0.28) 0%, rgba(244, 246, 241, 0) 100%)',
        }}
      />

      <ImpersonationBanner />
      <BroadcastBanner />

      {/* ── MONETRA TOP FLOATING HEADER BAR ── */}
      <header className="relative z-40 w-full max-w-[1520px] mx-auto px-4 sm:px-7 lg:px-9 pt-4 sm:pt-5 pb-2 flex items-center justify-between gap-4 shrink-0">
        {/* Left: Kasi Logo + Mobile Menu Trigger */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="lg:hidden w-10 h-10 rounded-full bg-white shadow-[0_4px_16px_rgba(11,15,12,0.05)] flex items-center justify-center text-[#0B0F0C] hover:bg-[#ECEFE8] transition-colors cursor-pointer"
            aria-label="Open admin menu"
          >
            <List size={19} weight="bold" />
          </button>

          <NavLink
            to="/kasisalienceadministration"
            className="inline-flex items-center gap-2.5 group focus:outline-none"
          >
            <div className="w-9 h-9 rounded-xl bg-[#DBF361] flex items-center justify-center shadow-[0_4px_14px_rgba(26,122,74,0.12)] overflow-hidden shrink-0">
              <img src="/kasi.png" alt="Kasi" className="w-6 h-6 object-contain select-none" />
            </div>
            <span className="font-display text-xl font-bold tracking-[-0.03em] text-[#0B0F0C] select-none">
              Kasi
            </span>
          </NavLink>
        </div>

        {/* Center: Floating White Pill Navigation Capsule (Monetra signature) */}
        <nav
          aria-label="Admin primary navigation"
          className="hidden md:flex items-center gap-1 bg-white/95 backdrop-blur-md p-1.5 rounded-full shadow-[0_6px_24px_rgba(11,15,12,0.04)] border border-white"
        >
          {topPillItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                clsx(
                  'px-5 py-2 rounded-full text-[13px] transition-all duration-200 whitespace-nowrap inline-flex items-center gap-1.5',
                  isActive
                    ? 'bg-[#F4F6F1] text-[#0B0F0C] font-bold shadow-[inset_0_1px_2px_rgba(11,15,12,0.04)]'
                    : 'text-[#6B756D] font-medium hover:text-[#0B0F0C] hover:bg-[#F4F6F1]/50'
                )
              }
            >
              <span>{item.label}</span>
              {item.badge > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] font-extrabold rounded-full bg-[#1A7A4A] text-white leading-none">
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right: 3 Circular Action Pills (Notifications, Staff/Audit Gear, Brand/Admin Avatar) */}
        <div className="flex items-center gap-2.5">
          {/* Bell */}
          <button
            type="button"
            onClick={() => setShowNotifications(!showNotifications)}
            className="w-10 h-10 rounded-full bg-white shadow-[0_4px_16px_rgba(11,15,12,0.05)] flex items-center justify-center text-[#0B0F0C] hover:bg-[#ECEFE8] transition-colors relative cursor-pointer"
            title="Notifications"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-[#1A7A4A] ring-2 ring-white animate-pulse" />
            )}
          </button>

          {/* Settings / Staff or Audit shortcut */}
          <button
            type="button"
            onClick={() =>
              navigate(
                isSuperAdmin
                  ? '/kasisalienceadministration/staff'
                  : canAccessUsers
                    ? '/kasisalienceadministration/audit-logs'
                    : '/kasisalienceadministration'
              )
            }
            className={clsx(
              'w-10 h-10 rounded-full shadow-[0_4px_16px_rgba(11,15,12,0.05)] flex items-center justify-center transition-colors cursor-pointer',
              location.pathname.startsWith('/kasisalienceadministration/staff')
                ? 'bg-[#0B0F0C] text-[#DBF361]'
                : 'bg-white text-[#0B0F0C] hover:bg-[#ECEFE8]'
            )}
            title={isSuperAdmin ? 'Staff Management' : 'Audit Logs'}
          >
            <GearSix size={18} />
          </button>

          {/* Admin Avatar Dropdown */}
          <div className="relative" ref={profileMenuRef}>
            <button
              type="button"
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="w-10 h-10 rounded-full bg-[#1A7A4A] text-white hover:ring-4 hover:ring-[#1A7A4A]/15 shadow-[0_6px_18px_rgba(26,122,74,0.25)] flex items-center justify-center font-bold text-xs select-none cursor-pointer transition-all"
              title={user?.email || 'Kasi Admin'}
            >
              {user?.business_name
                ? user.business_name.charAt(0).toUpperCase()
                : user?.email
                  ? user.email.charAt(0).toUpperCase()
                  : 'K'}
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2.5 w-64 bg-white rounded-[24px] shadow-[0_20px_50px_rgba(11,15,12,0.12)] border border-[#E4E8DF] p-2 z-50 animate-in fade-in zoom-in-95 origin-top-right select-none">
                <div className="px-3.5 py-3 flex items-center gap-3 bg-[#F4F6F1] rounded-[18px] mb-1.5">
                  <div className="w-9 h-9 rounded-full bg-[#0B0F0C] text-[#DBF361] flex items-center justify-center font-bold text-xs shrink-0">
                    {(user?.business_name || user?.email || 'K').charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#0B0F0C] truncate">
                      {user?.business_name || 'Kasi Admin'}
                    </p>
                    <p className="text-[11px] text-[#4E5851] truncate">{user?.email}</p>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-[#DBF361] text-[#0B0F0C] text-[9px] font-bold uppercase tracking-wider">
                      {adminRole}
                    </span>
                  </div>
                </div>

                <div className="space-y-0.5">
                  {isSuperAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowProfileMenu(false);
                        navigate('/kasisalienceadministration/staff');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-[#2C352E] hover:bg-[#F4F6F1] rounded-xl transition-colors cursor-pointer text-left"
                    >
                      <GearSix size={15} className="text-[#4E5851]" />
                      <span>Staff Management</span>
                    </button>
                  )}
                  {canAccessUsers && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowProfileMenu(false);
                        navigate('/kasisalienceadministration/audit-logs');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-[#2C352E] hover:bg-[#F4F6F1] rounded-xl transition-colors cursor-pointer text-left"
                    >
                      <ShieldWarning size={15} className="text-[#4E5851]" />
                      <span>Global Audit Logs</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false);
                      navigate('/market');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-[#2C352E] hover:bg-[#F4F6F1] rounded-xl transition-colors cursor-pointer text-left"
                  >
                    <Storefront size={15} className="text-[#4E5851]" />
                    <span>View Live Marketplace</span>
                  </button>
                </div>

                <div className="my-1.5 border-t border-[#E4E8DF]" />

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-[#D92D20] hover:bg-[#FEF3F2] rounded-xl transition-colors cursor-pointer text-left"
                >
                  <SignOut size={15} />
                  <span>Log out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── WORKSPACE BODY: DETACHED LEFT FLOATING CAPSULE DOCKS + BENTO CANVAS ── */}
      <div className="relative z-10 flex-1 w-full max-w-[1520px] mx-auto px-4 sm:px-7 lg:px-9 pt-3 pb-12 flex items-start gap-6">
        {/* Monetra Detached Floating Left Rail (Desktop lg+) */}
        <aside
          aria-label="Admin module dock"
          className="hidden lg:flex flex-col justify-between sticky top-6 min-h-[calc(100vh-7.5rem)] shrink-0 py-1 select-none"
        >
          {/* Upper Floating White Pill Capsule */}
          <div className="w-[58px] bg-white rounded-full py-2.5 px-2 shadow-[0_10px_32px_rgba(11,15,12,0.05)] flex flex-col items-center gap-1.5">
            {dockItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  onMouseEnter={(e) => handleDockHover(e, item.label)}
                  onMouseLeave={() => setHoveredDockItem(null)}
                  className={({ isActive }) =>
                    clsx(
                      'relative w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200',
                      isActive
                        ? 'bg-[#0B0F0C] text-[#DBF361] shadow-[0_6px_16px_rgba(11,15,12,0.22)] scale-[1.03]'
                        : 'text-[#6B756D] hover:text-[#0B0F0C] hover:bg-[#F4F6F1]'
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon size={19} weight={isActive ? 'fill' : 'regular'} />
                      {item.badge > 0 && (
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#1A7A4A] ring-2 ring-white" />
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>

          {/* Lower Floating White Utility Capsule (matches Monetra bottom-left 3-icon capsule) */}
          <div className="w-[58px] bg-white rounded-full py-2.5 px-2 shadow-[0_10px_32px_rgba(11,15,12,0.05)] flex flex-col items-center gap-1.5 mt-6">
            {isSuperAdmin && (
              <NavLink
                to="/kasisalienceadministration/staff"
                onMouseEnter={(e) => handleDockHover(e, 'Staff Panel')}
                onMouseLeave={() => setHoveredDockItem(null)}
                className={({ isActive }) =>
                  clsx(
                    'w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200',
                    isActive
                      ? 'bg-[#0B0F0C] text-[#DBF361] shadow-[0_6px_16px_rgba(11,15,12,0.22)]'
                      : 'text-[#6B756D] hover:text-[#0B0F0C] hover:bg-[#F4F6F1]'
                  )
                }
              >
                {({ isActive }) => <GearSix size={19} weight={isActive ? 'fill' : 'regular'} />}
              </NavLink>
            )}

            <NavLink
              to={canAccessUsers ? '/kasisalienceadministration/support' : '/help'}
              onMouseEnter={(e) => handleDockHover(e, 'Support Inbox')}
              onMouseLeave={() => setHoveredDockItem(null)}
              className="relative w-10 h-10 rounded-full flex items-center justify-center text-[#6B756D] hover:text-[#0B0F0C] hover:bg-[#F4F6F1] transition-all duration-200"
            >
              <Question size={19} />
              {unreadSupportCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#1A7A4A]" />
              )}
            </NavLink>

            <button
              type="button"
              onClick={handleLogout}
              onMouseEnter={(e) => handleDockHover(e, 'Log out')}
              onMouseLeave={() => setHoveredDockItem(null)}
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#6B756D] hover:text-[#D92D20] hover:bg-[#FEF3F2] transition-all duration-200 cursor-pointer"
            >
              <SignOut size={19} />
            </button>
          </div>
        </aside>

        {/* Floating Dock Tooltip */}
        {hoveredDockItem && (
          <div
            className="hidden lg:block fixed z-[120] pointer-events-none animate-in fade-in zoom-in-95 duration-150"
            style={{
              left: hoveredDockItem.left,
              top: hoveredDockItem.top,
              transform: 'translateY(-50%)',
            }}
          >
            <div className="relative bg-[#0B0F0C] text-white text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-lg whitespace-nowrap">
              <span className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 bg-[#0B0F0C] rotate-45" />
              <span className="relative">{hoveredDockItem.label}</span>
            </div>
          </div>
        )}

        {/* Main Bento Content Outlet */}
        <main className="flex-1 min-w-0 w-full">
          <Outlet />
        </main>
      </div>

      {/* Mobile Navigation Offcanvas (< lg) */}
      <Offcanvas
        isOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        side="left"
        maxWidthClass="max-w-[300px]"
        surfaceClassName="bg-[#F4F6F1] border-[#E4E8DF]"
      >
        <div className="p-5 flex items-center justify-between border-b border-[#E4E8DF]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#DBF361] flex items-center justify-center">
              <img src="/kasi.png" alt="Kasi" className="w-5 h-5 object-contain" />
            </div>
            <span className="font-display text-lg font-bold text-[#0B0F0C]">Kasi Admin</span>
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[#4E5851] hover:text-[#0B0F0C] cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {dockItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center gap-3 px-4 py-3 rounded-full text-xs font-semibold transition-all',
                    isActive
                      ? 'bg-[#0B0F0C] text-[#DBF361]'
                      : 'text-[#4E5851] hover:bg-white hover:text-[#0B0F0C]'
                  )
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
          {isSuperAdmin && (
            <NavLink
              to="/kasisalienceadministration/staff"
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-4 py-3 rounded-full text-xs font-semibold transition-all',
                  isActive
                    ? 'bg-[#0B0F0C] text-[#DBF361]'
                    : 'text-[#4E5851] hover:bg-white hover:text-[#0B0F0C]'
                )
              }
            >
              <GearSix size={18} />
              <span>Staff Panel</span>
            </NavLink>
          )}
        </div>

        <div className="p-3 border-t border-[#E4E8DF]">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-full text-xs font-semibold text-[#D92D20] hover:bg-[#FEF3F2] transition-colors cursor-pointer"
          >
            <SignOut size={18} />
            <span>Log out</span>
          </button>
        </div>
      </Offcanvas>

      {/* Notifications Offcanvas */}
      <Offcanvas
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
        maxWidthClass="max-w-[430px]"
        surfaceClassName="bg-white border-[#E4E8DF]"
      >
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
          <p className="text-xs text-[#4E5851] mt-1.5">Stay updated with platform activity and system alerts</p>
        </div>

        <div className="px-6 py-3 border-b border-[#E4E8DF] bg-[#F4F6F1] flex gap-1.5 overflow-x-auto select-none no-scrollbar shrink-0">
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
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                notificationTab === tab.id
                  ? 'bg-[#0B0F0C] text-white'
                  : 'text-[#4E5851] hover:text-[#0B0F0C] hover:bg-[#ECEFE8]'
              }`}
            >
              <span className="flex items-center gap-1.5">
                {tab.label}
                {tab.count > 0 && (
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                      notificationTab === tab.id ? 'bg-[#DBF361] text-[#0B0F0C]' : 'bg-[#CCF4E8] text-[#1A7A4A]'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </span>
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#E4E8DF] custom-scrollbar">
          {filteredNotifications.length === 0 ? (
            <div className="py-24 px-6 text-center text-[#4E5851] flex flex-col items-center justify-center space-y-3 select-none">
              <div className="w-12 h-12 rounded-full bg-[#ECEFE8] flex items-center justify-center">
                <Bell size={20} className="text-[#4E5851]" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#0B0F0C]">No notifications found</p>
                <p className="text-xs text-[#4E5851] mt-1">Check back later for platform activity.</p>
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
                  ? 'bg-[#CCF4E8] text-[#1A7A4A]'
                  : noti.type === 'booking_created'
                    ? 'bg-[#E6F89C] text-[#0B0F0C]'
                    : noti.type === 'attention_needed'
                      ? 'bg-[#FDE1D3] text-[#9A3412]'
                      : 'bg-[#ECEFE8] text-[#4E5851]';
              return (
                <motion.div
                  key={noti.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: Math.min(idx * 0.03, 0.24), ease: 'easeOut' }}
                  onClick={() => handleNotificationClick(noti)}
                  className={`px-6 py-4 hover:bg-[#F4F6F1]/75 transition-colors cursor-pointer flex gap-3.5 ${
                    !noti.is_read ? 'bg-[#F4F6F1]/45' : ''
                  }`}
                >
                  <div className={`w-9 h-9 rounded-full ${bgClass} flex items-center justify-center shrink-0`}>
                    <Icon size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={`text-xs leading-normal ${
                          !noti.is_read ? 'font-bold text-[#0B0F0C]' : 'font-semibold text-[#2C352E]'
                        }`}
                      >
                        {cleanNotificationTitle(noti.title)}
                      </p>
                      {!noti.is_read && <span className="w-1.5 h-1.5 rounded-full bg-[#1A7A4A] shrink-0 mt-1" />}
                    </div>
                    <p className="text-[11px] text-[#4E5851] mt-1 leading-relaxed">{noti.message}</p>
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
    </div>
  );
};

export default AdminLayout;
