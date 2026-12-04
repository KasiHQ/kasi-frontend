import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { SquaresFour as LayoutDashboard, ChatText as MessageSquare, Package, Truck, DotsThree as MoreHorizontal, Users, GearSix as Settings, TrendUp as TrendingUp, SignOut as LogOut, X, Sun, Moon, SidebarSimple as PanelLeft, Browser as PanelTop, Briefcase, CalendarBlank as Calendar, CurrencyDollar as DollarSign, Storefront as Store } from '@phosphor-icons/react';
import clsx from 'clsx';
import { useTheme } from '../../context/ThemeContext';
import { useLayout } from '../../context/LayoutContext';
import { useAuth } from '../../context/AuthContext';
import { conversationAPI } from '../../api/conversations';

const BottomNav = () => {
  const [moreOpen, setMoreOpen] = useState(false);
  const [badgeCounts, setBadgeCounts] = useState({ chats: 0, logistics: 0 });
  const { isDark, toggleTheme } = useTheme();
  const { layout, toggleLayout } = useLayout();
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
            logistics: res.data['Paid'] || 0
          });
        }
      } catch (err) {
        // silent fail
      }
    };

    fetchCounts();
    const interval = setInterval(fetchCounts, 15000);
    return () => clearInterval(interval);
  }, [user]);

  const isService = user?.business_type === 'service';

  const mainTabs = isService ? [
    { icon: LayoutDashboard, label: 'Home', path: '/dashboard' },
    { icon: MessageSquare, label: 'Chats', path: '/chats', badgeKey: 'chats' },
    { icon: Briefcase, label: 'Services', path: '/services' },
    { icon: Calendar, label: 'Bookings', path: '/bookings' },
  ] : [
    { icon: LayoutDashboard, label: 'Home', path: '/dashboard' },
    { icon: MessageSquare, label: 'Chats', path: '/chats', badgeKey: 'chats' },
    { icon: Package, label: 'Store', path: '/products' },
    { icon: Truck, label: 'Fulfilment', path: '/fulfilment', badgeKey: 'logistics' },
  ];

  const moreItems = [
    { icon: Users, label: 'Customers', path: '/customers' },
    { icon: DollarSign, label: 'Finance Audit', path: '/payments' },
    { icon: TrendingUp, label: 'Analytics', path: '/analytics' },
    { icon: Store, label: 'Marketplace', path: '/market' },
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
      {/* More menu overlay */}
      {moreOpen && (
        <div className="md:hidden fixed inset-0 z-[998] bg-black/40 backdrop-blur-sm" onClick={() => setMoreOpen(false)} />
      )}

      {/* More menu slide-up panel */}
      {moreOpen && (
        <div className="md:hidden fixed bottom-16 left-0 right-0 z-[999] px-3 pb-2 animate-in slide-in-from-bottom-4 duration-200">
          <div className="bg-white rounded-3xl shadow-xl border border-[#E4E8DF] overflow-hidden">
            {/* Header strip */}
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#E4E8DF]">
              <span className="font-display text-sm font-semibold text-[#0B0F0C]">More</span>
              <div className="flex items-center gap-1">
                {/*
                <button onClick={toggleTheme} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                  {isDark ? <Sun size={18} /> : <Moon size={18} />}
                </button>
                */}
                <button onClick={toggleLayout} className="p-2 text-[#4E5851] hover:text-[#0B0F0C] hover:bg-[#ECEFE8] rounded-full transition-colors">
                  {layout === 'sidebar' ? <PanelTop size={18} /> : <PanelLeft size={18} />}
                </button>
                <button onClick={() => setMoreOpen(false)} className="p-2 text-[#4E5851] hover:text-[#0B0F0C] hover:bg-[#ECEFE8] rounded-full transition-colors">
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Menu items */}
            <div className="p-2 space-y-0.5">
              {moreItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMoreOpen(false)}
                  className={({ isActive }) =>
                    clsx(
                      'flex items-center gap-3 px-3.5 py-2.5 rounded-full transition-all duration-200 text-sm',
                      isActive
                        ? 'text-white bg-[#0B0F0C] font-semibold'
                        : 'text-[#4E5851] font-medium hover:text-[#0B0F0C] hover:bg-[#ECEFE8]'
                    )
                  }
                >
                  <item.icon size={20} />
                  <span>{item.label}</span>
                </NavLink>
              ))}

              <div className="border-t border-[#E4E8DF] mt-1 pt-1">
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-3.5 py-2.5 w-full text-[#4E5851] hover:text-red-600 hover:bg-red-50 rounded-full transition-all duration-200 font-medium text-sm"
                >
                  <LogOut size={20} />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Nav Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-[997] bg-white/95 dark:bg-[#181B18]/95 backdrop-blur-md border-t border-[#E4E8DF] dark:border-[#2B302B] safe-area-bottom">
        <div className="flex items-center justify-around h-16 px-2">
          {mainTabs.map((tab) => (
            <NavLink
              key={tab.path}
              to={tab.path}
              className={({ isActive }) =>
                clsx(
                  'flex flex-col items-center justify-center gap-0.5 flex-1 h-full transition-colors duration-200',
                  isActive ? 'text-[#0B0F0C] dark:text-[#DBF361] font-semibold' : 'text-[#6B756D]'
                )
              }
            >
              <div className="relative">
                <tab.icon size={22} strokeWidth={1.8} />
                {tab.badgeKey && badgeCounts[tab.badgeKey] > 0 && (
                  <span className="absolute -top-1 -right-2 px-1 min-w-[15px] h-3.5 rounded-full bg-[#1A7A4A] text-white text-[8px] font-bold flex items-center justify-center shadow-xs leading-none">
                    {badgeCounts[tab.badgeKey] > 99 ? '99+' : badgeCounts[tab.badgeKey]}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-medium">{tab.label}</span>
            </NavLink>
          ))}

          {/* More button */}
          <button
            onClick={() => setMoreOpen(!moreOpen)}
            className={clsx(
              'flex flex-col items-center justify-center gap-0.5 flex-1 h-full transition-colors duration-200',
              moreOpen ? 'text-[#0B0F0C] dark:text-[#DBF361] font-semibold' : 'text-[#6B756D]'
            )}
          >
            <MoreHorizontal size={22} strokeWidth={1.8} />
            <span className="text-[10px] font-medium">More</span>
          </button>
        </div>
      </nav>
    </>
  );
};

export default BottomNav;
