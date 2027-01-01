import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Storefront as Store,
  X,
  Phone,
  MapPin,
  ArrowSquareOut as ExternalLink,
  ChatText as MessageSquare,
  ArrowLeft,
  CaretRight as ChevronRight,
} from '@phosphor-icons/react';
import api from '../../../api/axios';
import { formatCurrency, getAvatarInitials } from '../../../utils/formatters';
import {
  AppSectionLabel,
  AppCard,
  PillButton,
  AppBadge,
  AppTable,
  AppThead,
  AppTh,
  AppTbody,
} from '../../../components/ui/AppUI';

export default function AppProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [productsList, setProductsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const detailRes = await api.get(`/api/products/public/${id}`);
        setProduct(detailRes.data);
        setActiveImageIdx(0);

        const listRes = await api.get('/api/products/public');
        setProductsList(listRes.data || []);
      } catch (err) {
        console.error('Failed to load product details:', err);
        setError('The product you are looking for does not exist or has been deactivated.');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  const getWhatsAppLink = (vendor, prod, customText = '') => {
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
      `Hi ${vendor.business_name}, I'm interested in buying your product "${prod.name}" listed on Kasi Marketplace for ${formatCurrency(
        prod.price
      )}. Can we chat and finalize this order?`;
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  };

  const comparisonProducts = useMemo(() => {
    if (!product || !productsList.length) return [];
    return productsList
      .filter(
        (p) =>
          p.category === product.category &&
          p.id !== product.id &&
          p.vendor?.business_name !== product.vendor?.business_name
      )
      .slice(0, 3);
  }, [product, productsList]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-7 bg-[var(--surface-muted)] rounded-lg w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 aspect-square bg-[var(--surface-muted)] rounded-xl" />
          <div className="lg:col-span-7 space-y-4">
            <div className="h-8 bg-[var(--surface-muted)] rounded-lg w-3/4" />
            <div className="h-7 bg-[var(--surface-muted)] rounded-lg w-1/3" />
            <div className="h-32 bg-[var(--surface-muted)] rounded-xl w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <AppCard className="max-w-md mx-auto p-10 text-center space-y-4">
        <X size={28} className="mx-auto text-[var(--badge-danger-text)]" />
        <h3 className="font-display text-base font-semibold text-[var(--text)]">Product Not Found</h3>
        <p className="text-xs text-[var(--text-muted)] leading-relaxed">{error}</p>
        <Link to="/market" className="no-underline inline-block">
          <PillButton variant="dark">Return to Marketplace</PillButton>
        </Link>
      </AppCard>
    );
  }

  const isOutOfStock = product.in_stock === false || product.stock_quantity === 0;

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb + Back Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] select-none">
          <Link to="/market" className="hover:text-[var(--text)] transition-colors no-underline text-[var(--text-muted)]">
            Marketplace
          </Link>
          <ChevronRight size={13} className="shrink-0 opacity-60" />
          <span>{product.category || 'General'}</span>
          <ChevronRight size={13} className="shrink-0 opacity-60" />
          <span className="text-[var(--text)] font-semibold truncate max-w-[220px]">{product.name}</span>
        </nav>

        <PillButton variant="outline" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft size={14} />
          Back
        </PillButton>
      </div>

      {/* Product Media + Main Info */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-3">
          <div className="relative aspect-square bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
            <img
              src={
                product.images && product.images.length > 0
                  ? product.images[activeImageIdx]?.image_url
                  : product.image_url || '/kasi.png'
              }
              alt={product.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = '/kasi.png';
              }}
            />

            <span className="absolute top-3 left-3">
              <AppBadge tone="lime">{product.category || 'General'}</AppBadge>
            </span>

            {isOutOfStock && (
              <div className="absolute inset-0 bg-black/55 backdrop-blur-xs flex items-center justify-center">
                <AppBadge tone="danger">Sold Out</AppBadge>
              </div>
            )}
          </div>

          {product.images && product.images.length > 1 && (
            <div className="flex gap-2 flex-wrap">
              {product.images.map((img, idx) => (
                <button
                  key={img.id || idx}
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-14 h-14 rounded-lg border bg-[var(--card)] overflow-hidden transition-colors cursor-pointer ${
                    activeImageIdx === idx ? 'border-[var(--primary)] ring-2 ring-[var(--primary)]/20' : 'border-[var(--border)]'
                  }`}
                >
                  <img src={img.image_url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-5">
          <AppCard className="space-y-4">
            <div>
              {product.vendor && (
                <Link
                  to={`/market/vendor/${
                    product.vendor.id || product.vendor.public_id || product.vendor.user_id || product.user_id
                  }`}
                  className="inline-flex items-center gap-1.5 hover:underline no-underline mb-1.5"
                >
                  <Store size={13} className="text-[var(--primary)]" />
                  <AppSectionLabel className="text-[var(--primary)]">
                    Store: {product.vendor.business_name}
                  </AppSectionLabel>
                  <ExternalLink size={11} className="text-[var(--primary)]" />
                </Link>
              )}
              <h1 className="font-display text-2xl sm:text-[28px] font-semibold text-[var(--text)] tracking-[-0.03em] leading-tight">
                {product.name}
              </h1>
              <p className="font-display text-2xl sm:text-3xl font-bold text-[var(--primary)] tabular-nums mt-2 tracking-[-0.03em]">
                {formatCurrency(product.price)}
              </p>
            </div>

            <div className="bg-[var(--primary-soft)] border border-[var(--primary-soft-border)] rounded-xl p-4 space-y-3">
              <div>
                <AppSectionLabel className="block text-[var(--primary)] mb-1">WhatsApp Checkout</AppSectionLabel>
                <h4 className="font-display font-semibold text-sm text-[var(--text)]">Negotiate on WhatsApp</h4>
                <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                  This seller uses Kasi&apos;s automated catalog assistant. In WhatsApp, Kasi handles bargaining rules,
                  calculates dynamic delivery, and confirms bank payments automatically.
                </p>
              </div>

              <a
                href={getWhatsAppLink(product.vendor, product)}
                target="_blank"
                rel="noopener noreferrer"
                className={`block no-underline ${isOutOfStock ? 'opacity-50 pointer-events-none' : ''}`}
              >
                <PillButton variant="primary" size="lg" className="w-full">
                  <MessageSquare size={15} weight="fill" />
                  Bargain on WhatsApp
                </PillButton>
              </a>
            </div>

            <div className="pt-2 border-t border-[var(--border)]">
              <AppSectionLabel className="block mb-3">Product Specifications</AppSectionLabel>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-[var(--surface-subtle)] border border-[var(--border)] rounded-lg p-2.5">
                  <AppSectionLabel className="block mb-0.5">Brand</AppSectionLabel>
                  <span className="font-semibold text-[var(--text)]">{product.brand || 'Generic'}</span>
                </div>
                <div className="bg-[var(--surface-subtle)] border border-[var(--border)] rounded-lg p-2.5">
                  <AppSectionLabel className="block mb-0.5">Weight</AppSectionLabel>
                  <span className="font-semibold text-[var(--text)]">{product.weight || 'N/A'}</span>
                </div>
                <div className="bg-[var(--surface-subtle)] border border-[var(--border)] rounded-lg p-2.5">
                  <AppSectionLabel className="block mb-0.5">Dimensions</AppSectionLabel>
                  <span className="font-semibold text-[var(--text)]">{product.dimensions || 'N/A'}</span>
                </div>
                <div className="bg-[var(--surface-subtle)] border border-[var(--border)] rounded-lg p-2.5">
                  <AppSectionLabel className="block mb-0.5">Expiry</AppSectionLabel>
                  <span className="font-semibold text-[var(--text)]">
                    {product.expiry_date ? new Date(product.expiry_date).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </AppCard>

          <AppCard className="space-y-2">
            <AppSectionLabel className="block">Overview</AppSectionLabel>
            <h3 className="font-display font-semibold text-base text-[var(--text)] tracking-[-0.02em]">Description</h3>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              {product.description || 'No detailed description was uploaded for this product.'}
            </p>
          </AppCard>
        </div>
      </div>

      {/* Vendor Details */}
      {product.vendor && (
        <AppCard className="space-y-4">
          <AppSectionLabel className="block">Merchant Profile</AppSectionLabel>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                {product.vendor.logo_url ? (
                  <img
                    src={product.vendor.logo_url}
                    alt=""
                    className="w-11 h-11 rounded-full border border-[var(--border)] object-cover"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-[var(--primary)] text-[var(--on-primary)] flex items-center justify-center font-bold text-sm">
                    {getAvatarInitials(product.vendor.business_name, 'S')}
                  </div>
                )}
                <div>
                  <h4 className="font-display font-semibold text-base text-[var(--text)]">
                    {product.vendor.business_name}
                  </h4>
                  <AppBadge tone="success" dot>
                    Verified Seller
                  </AppBadge>
                </div>
              </div>

              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                {product.vendor.business_bio || 'This merchant has not set up a public profile bio yet.'}
              </p>

              <div className="space-y-2 pt-1 text-xs">
                {product.vendor.address && (
                  <div className="flex gap-2 items-start">
                    <MapPin size={15} className="text-[var(--text-muted)] shrink-0 mt-0.5" />
                    <div>
                      <AppSectionLabel className="block">Pickup Location</AppSectionLabel>
                      <span className="font-semibold text-[var(--text)]">{product.vendor.address}</span>
                    </div>
                  </div>
                )}
                {product.vendor.phone && (
                  <div className="flex gap-2 items-start">
                    <Phone size={15} className="text-[var(--text-muted)] shrink-0 mt-0.5" />
                    <div>
                      <AppSectionLabel className="block">Inquiry Line</AppSectionLabel>
                      <span className="font-mono font-semibold text-[var(--text)]">{product.vendor.phone}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-3.5 bg-[var(--surface-subtle)] p-4 rounded-xl border border-[var(--border)]">
              <AppSectionLabel className="block">Logistics Rates &amp; Schedules</AppSectionLabel>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center border-b border-[var(--border)] pb-1.5">
                  <span className="text-[var(--text-muted)]">Logistics Hub Base</span>
                  <span className="font-semibold text-[var(--text)]">
                    {product.vendor.delivery_city || 'Not specified'}
                  </span>
                </div>
                <div className="flex justify-between items-center border-b border-[var(--border)] pb-1.5">
                  <span className="text-[var(--text-muted)]">Store Hours</span>
                  <span className="font-semibold text-[var(--text)]">{product.vendor.opening_hours || 'N/A'}</span>
                </div>
                <div className="flex justify-between items-center border-b border-[var(--border)] pb-1.5">
                  <span className="text-[var(--text-muted)]">Same-City Delivery</span>
                  <span className="font-semibold text-[var(--text)] tabular-nums">
                    {product.delivery_cost_inside_city !== null
                      ? formatCurrency(product.delivery_cost_inside_city)
                      : 'Calculated dynamically'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[var(--text-muted)]">Out-of-City Delivery</span>
                  <span className="font-semibold text-[var(--text)] tabular-nums">
                    {product.delivery_cost_outside_city !== null
                      ? formatCurrency(product.delivery_cost_outside_city)
                      : 'Calculated dynamically'}
                  </span>
                </div>
              </div>

              <Link
                to={`/market/vendor/${
                  product.vendor.id || product.vendor.public_id || product.vendor.user_id || product.user_id
                }`}
                className="block no-underline pt-1"
              >
                <PillButton variant="outline" size="sm" className="w-full">
                  View Store Products
                </PillButton>
              </Link>
            </div>
          </div>
        </AppCard>
      )}

      {/* Compare Vendor Offers Table */}
      <AppCard className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
          <div>
            <AppSectionLabel className="block mb-1">Market Comparison</AppSectionLabel>
            <h3 className="font-display font-semibold text-base text-[var(--text)] tracking-[-0.02em]">
              Compare vendor offers
            </h3>
          </div>
          <AppBadge tone="neutral">Related listings in {product.category || 'General'}</AppBadge>
        </div>

        {comparisonProducts.length > 0 ? (
          <AppTable wrapperClassName="shadow-none">
            <AppThead>
              <tr>
                <AppTh>Store / Vendor</AppTh>
                <AppTh>Product Name</AppTh>
                <AppTh align="right">Price</AppTh>
                <AppTh>Delivery Hub</AppTh>
                <AppTh align="center">Action</AppTh>
              </tr>
            </AppThead>
            <AppTbody>
              <tr className="bg-[var(--primary-soft)]">
                <td className="py-3 px-4 font-semibold text-[var(--text)]">
                  {product.vendor?.business_name} <AppBadge tone="lime" className="ml-1.5">Current</AppBadge>
                </td>
                <td className="py-3 px-4 font-medium text-[var(--text)] truncate max-w-[180px]">{product.name}</td>
                <td className="py-3 px-4 text-right font-bold text-[var(--primary)] tabular-nums">
                  {formatCurrency(product.price)}
                </td>
                <td className="py-3 px-4 text-[var(--text-secondary)]">
                  {product.vendor?.delivery_city || 'Lagos'} ·{' '}
                  {product.delivery_available ? 'Logistics ready' : 'Pickup'}
                </td>
                <td className="py-3 px-4 text-center">
                  <a
                    href={getWhatsAppLink(product.vendor, product)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="no-underline inline-block"
                  >
                    <PillButton variant="primary" size="xs">
                      Bargain Now
                    </PillButton>
                  </a>
                </td>
              </tr>

              {comparisonProducts.map((comp) => (
                <tr key={comp.id} className="hover:bg-[var(--surface-subtle)] transition-colors">
                  <td className="py-3 px-4">
                    <Link
                      to={`/market/vendor/${
                        comp.vendor?.id || comp.vendor?.public_id || comp.vendor?.user_id || comp.user_id
                      }`}
                      className="hover:underline text-[var(--primary)] font-semibold no-underline"
                    >
                      {comp.vendor?.business_name}
                    </Link>
                  </td>
                  <td className="py-3 px-4 text-[var(--text)] truncate max-w-[180px]">{comp.name}</td>
                  <td className="py-3 px-4 text-right font-semibold text-[var(--text)] tabular-nums">
                    {formatCurrency(comp.price)}
                  </td>
                  <td className="py-3 px-4 text-[var(--text-muted)]">
                    {comp.vendor?.delivery_city || 'Lagos'} ·{' '}
                    {comp.delivery_available ? 'Logistics ready' : 'Pickup'}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <Link to={`/market/product/${comp.id}`} className="no-underline inline-block">
                      <PillButton variant="outline" size="xs">
                        Inspect
                      </PillButton>
                    </Link>
                  </td>
                </tr>
              ))}
            </AppTbody>
          </AppTable>
        ) : (
          <div className="text-center py-8 text-xs text-[var(--text-muted)] bg-[var(--surface-subtle)] border border-[var(--border)] border-dashed rounded-xl select-none">
            No other matching stores are currently offering products in this category.
          </div>
        )}
      </AppCard>
    </div>
  );
}
