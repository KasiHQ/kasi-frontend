import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  MagnifyingGlass as Search,
  DotsThree as MoreHorizontal,
  FileText,
  DownloadSimple as Download,
  ShareNetwork as Share2,
  Eye,
  Trash,
  CheckCircle,
  X,
} from '@phosphor-icons/react';
import api from '../../../api/axios';
import { useAuth } from '../../../context/AuthContext';
import useNetwork from '../../../hooks/useNetwork';
import { getLocalInvoices, addInvoiceToLocal } from '../../../db/db';
import { useToast } from '../../../context/ToastContext';
import DeleteConfirmModal from '../../../components/ui/DeleteConfirmModal';
import DetailModal from '../../../components/ui/DetailModal';
import { TableSkeleton } from '../../../components/ui/Skeleton';
import { getAvatarInitials } from '../../../utils/formatters';
import {
  AppSectionLabel,
  AppPageHeader,
  PillButton,
  AppBadge,
  AppTable,
  AppThead,
  AppTh,
  AppTbody,
} from '../../../components/ui/AppUI';

/* ── Invoice Detail Modal Content ─────────────────── */
const InvoiceDetail = ({ invoice }) => {
  if (!invoice) return null;

  const subtotal =
    invoice.items?.reduce((sum, item) => sum + (item.total_price || item.quantity * item.unit_price), 0) ||
    invoice.total_amount ||
    0;
  const tax = subtotal * 0.075;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <AppBadge status={invoice.status} dot />
        <span className="text-xs font-mono text-[var(--text-muted)]">Ref: {invoice.reference}</span>
      </div>

      <div className="bg-[var(--surface-subtle)] border border-[var(--border)] rounded-xl p-4">
        <AppSectionLabel className="block mb-1">Billed To</AppSectionLabel>
        <p className="font-semibold text-[var(--text)] text-sm">{invoice.customer?.name}</p>
        {invoice.customer?.phone && (
          <p className="text-xs font-mono text-[var(--text-muted)] mt-0.5">{invoice.customer.phone}</p>
        )}
        {invoice.customer?.email && (
          <p className="text-xs text-[var(--text-muted)] mt-0.5">{invoice.customer.email}</p>
        )}

        {invoice.delivery_address && (
          <div className="mt-3 pt-3 border-t border-[var(--border)]">
            <AppSectionLabel className="block mb-1">Delivery Address</AppSectionLabel>
            <p className="text-xs text-[var(--text)]">{invoice.delivery_address}</p>
          </div>
        )}
        {invoice.rider_name && (
          <div className="mt-3 pt-3 border-t border-[var(--border)]">
            <AppSectionLabel className="block mb-1">Rider Info</AppSectionLabel>
            <p className="text-xs font-semibold text-[var(--text)]">
              {invoice.rider_name} {invoice.rider_phone ? `· ${invoice.rider_phone}` : ''}
            </p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[var(--surface-subtle)] border border-[var(--border)] rounded-xl p-3">
          <AppSectionLabel className="block mb-1">Date Issued</AppSectionLabel>
          <p className="font-semibold text-[var(--text)] text-xs">{invoice.date_issued}</p>
        </div>
        <div className="bg-[var(--surface-subtle)] border border-[var(--border)] rounded-xl p-3">
          <AppSectionLabel className="block mb-1">Due Date</AppSectionLabel>
          <p className="font-semibold text-[var(--text)] text-xs">{invoice.due_date}</p>
        </div>
      </div>

      <div>
        <AppSectionLabel className="block mb-2">Items</AppSectionLabel>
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
              {invoice.items?.map((item, i) => (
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

      <div className="bg-[var(--primary-soft)] border border-[var(--primary-soft-border)] rounded-xl p-4 space-y-1.5 text-xs">
        <div className="flex justify-between">
          <span className="text-[var(--text-muted)]">Subtotal</span>
          <span className="text-[var(--text)] tabular-nums">₦{subtotal.toLocaleString()}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[var(--text-muted)]">VAT (7.5%)</span>
          <span className="text-[var(--text)] tabular-nums">₦{tax.toLocaleString()}</span>
        </div>
        <div className="h-px bg-[var(--primary-soft-border)] my-1" />
        <div className="flex justify-between items-baseline">
          <span className="font-semibold text-[var(--text)]">Total</span>
          <span className="font-display font-bold text-[var(--primary)] text-base tabular-nums">
            ₦{(subtotal + tax).toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
};

/* ── Invoice Actions Dropdown ─────────────────────── */
const InvoiceActions = ({ invoice, onInvoiceUpdated, onInvoiceDeleted, onViewDetails }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDispatchModal, setShowDispatchModal] = useState(false);
  const [riderName, setRiderName] = useState('');
  const [riderPhone, setRiderPhone] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [dispatching, setDispatching] = useState(false);
  const { addToast } = useToast();
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleShare = () => {
    const message = `Hello ${invoice.customer.name}, here is your invoice for ₦${invoice.total_amount.toLocaleString()}. Please transfer to the bank details listed in the attached PDF!`;
    const whatsappUrl = `https://wa.me/${invoice.customer.phone}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    setIsOpen(false);
  };

  const handleDownload = async () => {
    try {
      const response = await api.get(`/api/invoices/${invoice.id}/pdf`);
      if (response.data.pdf_url) {
        window.open(response.data.pdf_url, '_blank');
      } else {
        addToast('PDF generation failed', 'error');
      }
    } catch (error) {
      console.error('Error downloading PDF:', error);
      addToast('Failed to download PDF', 'error');
    }
    setIsOpen(false);
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    try {
      await api.delete(`/api/invoices/${invoice.id}`);
      addToast('Invoice deleted successfully', 'success');
      onInvoiceDeleted(invoice.id);
    } catch (error) {
      console.error('Error deleting invoice:', error);
      addToast('Failed to delete invoice', 'error');
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const handleMarkAsPaid = async () => {
    try {
      const response = await api.patch(`/api/invoices/${invoice.id}`, { status: 'Paid' });
      addToast('Invoice marked as paid', 'success');
      onInvoiceUpdated(response.data);
    } catch (error) {
      console.error('Error updating invoice:', error);
      addToast('Failed to update invoice', 'error');
    }
    setIsOpen(false);
  };

  const handleDispatch = async () => {
    if (!riderName) {
      addToast('Rider name is required', 'error');
      return;
    }
    setDispatching(true);
    try {
      const response = await api.patch(`/api/invoices/${invoice.id}`, {
        status: 'In Transit',
        rider_name: riderName,
        rider_phone: riderPhone,
      });
      addToast('Order dispatched!', 'success');
      onInvoiceUpdated(response.data);
      setShowDispatchModal(false);
    } catch (error) {
      console.error('Error dispatching:', error);
      addToast('Failed to dispatch order', 'error');
    } finally {
      setDispatching(false);
    }
  };

  const handleMarkDelivered = async () => {
    try {
      const response = await api.patch(`/api/invoices/${invoice.id}`, { status: 'Delivered' });
      addToast('Order marked as delivered!', 'success');
      onInvoiceUpdated(response.data);
    } catch {
      addToast('Failed to update status', 'error');
    }
    setIsOpen(false);
  };

  return (
    <>
      <div className="relative inline-block" ref={menuRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="text-[var(--text-muted)] hover:text-[var(--text)] p-1.5 rounded-lg hover:bg-[var(--surface-muted)] transition-colors cursor-pointer"
        >
          <MoreHorizontal size={18} />
        </button>

        {isOpen && (
          <div className="absolute right-0 top-full mt-1.5 w-48 bg-[var(--card)] rounded-xl shadow-[0_14px_34px_rgba(0,0,0,0.16)] border border-[var(--border)] z-50 overflow-hidden text-left">
            <div className="p-1">
              <button
                onClick={() => {
                  onViewDetails();
                  setIsOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)] rounded-lg flex items-center gap-2 cursor-pointer"
              >
                <Eye size={14} /> View Details
              </button>
              <button
                onClick={handleDownload}
                className="w-full text-left px-3 py-2 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)] rounded-lg flex items-center gap-2 cursor-pointer"
              >
                <Download size={14} /> Download PDF
              </button>
              <button
                onClick={handleShare}
                className="w-full text-left px-3 py-2 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)] rounded-lg flex items-center gap-2 cursor-pointer"
              >
                <Share2 size={14} /> Share via WhatsApp
              </button>
              {invoice.status !== 'Paid' && invoice.status !== 'In Transit' && invoice.status !== 'Delivered' && (
                <button
                  onClick={handleMarkAsPaid}
                  className="w-full text-left px-3 py-2 text-xs font-medium text-[var(--primary)] hover:bg-[var(--surface-subtle)] rounded-lg flex items-center gap-2 cursor-pointer"
                >
                  <CheckCircle size={14} /> Mark as Paid
                </button>
              )}
              {invoice.status === 'Paid' && (
                <button
                  onClick={() => {
                    setShowDispatchModal(true);
                    setIsOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 text-xs font-medium text-[var(--badge-warning-text)] hover:bg-[var(--surface-subtle)] rounded-lg flex items-center gap-2 cursor-pointer"
                >
                  <CheckCircle size={14} /> Ship Order (Dispatch)
                </button>
              )}
              {invoice.status === 'In Transit' && (
                <button
                  onClick={handleMarkDelivered}
                  className="w-full text-left px-3 py-2 text-xs font-medium text-[var(--primary)] hover:bg-[var(--surface-subtle)] rounded-lg flex items-center gap-2 cursor-pointer"
                >
                  <CheckCircle size={14} /> Mark as Delivered
                </button>
              )}
              <div className="h-px bg-[var(--border)] my-1" />
              <button
                onClick={() => {
                  setShowDeleteModal(true);
                  setIsOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-xs font-medium text-[var(--badge-danger-text)] hover:bg-[var(--badge-danger-bg)] rounded-lg flex items-center gap-2 cursor-pointer"
              >
                <Trash size={14} /> Delete
              </button>
            </div>
          </div>
        )}
      </div>

      <DeleteConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteConfirm}
        loading={deleting}
        title="Delete this invoice?"
        message={`This will permanently remove invoice ${invoice.reference} for ${invoice.customer.name}. This cannot be undone.`}
      />

      {showDispatchModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="kasi-portal fixed inset-0 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4 z-[110]">
            <div className="bg-[var(--card)] text-[var(--text)] border border-[var(--border)] rounded-xl w-full max-w-md shadow-[0_20px_50px_rgba(0,0,0,0.22)] overflow-hidden">
              <div className="px-6 py-4 border-b border-[var(--border)] flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">
                  Dispatch Order
                </h2>
                <button
                  onClick={() => setShowDispatchModal(false)}
                  className="w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] flex items-center justify-center cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  Enter rider details. We will automatically notify the customer via WhatsApp that their order is on the
                  way.
                </p>

                <div>
                  <AppSectionLabel as="label" className="block mb-1.5">
                    Rider Name
                  </AppSectionLabel>
                  <input
                    type="text"
                    value={riderName}
                    onChange={(e) => setRiderName(e.target.value)}
                    className="w-full h-10 px-3.5 bg-[var(--surface-subtle)] border border-[var(--border)] rounded-lg text-xs text-[var(--text)] focus:bg-[var(--card)] focus:border-[var(--primary)] outline-none"
                    placeholder="e.g. John Doe (Gokada)"
                  />
                </div>
                <div>
                  <AppSectionLabel as="label" className="block mb-1.5">
                    Rider Phone (Optional)
                  </AppSectionLabel>
                  <input
                    type="text"
                    value={riderPhone}
                    onChange={(e) => setRiderPhone(e.target.value)}
                    className="w-full h-10 px-3.5 bg-[var(--surface-subtle)] border border-[var(--border)] rounded-lg text-xs text-[var(--text)] focus:bg-[var(--card)] focus:border-[var(--primary)] outline-none"
                    placeholder="e.g. 08012345678"
                  />
                </div>

                <div className="flex justify-end gap-2.5 pt-2">
                  <PillButton variant="outline" onClick={() => setShowDispatchModal(false)} disabled={dispatching}>
                    Cancel
                  </PillButton>
                  <PillButton variant="primary" onClick={handleDispatch} disabled={dispatching}>
                    {dispatching ? 'Dispatching...' : 'Dispatch Order'}
                  </PillButton>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

/* ── Main Invoices Page ───────────────────────────── */
const Invoices = () => {
  const { user, logout } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const isOnline = useNetwork();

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
        } catch (apiError) {
          console.error('API Error, falling back to local DB:', apiError);
          data = await getLocalInvoices();
        }
      } else {
        data = await getLocalInvoices();
      }
      setInvoices(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching invoices:', error);
      if (error?.response?.status === 401) {
        logout();
      }
    } finally {
      setLoading(false);
    }
  };

  const filteredInvoices = invoices.filter((invoice) => {
    const matchesSearch =
      (invoice.customer?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (invoice.reference || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'All' || invoice.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      {!isOnline && (
        <div className="bg-[var(--badge-warning-bg)] text-[var(--badge-warning-text)] px-4 py-3 rounded-xl text-xs font-medium flex items-center justify-center border border-[var(--badge-warning-dot)]/30">
          Offline Mode. Showing cached invoices. New changes will sync when you reconnect.
        </div>
      )}

      <AppPageHeader
        title="Invoices"
        subtitle="Manage and track all generated customer invoices."
        actions={
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={14} />
            <input
              type="text"
              placeholder="Search invoices..."
              className="w-full h-9 pl-8.5 pr-3.5 bg-[var(--card)] border border-[var(--border)] rounded-lg text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--primary)] transition-colors"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        }
      />

      {/* Status Filter Pills */}
      <div className="flex gap-1.5 overflow-x-auto scrollbar-hide">
        {['All', 'Paid', 'Pending', 'In Transit', 'Delivered', 'Unpaid'].map((status) => {
          const active = filterStatus === status;
          return (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? 'bg-[var(--nav-active-bg)] text-[var(--nav-active-text)] border-[var(--nav-active-border)]'
                  : 'bg-[var(--card)] text-[var(--text-muted)] border-[var(--border)] hover:text-[var(--text)]'
              }`}
            >
              {status}
            </button>
          );
        })}
      </div>

      {/* Table Section */}
      <AppTable>
        <AppThead>
          <tr>
            <AppTh>Client</AppTh>
            <AppTh>Date</AppTh>
            <AppTh>Items</AppTh>
            <AppTh>Amount</AppTh>
            <AppTh>Status</AppTh>
            <AppTh align="center">Action</AppTh>
          </tr>
        </AppThead>
        <AppTbody>
          {loading ? (
            <TableSkeleton rows={5} cols={6} />
          ) : filteredInvoices.length === 0 ? (
            <tr>
              <td colSpan="6" className="text-center py-14">
                <FileText size={32} className="mx-auto text-[var(--text-muted)] opacity-45 mb-2.5" />
                <p className="text-sm font-semibold text-[var(--text)] mb-1">No invoices found</p>
                <p className="text-xs text-[var(--text-muted)]">Invoices appear here as Kasi closes orders.</p>
              </td>
            </tr>
          ) : (
            filteredInvoices.map((invoice) => (
              <tr
                key={invoice.id}
                className="group hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
                onClick={() => setSelectedInvoice(invoice)}
              >
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[var(--primary)] text-[var(--on-primary)] flex items-center justify-center font-bold text-xs shrink-0">
                      {getAvatarInitials(invoice.customer?.name, 'C')}
                    </div>
                    <div>
                      <p className="font-semibold text-[var(--text)] text-xs">{invoice.customer?.name}</p>
                      <p className="text-[11px] font-mono text-[var(--text-muted)]">{invoice.reference}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3.5 px-4 text-[var(--text-muted)] text-xs">{invoice.date_issued}</td>
                <td className="py-3.5 px-4 text-[var(--text-secondary)] text-xs">
                  {invoice.items ? invoice.items.length : 0} items
                </td>
                <td className="py-3.5 px-4 font-semibold text-[var(--text)] text-xs tabular-nums">
                  ₦{(invoice.total_amount || 0).toLocaleString()}
                </td>
                <td className="py-3.5 px-4">
                  <AppBadge status={invoice.status} dot />
                </td>
                <td className="py-3.5 px-4 text-center relative" onClick={(e) => e.stopPropagation()}>
                  <InvoiceActions
                    invoice={invoice}
                    onViewDetails={() => setSelectedInvoice(invoice)}
                    onInvoiceUpdated={(updatedInvoice) => {
                      setInvoices(invoices.map((inv) => (inv.id === updatedInvoice.id ? updatedInvoice : inv)));
                    }}
                    onInvoiceDeleted={(deletedId) => {
                      setInvoices(invoices.filter((inv) => inv.id !== deletedId));
                    }}
                  />
                </td>
              </tr>
            ))
          )}
        </AppTbody>
      </AppTable>

      <DetailModal
        isOpen={!!selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
        title={selectedInvoice?.customer?.name || 'Invoice'}
        subtitle={selectedInvoice?.reference}
      >
        <InvoiceDetail invoice={selectedInvoice} />
      </DetailModal>
    </div>
  );
};

export default Invoices;
