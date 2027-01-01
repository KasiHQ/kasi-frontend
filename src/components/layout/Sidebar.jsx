import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Browser as PanelTop } from '@phosphor-icons/react';
import {
  PiHouse,
  PiShoppingBag,
  PiChatCircleDots,
  PiUsers,
  PiChartLineUp,
  PiCurrencyDollar,
  PiStorefront,
  PiCompass,
  PiGearSix,
  PiCalendarCheck,
  PiBriefcase,
  PiFileText,
  PiChartBar,
  PiSidebarSimple,
} from 'react-icons/pi';
import clsx from 'clsx';
import { useLayout } from '../../context/LayoutContext';
import { useAuth } from '../../context/AuthContext';
import { conversationAPI } from '../../api/conversations';
import { getAvatarFirstLetter } from '../../utils/formatters';

const SIDEBAR_KEY = 'bfm-sidebar-collapsed';

const Sidebar = ({ onWidthChange }) => {
  const { sidebarCollapsed: collapsed, setSidebarCollapsed: setCollapsed } = useLayout();
  const { user } = useAuth();
  const isAdmin = user?.is_admin;
  const adminRole = user?.admin_role;
  const navigate = useNavigate();

  const [badgeCounts, setBadgeCounts] = useState({ chats: 0, logistics: 0 });

  useEffect(() => {
    if (!user || isAdmin) return;

    const fetchCounts = async () => {
      try {
        const res = await conversationAPI.getPipeline();
        if (res && res.data) {
          setBadgeCounts({
            chats: res.data['Requires Attention'] || 0,
            logistics: res.data['Paid'] || 0,
          });
        }
      } catch (err) {
        console.error('Failed to fetch sidebar badge counts:', err);
      }
    };

    fetchCounts();
    const interval = setInterval(fetchCounts, 15000);
    return () => clearInterval(interval);
  }, [user, isAdmin]);

  const isService = user?.business_type === 'service';

  const getPlanName = (tier) => {
    if (tier === 'starter') return 'Starter Plan';
    if (tier === 'growth') return 'Growth Plan';
    if (tier === 'premium') return 'Premium Plan';
    return 'Free Trial';
  };

  const getTrialDaysLeft = (expiryDate) => {
    if (!expiryDate) return 0;
    const now = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const getPlanStatusText = () => {
    if (isAdmin) return adminRole || 'Admin';

    const tier = user?.subscription_tier || 'free_trial';
    const status = user?.subscription_status || 'trialing';

    if (status === 'trialing') {
      const days = getTrialDaysLeft(user?.subscription_expires_at);
      return `${getPlanName(tier)} · ${days}d left`;
    }

    const formattedStatus = status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Active';
    return `${getPlanName(tier)} · ${formattedStatus}`;
  };

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_KEY, collapsed);
    } catch {}
    onWidthChange?.(collapsed ? 72 : 220);
  }, [collapsed]);

  useEffect(() => {
    onWidthChange?.(collapsed ? 72 : 220);
  }, []);

  const [hoveredTooltip, setHoveredTooltip] = useState(null);

  const handleItemHover = (e, label) => {
    if (!collapsed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setHoveredTooltip({
      label,
      top: rect.top + rect.height / 2,
    });
  };

  const handleItemLeave = () => {
    setHoveredTooltip(null);
  };

  let navGroups = [];
  if (isAdmin) {
    navGroups = [
      {
        title: 'OVERVIEW',
        items: [{ icon: PiHouse, label: 'Admin Dashboard', path: '/kasisalienceadministration' }],
      },
      {
        title: 'MANAGEMENT',
        items: [
          ...(adminRole === 'Super Admin' || adminRole === 'Support Admin'
            ? [
                { icon: PiUsers, label: 'Vendors', path: '/kasisalienceadministration/users' },
                { icon: PiFileText, label: 'Blog Posts', path: '/kasisalienceadministration/blog' },
              ]
            : []),
          ...(adminRole === 'Super Admin' || adminRole === 'Finance Admin'
            ? [
                { icon: PiChartBar, label: 'Invoices', path: '/kasisalienceadministration/invoices' },
                {
                  icon: PiChartLineUp,
                  label: 'Transactions',
                  path: '/kasisalienceadministration/transactions',
                },
              ]
            : []),
        ],
      },
      {
        title: 'SYSTEM',
        items: [
          ...(adminRole === 'Super Admin' || adminRole === 'Support Admin'
            ? [
                {
                  icon: PiChatCircleDots,
                  label: 'Broadcasts',
                  path: '/kasisalienceadministration/broadcasts',
                },
                {
                  icon: PanelTop,
                  label: 'Audit Logs',
                  path: '/kasisalienceadministration/audit-logs',
                },
              ]
            : []),
          ...(adminRole === 'Super Admin'
            ? [
                {
                  icon: PiCalendarCheck,
                  label: 'Waitlist',
                  path: '/kasisalienceadministration/waitlist',
                },
                { icon: PiGearSix, label: 'Staff Panel', path: '/kasisalienceadministration/staff' },
              ]
            : []),
        ],
      },
    ];
  } else if (isService) {
    navGroups = [
      {
        title: 'BUSINESS',
        items: [
          { icon: PiHouse, label: 'Home', path: '/dashboard' },
          { icon: PiCalendarCheck, label: 'Schedule', path: '/bookings' },
          { icon: PiBriefcase, label: 'Services', path: '/services' },
        ],
      },
      {
        title: 'INBOX & CRM',
        items: [
          { icon: PiChatCircleDots, label: 'Chats', path: '/chats', badgeKey: 'chats' },
          { icon: PiUsers, label: 'Clients', path: '/customers' },
        ],
      },
      {
        title: 'OPERATIONS',
        items: [
          { icon: PiChartLineUp, label: 'Analytics', path: '/analytics' },
          { icon: PiCurrencyDollar, label: 'Finance Audit', path: '/payments' },
          { icon: PiCompass, label: 'Marketplace', path: '/market' },
        ],
      },
    ];
  } else {
    navGroups = [
      {
        title: 'SELLING',
        items: [
          { icon: PiChartBar, label: 'Dashboard', path: '/dashboard' },
          { icon: PiShoppingBag, label: 'Store', path: '/products' },
          { icon: PiStorefront, label: 'Fulfilment', path: '/fulfilment', badgeKey: 'logistics' },
        ],
      },
      {
        title: 'INBOX & CRM',
        items: [
          { icon: PiChatCircleDots, label: 'Chats', path: '/chats', badgeKey: 'chats' },
          { icon: PiUsers, label: 'Customers', path: '/customers' },
        ],
      },
      {
        title: 'FINANCE & MARKET',
        items: [
          { icon: PiChartLineUp, label: 'Analytics', path: '/analytics' },
          { icon: PiCurrencyDollar, label: 'Finance Audit', path: '/payments' },
          { icon: PiCompass, label: 'Marketplace', path: '/market' },
        ],
      },
    ];
  }

  return (
    <div
      className="kasi-sidebar bg-[var(--sidebar)] border-r border-[var(--border)] h-screen hidden md:flex flex-col fixed left-0 top-0 z-50 overflow-y-auto overflow-x-hidden"
      style={{ width: collapsed ? 72 : 230, transition: 'width 0.25s ease' }}
    >
      {/* Brand Header */}
      <div
        className={clsx(
          'flex items-center py-4',
          collapsed ? 'px-3 justify-center' : 'px-4 justify-between'
        )}
      >
        {!collapsed ? (
          <div className="flex items-center gap-2.5">
            <img src="/kasi.png" alt="Kasi" className="w-6 h-6 rounded-md" />
            <span className="font-display text-lg font-semibold tracking-[-0.03em] text-[var(--text)]">
              Kasi
            </span>
          </div>
        ) : (
          <img src="/kasi.png" alt="K" className="w-6 h-6 rounded-md" />
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={clsx(
            'p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer',
            collapsed && 'hidden'
          )}
          title="Collapse sidebar"
        >
          <PiSidebarSimple size={18} />
        </button>
      </div>

      {/* Categorized Navigation */}
      <nav className={clsx('flex-1 space-y-4 py-1', collapsed ? 'px-2' : 'px-3')}>
        {navGroups.map((group, groupIdx) => (
          <div key={groupIdx} className="space-y-1">
            {!collapsed && group.title && (
              <div className="px-3 pt-1 pb-1">
                <span className="font-mono-labels text-[10px] font-medium tracking-[0.08em] text-[var(--text-muted)] uppercase">
                  {group.title}
                </span>
              </div>
            )}
            {group.items.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/kasisalienceadministration' || item.path === '/dashboard'}
                onMouseEnter={(e) => handleItemHover(e, item.label)}
                onMouseLeave={handleItemLeave}
                className={({ isActive }) =>
                  clsx(
                    'kasi-nav-item flex items-center transition-all duration-150 group text-xs relative border',
                    collapsed
                      ? 'justify-center px-0 py-2.5 rounded-xl'
                      : 'gap-2.5 px-3.5 py-2.5 rounded-full',
                    isActive
                      ? 'kasi-nav-active bg-[var(--nav-active-bg)] text-[var(--nav-active-text)] border-[var(--nav-active-border)] font-semibold'
                      : 'border-transparent text-[var(--text-muted)] font-medium hover:text-[var(--text)] hover:bg-[var(--surface-muted)]'
                  )
                }
              >
                <item.icon size={17} className="kasi-nav-icon transition-colors duration-150 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
                {item.badgeKey && badgeCounts[item.badgeKey] > 0 && !collapsed && (
                  <span className="ml-auto px-1.5 py-0.5 min-w-[20px] h-5 rounded-full bg-[var(--accent)] text-[var(--on-accent)] text-[10px] font-bold flex items-center justify-center">
                    {badgeCounts[item.badgeKey]}
                  </span>
                )}
                {item.badgeKey && badgeCounts[item.badgeKey] > 0 && collapsed && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[var(--accent)] border border-[var(--sidebar)]" />
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Bottom Section */}
      <div className={clsx('border-t border-[var(--border)] space-y-1', collapsed ? 'p-2' : 'p-3')}>
        {!isAdmin && (
          <NavLink
            to="/settings"
            onMouseEnter={(e) => handleItemHover(e, 'Settings')}
            onMouseLeave={handleItemLeave}
            className={({ isActive }) =>
              clsx(
                'kasi-nav-item flex items-center transition-all duration-150 group text-xs relative border',
                collapsed
                  ? 'justify-center px-0 py-2.5 rounded-xl'
                  : 'gap-2.5 px-3.5 py-2.5 rounded-full',
                isActive
                  ? 'kasi-nav-active bg-[var(--nav-active-bg)] text-[var(--nav-active-text)] border-[var(--nav-active-border)] font-semibold'
                  : 'border-transparent text-[var(--text-muted)] font-medium hover:text-[var(--text)] hover:bg-[var(--surface-muted)]'
              )
            }
          >
            <PiGearSix size={18} className="kasi-nav-icon shrink-0" />
            {!collapsed && <span>Settings</span>}
          </NavLink>
        )}

        <div className={clsx('flex gap-1 pt-1', collapsed ? 'flex-col items-center' : 'items-center')}>
          {collapsed && (
            <button
              onClick={() => setCollapsed(false)}
              onMouseEnter={(e) => handleItemHover(e, 'Expand sidebar')}
              onMouseLeave={handleItemLeave}
              className="p-2 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] rounded-lg transition-colors cursor-pointer"
              title="Expand sidebar"
            >
              <PiSidebarSimple size={18} />
            </button>
          )}
        </div>

        {/* Business Card */}
        {!collapsed && user && (
          <div className="mt-2 px-3 py-2.5 bg-[var(--surface-muted)] rounded-xl border border-[var(--border)]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[var(--avatar-ink-bg)] text-[var(--avatar-ink-text)] border border-[var(--border)] flex items-center justify-center font-bold text-xs shrink-0">
                {getAvatarFirstLetter(isAdmin ? 'Kasi Admin' : user.business_name || 'K', 'K')}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[var(--text)] truncate">
                  {isAdmin ? 'Kasi Admin' : user.business_name || 'My Business'}
                </p>
                <p className="text-[11px] text-[var(--text-muted)] truncate">{getPlanStatusText()}</p>
              </div>
            </div>
          </div>
        )}

        {/* Upgrade Plan CTA Card */}
        {!collapsed && user && !isAdmin && user.subscription_tier !== 'premium' && (
          <div className="mt-2 px-3.5 py-3 bg-[var(--primary-soft)] border border-[var(--primary-soft-border)] rounded-xl relative overflow-hidden">
            <div className="relative">
              <div className="flex items-center justify-between gap-2 mb-1">
                <p className="font-mono-labels text-[10px] font-semibold text-[var(--text)] uppercase tracking-wider">
                  Upgrade Plan
                </p>
                <span className="px-1.5 py-0.5 rounded bg-[var(--accent)] text-[var(--on-accent)] font-mono-labels text-[9px] font-semibold uppercase">
                  Pro
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] mb-2.5 leading-relaxed">
                Unlock maximum payout routing split limits &amp; premium features.
              </p>
              <button
                onClick={() => navigate('/settings?tab=billing')}
                className="w-full text-center py-1.5 px-3 bg-[var(--ink-btn)] hover:bg-[var(--ink-btn-hover)] text-[var(--on-ink-btn)] rounded-lg text-[11px] font-semibold transition-colors cursor-pointer"
              >
                Upgrade Plan
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Collapsed Tooltip */}
      {collapsed && hoveredTooltip && (
        <div
          className="fixed z-[99999] pointer-events-none transition-all duration-150 animate-in fade-in zoom-in-95"
          style={{
            left: 74,
            top: hoveredTooltip.top,
            transform: 'translateY(-50%)',
          }}
        >
          <div className="relative bg-[#0B0F0C] text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-xl flex items-center whitespace-nowrap border border-white/10">
            <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 bg-[#0B0F0C] border-l border-b border-white/10 rotate-45" />
            <span>{hoveredTooltip.label}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;
