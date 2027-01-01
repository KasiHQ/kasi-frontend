import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import api from '../../../api/axios';
import useNetwork from '../../../hooks/useNetwork';
import { getLocalInvoices, addInvoiceToLocal, addToSyncQueue } from '../../../db/db';
import {
  Plus,
  MagnifyingGlass as Search,
  CloudArrowUp as UploadCloud,
  FileText,
  Eye,
} from '@phosphor-icons/react';
import DetailModal from '../../../components/ui/DetailModal';
import { TableSkeleton } from '../../../components/ui/Skeleton';
import { getAvatarInitials } from '../../../utils/formatters';
import {
  AppSectionLabel,
  AppCard,
  AppStatCard,
  AppPageHeader,
  PillButton,
  AppBadge,
  AppTable,
  AppThead,
  AppTh,
  AppTbody,
} from '../../../components/ui/AppUI';

const SaleDetail = ({ sale }) => {
  if (!sale) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <AppBadge status={sale.status} dot />
        <span className="text-xs font-mono text-[var(--text-muted)]">Ref: {sale.reference}</span>
      </div>

      <div className="bg-[var(--surface-subtle)] border border-[var(--border)] rounded-xl p-4">
        <AppSectionLabel className="block mb-2">Customer</AppSectionLabel>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[var(--primary)] text-[var(--on-primary)] flex items-center justify-center font-bold text-xs shrink-0">
            {getAvatarInitials(sale.customer?.name, 'C')}
          </div>
          <div>
            <p className="font-semibold text-[var(--text)] text-xs sm:text-sm">{sale.customer?.name}</p>
            {sale.customer?.phone && (
              <p className="text-[11px] font-mono text-[var(--text-muted)]">{sale.customer.phone}</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-[var(--surface-subtle)] border border-[var(--border)] rounded-xl p-3">
        <AppSectionLabel className="block mb-1">Date</AppSectionLabel>
        <p className="font-semibold text-[var(--text)] text-xs">{sale.date_issued}</p>
      </div>

      <div>
        <AppSectionLabel className="block mb-2">Items Sold</AppSectionLabel>
        <div className="border border-[var(--border)] rounded-xl overflow-hidden bg-[var(--card)]">
          <table className="w-full text-xs">
            <AppThead>
              <tr>
                <AppTh>Item</AppTh>
                <AppTh align="center">Qty</AppTh>
                <AppTh align="right">Price</AppTh>
                <AppTh align="right">Total</AppTh>
              </tr>
            </AppThead>
            <AppTbody>
              {sale.items?.map((item, i) => (
                <tr key={i}>
                  <td className="px-4 py-2.5 text-[var(--text)]">{item.description}</td>
                  <td className="px-4 py-2.5 text-[var(--text-muted)] text-center font-mono">{item.quantity}</td>
                  <td className="px-4 py-2.5 text-[var(--text-muted)] text-right tabular-nums">
                    ₦{item.unit_price?.toLocaleString()}
                  </td>
                  <td className="px-4 py-2.5 font-semibold text-[var(--text)] text-right tabular-nums">
                    ₦{(item.total_price || item.quantity * item.unit_price)?.toLocaleString()}
                  </td>
                </tr>
              ))}
            </AppTbody>
          </table>
        </div>
      </div>

      <div className="bg-[var(--primary-soft)] border border-[var(--primary-soft-border)] rounded-xl p-4 flex justify-between items-baseline">
        <span className="font-semibold text-xs text-[var(--text)]">Total Amount</span>
        <span className="font-display font-bold text-[var(--primary)] text-base tabular-nums">
          ₦{sale.total_amount?.toLocaleString()}
        </span>
      </div>
    </div>
  );
};

const SalesNotebook = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [selectedSale, setSelectedSale] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const isOnline = useNetwork();

  const [quickForm, setQuickForm] = useState({
    customer_name: '',
    amount: '',
    description: 'Sales',
    date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    if (user) {
      fetchInvoices();
    }
  }, [user]);

  const fetchInvoices = async () => {
    try {
      let data = [];
      if (isOnline) {
        try {
          const response = await api.get('/api/invoices/');
          data = response.data;
          data.forEach(async (inv) => await addInvoiceToLocal(inv));
        } catch (e) {
          console.error('API fail, reading local', e);
          data = await getLocalInvoices();
        }
      } else {
        data = await getLocalInvoices();
      }
      setInvoices(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error loading notebook:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        customer: { name: quickForm.customer_name },
        customer_name: quickForm.customer_name,
        reference: `SALE-${Date.now().toString().slice(-6)}`,
        date_issued: quickForm.date,
        due_date: quickForm.date,
        status: 'Paid',
        subtotal: parseFloat(quickForm.amount),
        tax_amount: 0,
        total_amount: parseFloat(quickForm.amount),
        items: [
          {
            description: quickForm.description,
            quantity: 1,
            unit_price: parseFloat(quickForm.amount),
            total_price: parseFloat(quickForm.amount),
          },
        ],
      };

      if (isOnline) {
        await api.post('/api/invoices/', payload);
        addToast('Sale recorded successfully!', 'success');
        fetchInvoices();
      } else {
        const localId = Date.now();
        await addInvoiceToLocal({ ...payload, id: localId });
        await addToSyncQueue('CREATE_INVOICE', payload);
        addToast('Saved offline. Will sync when connected.', 'info');
        setInvoices((prev) => [{ ...payload, id: localId }, ...prev]);
      }

      setShowQuickAdd(false);
      setQuickForm({ ...quickForm, customer_name: '', amount: '' });
    } catch (error) {
      console.error('Error adding sale:', error);
      addToast('Failed to add sale. Please try again.', 'error');
    }
  };

  const today = new Date().toISOString().split('T')[0];
  const salesToday = invoices
    .filter((inv) => inv.date_issued === today)
    .reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
  const countToday = invoices.filter((inv) => inv.date_issued === today).length;

  const [uploading, setUploading] = useState(false);
  const fileInputRef = React.useRef(null);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    try {
      const response = await api.post('/api/invoices/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      addToast(`Success! Created ${response.data.created} invoices.`, 'success');
      fetchInvoices();
    } catch (error) {
      console.error('Upload failed:', error);
      addToast('Upload failed. Please check your CSV format.', 'error');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const filteredInvoices = invoices.filter((inv) => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return (
      (inv.customer?.name || '').toLowerCase().includes(q) ||
      (inv.reference || '').toLowerCase().includes(q) ||
      (inv.items?.[0]?.description || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {!isOnline && (
        <div className="bg-[var(--badge-warning-bg)] text-[var(--badge-warning-text)] px-4 py-3 rounded-xl text-xs font-medium flex items-center justify-center border border-[var(--badge-warning-dot)]/30">
          Offline Mode. New sales will be saved locally and synced automatically when back online.
        </div>
      )}

      <AppPageHeader
        title="Sales Notebook"
        subtitle="Track your daily sales and walk-in transactions."
        actions={
          <>
            <input
              type="file"
              accept=".csv"
              ref={fileInputRef}
              className="hidden"
              onChange={handleFileUpload}
            />
            <PillButton variant="outline" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
              <UploadCloud size={15} />
              {uploading ? 'Uploading...' : 'Import CSV'}
            </PillButton>
            <PillButton variant="primary" onClick={() => setShowQuickAdd(!showQuickAdd)}>
              <Plus size={15} />
              Quick Sale
            </PillButton>
          </>
        }
      />

      {/* Quick Stats Row — Single dark highlight card for Sales Today */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <AppStatCard
          highlight
          label="Sales Today"
          value={`₦${salesToday.toLocaleString()}`}
          sub={`${countToday} transaction${countToday === 1 ? '' : 's'} today`}
        />
        <AppStatCard label="Transactions Today" value={countToday} sub="Recorded entries" />
      </div>

      {/* Quick Add Form */}
      {showQuickAdd && (
        <AppCard className="space-y-4">
          <h3 className="font-display font-semibold text-sm text-[var(--text)]">New Quick Sale</h3>
          <form onSubmit={handleQuickAdd} className="grid grid-cols-1 md:grid-cols-4 gap-3.5 items-end">
            <div>
              <AppSectionLabel as="label" className="block mb-1.5">
                Customer Name
              </AppSectionLabel>
              <input
                required
                type="text"
                placeholder="e.g. Mama Tola"
                className="w-full h-10 px-3.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] text-xs text-[var(--text)] focus:bg-[var(--card)] focus:border-[var(--primary)] outline-none"
                value={quickForm.customer_name}
                onChange={(e) => setQuickForm({ ...quickForm, customer_name: e.target.value })}
              />
            </div>
            <div>
              <AppSectionLabel as="label" className="block mb-1.5">
                Amount (₦)
              </AppSectionLabel>
              <input
                required
                type="number"
                placeholder="0.00"
                className="w-full h-10 px-3.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] text-xs text-[var(--text)] focus:bg-[var(--card)] focus:border-[var(--primary)] outline-none"
                value={quickForm.amount}
                onChange={(e) => setQuickForm({ ...quickForm, amount: e.target.value })}
              />
            </div>
            <div>
              <AppSectionLabel as="label" className="block mb-1.5">
                Description
              </AppSectionLabel>
              <input
                type="text"
                placeholder="What did they buy?"
                className="w-full h-10 px-3.5 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border)] text-xs text-[var(--text)] focus:bg-[var(--card)] focus:border-[var(--primary)] outline-none"
                value={quickForm.description}
                onChange={(e) => setQuickForm({ ...quickForm, description: e.target.value })}
              />
            </div>
            <PillButton type="submit" variant="primary" className="h-10 w-full">
              Record Sale
            </PillButton>
          </form>
        </AppCard>
      )}

      {/* Search Bar */}
      <div className="flex justify-end">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={14} />
          <input
            type="text"
            placeholder="Search notebook..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-9 pl-8.5 pr-3.5 bg-[var(--card)] border border-[var(--border)] rounded-lg text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--primary)]"
          />
        </div>
      </div>

      {/* Notebook Table */}
      <AppTable>
        <AppThead>
          <tr>
            <AppTh>Date</AppTh>
            <AppTh>Customer</AppTh>
            <AppTh>Description</AppTh>
            <AppTh align="right">Amount</AppTh>
            <AppTh>Status</AppTh>
            <AppTh align="center">Details</AppTh>
          </tr>
        </AppThead>
        <AppTbody>
          {loading ? (
            <TableSkeleton rows={5} cols={6} />
          ) : filteredInvoices.length === 0 ? (
            <tr>
              <td colSpan="6" className="text-center py-14">
                <FileText size={32} className="mx-auto text-[var(--text-muted)] opacity-45 mb-2.5" />
                <p className="text-sm font-semibold text-[var(--text)] mb-1">No sales recorded yet</p>
                <p className="text-xs text-[var(--text-muted)]">Use &ldquo;Quick Sale&rdquo; to add your first entry.</p>
              </td>
            </tr>
          ) : (
            filteredInvoices.map((inv) => (
              <tr
                key={inv.id}
                className="group hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
                onClick={() => setSelectedSale(inv)}
              >
                <td className="py-3.5 px-4 text-[var(--text-muted)] text-xs">{inv.date_issued}</td>
                <td className="py-3.5 px-4 font-semibold text-[var(--text)] text-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[var(--primary)] text-[var(--on-primary)] flex items-center justify-center font-bold text-xs shrink-0">
                      {getAvatarInitials(inv.customer?.name, 'C')}
                    </div>
                    {inv.customer?.name}
                  </div>
                </td>
                <td className="py-3.5 px-4 text-[var(--text-secondary)] text-xs">
                  {inv.items?.[0]?.description || 'Sale'}
                  {inv.items?.length > 1 && (
                    <span className="text-[11px] text-[var(--text-muted)] ml-1">(+{inv.items.length - 1} more)</span>
                  )}
                </td>
                <td className="py-3.5 px-4 font-semibold text-[var(--text)] text-xs text-right tabular-nums">
                  ₦{(inv.total_amount || 0).toLocaleString()}
                </td>
                <td className="py-3.5 px-4">
                  <AppBadge status={inv.status} dot />
                </td>
                <td className="py-3.5 px-4 text-center">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedSale(inv);
                    }}
                    className="text-[var(--text-muted)] hover:text-[var(--primary)] p-1.5 rounded-lg hover:bg-[var(--surface-muted)] transition-colors cursor-pointer"
                  >
                    <Eye size={16} />
                  </button>
                </td>
              </tr>
            ))
          )}
        </AppTbody>
      </AppTable>

      <DetailModal
        isOpen={!!selectedSale}
        onClose={() => setSelectedSale(null)}
        title={selectedSale?.customer?.name || 'Sale'}
        subtitle={selectedSale?.reference}
      >
        <SaleDetail sale={selectedSale} />
      </DetailModal>
    </div>
  );
};

export default SalesNotebook;
