import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  MagnifyingGlass as Search,
  Storefront as Store,
  X,
  Truck,
  ChatText as MessageSquare,
  ShoppingBag,
  Question as HelpCircle,
} from '@phosphor-icons/react';
import api from '../../../api/axios';
import { formatCurrency } from '../../../utils/formatters';
import {
  AppSectionLabel,
  AppCard,
  AppPageHeader,
  PillButton,
  AppBadge,
} from '../../../components/ui/AppUI';

const CATEGORIES = [
  'All',
  'Fashion & Accessories',
  'Electronics & Devices',
  'Beauty & Personal Care',
  'Food & Consumables',
  'Logistics & Fulfilment',
  'Others',
];

export default function AppMarketplace() {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchContainerRef = useRef(null);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const searchQuery = searchParams.get('search') || '';
  const selectedCategory = searchParams.get('category') || 'All';
  const selectedVendor = searchParams.get('vendor') || 'All';
  const sortBy = searchParams.get('sort') || 'newest';

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/products/public');
      setProducts(res.data || []);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch marketplace products:', err);
      setError('Could not load products. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const vendors = useMemo(() => {
    const list = new Map();
    products.forEach((p) => {
      if (p.vendor) {
        list.set(p.vendor.business_name, p.vendor);
      }
    });
    return Array.from(list.values());
  }, [products]);

  const getWhatsAppLink = (vendor, product, customText = '') => {
    if (!vendor) return '#';
    const phone = vendor.phone || '';
    let cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.startsWith('0') && cleanPhone.length === 11) {
      cleanPhone = '234' + cleanPhone.slice(1);
    } else if (cleanPhone.length === 10 && !cleanPhone.startsWith('234')) {
      cleanPhone = '234' + cleanPhone;
    }

    const message =
      customText ||
      `Hi ${vendor.business_name}, I'm interested in buying your product "${product.name}" listed on Kasi Marketplace for ${formatCurrency(
        product.price
      )}. Can we chat and finalize this order?`;
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  };

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q) ||
          p.vendor?.business_name?.toLowerCase().includes(q)
      );
    }

    if (selectedCategory && selectedCategory !== 'All') {
      result = result.filter((p) => p.category === selectedCategory);
    }

    if (selectedVendor && selectedVendor !== 'All') {
      result = result.filter((p) => p.vendor?.business_name === selectedVendor);
    }

    if (sortBy === 'price_asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price_desc') {
      result.sort((a, b) => b.price - a.price);
    } else {
      result.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    }

    return result;
  }, [products, searchQuery, selectedCategory, selectedVendor, sortBy]);

  const suggestions = useMemo(() => {
    if (!searchQuery.trim()) return { terms: [], stores: [], products: [] };
    const query = searchQuery.toLowerCase().trim();

    const termsSet = new Set();
    CATEGORIES.forEach((c) => {
      if (c !== 'All' && c.toLowerCase().includes(query)) {
        termsSet.add(c);
      }
    });

    products.forEach((p) => {
      if (p.name?.toLowerCase().includes(query)) {
        const words = p.name.split(' ');
        words.forEach((w) => {
          if (w.toLowerCase().startsWith(query) && w.length > 3) {
            termsSet.add(w);
          }
        });
      }
    });

    const matchedStores = vendors
      .filter((v) => v.business_name?.toLowerCase().includes(query))
      .slice(0, 3);

    const matchedProducts = products
      .filter((p) => p.name?.toLowerCase().includes(query))
      .slice(0, 5);

    return {
      terms: Array.from(termsSet).slice(0, 4),
      stores: matchedStores,
      products: matchedProducts,
    };
  }, [searchQuery, products, vendors]);

  const updateFilters = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value && value !== 'All') {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  const handleSuggestionClick = (term) => {
    updateFilters('search', term);
    setShowSuggestions(false);
  };

  return (
    <div className="space-y-6">
      <AppPageHeader
        title="Marketplace"
        subtitle={`Discover verified catalogs from local sellers on Kasi · ${vendors.length} active store${
          vendors.length === 1 ? '' : 's'
        }`}
        actions={
          <Link to="/products" className="no-underline">
            <PillButton variant="outline">Manage My Store</PillButton>
          </Link>
        }
      />

      {/* Search + Category & Store Filters Card */}
      <AppCard className="space-y-4">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          {/* Search Input with Autocomplete Dropdown */}
          <div ref={searchContainerRef} className="relative flex-1 max-w-md w-full">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setShowSuggestions(true)}
              onChange={(e) => {
                updateFilters('search', e.target.value);
                setShowSuggestions(true);
              }}
              placeholder="Search products, stores, categories..."
              className="w-full h-10 pl-9.5 pr-9 bg-[var(--surface-subtle)] border border-[var(--border)] rounded-lg text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:bg-[var(--card)] focus:border-[var(--primary)] outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  updateFilters('search', '');
                  setShowSuggestions(false);
                }}
                aria-label="Clear search"
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
              >
                <X size={14} />
              </button>
            )}

            {showSuggestions && searchQuery.trim().length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1.5 bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-[0_18px_40px_rgba(0,0,0,0.16)] overflow-hidden z-[90] text-left">
                <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-[var(--border)]">
                  <div className="md:col-span-5 p-3.5 space-y-3">
                    <div className="space-y-1.5">
                      <AppSectionLabel className="block">Suggestions</AppSectionLabel>
                      {suggestions.terms.length > 0 ? (
                        <div className="flex flex-col gap-0.5 text-xs font-medium text-[var(--text)]">
                          {suggestions.terms.map((term, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => handleSuggestionClick(term)}
                              className="w-full text-left py-1.5 px-2 rounded-lg hover:bg-[var(--surface-subtle)] flex items-center gap-1.5 cursor-pointer"
                            >
                              <Search size={12} className="text-[var(--text-muted)]" />
                              <span>{term}</span>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[11px] text-[var(--text-muted)]">No suggested terms</p>
                      )}
                    </div>

                    <div className="space-y-1.5 pt-2.5 border-t border-[var(--border)]">
                      <AppSectionLabel className="block">Stores</AppSectionLabel>
                      {suggestions.stores.length > 0 ? (
                        <div className="flex flex-col gap-1 text-xs font-medium text-[var(--text)]">
                          {suggestions.stores.map((store) => (
                            <Link
                              key={store.id || store.public_id || store.business_name}
                              to={`/market/vendor/${store.id || store.public_id || store.user_id}`}
                              onClick={() => setShowSuggestions(false)}
                              className="w-full text-left py-1.5 px-2 rounded-lg hover:bg-[var(--surface-subtle)] flex items-center gap-2 no-underline text-[var(--text)]"
                            >
                              {store.logo_url ? (
                                <img src={store.logo_url} alt="" className="w-4 h-4 rounded-full object-cover" />
                              ) : (
                                <Store size={13} className="text-[var(--primary)]" />
                              )}
                              <span className="truncate">{store.business_name}</span>
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[11px] text-[var(--text-muted)]">No matching stores</p>
                      )}
                    </div>
                  </div>

                  <div className="md:col-span-7 p-3.5 space-y-1.5">
                    <AppSectionLabel className="block">Products</AppSectionLabel>
                    {suggestions.products.length > 0 ? (
                      <div className="flex flex-col gap-1.5">
                        {suggestions.products.map((p) => (
                          <Link
                            key={p.id}
                            to={`/market/product/${p.id}`}
                            onClick={() => setShowSuggestions(false)}
                            className="flex items-center gap-2.5 p-1.5 hover:bg-[var(--surface-subtle)] rounded-lg transition-colors no-underline"
                          >
                            <img
                              src={p.image_url || '/kasi.png'}
                              alt=""
                              className="w-9 h-9 object-cover rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] shrink-0"
                              onError={(e) => {
                                e.target.src = '/kasi.png';
                              }}
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-semibold text-[var(--text)] truncate">{p.name}</p>
                              <span className="text-[11px] font-mono text-[var(--primary)]">
                                {formatCurrency(p.price)}
                              </span>
                            </div>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11px] text-[var(--text-muted)]">No matching products</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Store & Sort Dropdowns */}
          <div className="flex flex-wrap gap-2.5 items-center shrink-0">
            <select
              value={selectedVendor}
              onChange={(e) => updateFilters('vendor', e.target.value)}
              aria-label="Filter by vendor"
              className="h-10 px-3 rounded-lg text-xs font-semibold bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--text)] focus:outline-none focus:border-[var(--primary)] cursor-pointer"
            >
              <option value="All">All Stores</option>
              {vendors.map((v) => (
                <option key={v.business_name} value={v.business_name}>
                  {v.business_name}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => updateFilters('sort', e.target.value)}
              aria-label="Sort products"
              className="h-10 px-3 rounded-lg text-xs font-semibold bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--text)] focus:outline-none focus:border-[var(--primary)] cursor-pointer"
            >
              <option value="newest">Newest Additions</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-0.5 scrollbar-hide">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => updateFilters('category', cat)}
                className={`shrink-0 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[var(--nav-active-bg)] text-[var(--nav-active-text)] border-[var(--nav-active-border)]'
                    : 'bg-[var(--surface-subtle)] text-[var(--text-muted)] border-[var(--border)] hover:text-[var(--text)] hover:border-[var(--border-strong)]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </AppCard>

      {/* Products Grid */}
      <div className="space-y-3.5">
        <div className="flex justify-between items-center">
          <AppSectionLabel>
            Showing {filteredProducts.length} Product{filteredProducts.length !== 1 ? 's' : ''}
          </AppSectionLabel>
          {(searchQuery || selectedCategory !== 'All' || selectedVendor !== 'All') && (
            <button
              type="button"
              onClick={() => setSearchParams(new URLSearchParams())}
              className="text-xs font-semibold text-[var(--primary)] hover:underline cursor-pointer"
            >
              Clear all filters
            </button>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div
                key={i}
                className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-3.5 space-y-3 animate-pulse"
              >
                <div className="aspect-square bg-[var(--surface-muted)] rounded-lg w-full" />
                <div className="h-3.5 bg-[var(--surface-muted)] rounded w-3/4" />
                <div className="h-4 bg-[var(--surface-muted)] rounded w-1/3" />
                <div className="h-8 bg-[var(--surface-muted)] rounded-lg w-full" />
              </div>
            ))}
          </div>
        ) : error ? (
          <AppCard className="p-10 text-center max-w-md mx-auto space-y-3.5">
            <HelpCircle size={36} className="mx-auto text-[var(--primary)]" />
            <h3 className="font-display font-semibold text-base text-[var(--text)]">Could not load catalog</h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">{error}</p>
            <PillButton variant="dark" onClick={fetchProducts}>
              Retry
            </PillButton>
          </AppCard>
        ) : filteredProducts.length === 0 ? (
          <AppCard className="p-10 text-center max-w-md mx-auto space-y-3.5">
            <ShoppingBag size={36} className="mx-auto text-[var(--text-muted)] opacity-50" />
            <h3 className="font-display font-semibold text-base text-[var(--text)]">No items found</h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Try adjusting your search or clearing the active filters.
            </p>
            <PillButton variant="dark" onClick={() => setSearchParams(new URLSearchParams())}>
              Reset Filters
            </PillButton>
          </AppCard>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 text-left">
            {filteredProducts.map((p) => {
              const isOutOfStock = p.in_stock === false || p.stock_quantity === 0;
              return (
                <article
                  key={p.id}
                  className="bg-[var(--card)] border border-[var(--border)] hover:border-[var(--border-strong)] rounded-xl p-3.5 shadow-[0_1px_2px_rgba(11,15,12,0.03)] transition-colors flex flex-col justify-between"
                >
                  <Link
                    to={`/market/product/${p.id}`}
                    className="relative aspect-square w-full bg-[var(--surface-subtle)] rounded-lg overflow-hidden group block border border-[var(--border)]"
                  >
                    <img
                      src={p.image_url || '/kasi.png'}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                      onError={(e) => {
                        e.target.src = '/kasi.png';
                      }}
                    />

                    <span className="absolute top-2.5 left-2.5">
                      <AppBadge tone="neutral">{p.category || 'General'}</AppBadge>
                    </span>

                    {p.delivery_available && (
                      <span className="absolute top-2.5 right-2.5">
                        <AppBadge tone="lime">
                          <Truck size={11} className="mr-1" /> Delivery
                        </AppBadge>
                      </span>
                    )}

                    {isOutOfStock && (
                      <div className="absolute inset-0 bg-black/55 backdrop-blur-2xs flex items-center justify-center">
                        <AppBadge tone="danger">Sold Out</AppBadge>
                      </div>
                    )}
                  </Link>

                  <div className="pt-3 space-y-3 flex-1 flex flex-col justify-between">
                    <div>
                      {p.vendor && (
                        <Link
                          to={`/market/vendor/${p.vendor.id || p.vendor.public_id || p.user_id}`}
                          className="inline-flex items-center gap-1 hover:underline no-underline"
                        >
                          <Store size={12} className="text-[var(--primary)]" />
                          <AppSectionLabel className="truncate">{p.vendor.business_name}</AppSectionLabel>
                        </Link>
                      )}
                      <h3 className="font-display font-semibold text-sm text-[var(--text)] line-clamp-1 mt-0.5 tracking-[-0.01em]">
                        <Link
                          to={`/market/product/${p.id}`}
                          className="hover:text-[var(--primary)] no-underline text-[var(--text)]"
                        >
                          {p.name}
                        </Link>
                      </h3>
                      <p className="text-xs text-[var(--text-muted)] line-clamp-2 mt-1 leading-relaxed">
                        {p.description || 'Tap details to inspect item.'}
                      </p>
                    </div>

                    <div className="space-y-2.5 pt-2.5 border-t border-[var(--border)]">
                      <div className="flex items-baseline justify-between">
                        <AppSectionLabel>Price</AppSectionLabel>
                        <span className="font-display font-bold text-base text-[var(--text)] tabular-nums">
                          {formatCurrency(p.price)}
                        </span>
                      </div>

                      <div className="flex gap-2">
                        <Link to={`/market/product/${p.id}`} className="flex-1 no-underline">
                          <PillButton variant="outline" size="sm" className="w-full">
                            Details
                          </PillButton>
                        </Link>

                        <a
                          href={getWhatsAppLink(p.vendor, p)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`flex-1 no-underline ${isOutOfStock ? 'opacity-50 pointer-events-none' : ''}`}
                        >
                          <PillButton variant="primary" size="sm" className="w-full">
                            <MessageSquare size={13} weight="fill" />
                            <span>Bargain</span>
                          </PillButton>
                        </a>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
