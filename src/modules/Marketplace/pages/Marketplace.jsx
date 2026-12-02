import React, { useState, useEffect, useMemo, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  MagnifyingGlass as Search,
  Storefront as Store,
  X,
  Truck,
  ChatText as MessageSquare,
  ShoppingBag,
  Question as HelpCircle,
} from "@phosphor-icons/react";
import { useAuth } from "../../../context/AuthContext";
import api from "../../../api/axios";
import { formatCurrency } from "../../../utils/formatters";
import { GlobalFooter } from "../../../components/common/GlobalFooter";
import KasiLogo from "../../../components/common/KasiLogo";
import { Mascot } from "../../../components/Mascot";

const CATEGORIES = [
  "All",
  "Fashion & Accessories",
  "Electronics & Devices",
  "Beauty & Personal Care",
  "Food & Consumables",
  "Logistics & Fulfilment",
  "Others",
];

export default function Marketplace() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchContainerRef = useRef(null);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const searchQuery = searchParams.get("search") || "";
  const selectedCategory = searchParams.get("category") || "All";
  const selectedVendor = searchParams.get("vendor") || "All";
  const sortBy = searchParams.get("sort") || "newest";

  useEffect(() => {
    document.title = "Kasi Market | Discover & Buy from Local Nigerian Retailers";
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/products/public");
      setProducts(res.data || []);
      setError(null);
    } catch (err) {
      console.error("Failed to fetch marketplace products:", err);
      setError("Could not load products. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target)
      ) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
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

  const getWhatsAppLink = (vendor, product, customText = "") => {
    if (!vendor) return "#";
    const phone = vendor.phone || "";
    let cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.startsWith("0") && cleanPhone.length === 11) {
      cleanPhone = "234" + cleanPhone.slice(1);
    } else if (cleanPhone.length === 10 && !cleanPhone.startsWith("234")) {
      cleanPhone = "234" + cleanPhone;
    }

    const message =
      customText ||
      `Hi ${vendor.business_name}, I'm interested in buying your product "${product.name}" listed on Kasi Marketplace for ${formatCurrency(product.price)}. Can we chat and finalize this order?`;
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

    if (selectedCategory && selectedCategory !== "All") {
      result = result.filter((p) => p.category === selectedCategory);
    }

    if (selectedVendor && selectedVendor !== "All") {
      result = result.filter((p) => p.vendor?.business_name === selectedVendor);
    }

    if (sortBy === "price_asc") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price_desc") {
      result.sort((a, b) => b.price - a.price);
    } else {
      result.sort(
        (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
      );
    }

    return result;
  }, [products, searchQuery, selectedCategory, selectedVendor, sortBy]);

  const suggestions = useMemo(() => {
    if (!searchQuery.trim()) return { terms: [], stores: [], products: [] };
    const query = searchQuery.toLowerCase().trim();

    const termsSet = new Set();
    CATEGORIES.forEach((c) => {
      if (c !== "All" && c.toLowerCase().includes(query)) {
        termsSet.add(c);
      }
    });

    products.forEach((p) => {
      if (p.name?.toLowerCase().includes(query)) {
        const words = p.name.split(" ");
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
    if (value && value !== "All") {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  const handleSuggestionClick = (term) => {
    updateFilters("search", term);
    setShowSuggestions(false);
  };

  return (
    <div className="min-h-screen bg-[#F4F6F1] text-[#0B0F0C] font-bloop selection:bg-[#DBF361] selection:text-[#0B0F0C] flex flex-col justify-between overflow-x-clip">
      <div>
        {/* Floating Pill Header */}
        <header className="sticky top-0 z-50 bg-[#F4F6F1]/85 backdrop-blur-xl py-3.5 px-4 sm:px-6">
          <div className="max-w-[1320px] mx-auto flex flex-col md:flex-row items-center justify-between gap-3.5">
            <div className="flex items-center justify-between w-full md:w-auto gap-3">
              <div className="flex items-center gap-2.5">
                <Link to="/" className="inline-flex items-center">
                  <KasiLogo variant="full" size={30} />
                </Link>
                <span className="px-2.5 py-0.5 rounded-full bg-[#E6F89C] text-[#0B0F0C] font-mono-labels text-[10px] font-semibold uppercase tracking-wider">
                  Market
                </span>
              </div>

              <div className="flex md:hidden items-center gap-2">
                <Link to="/" className="pill-btn-pale px-3.5 py-1.5 text-xs">
                  Main site
                </Link>
                {user ? (
                  <Link to="/dashboard" className="pill-btn-lime px-4 py-1.5 text-xs">
                    Dashboard
                  </Link>
                ) : (
                  <Link to="/signup" className="pill-btn-dark px-4 py-1.5 text-xs">
                    Sell
                  </Link>
                )}
              </div>
            </div>

            {/* Pill Search Bar */}
            <div ref={searchContainerRef} className="relative flex-1 max-w-md w-full">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#4E5851]">
                <Search size={17} />
              </div>
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  updateFilters("search", e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder="Search products, stores, categories..."
                className="w-full pl-11 pr-9 py-2.5 bg-white rounded-full text-sm text-[#0B0F0C] placeholder-[#4E5851]/70 shadow-[0_2px_10px_rgba(11,15,12,0.04)] focus:outline-none focus:ring-2 focus:ring-[#1A7A4A] transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    updateFilters("search", "");
                    setShowSuggestions(false);
                  }}
                  aria-label="Clear search"
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#4E5851] hover:text-[#0B0F0C] cursor-pointer"
                >
                  <X size={15} />
                </button>
              )}

              {showSuggestions && searchQuery.trim().length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-[28px] shadow-[0_24px_60px_-14px_rgba(11,15,12,0.16)] overflow-hidden z-[110] text-left">
                  <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-[#0B0F0C]/[0.06]">
                    <div className="md:col-span-5 p-4 space-y-4">
                      <div className="space-y-2">
                        <h4 className="font-mono-labels text-[10px] uppercase text-[#4E5851] tracking-wider">
                          Suggestions
                        </h4>
                        {suggestions.terms.length > 0 ? (
                          <div className="flex flex-col gap-1 text-xs font-medium text-[#0B0F0C]">
                            {suggestions.terms.map((term, i) => (
                              <button
                                key={i}
                                type="button"
                                onClick={() => handleSuggestionClick(term)}
                                className="w-full text-left py-1.5 px-2 rounded-full hover:bg-[#F4F6F1] flex items-center gap-1.5 cursor-pointer"
                              >
                                <Search size={12} className="text-[#4E5851]" />
                                <span>{term}</span>
                              </button>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[11px] text-[#4E5851]">No suggested terms</p>
                        )}
                      </div>

                      <div className="space-y-2 pt-2 border-t border-[#0B0F0C]/[0.06]">
                        <h4 className="font-mono-labels text-[10px] uppercase text-[#4E5851] tracking-wider">
                          Stores
                        </h4>
                        {suggestions.stores.length > 0 ? (
                          <div className="flex flex-col gap-1.5 text-xs font-medium text-[#0B0F0C]">
                            {suggestions.stores.map((store) => (
                              <Link
                                key={store.id || store.public_id || store.business_name}
                                to={`/market/vendor/${
                                  store.id || store.public_id || store.user_id
                                }`}
                                onClick={() => setShowSuggestions(false)}
                                className="w-full text-left py-1.5 px-2 rounded-full hover:bg-[#F4F6F1] flex items-center gap-2"
                              >
                                {store.logo_url ? (
                                  <img
                                    src={store.logo_url}
                                    alt=""
                                    className="w-4 h-4 rounded-full object-cover"
                                  />
                                ) : (
                                  <Store size={13} className="text-[#1A7A4A]" />
                                )}
                                <span>{store.business_name}</span>
                              </Link>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[11px] text-[#4E5851]">No matching stores</p>
                        )}
                      </div>
                    </div>

                    <div className="md:col-span-7 p-4 space-y-2">
                      <h4 className="font-mono-labels text-[10px] uppercase text-[#4E5851] tracking-wider">
                        Products
                      </h4>
                      {suggestions.products.length > 0 ? (
                        <div className="flex flex-col gap-2">
                          {suggestions.products.map((p) => (
                            <Link
                              key={p.id}
                              to={`/market/product/${p.id}`}
                              onClick={() => setShowSuggestions(false)}
                              className="flex items-center gap-3 p-2 hover:bg-[#F4F6F1] rounded-[18px] transition-all"
                            >
                              <img
                                src={p.image_url || "/kasi.png"}
                                alt=""
                                className="w-10 h-10 object-cover rounded-xl bg-[#F4F6F1] shrink-0"
                                onError={(e) => {
                                  e.target.src = "/kasi.png";
                                }}
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold text-[#0B0F0C] truncate">
                                  {p.name}
                                </p>
                                <span className="text-[11px] font-mono-labels text-[#1A7A4A]">
                                  {formatCurrency(p.price)}
                                </span>
                              </div>
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[11px] text-[#4E5851]">No matching products</p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="hidden md:flex items-center gap-2.5">
              <Link to="/" className="pill-btn-pale px-4 py-2 text-xs sm:text-sm">
                Main site
              </Link>
              {user ? (
                <Link to="/dashboard" className="pill-btn-lime px-5 py-2 text-xs sm:text-sm">
                  Dashboard
                </Link>
              ) : (
                <Link to="/signup" className="pill-btn-dark px-5 py-2 text-xs sm:text-sm">
                  Sell on Kasi
                </Link>
              )}
            </div>
          </div>
        </header>

        <main className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 space-y-8">
          {/* Pastel Mint Hero Banner with Mascot */}
          <section className="relative overflow-hidden bg-[#CCF4E8] text-[#0B0F0C] rounded-[36px] p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3.5">
              <span className="inline-flex items-center gap-1.5 bg-white text-[#0B0F0C] rounded-full px-3.5 py-1 font-mono-labels text-[11px] font-medium uppercase tracking-wider">
                Chat, Negotiate &amp; Buy
              </span>
              <h1 className="font-display font-normal text-3xl sm:text-5xl text-[#0B0F0C] tracking-[-0.035em] leading-[1.06]">
                Shop directly from local sellers on WhatsApp.
              </h1>
              <p className="text-[#0B0F0C]/75 text-sm sm:text-base max-w-xl leading-relaxed">
                Browse verified catalogs and tap to open a chat. Kasi replies in seconds to settle price, calculate delivery, and confirm Paystack payment.
              </p>
            </div>

            <div className="lg:col-span-4 hidden lg:flex justify-end">
              <Mascot pose="holding-box" size={172} showShadow={false} alt="Kasi Market mascot" />
            </div>
          </section>

          {/* Pill Filters Bar */}
          <section className="bg-white rounded-[32px] p-5 sm:p-7 shadow-[0_8px_28px_-14px_rgba(11,15,12,0.05)] space-y-5">
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide w-full lg:w-auto">
                {CATEGORIES.map((cat) => {
                  const isActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => updateFilters("category", cat)}
                      className={`shrink-0 px-4 py-2 text-xs rounded-full transition-all cursor-pointer ${
                        isActive
                          ? "bg-[#0B0F0C] text-white font-medium"
                          : "bg-[#F4F6F1] text-[#4E5851] hover:text-[#0B0F0C]"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-3 items-center w-full lg:w-auto shrink-0">
                <select
                  value={selectedVendor}
                  onChange={(e) => updateFilters("vendor", e.target.value)}
                  aria-label="Filter by vendor"
                  className="flex-1 lg:w-44 py-2.5 px-4 rounded-full text-xs font-medium bg-[#F4F6F1] text-[#0B0F0C] focus:outline-none focus:ring-2 focus:ring-[#1A7A4A] cursor-pointer"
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
                  onChange={(e) => updateFilters("sort", e.target.value)}
                  aria-label="Sort products"
                  className="flex-1 lg:w-44 py-2.5 px-4 rounded-full text-xs font-medium bg-[#F4F6F1] text-[#0B0F0C] focus:outline-none focus:ring-2 focus:ring-[#1A7A4A] cursor-pointer"
                >
                  <option value="newest">Newest Additions</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </section>

          {/* Products Grid */}
          <section className="space-y-4">
            <div className="flex justify-between items-center px-2">
              <p className="font-mono-labels text-xs text-[#4E5851] uppercase tracking-wider">
                Showing {filteredProducts.length} Product
                {filteredProducts.length !== 1 && "s"}
              </p>
              {(searchQuery || selectedCategory !== "All" || selectedVendor !== "All") && (
                <button
                  type="button"
                  onClick={() => setSearchParams(new URLSearchParams())}
                  className="text-xs font-medium text-[#1A7A4A] hover:underline cursor-pointer"
                >
                  Clear all filters
                </button>
              )}
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <div
                    key={i}
                    className="bg-white rounded-[28px] p-4 space-y-3 animate-pulse"
                  >
                    <div className="aspect-square bg-[#ECEFE8] rounded-[20px] w-full" />
                    <div className="h-4 bg-[#ECEFE8] rounded-full w-3/4" />
                    <div className="h-5 bg-[#ECEFE8] rounded-full w-1/3" />
                    <div className="h-9 bg-[#ECEFE8] rounded-full w-full" />
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="bg-white rounded-[32px] p-12 text-center max-w-md mx-auto space-y-4">
                <HelpCircle size={44} className="mx-auto text-[#1A7A4A]" />
                <h3 className="font-display font-medium text-xl">
                  Could not load catalog
                </h3>
                <p className="text-sm text-[#4E5851] leading-relaxed">{error}</p>
                <button
                  type="button"
                  onClick={fetchProducts}
                  className="pill-btn-dark py-2.5 px-6 text-sm cursor-pointer"
                >
                  Retry
                </button>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="bg-white rounded-[32px] p-12 text-center max-w-md mx-auto space-y-4">
                <ShoppingBag size={44} className="mx-auto text-[#4E5851]" />
                <h3 className="font-display font-medium text-xl">No items found</h3>
                <p className="text-sm text-[#4E5851] leading-relaxed">
                  Try adjusting your search or clearing the active filters.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchParams(new URLSearchParams())}
                  className="pill-btn-dark py-2.5 px-6 text-sm cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 text-left">
                {filteredProducts.map((p) => {
                  const isOutOfStock = p.in_stock === false || p.stock_quantity === 0;
                  return (
                    <article
                      key={p.id}
                      className="bg-white rounded-[28px] p-3.5 shadow-[0_8px_28px_-14px_rgba(11,15,12,0.06)] hover:-translate-y-1 transition-all flex flex-col justify-between"
                    >
                      <Link
                        to={`/market/product/${p.id}`}
                        className="relative aspect-square w-full bg-[#F4F6F1] rounded-[20px] overflow-hidden group block"
                      >
                        <img
                          src={p.image_url || "/kasi.png"}
                          alt={p.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            e.target.src = "/kasi.png";
                          }}
                        />

                        <span className="absolute top-3 left-3 bg-white/92 backdrop-blur-sm rounded-full px-3 py-1 font-mono-labels text-[10px] font-medium text-[#0B0F0C]">
                          {p.category || "General"}
                        </span>

                        {p.delivery_available && (
                          <span className="absolute top-3 right-3 bg-[#DBF361] rounded-full px-2.5 py-1 font-mono-labels text-[10px] font-semibold text-[#0B0F0C] flex items-center gap-1">
                            <Truck size={11} /> Delivery
                          </span>
                        )}

                        {isOutOfStock && (
                          <div className="absolute inset-0 bg-[#0B0F0C]/55 backdrop-blur-2xs flex items-center justify-center">
                            <span className="bg-white text-[#0B0F0C] rounded-full px-4 py-1.5 font-mono-labels text-xs font-semibold uppercase tracking-wider">
                              Sold Out
                            </span>
                          </div>
                        )}
                      </Link>

                      <div className="px-1.5 pt-3.5 pb-1 space-y-3 flex-1 flex flex-col justify-between">
                        <div>
                          {p.vendor && (
                            <Link
                              to={`/market/vendor/${
                                p.vendor.id || p.vendor.public_id || p.user_id
                              }`}
                              className="inline-flex items-center gap-1.5 hover:underline"
                            >
                              <Store size={12} className="text-[#1A7A4A]" />
                              <span className="font-mono-labels text-[10px] text-[#4E5851] uppercase tracking-wider">
                                {p.vendor.business_name}
                              </span>
                            </Link>
                          )}
                          <h3 className="font-display font-medium text-base text-[#0B0F0C] line-clamp-1 mt-0.5">
                            <Link
                              to={`/market/product/${p.id}`}
                              className="hover:text-[#1A7A4A]"
                            >
                              {p.name}
                            </Link>
                          </h3>
                          <p className="text-xs text-[#4E5851] line-clamp-2 mt-1 leading-relaxed">
                            {p.description || "Tap details to inspect item."}
                          </p>
                        </div>

                        <div className="space-y-2.5 pt-2 border-t border-[#0B0F0C]/[0.06]">
                          <div className="flex items-baseline justify-between">
                            <span className="font-mono-labels text-[10px] text-[#4E5851] uppercase">
                              Price
                            </span>
                            <span className="font-display font-semibold text-lg text-[#0B0F0C]">
                              {formatCurrency(p.price)}
                            </span>
                          </div>

                          <div className="flex gap-2">
                            <Link
                              to={`/market/product/${p.id}`}
                              className="flex-1 py-2.5 px-3 rounded-full bg-[#ECEFE8] hover:bg-[#E1E6DC] text-[#0B0F0C] font-medium text-xs text-center transition-colors"
                            >
                              Details
                            </Link>

                            <a
                              href={getWhatsAppLink(p.vendor, p)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`flex-1 py-2.5 px-3 rounded-full bg-[#0B0F0C] hover:bg-[#1A7A4A] text-white font-medium text-xs flex items-center justify-center gap-1.5 transition-colors ${
                                isOutOfStock ? "opacity-50 pointer-events-none" : ""
                              }`}
                            >
                              <MessageSquare size={13} weight="fill" />
                              <span>Bargain</span>
                            </a>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </main>
      </div>

      <GlobalFooter />
    </div>
  );
}
