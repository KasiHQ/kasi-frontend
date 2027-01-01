import React, { useState, useEffect, useRef } from 'react';
import { Package, Plus, PencilSimple as Pencil, Trash as Trash2, X, UploadSimple as Upload, ImageSquare as ImageIcon, Star, Image as ImageIcon2, SquaresFour as Grid, ListBullets as List, MagnifyingGlass as Search, Info, Coins, Truck, Storefront as Store, Eye, EyeSlash as EyeOff, CaretDown as ChevronDown } from '@phosphor-icons/react';
import api from '../../../api/axios';
import { useToast } from '../../../context/ToastContext';
import { ProductGridSkeleton } from '../../../components/ui/Skeleton';
import DeleteConfirmModal from '../../../components/ui/DeleteConfirmModal';
import { AppPageHeader, AppCard, PillButton, AppBadge, AppSectionLabel } from '../../../components/ui/AppUI';
import useNetwork from '../../../hooks/useNetwork';

const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE_MB = 5;
const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];

const Products = () => {
  const { addToast } = useToast();
  const isOnline = useNetwork();
  
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filter/search/view states
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTab, setFilterTab] = useState('All'); // All | In Stock | Out of Stock | Hidden
  const [viewMode, setViewMode] = useState('Grid'); // Grid | List
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterTab]);
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  
  // Marketplace bulk menu state
  const [showBulkMenu, setShowBulkMenu] = useState(false);
  const bulkMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (bulkMenuRef.current && !bulkMenuRef.current.contains(event.target)) {
        setShowBulkMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  // Delete state
  const [deletingId, setDeletingId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Image gallery states
  const fileInputRef = useRef(null);
  const [images, setImages] = useState([]); // Currently uploaded images for the editing product
  const [uploadingImages, setUploadingImages] = useState(false); // Are we currently uploading to Cloudinary?
  const [activeFormTab, setActiveFormTab] = useState('basic'); // 'basic' | 'pricing' | 'inventory'
  
  const [form, setForm] = useState({
    name: '',
    brand: '',
    category: '',
    description: '',
    price: '',
    happy_price: '',
    min_price: '',
    cost_price: '',
    in_stock: true,
    is_marketplace_listed: true,
    stock_quantity: '',
    variants: '',
    weight: '',
    dimensions: '',
    expiry_date: '',
    voice_pitch: '',
    instagram_links: '',
    external_knowledge: '',
    bulk_discount_quantity: '',
    bulk_discount_percentage: '',
    specifications: [],
    delivery_available: true,
    delivery_cost_inside_city: '',
    delivery_cost_outside_city: '',
    is_fixed_price: false,
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      if (!isOnline) {
          setLoading(false);
          return;
      }
      const res = await api.get(`/api/products/?t=${Date.now()}`);
      setProducts(res.data);
    } catch (err) {
      console.error('Fetch products error:', err);
      addToast('Failed to load products', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleMarketplace = async (product, e) => {
    if (e) e.stopPropagation();
    const currentVal = product.is_marketplace_listed !== undefined ? Boolean(product.is_marketplace_listed) : true;
    const newStatus = !currentVal;
    try {
      await api.patch(`/api/products/${product.id}`, { is_marketplace_listed: newStatus });
      setProducts(prev => prev.map(p => p.id === product.id ? { ...p, is_marketplace_listed: newStatus } : p));
      addToast(
        newStatus ? `"${product.name}" is now listed on Kasi Marketplace` : `"${product.name}" unlisted from Kasi Marketplace`,
        'success'
      );
    } catch (err) {
      console.error('Toggle marketplace error:', err);
      addToast('Failed to update marketplace status', 'error');
    }
  };

  const handleBulkMarketplaceToggle = async (listed) => {
    const actionLabel = listed ? 'list all products on' : 'unlist all products from';
    if (!window.confirm(`Are you sure you want to ${actionLabel} the Kasi Marketplace?`)) {
      return;
    }
    try {
      setLoading(true);
      await api.post('/api/products/bulk-marketplace-toggle', { is_marketplace_listed: listed });
      addToast(
        listed ? 'All products are now listed on Kasi Marketplace' : 'All products have been unlisted from Kasi Marketplace',
        'success'
      );
      await fetchProducts();
    } catch (err) {
      console.error('Bulk marketplace toggle error:', err);
      addToast('Failed to update marketplace visibility in bulk', 'error');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm({ 
      name: '', brand: '', category: '', description: '', price: '', happy_price: '', min_price: '', cost_price: '', in_stock: true, is_marketplace_listed: true, stock_quantity: '',
      variants: '', weight: '', dimensions: '', expiry_date: '', voice_pitch: '', instagram_links: '', external_knowledge: '', bulk_discount_quantity: '', bulk_discount_percentage: '',
      specifications: [],
      delivery_available: true,
      delivery_cost_inside_city: '',
      delivery_cost_outside_city: '',
      is_fixed_price: false,
    });
    setEditing(null);
    setImages([]);
    setActiveFormTab('basic');
    setShowModal(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      let productId = editing;
      
      // Auto-extract brand from specifications if present
      const brandSpec = form.specifications.find(s => s.name.toLowerCase() === 'brand');
      const extractedBrand = brandSpec ? brandSpec.value.trim() : '';
      
      // Auto-enrich specifications with 'type' (text or number_unit)
      const enrichedSpecs = form.specifications.map(spec => {
        const hasUnit = SPECS_WITH_UNITS.includes((spec.name || '').toLowerCase());
        const valuesArray = typeof spec.value === 'string' 
          ? spec.value.split(',').map(v => v.trim()).filter(Boolean)
          : (Array.isArray(spec.values) ? spec.values : []);
        return {
          name: spec.name,
          values: valuesArray,
          unit: hasUnit ? (spec.unit || '') : '',
          type: hasUnit ? 'number_unit' : 'text'
        };
      });
      
      const payload = {
        ...form,
        brand: extractedBrand,
        specifications: enrichedSpecs,
        variants: form.variants ? form.variants.split(',').map(v => v.trim()).filter(Boolean) : [],
        instagram_links: form.instagram_links ? form.instagram_links.split(',').map(v => v.trim()).filter(Boolean) : [],
      };
      
      if (editing) {
        await api.patch(`/api/products/${editing}`, payload);
        addToast('Product updated!', 'success');
      } else {
        const res = await api.post('/api/products/', payload);
        productId = res.data.id;
        addToast('Product added!', 'success');
      }
      
      resetForm();
      fetchProducts();
    } catch (err) {
      console.error('Submit error:', err);
      addToast('Failed to save product', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (product) => {
    // Sync brand into specifications if not present
    let specs = product.specifications || [];
    specs = specs.map(s => ({
      name: s.name,
      value: Array.isArray(s.values) ? s.values.join(', ') : (s.value || ''),
      unit: s.unit || ''
    }));

    if (product.brand && !specs.some(s => s.name.toLowerCase() === 'brand')) {
      specs = [...specs, { name: 'Brand', value: product.brand, unit: '' }];
    }
    
    setForm({
      name: product.name || '',
      brand: product.brand || '',
      category: product.category || '',
      description: product.description || '',
      price: product.price || '',
      happy_price: product.happy_price || '',
      min_price: product.min_price || '',
      cost_price: product.cost_price || '',
      in_stock: product.in_stock !== undefined ? product.in_stock : true,
      stock_quantity: product.stock_quantity || '',
      variants: Array.isArray(product.variants) ? product.variants.join(', ') : (product.variants || ''),
      weight: product.weight || '',
      dimensions: product.dimensions || '',
      expiry_date: product.expiry_date ? product.expiry_date.split('T')[0] : '',
      voice_pitch: product.voice_pitch || '',
      instagram_links: Array.isArray(product.instagram_links) ? product.instagram_links.join(', ') : (product.instagram_links || ''),
      external_knowledge: product.external_knowledge || '',
      bulk_discount_quantity: product.bulk_discount_quantity || '',
      bulk_discount_percentage: product.bulk_discount_percentage || '',
      specifications: specs,
      delivery_available: product.delivery_available !== undefined ? product.delivery_available : true,
      delivery_cost_inside_city: product.delivery_cost_inside_city !== null && product.delivery_cost_inside_city !== undefined ? product.delivery_cost_inside_city : '',
      delivery_cost_outside_city: product.delivery_cost_outside_city !== null && product.delivery_cost_outside_city !== undefined ? product.delivery_cost_outside_city : '',
      is_fixed_price: (product.is_fixed_price !== null && product.is_fixed_price !== undefined) ? product.is_fixed_price : false,
      is_marketplace_listed: product.is_marketplace_listed !== undefined ? Boolean(product.is_marketplace_listed) : true,
    });
    setEditing(product.id);
    setImages(product.images || []);
    setActiveFormTab('basic');
    setShowModal(true);
  };

  const handleDeleteClick = (product) => {
    setDeletingId(product.id);
  };

  const confirmDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    try {
      await api.delete(`/api/products/${deletingId}`);
      addToast('Product deleted', 'success');
      fetchProducts();
    } catch {
      addToast('Failed to delete', 'error');
    } finally {
      setIsDeleting(false);
      setDeletingId(null);
    }
  };

  // --- Specifications Handlers & Constants ---
  const CORE_CATEGORIES = {
    "Fashion & Accessories": [
      "Fabric", "Pattern", "Gender", "Occasion", "Season", "Shoe Size", "Ring Size", "Chain Length"
    ],
    "Electronics & Devices": [
      "Storage Capacity", "RAM", "Battery Capacity", "Screen Size", "Connectivity", "Compatibility"
    ],
    "Beauty & Personal Care": [
      "Skin Type", "Hair Type", "Fragrance / Scent", "Ingredients", "Expiry Date"
    ],
    "Food & Consumables": [
      "Ingredients", "Expiry Date", "Shelf Life", "Storage Instructions", "Serving Size"
    ],
    "Logistics & Fulfilment": [
      "Delivery Time", "Packaging Type", "Fragile", "Perishable", "Minimum Order Quantity"
    ]
  };

  const GENERAL_SPECS = [
    "Brand", "Model", "Condition", "Colour", "Material", "Size", "Weight", "Dimensions", "Quantity / Pack Size", "Warranty", "Country of Origin"
  ];

  const SPEC_UNIT_PLACEHOLDERS = {
    "Weight": "e.g. kg, g",
    "Storage Capacity": "e.g. GB, TB",
    "RAM": "e.g. GB",
    "Battery Capacity": "e.g. mAh",
    "Screen Size": "e.g. inches",
    "Shelf Life": "e.g. months",
    "Delivery Time": "e.g. days",
    "Shoe Size": "e.g. EU",
    "Ring Size": "e.g. US",
    "Chain Length": "e.g. cm",
  };

  const SPECS_WITH_UNITS = [
    "weight", "storage capacity", "ram", "battery capacity", "screen size", 
    "shelf life", "delivery time", "shoe size", "ring size", "chain length", 
    "dimensions", "size", "quantity / pack size"
  ];

  const handleAddSpec = (name = '', value = '', unit = '') => {
    if (form.specifications.some(s => s.name.toLowerCase() === name.toLowerCase())) {
      addToast(`"${name}" is already added.`, 'info');
      return;
    }
    // Auto-suggest unit placeholder if known
    const autoUnit = SPEC_UNIT_PLACEHOLDERS[name] ? SPEC_UNIT_PLACEHOLDERS[name].replace("e.g. ", "").split(",")[0].trim() : '';
    setForm(prev => ({
      ...prev,
      specifications: [...prev.specifications, { name, value, unit: unit || autoUnit }]
    }));
  };

  const handleUpdateSpec = (index, field, val) => {
    setForm(prev => {
      const updated = [...prev.specifications];
      updated[index] = { ...updated[index], [field]: val };
      return { ...prev, specifications: updated };
    });
  };

  const handleDeleteSpec = (index) => {
    setForm(prev => ({
      ...prev,
      specifications: prev.specifications.filter((_, i) => i !== index)
    }));
  };

  // --- Image Gallery Handlers ---

  const handleFileSelect = async (e) => {
    if (!editing) {
      addToast('Save the product first before adding images.', 'info');
      return;
    }
    
    const files = Array.from(e.target.files);
    if (!files.length) return;
    
    if (images.length + files.length > MAX_IMAGES) {
      addToast(`Maximum ${MAX_IMAGES} images allowed.`, 'error');
      return;
    }
    
    const invalidType = files.find(file => !ALLOWED_IMAGE_TYPES.includes(file.type));
    if (invalidType) {
      addToast(`${invalidType.name} is not a supported image. Please upload PNG, JPG, GIF, or WEBP.`, 'error');
      return;
    }
    
    const oversized = files.find(file => file.size > MAX_IMAGE_SIZE_BYTES);
    if (oversized) {
      addToast(`${oversized.name} is too large. Please upload an image smaller than ${MAX_IMAGE_SIZE_MB}MB.`, 'error');
      return;
    }
    
    setUploadingImages(true);
    
    // Upload files sequentially to avoid rate limits
    for (const file of files) {
      const formData = new FormData();
      formData.append('file', file);
      
      try {
        const res = await api.post(`/api/products/${editing}/images`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        
        // Append newly uploaded image to gallery instantly
        setImages(prev => [...prev, res.data.image]);
      } catch (err) {
        console.error('Image upload failed', err);
        const message = err.response?.data?.error || `We could not upload ${file.name}. Please try again.`;
        addToast(message, 'error');
      }
    }
    
    setUploadingImages(false);
    fetchProducts(); // Refresh list in background to update card previews
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDeleteImage = async (imageId) => {
    try {
      await api.delete(`/api/products/${editing}/images/${imageId}`);
      setImages(prev => prev.filter(img => img.id !== imageId));
      fetchProducts(); // Refresh list to update primary image if needed
    } catch (err) {
      console.error('Delete image failed', err);
      addToast('Failed to delete image', 'error');
    }
  };

  const handleSetPrimary = async (imageId) => {
    try {
      await api.patch(`/api/products/${editing}/images/${imageId}/primary`);
      setImages(prev => prev.map(img => ({
        ...img,
        is_primary: img.id === imageId
      })));
      fetchProducts();
    } catch (err) {
      console.error('Set primary failed', err);
      addToast('Failed to set primary image', 'error');
    }
  };

  // Drag and Drop support
  const handleDrop = (e) => {
    e.preventDefault();
    if (!editing) {
      addToast('Save the product first before dropping images.', 'info');
      return;
    }
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      // Create a synthetic event to reuse handleFileSelect
      handleFileSelect({ target: { files: e.dataTransfer.files } });
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (product.brand && product.brand.toLowerCase().includes(searchTerm.toLowerCase())) ||
                          (product.category && product.category.toLowerCase().includes(searchTerm.toLowerCase()));
    
    let matchesTab = true;
    if (filterTab === 'In Stock') {
      matchesTab = product.in_stock && (product.stock_quantity === null || product.stock_quantity > 0);
    } else if (filterTab === 'Out of Stock') {
      matchesTab = !product.in_stock || (product.stock_quantity !== null && product.stock_quantity <= 0);
    } else if (filterTab === 'Hidden') {
      matchesTab = !product.in_stock;
    } else if (filterTab === 'Market Listed') {
      matchesTab = product.is_marketplace_listed !== false;
    } else if (filterTab === 'Market Unlisted') {
      matchesTab = product.is_marketplace_listed === false;
    }
    
    return matchesSearch && matchesTab;
  });

  const getSpecValuePlaceholder = (specName) => {
    const name = (specName || '').toLowerCase().trim();
    if (name === 'colour' || name === 'color') return 'e.g. Midnight Black, Cherry Red, Space Grey';
    if (name === 'size') return 'e.g. S, M, L, XL or 40, 41, 42';
    if (name === 'material') return 'e.g. 100% Cotton, Leather, Silk';
    if (name === 'condition') return 'e.g. Brand New, Gently Used';
    if (name === 'brand') return 'e.g. HP, Nike, Gucci';
    return 'Value (e.g. Red, Blue)';
  };

  return (
    <div className="space-y-6">
      {!isOnline && (
        <div className="bg-[var(--badge-warning-bg)] text-[var(--badge-warning-text)] px-4 py-3 rounded-xl text-xs font-medium flex items-center justify-center border border-[#F6D59B]/50">
          Products list is unavailable in Offline Mode.
        </div>
      )}

      {/* Header */}
      <AppPageHeader
        title="Store"
        subtitle="Manage your product catalog — Kasi uses these details to answer inquiries and negotiate"
        actions={
          <>
            {products.length > 0 && (
              <div className="relative" ref={bulkMenuRef}>
                <PillButton
                  type="button"
                  variant="outline"
                  onClick={() => setShowBulkMenu(!showBulkMenu)}
                >
                  <Store size={14} className="text-[var(--primary)]" />
                  <span>Marketplace Actions</span>
                  <ChevronDown size={13} className="text-[var(--text-muted)]" />
                </PillButton>
                {showBulkMenu && (
                  <div className="absolute right-0 mt-2 w-60 bg-[var(--card)] rounded-xl shadow-[0_12px_32px_rgba(11,15,12,0.14)] border border-[var(--border)] py-1.5 z-30 animate-in fade-in zoom-in-95">
                    <div className="px-3.5 py-1.5 border-b border-[var(--border)]">
                      <AppSectionLabel>Bulk Marketplace Visibility</AppSectionLabel>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setShowBulkMenu(false); handleBulkMarketplaceToggle(true); }}
                      className="w-full text-left px-3.5 py-2 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)] flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <Eye size={14} className="text-[var(--primary)]" />
                      <span>List All Products on Market</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => { setShowBulkMenu(false); handleBulkMarketplaceToggle(false); }}
                      className="w-full text-left px-3.5 py-2 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)] flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <EyeOff size={14} className="text-[var(--badge-warning-text)]" />
                      <span>Unlist All from Market</span>
                    </button>
                  </div>
                )}
              </div>
            )}
            <PillButton
              type="button"
              variant="primary"
              onClick={() => { resetForm(); setShowModal(true); }}
            >
              <Plus size={15} weight="bold" />
              <span>Add Product</span>
            </PillButton>
          </>
        }
      />

      {/* Control Bar (Filters + Search) */}
      {products.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex gap-1.5 overflow-x-auto scrollbar-hide">
            {[
              { label: 'All', count: products.length },
              { label: 'In Stock', count: products.filter(p => p.in_stock && (p.stock_quantity === null || p.stock_quantity > 0)).length },
              { label: 'Out of Stock', count: products.filter(p => !p.in_stock || (p.stock_quantity !== null && p.stock_quantity <= 0)).length },
              { label: 'Market Listed', count: products.filter(p => p.is_marketplace_listed !== false).length },
              { label: 'Market Unlisted', count: products.filter(p => p.is_marketplace_listed === false).length },
            ].map((f) => (
              <button
                key={f.label}
                onClick={() => setFilterTab(f.label)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                  filterTab === f.label
                    ? 'bg-[var(--nav-active-bg)] text-[var(--nav-active-text)] border-[var(--nav-active-border)]'
                    : 'bg-[var(--card)] text-[var(--text-muted)] border-[var(--border)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)]'
                }`}
              >
                <span>{f.label}</span>
                {f.count > 0 && (
                  <span className="font-mono-labels text-[10px] opacity-80">({f.count})</span>
                )}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={15} />
            <input
              type="text"
              placeholder="Search products..."
              className="w-full pl-9 pr-3.5 py-2 bg-[var(--card)] border border-[var(--border)] rounded-lg text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--primary)] transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      )}

      {/* Products Grid */}
      {loading ? (
        <ProductGridSkeleton />
      ) : products.length === 0 ? (
        <AppCard className="text-center py-16">
          <Package size={36} className="mx-auto text-[var(--text-muted)] opacity-50 mb-3" />
          <h3 className="font-display text-base font-semibold text-[var(--text)] mb-1">No products yet</h3>
          <p className="text-[var(--text-muted)] text-xs mb-4 max-w-sm mx-auto">
            Add your products so Kasi can answer pricing, stock, and delivery questions automatically.
          </p>
          <PillButton
            type="button"
            variant="primary"
            onClick={() => { resetForm(); setShowModal(true); }}
          >
            <Plus size={15} weight="bold" />
            <span>Add Your First Product</span>
          </PillButton>
        </AppCard>
      ) : filteredProducts.length === 0 ? (
        <AppCard className="text-center py-16">
          <Search size={36} className="mx-auto text-[var(--text-muted)] opacity-50 mb-3" />
          <h3 className="font-display text-base font-semibold text-[var(--text)] mb-1">No matching products</h3>
          <p className="text-[var(--text-muted)] text-xs">
            Try adjusting your search query or filters.
          </p>
        </AppCard>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProducts.slice((currentPage - 1) * 12, currentPage * 12).map((product) => (
              <div
                key={product.id}
                className="bg-[var(--card)] rounded-xl border border-[var(--border)] hover:border-[var(--border-strong)] shadow-[0_1px_2px_rgba(11,15,12,0.03)] overflow-hidden flex flex-col group transition-colors"
              >
                {/* Image area */}
                <div 
                  className="relative h-44 bg-[var(--surface-subtle)] border-b border-[var(--border)] flex items-center justify-center cursor-pointer overflow-hidden"
                  onClick={() => handleEdit(product)}
                >
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <ImageIcon size={28} className="text-[var(--text-muted)] opacity-45" />
                  )}
                  
                  {product.images && product.images.length > 1 && (
                    <div className="absolute top-2.5 right-2.5 bg-[#0B0F0C]/75 backdrop-blur-xs text-white text-[11px] font-mono-labels px-2 py-0.5 rounded-md flex items-center gap-1">
                      <ImageIcon2 size={11} />
                      {product.images.length}
                    </div>
                  )}
                  
                  <div className="absolute inset-0 bg-[#0B0F0C]/0 group-hover:bg-[#0B0F0C]/15 transition-colors duration-200 flex items-center justify-center">
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-[var(--card)] text-[var(--text)] border border-[var(--border)] text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm flex items-center gap-1.5">
                      <Pencil size={12} />
                      Edit Details
                    </div>
                  </div>
                </div>

                {/* Info */}
                <div className="p-4 flex flex-col flex-1">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="min-w-0">
                      <h3 className="font-display font-semibold text-[var(--text)] text-sm leading-snug truncate">{product.name}</h3>
                      {product.description && (
                        <p className="text-[var(--text-muted)] text-xs mt-1 line-clamp-2 leading-relaxed">{product.description}</p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <AppBadge tone={product.in_stock ? 'success' : 'neutral'} dot>
                        {product.in_stock ? 'Visible' : 'Hidden'}
                      </AppBadge>
                      {product.stock_quantity !== null && (
                        <AppBadge
                          tone={
                            product.stock_quantity <= 0
                              ? 'danger'
                              : product.stock_quantity <= 5
                                ? 'warning'
                                : 'info'
                          }
                        >
                          {product.stock_quantity <= 0
                            ? 'Out of Stock'
                            : product.stock_quantity <= 5
                              ? `Low: ${product.stock_quantity}`
                              : `${product.stock_quantity} in stock`}
                        </AppBadge>
                      )}
                    </div>
                  </div>

                  <div className="flex items-baseline gap-2.5 mt-auto pt-2.5">
                    <span className="font-display text-lg font-semibold text-[var(--text)] tabular-nums">
                      ₦{Number(product.price).toLocaleString()}
                    </span>
                    {product.min_price && (
                      <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                        Floor: ₦{Number(product.min_price).toLocaleString()}
                      </span>
                    )}
                  </div>
                  {product.bulk_discount_quantity && product.bulk_discount_percentage && (
                    <div className="mt-2">
                      <AppBadge tone="lime">
                        Buy {product.bulk_discount_quantity}+ · {product.bulk_discount_percentage}% off
                      </AppBadge>
                    </div>
                  )}

                  {/* Marketplace Visibility Toggle */}
                  <div className="mt-3 pt-2.5 border-t border-[var(--border)] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={(e) => handleToggleMarketplace(product, e)}
                      title={product.is_marketplace_listed !== false ? "Click to unlist this product from Kasi Marketplace" : "Click to list this product on Kasi Marketplace"}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer border ${
                        product.is_marketplace_listed !== false
                          ? 'bg-[var(--primary-soft)] text-[var(--primary)] border-[var(--primary-soft-border)]'
                          : 'bg-[var(--surface-muted)] text-[var(--text-muted)] border-[var(--border)]'
                      }`}
                    >
                      <Store size={12} />
                      <span>{product.is_marketplace_listed !== false ? 'Market: Listed' : 'Market: Unlisted'}</span>
                    </button>
                    <span className="font-mono-labels text-[10px] text-[var(--text-muted)] uppercase">
                      {product.is_marketplace_listed !== false ? 'Public' : 'DM Only'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 border-t border-[var(--border)] mt-3 pt-3">
                    <button
                      onClick={() => handleEdit(product)}
                      className="flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold text-[var(--text)] bg-[var(--surface-subtle)] hover:bg-[var(--surface-muted)] border border-[var(--border)] py-1.5 rounded-lg transition-colors cursor-pointer"
                    >
                      <Pencil size={13} />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteClick(product)}
                      className="flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold text-[#DC2626] hover:bg-[var(--badge-danger-bg)] border border-[var(--border)] py-1.5 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 size={13} />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {Math.ceil(filteredProducts.length / 12) > 1 && (
            <div className="flex items-center justify-between px-5 py-3.5 bg-[var(--card)] border border-[var(--border)] rounded-xl">
              <PillButton
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              >
                Previous
              </PillButton>
              <span className="font-mono-labels text-xs text-[var(--text-muted)] font-medium">
                Page {currentPage} of {Math.ceil(filteredProducts.length / 12)}
              </span>
              <PillButton
                variant="outline"
                size="sm"
                disabled={currentPage === Math.ceil(filteredProducts.length / 12)}
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(filteredProducts.length / 12)))}
              >
                Next
              </PillButton>
            </div>
          )}
        </>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="kasi-portal fixed inset-0 z-[999] bg-[#0B0F0C]/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-[var(--card)] text-[var(--text)] rounded-xl border border-[var(--border)] shadow-[0_20px_50px_rgba(11,15,12,0.22)] w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)] shrink-0">
              <div>
                <AppSectionLabel className="block">Catalog item</AppSectionLabel>
                <h2 className="font-display text-lg font-semibold text-[var(--text)] tracking-[-0.02em] mt-0.5">
                  {editing ? 'Edit Product' : 'Add New Product'}
                </h2>
              </div>
              <button
                type="button"
                onClick={resetForm}
                className="text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="overflow-y-auto p-6 scrollbar-hide flex-1">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                
                {/* Left Column: Form Details */}
                <div className="md:col-span-7 flex flex-col">
                  <div className="flex border-b border-[var(--border)] pb-2 mb-5 gap-5 shrink-0 select-none overflow-x-auto scrollbar-hide">
                    {[
                      { id: 'basic', label: 'Basic Info', icon: Info },
                      { id: 'pricing', label: 'Pricing', icon: Coins },
                      { id: 'inventory', label: 'Inventory', icon: Truck },
                      { id: 'specifications', label: 'Specifications', icon: Grid },
                    ].map((t) => {
                      const TabIcon = t.icon;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setActiveFormTab(t.id)}
                          className={`pb-2 text-xs font-semibold transition-all relative flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                            activeFormTab === t.id
                              ? 'text-[var(--primary)] border-b-2 border-[var(--primary)]'
                              : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                          }`}
                        >
                          <TabIcon size={14} />
                          {t.label}
                        </button>
                      );
                    })}
                  </div>

                  <form id="productForm" onSubmit={handleSubmit} className="space-y-4">
                    {/* Tab 1: Basic Info */}
                    {activeFormTab === 'basic' && (
                      <div className="space-y-4">
                        <div>
                          <AppSectionLabel as="label" className="block mb-1.5">Product Name *</AppSectionLabel>
                          <input 
                            type="text" 
                            value={form.name} 
                            onChange={(e) => setForm({ ...form, name: e.target.value })} 
                            placeholder="e.g. HP Pavilion 15" 
                            required 
                            className="w-full px-3.5 py-2.5 bg-[var(--card)] border border-[var(--border)] focus:border-[var(--primary)] rounded-lg text-sm text-[var(--text)] outline-none transition-all" 
                          />
                        </div>

                        <div>
                          <AppSectionLabel as="label" className="block mb-1.5">Description</AppSectionLabel>
                          <textarea 
                            value={form.description} 
                            onChange={(e) => setForm({ ...form, description: e.target.value })} 
                            placeholder="Provide a clear description for buyers..." 
                            rows={3} 
                            className="w-full px-3.5 py-2.5 bg-[var(--card)] border border-[var(--border)] focus:border-[var(--primary)] rounded-lg text-sm text-[var(--text)] outline-none resize-none transition-all" 
                          />
                        </div>

                        <div>
                          <AppSectionLabel as="label" className="block mb-1.5">Instagram Links (comma separated)</AppSectionLabel>
                          <input 
                            type="text" 
                            value={form.instagram_links} 
                            onChange={(e) => setForm({ ...form, instagram_links: e.target.value })} 
                            placeholder="e.g. https://instagram.com/p/..." 
                            className="w-full px-3.5 py-2.5 bg-[var(--card)] border border-[var(--border)] focus:border-[var(--primary)] rounded-lg text-sm text-[var(--text)] outline-none transition-all" 
                          />
                        </div>
                      </div>
                    )}

                    {/* Tab 2: Smart Pricing */}
                    {activeFormTab === 'pricing' && (
                      <div className="space-y-4">
                        <label className="flex items-center gap-2.5 p-3 border border-[var(--border)] hover:border-[var(--border-strong)] bg-[var(--surface-subtle)] rounded-lg cursor-pointer transition-all select-none">
                          <input
                            type="checkbox"
                            checked={form.is_fixed_price}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setForm(prev => ({
                                ...prev,
                                is_fixed_price: checked,
                                happy_price: checked ? '' : prev.happy_price,
                                min_price: checked ? '' : prev.min_price
                              }));
                            }}
                            className="w-4 h-4 rounded accent-[#1A7A4A] cursor-pointer"
                          />
                          <div>
                            <span className="text-xs font-semibold text-[var(--text)] block">Enable Fixed Price</span>
                            <span className="text-[11px] text-[var(--text-muted)]">Disable negotiation for this product. Kasi will sell it only at the listed price.</span>
                          </div>
                        </label>

                        <div className="grid grid-cols-3 gap-3">
                          <div className={form.is_fixed_price ? "col-span-3" : "col-span-1"}>
                            <AppSectionLabel as="label" className="block mb-1.5">{form.is_fixed_price ? "Happy (₦) *" : "Starting (₦) *"}</AppSectionLabel>
                            <input 
                              type="number" 
                              value={form.price} 
                              onChange={(e) => setForm({ ...form, price: e.target.value })} 
                              placeholder="850000" 
                              required 
                              min="0" 
                              className="w-full px-3 py-2.5 bg-[var(--card)] border border-[var(--border)] focus:border-[var(--primary)] rounded-lg text-sm font-semibold text-[var(--text)] outline-none transition-all tabular-nums" 
                            />
                          </div>
                          {!form.is_fixed_price && (
                            <>
                              <div>
                                <AppSectionLabel as="label" className="block mb-1.5">Happy (₦)</AppSectionLabel>
                                <input 
                                  type="number" 
                                  value={form.happy_price} 
                                  onChange={(e) => setForm({ ...form, happy_price: e.target.value })} 
                                  placeholder="14500" 
                                  min="0" 
                                  className="w-full px-3 py-2.5 bg-[var(--card)] border border-[var(--border)] focus:border-[var(--primary)] rounded-lg text-sm font-semibold text-[var(--text)] outline-none transition-all tabular-nums" 
                                />
                              </div>
                              <div>
                                <AppSectionLabel as="label" className="block mb-1.5">Last (₦)</AppSectionLabel>
                                <input 
                                  type="number" 
                                  value={form.min_price} 
                                  onChange={(e) => setForm({ ...form, min_price: e.target.value })} 
                                  placeholder="800000" 
                                  min="0" 
                                  className="w-full px-3 py-2.5 bg-[var(--card)] border border-[var(--border)] focus:border-[var(--primary)] rounded-lg text-sm font-semibold text-[var(--text)] outline-none transition-all tabular-nums" 
                                />
                              </div>
                            </>
                          )}
                        </div>

                        {!form.is_fixed_price && (
                          <div className="bg-[var(--surface-subtle)] border border-[var(--border)] rounded-lg p-3 text-[11px] text-[var(--text-muted)] leading-relaxed select-none">
                            <span className="font-semibold text-[var(--text)] block mb-0.5">Kasi AI Negotiation Rules:</span>
                            <span className="block">· <strong className="text-[var(--text)]">Starting Price</strong>: Open quote first offered to buyers.</span>
                            <span className="block">· <strong className="text-[var(--text)]">Happy Price</strong>: Target price Kasi defends to maximize margin.</span>
                            <span className="block">· <strong className="text-[var(--text)]">Last Price</strong>: Absolute floor limit Kasi never goes below.</span>
                          </div>
                        )}

                        <div>
                          <AppSectionLabel as="label" className="block mb-1.5">Cost Price (₦)</AppSectionLabel>
                          <input 
                            type="number" 
                            value={form.cost_price} 
                            onChange={(e) => setForm({ ...form, cost_price: e.target.value })} 
                            placeholder="680000" 
                            min="0" 
                            className="w-full px-3.5 py-2.5 bg-[var(--card)] border border-[var(--border)] focus:border-[var(--primary)] rounded-lg text-sm text-[var(--text)] outline-none transition-all tabular-nums" 
                          />
                        </div>

                        <div className="bg-[var(--surface-subtle)] border border-[var(--border)] rounded-lg p-4 space-y-3">
                          <AppSectionLabel className="block">Wholesale Bulk Discounts</AppSectionLabel>
                          <div className="grid grid-cols-2 gap-3.5">
                            <div>
                              <label className="block text-[11px] font-medium text-[var(--text-muted)] mb-1">Bulk Buy Quantity</label>
                              <input 
                                type="number" 
                                value={form.bulk_discount_quantity} 
                                onChange={(e) => setForm({ ...form, bulk_discount_quantity: e.target.value })} 
                                placeholder="e.g. 5" 
                                min="2" 
                                className="w-full px-3 py-2 border border-[var(--border)] bg-[var(--card)] rounded-lg text-sm text-[var(--text)] focus:border-[var(--primary)] outline-none transition-all" 
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-[var(--text-muted)] mb-1">Discount %</label>
                              <input 
                                type="number" 
                                value={form.bulk_discount_percentage} 
                                onChange={(e) => setForm({ ...form, bulk_discount_percentage: e.target.value })} 
                                placeholder="e.g. 15" 
                                min="1" 
                                max="99" 
                                className="w-full px-3 py-2 border border-[var(--border)] bg-[var(--card)] rounded-lg text-sm text-[var(--text)] focus:border-[var(--primary)] outline-none transition-all" 
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Tab 3: Inventory & Shipping */}
                    {activeFormTab === 'inventory' && (
                      <div className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <AppSectionLabel as="label" className="block mb-1.5">Stock Quantity</AppSectionLabel>
                            <input 
                              type="number" 
                              value={form.stock_quantity} 
                              onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })} 
                              placeholder="e.g. 50" 
                              min="0" 
                              className="w-full px-3.5 py-2.5 bg-[var(--card)] border border-[var(--border)] focus:border-[var(--primary)] rounded-lg text-sm text-[var(--text)] outline-none transition-all" 
                            />
                          </div>
                          <div className="flex items-end">
                            <label className="w-full flex items-center justify-center gap-2.5 p-2.5 border border-[var(--border)] bg-[var(--surface-subtle)] rounded-lg cursor-pointer h-[42px] select-none">
                              <input
                                type="checkbox"
                                checked={form.in_stock}
                                onChange={(e) => setForm({ ...form, in_stock: e.target.checked })}
                                className="w-4 h-4 rounded accent-[#1A7A4A] cursor-pointer"
                              />
                              <span className="text-xs font-semibold text-[var(--text)]">Set as In Stock</span>
                            </label>
                          </div>
                        </div>

                        <div className="border-t border-[var(--border)] pt-4">
                          <AppSectionLabel className="block mb-2.5">Delivery Logistics Settings</AppSectionLabel>
                          <label className="flex items-center gap-2.5 p-3 border border-[var(--border)] bg-[var(--surface-subtle)] rounded-lg cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={form.delivery_available}
                              onChange={(e) => setForm({ ...form, delivery_available: e.target.checked })}
                              className="w-4 h-4 rounded accent-[#1A7A4A] cursor-pointer"
                            />
                            <div>
                              <span className="text-xs font-semibold text-[var(--text)] block">Enable Delivery for this Product</span>
                              <span className="text-[11px] text-[var(--text-muted)]">Allow Kasi to quote automated delivery fees for this item</span>
                            </div>
                          </label>
                        </div>

                        <div className="border-t border-[var(--border)] pt-4">
                          <AppSectionLabel className="block mb-2.5">Marketplace Visibility</AppSectionLabel>
                          <label className="flex items-start gap-3 p-3.5 border border-[var(--border)] bg-[var(--surface-subtle)] rounded-lg cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={form.is_marketplace_listed}
                              onChange={(e) => setForm({ ...form, is_marketplace_listed: e.target.checked })}
                              className="w-4 h-4 mt-0.5 rounded accent-[#1A7A4A] cursor-pointer"
                            />
                            <div>
                              <span className="text-xs font-semibold text-[var(--text)] block">List on Kasi Marketplace</span>
                              <span className="text-[11px] text-[var(--text-muted)] block mt-0.5 leading-relaxed">
                                When enabled, this product appears publicly on <strong className="text-[var(--text)]">usekasi.com/market</strong>. When off, Kasi still sells it privately in WhatsApp &amp; Instagram DMs.
                              </span>
                            </div>
                          </label>
                        </div>
                      </div>
                    )}

                    {/* Tab 4: Dynamic Specifications */}
                    {activeFormTab === 'specifications' && (
                      <div className="space-y-4">
                        <div>
                          <AppSectionLabel as="label" className="block mb-1.5">Product Category *</AppSectionLabel>
                          <select
                            value={Object.keys(CORE_CATEGORIES).includes(form.category) ? form.category : (form.category ? 'Other' : '')}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val === 'Other') {
                                setForm(prev => ({ ...prev, category: '' }));
                              } else {
                                setForm(prev => ({ ...prev, category: val }));
                              }
                            }}
                            className="w-full px-3.5 py-2.5 border border-[var(--border)] focus:border-[var(--primary)] rounded-lg text-sm text-[var(--text)] outline-none bg-[var(--card)] transition-all font-medium"
                          >
                            <option value="">-- Select Category --</option>
                            {Object.keys(CORE_CATEGORIES).map(cat => (
                              <option key={cat} value={cat}>{cat}</option>
                            ))}
                            <option value="Other">Other (Custom Name)</option>
                          </select>
                        </div>

                        {(!Object.keys(CORE_CATEGORIES).includes(form.category) || form.category === '') && (
                          <div>
                            <AppSectionLabel as="label" className="block mb-1.5">Custom Category Name</AppSectionLabel>
                            <input
                              type="text"
                              value={form.category}
                              onChange={(e) => setForm({ ...form, category: e.target.value })}
                              placeholder="e.g. Handmade Goods"
                              className="w-full px-3.5 py-2.5 bg-[var(--card)] border border-[var(--border)] focus:border-[var(--primary)] rounded-lg text-sm text-[var(--text)] outline-none transition-all"
                            />
                          </div>
                        )}

                        <div className="bg-[var(--surface-subtle)] border border-[var(--border)] rounded-lg p-4 space-y-3 select-none">
                          <AppSectionLabel className="block">Click to Quick-Add Specifications</AppSectionLabel>
                          
                          <div className="space-y-1.5">
                            <span className="font-mono-labels text-[10px] text-[var(--text-muted)] uppercase block">General</span>
                            <div className="flex flex-wrap gap-1.5">
                              {GENERAL_SPECS.map(spec => {
                                const added = form.specifications.some(s => s.name.toLowerCase() === spec.toLowerCase());
                                return (
                                  <button
                                    key={spec}
                                    type="button"
                                    onClick={() => handleAddSpec(spec)}
                                    disabled={added}
                                    className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                                      added 
                                        ? 'bg-[var(--surface-muted)] text-[var(--text-muted)] opacity-50 border-[var(--border)] cursor-not-allowed' 
                                        : 'bg-[var(--card)] text-[var(--text)] border-[var(--border)] hover:border-[var(--primary)] hover:text-[var(--primary)] cursor-pointer'
                                    }`}
                                  >
                                    + {spec}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {CORE_CATEGORIES[form.category] && (
                            <div className="space-y-1.5 pt-2 border-t border-[var(--border)]">
                              <span className="font-mono-labels text-[10px] text-[var(--text-muted)] uppercase block">{form.category}</span>
                              <div className="flex flex-wrap gap-1.5">
                                {CORE_CATEGORIES[form.category].map(spec => {
                                  const added = form.specifications.some(s => s.name.toLowerCase() === spec.toLowerCase());
                                  return (
                                    <button
                                      key={spec}
                                      type="button"
                                      onClick={() => handleAddSpec(spec)}
                                      disabled={added}
                                      className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                                        added 
                                          ? 'bg-[var(--surface-muted)] text-[var(--text-muted)] opacity-50 border-[var(--border)] cursor-not-allowed' 
                                          : 'bg-[var(--card)] text-[var(--text)] border-[var(--border)] hover:border-[var(--primary)] hover:text-[var(--primary)] cursor-pointer'
                                      }`}
                                    >
                                      + {spec}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <AppSectionLabel>Active Specifications ({form.specifications.length})</AppSectionLabel>
                            <button
                              type="button"
                              onClick={() => handleAddSpec('', '', '')}
                              className="text-xs font-semibold text-[var(--primary)] hover:underline flex items-center gap-1 cursor-pointer"
                            >
                              + Add Custom Spec
                            </button>
                          </div>

                          {form.specifications.length === 0 ? (
                            <div className="text-center py-8 border border-dashed border-[var(--border)] rounded-lg bg-[var(--surface-subtle)] select-none">
                              <p className="text-xs text-[var(--text)] font-semibold">No specifications added yet</p>
                              <p className="text-[11px] text-[var(--text-muted)] mt-1">Select a category or click a quick-add chip above to begin.</p>
                            </div>
                          ) : (
                            <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                              {form.specifications.map((spec, index) => {
                                const hasUnit = SPECS_WITH_UNITS.includes((spec.name || '').toLowerCase());
                                return (
                                  <div key={index} className="flex gap-2 items-center bg-[var(--surface-subtle)] border border-[var(--border)] p-2 rounded-lg">
                                    <div className="flex-1">
                                      <input
                                        type="text"
                                        value={spec.name}
                                        onChange={(e) => handleUpdateSpec(index, 'name', e.target.value)}
                                        placeholder="Spec Name (e.g. Weight)"
                                        className="w-full px-2.5 py-1.5 bg-[var(--card)] border border-[var(--border)] rounded-md text-xs outline-none focus:border-[var(--primary)] font-semibold text-[var(--text)]"
                                      />
                                    </div>
                                    <span className="text-[var(--text-muted)] font-bold select-none text-xs">→</span>
                                    <div className={hasUnit ? "flex-1" : "flex-[2]"}>
                                      <input
                                        type="text"
                                        value={spec.value}
                                        onChange={(e) => handleUpdateSpec(index, 'value', e.target.value)}
                                        placeholder={getSpecValuePlaceholder(spec.name)}
                                        className="w-full px-2.5 py-1.5 bg-[var(--card)] border border-[var(--border)] rounded-md text-xs outline-none focus:border-[var(--primary)] text-[var(--text)]"
                                      />
                                    </div>
                                    {hasUnit && (
                                      <>
                                        <span className="text-[var(--text-muted)] font-bold select-none text-xs">→</span>
                                        <div className="w-[96px]">
                                          <input
                                            type="text"
                                            value={spec.unit || ''}
                                            onChange={(e) => handleUpdateSpec(index, 'unit', e.target.value)}
                                            placeholder={SPEC_UNIT_PLACEHOLDERS[spec.name] ? SPEC_UNIT_PLACEHOLDERS[spec.name].replace("e.g. ", "") : "unit"}
                                            className="w-full px-2.5 py-1.5 bg-[var(--card)] border border-[var(--border)] rounded-md text-xs outline-none focus:border-[var(--primary)] text-[var(--text-muted)]"
                                          />
                                        </div>
                                      </>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteSpec(index)}
                                      className="text-[var(--text-muted)] hover:text-[#DC2626] p-1.5 rounded-md hover:bg-[var(--badge-danger-bg)] transition-colors cursor-pointer shrink-0"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </form>
                </div>

                {/* Right Column: Image Gallery */}
                <div className="md:col-span-5 border-t md:border-t-0 md:border-l border-[var(--border)] pt-6 md:pt-0 md:pl-8">
                  <AppSectionLabel className="block mb-3">Product Images</AppSectionLabel>
                  
                  {!editing ? (
                    <div className="h-[240px] bg-[var(--surface-subtle)] border border-dashed border-[var(--border)] rounded-xl flex flex-col items-center justify-center p-6 text-center">
                      <Upload className="text-[var(--text-muted)] mb-2.5" size={22} />
                      <p className="text-xs font-semibold text-[var(--text)] mb-1">Save product to add images</p>
                      <p className="text-[11px] text-[var(--text-muted)] max-w-[210px]">Upload multiple high-resolution photos once the product details are saved.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {images.length < MAX_IMAGES && (
                        <div 
                          onDrop={handleDrop}
                          onDragOver={handleDragOver}
                          className={`relative border border-dashed rounded-xl p-6 text-center transition-colors ${uploadingImages ? 'border-[var(--primary)] bg-[var(--primary-soft)]/30' : 'border-[var(--border-strong)] hover:border-[var(--primary)] bg-[var(--surface-subtle)] cursor-pointer'}`}
                          onClick={() => !uploadingImages && fileInputRef.current?.click()}
                        >
                          <input 
                            type="file" 
                            multiple 
                            accept="image/*" 
                            className="hidden" 
                            ref={fileInputRef}
                            onChange={handleFileSelect}
                            disabled={uploadingImages}
                          />
                          
                          {uploadingImages ? (
                            <div className="flex flex-col items-center py-3">
                              <div className="w-7 h-7 border-2 border-[var(--border)] border-t-[var(--primary)] rounded-full animate-spin mb-2.5" />
                              <p className="text-xs font-semibold text-[var(--text)]">Uploading images...</p>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center">
                              <Upload className="text-[var(--text-muted)] mb-2" size={22} />
                              <p className="text-xs font-semibold text-[var(--text)]">Click or drag images here</p>
                              <p className="text-[11px] text-[var(--text-muted)] mt-1">Up to {MAX_IMAGES - images.length} more images, {MAX_IMAGE_SIZE_MB}MB each</p>
                            </div>
                          )}
                        </div>
                      )}

                      {images.length > 0 && (
                        <div className="grid grid-cols-2 gap-3">
                          {images.map((img) => (
                            <div key={img.id} className={`group relative aspect-square rounded-lg overflow-hidden border ${img.is_primary ? 'border-[var(--primary)] ring-1 ring-[var(--primary)]' : 'border-[var(--border)] bg-[var(--surface-subtle)]'}`}>
                              <img src={img.image_url} alt="Product" className="w-full h-full object-cover" />
                              
                              {img.is_primary && (
                                <div className="absolute top-2 left-2 bg-[var(--accent)] text-[var(--on-accent)] text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                                  <Star size={10} weight="fill" /> Cover
                                </div>
                              )}

                              <div className="absolute inset-0 bg-[#0B0F0C]/50 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex flex-col items-center justify-center gap-2">
                                {!img.is_primary && (
                                  <button 
                                    type="button"
                                    onClick={(e) => { e.stopPropagation(); handleSetPrimary(img.id); }}
                                    className="bg-white text-[#0B0F0C] text-xs font-semibold px-2.5 py-1 rounded-md flex items-center gap-1 cursor-pointer"
                                  >
                                    <Star size={11} /> Set Cover
                                  </button>
                                )}
                                <button 
                                  type="button"
                                  onClick={(e) => { e.stopPropagation(); handleDeleteImage(img.id); }}
                                  className="bg-[#DC2626] text-white text-xs font-semibold px-2.5 py-1 rounded-md flex items-center gap-1 cursor-pointer"
                                >
                                  <Trash2 size={11} /> Remove
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

              </div>
            </div>

            {/* Footer Actions */}
            <div className="px-6 py-4 border-t border-[var(--border)] bg-[var(--surface-subtle)] shrink-0 flex justify-end gap-2.5">
              <PillButton
                type="button"
                variant="outline"
                onClick={resetForm}
              >
                Cancel
              </PillButton>
              <PillButton
                form="productForm"
                type="submit"
                variant="primary"
                disabled={submitting}
              >
                {submitting ? 'Saving...' : editing ? 'Save Changes' : 'Create Product'}
              </PillButton>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <DeleteConfirmModal
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={confirmDelete}
        loading={isDeleting}
        title="Delete Product?"
        message="Are you sure you want to remove this product from your catalog? This will also affect the AI assistant's ability to answer questions about it."
      />
    </div>
  );
};

export default Products;
