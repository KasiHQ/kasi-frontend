import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  SquaresFour as LayoutDashboard,
  ChatText as MessageSquare,
  Package,
  Truck,
  DotsThree as MoreHorizontal,
  Users,
  GearSix as Settings,
  TrendUp as TrendingUp,
  SignOut as LogOut,
  X,
  Briefcase,
  CalendarBlank as Calendar,
  CurrencyDollar as DollarSign,
  Compass,
} from '@phosphor-icons/react';
import clsx from 'clsx';
import { useAuth } from '../../context/AuthContext';
import { conversationAPI } from '../../api/conversations';

const BottomNav = () => {
  const [moreOpen, setMoreOpen] = useState(false);
  const [badgeCounts, setBadgeCounts] = useState({ chats: 0, logistics: 0 });
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user?.is_admin) return;

    const fetchCounts = async () => {
      try {
        const res = await conversationAPI.getPipeline();
        if (res && res.data) {
          setBadgeCounts({
            chats: res.data['Requires Attention'] || 0,
            logistics: res.data['Paid'] || 0,
          });
        }
      } catch {
        // silent fail
      }
    };

    fetchCounts();
    const interval = setInterval(fetchCounts, 15000);
    return () => clearInterval(interval);
  }, [user]);

  const isService = user?.business_type === 'service';

  const mainTabs = isService
    ? [
        { icon: LayoutDashboard, label: 'Home', path: '/dashboard' },
        { icon: MessageSquare, label: 'Chats', path: '/chats', badgeKey: 'chats' },
        { icon: Briefcase, label: 'Services', path: '/services' },
        { icon: Calendar, label: 'Bookings', path: '/bookings' },
      ]
    : [
        { icon: LayoutDashboard, label: 'Home', path: '/dashboard' },
        { icon: MessageSquare, label: 'Chats', path: '/chats', badgeKey: 'chats' },
        { icon: Package, label: 'Store', path: '/products' },
        { icon: Truck, label: 'Fulfilment', path: '/fulfilment', badgeKey: 'logistics' },
      ];

  const moreItems = [
    { icon: Users, label: 'Customers', path: '/customers' },
    { icon: DollarSign, label: 'Finance Audit', path: '/payments' },
    { icon: TrendingUp, label: 'Analytics', path: '/analytics' },
    { icon: Compass, label: 'Marketplace', path: '/market' },
    ...(isService ? [{ icon: Truck, label: 'Fulfilment', path: '/fulfilment' }] : []),
    { icon: Settings, label: 'Settings', path: '/settings' },
  ];

  const handleLogout = () => {
    setMoreOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <>
      {moreOpen && (
        <div
          className="md:hidden fixed inset-0 z-[998] bg-[#0B0F0C]/45 backdrop-blur-[2px]"
          onClick={() => setMoreOpen(false)}
        />
      )}

      {moreOpen && (
        <div className="md:hidden fixed bottom-16 left-0 right-0 z-[999] px-3 pb-2 animate-in slide-in-from-bottom-4 duration-200">
          <div className="bg-[var(--card)] rounded-xl shadow-[0_16px_40px_rgba(11,15,12,0.18)] border border-[var(--border)] overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
              <span className="font-mono-labels text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--text-muted)]">
                Navigation
              </span>
              <button
                onClick={() => setMoreOpen(false)}
                className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] rounded-lg transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-2 space-y-0.5">
              {moreItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMoreOpen(false)}
                  className={({ isActive }) =>
                    clsx(
                      'flex items-center gap-3 px-3.5 py-2.5 rounded-lg transition-all duration-150 text-xs border',
                      isActive
                        ? 'kasi-nav-active bg-[var(--nav-active-bg)] text-[var(--nav-active-text)] border-[var(--nav-active-border)] font-semibold'
                        : 'border-transparent text-[var(--text-muted)] font-medium hover:text-[var(--text)] hover:bg-[var(--surface-muted)]'
                    )
                  }
                >
                  <item.icon size={18} />
                  <span>{item.label}</span>
                </NavLink>
              ))}

              <div className="border-t border-[var(--border)] mt-1 pt-1">
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-3.5 py-2.5 w-full text-[#DC2626] hover:bg-[var(--badge-danger-bg)] rounded-lg transition-all duration-150 font-medium text-xs cursor-pointer"
                >
                  <LogOut size={18} />
                  <span>Log out</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-[997] bg-[var(--sidebar)]/95 backdrop-blur-md border-t border-[var(--border)] safe-area-bottom">
        <div className="flex items-center justify-around h-16 px-2">
          {mainTabs.map((tab) => (
            <NavLink
              key={tab.path}
              to={tab.path}
              className={({ isActive }) =>
                clsx(
                  'flex flex-col items-center justify-center gap-0.5 flex-1 h-full transition-colors duration-150',
                  isActive ? 'text-[var(--text)] font-semibold' : 'text-[var(--text-muted)]'
                )
              }
            >
              <div className="relative">
                <tab.icon size={21} />
                {tab.badgeKey && badgeCounts[tab.badgeKey] > 0 && (
                  <span className="absolute -top-1 -right-2 px-1 min-w-[15px] h-3.5 rounded-full bg-[var(--accent)] text-[var(--on-accent)] text-[8px] font-bold flex items-center justify-center leading-none">
                    {badgeCounts[tab.badgeKey] > 99 ? '99+' : badgeCounts[tab.badgeKey]}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-medium">{tab.label}</span>
            </NavLink>
          ))}

          <button
            onClick={() => setMoreOpen(!moreOpen)}
            className={clsx(
              'flex flex-col items-center justify-center gap-0.5 flex-1 h-full transition-colors duration-150 cursor-pointer',
              moreOpen ? 'text-[var(--text)] font-semibold' : 'text-[var(--text-muted)]'
            )}
          >
            <MoreHorizontal size={21} />
            <span className="text-[10px] font-medium">More</span>
          </button>
        </div>
      </nav>
    </>
  );
};

export default BottomNav;
