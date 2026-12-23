import React, { useState, useEffect, useMemo } from 'react';
import {
  FileText,
  MagnifyingGlass as Search,
  DotsThree,
  CheckCircle,
  Clock,
  Warning as AlertTriangle,
} from '@phosphor-icons/react';
import api from '../../../api/axios';
import AdminInvoiceDetailModal from '../components/AdminInvoiceDetailModal';

const formatNaira = (amount) => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

const PAID_STATUSES = ['Paid', 'Processing', 'Ready', 'Dispatched', 'Delivered', 'Completed'];

const getStatusColor = (status) => {
  if (PAID_STATUSES.includes(status)) {
    return 'bg-[#CCF4E8] text-[#0F5533]';
  }
  switch (status) {
    case 'Overdue':
    case 'Failed':
    case 'Cancelled':
      return 'bg-[#FEF3F2] text-[#D92D20]';
    case 'Sent':
    case 'Pending':
      return 'bg-[#FEF6E6] text-[#B45309]';
    case 'Draft':
    default:
      return 'bg-[#F4F6F1] text-[#4E5851]';
  }
};

const AdminInvoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [selectedInvoiceId, setSelectedInvoiceId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleRowClick = (id) => {
    setSelectedInvoiceId(id);
    setIsModalOpen(true);
  };

  useEffect(() => {
    let isMounted = true;
    const fetchInvoices = async () => {
      try {
        setLoading(true);
        const response = await api.get('/api/kasisalienceadministration/invoices');
        if (isMounted) {
          if (response.data && response.data.status === 'success') {
            setInvoices(response.data.data || []);
          } else {
            setError('Failed to load global invoices');
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || err.message || 'An error occurred');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    fetchInvoices();
    return () => {
      isMounted = false;
    };
  }, []);

  const summary = useMemo(() => {
    const totalCount = invoices.length;
    const paidInvoices = invoices.filter((inv) => PAID_STATUSES.includes(inv.status));
    const paidVolume = paidInvoices.reduce((sum, inv) => sum + Number(inv.total_amount || 0), 0);
    const pendingCount = invoices.filter((inv) =>
      ['Sent', 'Pending', 'Draft'].includes(inv.status)
    ).length;
    const issueCount = invoices.filter((inv) =>
      ['Overdue', 'Failed', 'Cancelled'].includes(inv.status)
    ).length;
    return { totalCount, paidCount: paidInvoices.length, paidVolume, pendingCount, issueCount };
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const matchesSearch =
        (inv.business_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (inv.reference || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (inv.customer_name || '').toLowerCase().includes(searchTerm.toLowerCase());
      if (!matchesSearch) return false;

      if (statusFilter === 'paid') return PAID_STATUSES.includes(inv.status);
      if (statusFilter === 'pending') return ['Sent', 'Pending', 'Draft'].includes(inv.status);
      if (statusFilter === 'issues') return ['Overdue', 'Failed', 'Cancelled'].includes(inv.status);
      return true;
    });
  }, [invoices, searchTerm, statusFilter]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="h-8 w-52 bg-white rounded-full" />
            <div className="h-4 w-72 bg-white/70 rounded-full" />
          </div>
          <div className="h-11 w-72 bg-white rounded-full" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-[24px] h-[126px]" />
          ))}
        </div>
        <div className="bg-white rounded-[28px] h-[460px]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="bg-white p-8 rounded-[28px] shadow-[0_14px_40px_rgba(11,15,12,0.06)] max-w-md w-full text-center">
          <div className="w-12 h-12 rounded-full bg-[#FEF3F2] text-[#D92D20] flex items-center justify-center mx-auto mb-3">
            <AlertTriangle size={24} />
          </div>
          <h2 className="text-xl font-bold text-[#0B0F0C] mb-2">Access Denied</h2>
          <p className="text-sm text-[#4E5851]">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Monetra Editorial Header + Floating Search Pill */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[30px] font-extrabold text-[#0B0F0C] tracking-tight">
            Global Invoices
          </h1>
          <p className="text-sm text-[#6B756D] mt-1">
            Inspect every merchant-generated customer invoice, receipt status, and line-item breakdown.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B756D]" />
          <input
            type="text"
            placeholder="Search invoice or business..."
            className="w-full pl-11 pr-4 py-2.5 bg-white rounded-full text-sm text-[#0B0F0C] placeholder-[#8A948D] shadow-[0_4px_18px_rgba(11,15,12,0.04)] focus:outline-none focus:ring-2 focus:ring-[#1A7A4A]/20 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Monetra Bento KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-[24px] p-5 shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-[#F4F6F1] text-[#0B0F0C] flex items-center justify-center">
                <FileText size={18} weight="bold" />
              </span>
              <span className="text-xs font-bold text-[#4E5851]">Global Invoices</span>
            </div>
            <DotsThree size={20} className="text-[#8A948D]" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-2xl font-extrabold text-[#0B0F0C] tracking-tight">
              {summary.totalCount.toLocaleString()}
            </span>
            <span className="text-[11px] font-bold text-[#6B756D]">Total issued</span>
          </div>
        </div>

        <div className="bg-white rounded-[24px] p-5 shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center">
                <CheckCircle size={18} weight="bold" />
              </span>
              <span className="text-xs font-bold text-[#4E5851]">Paid Volume</span>
            </div>
            <DotsThree size={20} className="text-[#8A948D]" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-2xl font-extrabold text-[#0B0F0C] tracking-tight truncate">
              {formatNaira(summary.paidVolume)}
            </span>
            <span className="text-[11px] font-bold text-[#1A7A4A] bg-[#CCF4E8]/60 px-2.5 py-0.5 rounded-full">
              {summary.paidCount} paid
            </span>
          </div>
        </div>

        <div className="bg-white rounded-[24px] p-5 shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-[#E6F89C] text-[#0B0F0C] flex items-center justify-center">
                <Clock size={18} weight="bold" />
              </span>
              <span className="text-xs font-bold text-[#4E5851]">Sent / Draft</span>
            </div>
            <DotsThree size={20} className="text-[#8A948D]" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-2xl font-extrabold text-[#0B0F0C] tracking-tight">
              {summary.pendingCount.toLocaleString()}
            </span>
            <span className="text-[11px] font-bold text-[#6B756D]">Awaiting payment</span>
          </div>
        </div>

        <div className="bg-white rounded-[24px] p-5 shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-[#FEF3F2] text-[#D92D20] flex items-center justify-center">
                <AlertTriangle size={18} weight="bold" />
              </span>
              <span className="text-xs font-bold text-[#4E5851]">Overdue / Cancelled</span>
            </div>
            <DotsThree size={20} className="text-[#8A948D]" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-2xl font-extrabold text-[#0B0F0C] tracking-tight">
              {summary.issueCount.toLocaleString()}
            </span>
            <span className="text-[11px] font-bold text-[#6B756D]">Needs attention</span>
          </div>
        </div>
      </div>

      {/* Main Monetra Table Card */}
      <div className="bg-white rounded-[28px] p-5 sm:p-7 shadow-[0_10px_32px_rgba(11,15,12,0.04)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: 'All Invoices' },
              { id: 'paid', label: 'Paid & Fulfilled' },
              { id: 'pending', label: 'Sent & Drafts' },
              { id: 'issues', label: 'Overdue & Cancelled' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-[#F4F6F1] text-[#0B0F0C]'
                    : 'text-[#6B756D] hover:text-[#0B0F0C] hover:bg-[#F4F6F1]/50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <span className="self-start sm:self-center bg-[#CCF4E8] text-[#0F5533] text-xs font-bold px-3.5 py-1.5 rounded-full">
            {filteredInvoices.length} invoices
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F4F6F1] text-[11px] font-bold text-[#6B756D] uppercase tracking-wider">
                <th className="px-4 py-3.5 rounded-l-2xl">Reference</th>
                <th className="px-4 py-3.5">Business Generator</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Date Issued</th>
                <th className="px-4 py-3.5">Amount</th>
                <th className="px-4 py-3.5 rounded-r-2xl">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F6F1]">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-14 text-center text-sm text-[#6B756D]">
                    No invoices found matching your search.
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => (
                  <tr
                    key={inv.id}
                    onClick={() => handleRowClick(inv.id)}
                    className="hover:bg-[#F4F6F1]/70 transition-colors cursor-pointer group"
                  >
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-extrabold text-[#0B0F0C] font-mono">
                      {inv.reference}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-semibold text-[#0B0F0C]">
                      {inv.business_name}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-xs text-[#4E5851]">
                      {inv.customer_name}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-xs text-[#6B756D]">
                      {inv.date_issued}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-extrabold text-[#0B0F0C]">
                      {formatNaira(inv.total_amount)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-xs">
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-bold ${getStatusColor(inv.status)}`}
                      >
                        {inv.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AdminInvoiceDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        invoiceId={selectedInvoiceId}
      />
    </div>
  );
};

export default AdminInvoices;
