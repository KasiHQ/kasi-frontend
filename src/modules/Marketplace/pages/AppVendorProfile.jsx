import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin,
  Clock,
  Phone,
  ChatText as MessageSquare,
  MagnifyingGlass as Search,
  CaretRight as ChevronRight,
  ShoppingBag,
  ArrowSquareOut as ExternalLink,
  CaretLeft as ChevronLeft,
  X,
} from '@phosphor-icons/react';
import api from '../../../api/axios';
import { formatCurrency, getAvatarInitials } from '../../../utils/formatters';
import { AppSectionLabel, AppCard, PillButton, AppBadge } from '../../../components/ui/AppUI';

export default function AppVendorProfile() {
  const { vendorId } = useParams();
  const [vendor, setVendor] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy] = useState('newest');
  const [showPhone, setShowPhone] = useState(false);

  useEffect(() => {
    const fetchVendorData = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/api/products/public/vendor/${vendorId}`);
        setVendor(res.data.vendor);
        setProducts(res.data.products || []);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch public vendor details:', err);
        setError('The vendor you are looking for does not exist or has been deactivated.');
      } finally {
        setLoading(false);
      }
    };
    fetchVendorData();
  }, [vendorId]);

  const categoriesList = useMemo(() => {
    const list = new Set(['All']);
    products.forEach((p) => {
      if (p.category) list.add(p.category);
    });
    return Array.from(list);
  }, [products]);

  const getWhatsAppLink = (vendorObj, productObj, customText = '') => {
    if (!vendorObj) return '#';
    const phone = vendorObj.phone || '';
    let cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.startsWith('0') && cleanPhone.length === 11) {
      cleanPhone = '234' + cleanPhone.slice(1);
    } else if (cleanPhone.length === 10 && !cleanPhone.startsWith('234')) {
      cleanPhone = '234' + cleanPhone;
    }

    const message =
      customText ||
      (productObj
        ? `Hi ${vendorObj.business_name}, I'm interested in buying "${productObj.name}" (${formatCurrency(
            productObj.price
          )}) from your Kasi store.`
        : `Hi ${vendorObj.business_name}, I'm interested in buying your products listed on your Kasi Marketplace page. Can we chat?`);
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
          p.brand?.toLowerCase().includes(q)
      );
    }

    if (selectedCategory && selectedCategory !== 'All') {
      result = result.filter((p) => p.category === selectedCategory);
    }

    if (sortBy === 'price_asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price_desc') {
      result.sort((a, b) => b.price - a.price);
    } else {
      result.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    }

    return result;
  }, [products, searchQuery, selectedCategory, sortBy]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
        <div className="lg:col-span-4 h-80 bg-[var(--surface-muted)] rounded-xl" />
        <div className="lg:col-span-8 space-y-4">
          <div className="h-12 bg-[var(--surface-muted)] rounded-xl w-full" />
          <div className="h-80 bg-[var(--surface-muted)] rounded-xl w-full" />
        </div>
      </div>
    );
  }

  if (error || !vendor) {
    return (
      <AppCard className="max-w-md mx-auto p-10 text-center space-y-4">
        <X size={28} className="mx-auto text-[var(--badge-danger-text)]" />
        <h3 className="font-display text-base font-semibold text-[var(--text)]">Store Not Found</h3>
        <p className="text-xs text-[var(--text-muted)] leading-relaxed">{error}</p>
        <Link to="/market" className="no-underline inline-block">
          <PillButton variant="dark">Return to Marketplace</PillButton>
        </Link>
      </AppCard>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] select-none">
          <Link to="/market" className="hover:text-[var(--text)] transition-colors no-underline text-[var(--text-muted)]">
            Marketplace
          </Link>
          <ChevronRight size={13} className="shrink-0 opacity-60" />
          <span className="text-[var(--text)] font-semibold truncate">Store: {vendor.business_name}</span>
        </nav>

        <Link to="/market" className="no-underline">
          <PillButton variant="outline" size="sm">
            <ChevronLeft size={14} />
            Back to Catalog
          </PillButton>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Vendor Profile Card */}
        <div className="lg:col-span-4 space-y-4">
          <AppCard className="space-y-5">
            <div className="flex flex-col items-center text-center space-y-3 border-b border-[var(--border)] pb-5">
              {vendor.logo_url ? (
                <img
                  src={vendor.logo_url}
                  alt={vendor.business_name}
                  className="w-20 h-20 rounded-full border border-[var(--border)] object-cover"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-[var(--primary)] text-[var(--on-primary)] flex items-center justify-center font-bold text-2xl">
                  {getAvatarInitials(vendor.business_name, 'S')}
                </div>
              )}
              <div className="space-y-1.5">
                <h2 className="font-display text-lg font-semibold tracking-[-0.02em] text-[var(--text)]">
                  {vendor.business_name}
                </h2>
                <div className="flex items-center justify-center gap-1.5 flex-wrap">
                  <AppBadge tone="success" dot>
                    Verified Seller
                  </AppBadge>
                  <AppBadge tone="lime">Active on Kasi</AppBadge>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              {showPhone ? (
                <div className="w-full py-2.5 px-3.5 bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--text)] font-mono font-semibold rounded-lg text-center flex items-center justify-center gap-2 text-xs select-all">
                  <Phone size={14} />
                  {vendor.phone || 'No phone number uploaded'}
                </div>
              ) : (
                <PillButton variant="primary" className="w-full" onClick={() => setShowPhone(true)}>
                  <Phone size={14} />
                  Show Contact Line
                </PillButton>
              )}

              <a
                href={getWhatsAppLink(vendor)}
                target="_blank"
                rel="noopener noreferrer"
                className="block no-underline"
              >
                <PillButton variant="outline" className="w-full">
                  <MessageSquare size={14} weight="fill" />
                  Chat on WhatsApp
                </PillButton>
              </a>
            </div>

            <div className="space-y-3.5 pt-1 text-xs">
              {vendor.address && (
                <div className="flex gap-2.5 items-start">
                  <MapPin size={15} className="text-[var(--text-muted)] shrink-0 mt-0.5" />
                  <div>
                    <AppSectionLabel className="block mb-0.5">Location</AppSectionLabel>
                    <span className="font-semibold text-[var(--text)] leading-snug">{vendor.address}</span>
                    {vendor.store_google_maps_link && (
                      <a
                        href={vendor.store_google_maps_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--primary)] hover:underline font-semibold text-[11px] flex items-center gap-1 mt-1"
                      >
                        Google Maps Link <ExternalLink size={11} />
                      </a>
                    )}
                  </div>
                </div>
              )}

              <div className="flex gap-2.5 items-start">
                <Clock size={15} className="text-[var(--text-muted)] shrink-0 mt-0.5" />
                <div>
                  <AppSectionLabel className="block mb-0.5">Opening Hours</AppSectionLabel>
                  <span className="font-semibold text-[var(--text)]">{vendor.opening_hours || 'Not specified'}</span>
                </div>
              </div>
            </div>
          </AppCard>

          <AppCard className="space-y-2">
            <AppSectionLabel className="block">About the Merchant</AppSectionLabel>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              {vendor.business_bio || 'This merchant has not set up a public business bio overview yet.'}
            </p>
          </AppCard>
        </div>

        {/* Right Column: Store Catalog */}
        <div className="lg:col-span-8 space-y-4">
          <AppCard className="space-y-4">
            <div className="flex flex-col md:flex-row gap-3 items-start md:items-center justify-between">
              <div>
                <AppSectionLabel className="block mb-0.5">Storefront</AppSectionLabel>
                <h3 className="font-display font-semibold text-base text-[var(--text)] tracking-[-0.02em]">
                  Seller Catalog ({filteredProducts.length} items)
                </h3>
              </div>

              <div className="relative w-full md:max-w-xs">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search inside this store..."
                  className="w-full h-9 pl-8.5 pr-3 border border-[var(--border)] bg-[var(--surface-subtle)] rounded-lg text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:bg-[var(--card)] focus:border-[var(--primary)] outline-none transition-colors"
                />
              </div>
            </div>

            {categoriesList.length > 2 && (
              <div className="flex gap-1.5 overflow-x-auto pb-0.5 scrollbar-hide">
                {categoriesList.map((cat) => {
                  const isActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[var(--nav-active-bg)] text-[var(--nav-active-text)] border-[var(--nav-active-border)]'
                          : 'bg-[var(--surface-subtle)] text-[var(--text-muted)] border-[var(--border)] hover:text-[var(--text)]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}
          </AppCard>

          {filteredProducts.length === 0 ? (
            <AppCard className="p-10 text-center space-y-3.5">
              <ShoppingBag size={36} className="mx-auto text-[var(--text-muted)] opacity-50" />
              <h4 className="font-display text-base font-semibold text-[var(--text)]">No products found</h4>
              <p className="text-xs text-[var(--text-muted)] max-w-xs mx-auto">
                This vendor has no products matching the active filters or search terms.
              </p>
              <PillButton
                variant="dark"
                size="sm"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
              >
                Reset Store Filter
              </PillButton>
            </AppCard>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {filteredProducts.map((p) => {
                const isOutOfStock = p.in_stock === false || p.stock_quantity === 0;
                return (
                  <article
                    key={p.id}
                    className="bg-[var(--card)] border border-[var(--border)] hover:border-[var(--border-strong)] rounded-xl p-3 transition-colors flex flex-col justify-between"
                  >
                    <Link
                      to={`/market/product/${p.id}`}
                      className="relative aspect-square bg-[var(--surface-subtle)] border border-[var(--border)] rounded-lg overflow-hidden group block"
                    >
                      <img
                        src={p.image_url || '/kasi.png'}
                        alt={p.name}
                        className="w-full h-full object-cover group-hover:scale-103 transition-transform"
                        onError={(e) => {
                          e.target.src = '/kasi.png';
                        }}
                      />
                      <span className="absolute top-2 left-2">
                        <AppBadge tone="neutral">{p.category || 'General'}</AppBadge>
                      </span>
                      {isOutOfStock && (
                        <div className="absolute inset-0 bg-black/55 backdrop-blur-xs flex items-center justify-center">
                          <AppBadge tone="danger">Sold Out</AppBadge>
                        </div>
                      )}
                    </Link>

                    <div className="pt-3 space-y-3 flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="font-display font-semibold text-sm text-[var(--text)] line-clamp-1">
                          {p.name}
                        </h4>
                        <p className="text-xs text-[var(--text-muted)] line-clamp-2 mt-1 min-h-[2rem]">
                          {p.description || 'No description provided by merchant.'}
                        </p>
                      </div>

                      <div className="space-y-2.5 pt-2 border-t border-[var(--border)]">
                        <div className="flex justify-between items-baseline">
                          <AppSectionLabel>Price</AppSectionLabel>
                          <span className="text-sm text-[var(--text)] font-display font-bold tabular-nums">
                            {formatCurrency(p.price)}
                          </span>
                        </div>

                        <div className="flex gap-1.5">
                          <Link to={`/market/product/${p.id}`} className="flex-1 no-underline">
                            <PillButton variant="outline" size="xs" className="w-full">
                              Details
                            </PillButton>
                          </Link>
                          <a
                            href={getWhatsAppLink(vendor, p)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`flex-1 no-underline ${isOutOfStock ? 'opacity-50 pointer-events-none' : ''}`}
                          >
                            <PillButton variant="primary" size="xs" className="w-full">
                              <MessageSquare size={11} weight="fill" />
                              Bargain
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
    </div>
  );
}
