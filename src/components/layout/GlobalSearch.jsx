import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MagnifyingGlass as Search,
  Package,
  Users,
  FileText,
  CaretRight as ChevronRight,
  SquaresFour as LayoutDashboard,
  GearSix as Settings,
  CalendarBlank as Calendar,
  Briefcase,
  Truck,
  ChatText as MessageSquare,
  Compass,
  CurrencyDollar as DollarSign,
} from '@phosphor-icons/react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const GlobalSearch = () => {
  const { user } = useAuth();
  const isService = user?.business_type === 'service';

  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [results, setResults] = useState({ pages: [], products: [], clients: [], invoices: [] });
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef(null);
  const navigate = useNavigate();

  const ALL_PAGES = isService
    ? [
        { title: 'Home', path: '/dashboard', icon: LayoutDashboard },
        { title: 'Schedule', path: '/bookings', icon: Calendar },
        { title: 'Chats', path: '/chats', icon: MessageSquare },
        { title: 'Clients', path: '/customers', icon: Users },
        { title: 'Services', path: '/services', icon: Briefcase },
        { title: 'Analytics', path: '/analytics', icon: LayoutDashboard },
        { title: 'Finance Audit', path: '/payments', icon: DollarSign },
        { title: 'Marketplace', path: '/market', icon: Compass },
        { title: 'Settings', path: '/settings', icon: Settings },
      ]
    : [
        { title: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { title: 'Chats', path: '/chats', icon: MessageSquare },
        { title: 'Store', path: '/products', icon: Package },
        { title: 'Fulfilment', path: '/fulfilment', icon: Truck },
        { title: 'Customers', path: '/customers', icon: Users },
        { title: 'Analytics', path: '/analytics', icon: LayoutDashboard },
        { title: 'Finance Audit', path: '/payments', icon: DollarSign },
        { title: 'Marketplace', path: '/market', icon: Compass },
        { title: 'Invoices', path: '/invoices', icon: FileText },
        { title: 'Settings', path: '/settings', icon: Settings },
      ];

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults({ pages: [], products: [], clients: [], invoices: [] });
      setLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const matchedPages = ALL_PAGES.filter((p) =>
          p.title.toLowerCase().includes(query.toLowerCase())
        );

        const [prodRes, invRes] = await Promise.all(
          [
            isService ? api.get('/api/services/') : api.get('/api/products/'),
            api.get('/api/invoices/'),
          ].map((p) => p.catch(() => ({ data: [] })))
        );

        const matchedProducts = (Array.isArray(prodRes.data) ? prodRes.data : [])
          .filter(
            (p) =>
              p.name?.toLowerCase().includes(query.toLowerCase()) ||
              p.brand?.toLowerCase().includes(query.toLowerCase())
          )
          .slice(0, 3);

        const matchedInvoices = (Array.isArray(invRes.data) ? invRes.data : [])
          .filter(
            (i) =>
              i.reference?.toLowerCase().includes(query.toLowerCase()) ||
              i.customer?.name?.toLowerCase().includes(query.toLowerCase()) ||
              i.customer_name?.toLowerCase().includes(query.toLowerCase())
          )
          .slice(0, 3);

        setResults({
          pages: matchedPages,
          products: matchedProducts,
          clients: [],
          invoices: matchedInvoices,
        });
      } catch (err) {
        console.error('Search error', err);
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (path) => {
    navigate(path);
    setIsOpen(false);
    setQuery('');
  };

  return (
    <div ref={wrapperRef} className="relative w-full">
      <div className="relative flex items-center">
        <Search size={15} className="absolute left-3.5 text-[var(--text-muted)]" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => query.trim().length > 0 && setIsOpen(true)}
          placeholder="Search products, invoices..."
          className="w-full pl-9 pr-4 py-2 bg-[var(--surface-muted)] border border-[var(--border)] rounded-full text-xs focus:outline-none focus:bg-[var(--card)] focus:border-[var(--primary)] transition-all text-[var(--text)] placeholder:text-[var(--text-muted)]"
        />
        {loading && (
          <div className="absolute right-3 w-3.5 h-3.5 border-2 border-[var(--border-strong)] border-t-[var(--primary)] rounded-full animate-spin" />
        )}
      </div>

      {isOpen && query.trim().length >= 2 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-[var(--card)] rounded-xl shadow-[0_12px_32px_rgba(11,15,12,0.14)] border border-[var(--border)] overflow-hidden z-50">
          <div className="max-h-[380px] overflow-y-auto py-2 scrollbar-hide">
            {results.pages.length > 0 && (
              <div className="mb-2">
                <div className="px-3.5 py-1 font-mono-labels text-[10px] font-medium text-[var(--text-muted)] uppercase tracking-[0.08em]">
                  Navigation
                </div>
                {results.pages.map((page) => (
                  <button
                    key={page.path}
                    onClick={() => handleSelect(page.path)}
                    className="w-full text-left px-3.5 py-2 hover:bg-[var(--surface-subtle)] flex items-center justify-between group transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <page.icon
                        size={14}
                        className="text-[var(--text-muted)] group-hover:text-[var(--primary)] transition-colors"
                      />
                      <span className="text-xs font-medium text-[var(--text)]">{page.title}</span>
                    </div>
                    <ChevronRight
                      size={13}
                      className="text-[var(--text-muted)] opacity-0 group-hover:opacity-100 transition-opacity"
                    />
                  </button>
                ))}
              </div>
            )}

            {results.products.length > 0 && (
              <div className="mb-2">
                <div className="px-3.5 py-1 font-mono-labels text-[10px] font-medium text-[var(--text-muted)] uppercase tracking-[0.08em]">
                  {isService ? 'Services' : 'Products'}
                </div>
                {results.products.map((prod) => (
                  <button
                    key={prod.id}
                    onClick={() => handleSelect(isService ? '/services' : '/products')}
                    className="w-full text-left px-3.5 py-2 hover:bg-[var(--surface-subtle)] flex items-center justify-between group transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-[var(--surface-muted)] flex items-center justify-center shrink-0 overflow-hidden border border-[var(--border)]">
                        {prod.image_url ? (
                          <img src={prod.image_url} alt="" className="w-full h-full object-cover" />
                        ) : isService ? (
                          <Briefcase size={14} className="text-[var(--text-muted)]" />
                        ) : (
                          <Package size={14} className="text-[var(--text-muted)]" />
                        )}
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-[var(--text)] leading-tight">
                          {prod.name}
                        </div>
                        <div className="text-[11px] text-[var(--primary)] font-semibold tabular-nums">
                          ₦{Number(prod.price).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {results.invoices.length > 0 && (
              <div className="mb-2">
                <div className="px-3.5 py-1 font-mono-labels text-[10px] font-medium text-[var(--text-muted)] uppercase tracking-[0.08em]">
                  Invoices
                </div>
                {results.invoices.map((inv) => (
                  <button
                    key={inv.id}
                    onClick={() => handleSelect('/payments')}
                    className="w-full text-left px-3.5 py-2 hover:bg-[var(--surface-subtle)] flex items-center justify-between group transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <FileText
                        size={14}
                        className="text-[var(--text-muted)] group-hover:text-[var(--primary)] transition-colors"
                      />
                      <div>
                        <div className="text-xs font-semibold font-mono text-[var(--text)] leading-tight">
                          {inv.reference}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          {inv.customer?.name || inv.customer_name || 'Customer'}
                        </div>
                      </div>
                    </div>
                    <div className="text-xs font-semibold text-[var(--text)] tabular-nums">
                      ₦{Number(inv.total_amount ?? inv.grand_total ?? 0).toLocaleString()}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {!loading &&
              results.pages.length === 0 &&
              results.products.length === 0 &&
              results.invoices.length === 0 && (
                <div className="px-4 py-7 text-center">
                  <Search size={20} className="mx-auto text-[var(--text-muted)] opacity-50 mb-1.5" />
                  <p className="text-xs font-semibold text-[var(--text)]">No results found</p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    Try searching for a different keyword
                  </p>
                </div>
              )}
          </div>
        </div>
      )}
    </div>
  );
};

export default GlobalSearch;
