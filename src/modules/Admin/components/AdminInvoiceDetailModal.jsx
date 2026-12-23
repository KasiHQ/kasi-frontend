import React, { useState, useEffect } from 'react';
import {
  X,
  CircleNotch as Loader2,
  ListNumbers as ListOrdered,
  UserCircle,
  Users,
} from '@phosphor-icons/react';
import api from '../../../api/axios';
import Offcanvas from '../../../components/common/Offcanvas';

const formatNaira = (amount) => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

const PAID_STATUSES = ['Paid', 'Processing', 'Ready', 'Dispatched', 'Delivered', 'Completed'];

const AdminInvoiceDetailModal = ({ isOpen, onClose, invoiceId }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isOpen || !invoiceId) return;

    let isMounted = true;
    const fetchDetail = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await api.get(`/api/kasisalienceadministration/invoices/${invoiceId}`);
        if (isMounted) {
          if (response.data?.status === 'success') {
            setData(response.data.data);
          } else {
            setError('Failed to fetch invoice details.');
          }
        }
      } catch (err) {
        if (isMounted) setError(err.response?.data?.message || 'An error occurred');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchDetail();

    return () => {
      isMounted = false;
    };
  }, [isOpen, invoiceId]);

  return (
    <Offcanvas
      isOpen={isOpen}
      onClose={onClose}
      maxWidthClass="max-w-2xl"
      surfaceClassName="bg-white border-[#ECEFE8]"
    >
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#F4F6F1] bg-white/95 backdrop-blur sticky top-0 z-10">
          <div>
            <h2 className="text-lg font-extrabold text-[#0B0F0C]">Invoice Inspector</h2>
            <p className="text-xs text-[#6B756D]">Merchant receipt details and itemized breakdown</p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center text-[#6B756D] hover:text-[#0B0F0C] bg-[#F4F6F1] hover:bg-[#ECEFE8] rounded-full transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-[#1A7A4A] mb-3" />
              <p className="text-sm text-[#6B756D]">Decrypting invoice parameters...</p>
            </div>
          ) : error ? (
            <div className="p-4 bg-[#FEF3F2] text-[#D92D20] rounded-2xl text-center text-sm font-medium">
              {error}
            </div>
          ) : data ? (
            <div className="space-y-6 animate-in fade-in duration-300">
              {/* Top Receipt Banner — Monetra Dark Kasi Card */}
              <div
                className="p-6 rounded-[26px] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_12px_32px_rgba(11,15,12,0.12)]"
                style={{
                  background:
                    'radial-gradient(120% 100% at 0% 0%, rgba(26, 122, 74, 0.55) 0%, rgba(11, 15, 12, 0.98) 70%), #0B0F0C',
                }}
              >
                <div>
                  <p className="text-[11px] text-white/65 uppercase tracking-wider font-bold mb-1">
                    Receipt ID
                  </p>
                  <h3 className="text-2xl font-extrabold text-white font-mono tracking-tight">
                    {data.reference}
                  </h3>
                </div>
                <div className="sm:text-right">
                  <p className="text-[11px] text-white/65 uppercase tracking-wider font-bold mb-1.5">
                    Status
                  </p>
                  <span
                    className={`inline-block px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider ${
                      PAID_STATUSES.includes(data.status)
                        ? 'bg-[#DBF361] text-[#0B0F0C]'
                        : data.status === 'Overdue' || data.status === 'Cancelled'
                          ? 'bg-[#FEF3F2] text-[#D92D20]'
                          : 'bg-white/15 text-white'
                    }`}
                  >
                    {data.status}
                  </span>
                </div>
              </div>

              {/* People Context */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 bg-[#F4F6F1] rounded-[24px]">
                  <div className="flex items-center gap-2.5 mb-3">
                    <span className="w-8 h-8 rounded-full bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center">
                      <UserCircle className="w-5 h-5" weight="bold" />
                    </span>
                    <p className="text-xs font-extrabold text-[#6B756D] uppercase tracking-wider">
                      Billed From (Merchant)
                    </p>
                  </div>
                  <p className="font-extrabold text-[#0B0F0C]">{data.merchant?.business_name}</p>
                  <p className="text-xs text-[#6B756D] mt-1">{data.merchant?.email}</p>
                </div>

                <div className="p-5 bg-[#F4F6F1] rounded-[24px]">
                  <div className="flex items-center gap-2.5 mb-3">
                    <span className="w-8 h-8 rounded-full bg-[#E6F89C] text-[#0B0F0C] flex items-center justify-center">
                      <Users className="w-5 h-5" weight="bold" />
                    </span>
                    <p className="text-xs font-extrabold text-[#6B756D] uppercase tracking-wider">
                      Billed To (Client)
                    </p>
                  </div>
                  <p className="font-extrabold text-[#0B0F0C]">{data.customer?.name}</p>
                  <p className="text-xs text-[#6B756D] mt-1">{data.customer?.email}</p>
                </div>
              </div>

              {/* Line Items */}
              <div className="bg-[#F4F6F1]/60 p-5 rounded-[24px] space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[#0B0F0C] font-extrabold text-sm">
                    <span className="w-7 h-7 rounded-full bg-white text-[#0B0F0C] flex items-center justify-center">
                      <ListOrdered size={15} weight="bold" />
                    </span>
                    Line Items
                  </div>
                  <span className="text-[11px] font-bold bg-white text-[#4E5851] px-2.5 py-0.5 rounded-full">
                    {data.items?.length || 0}
                  </span>
                </div>

                {data.items?.length > 0 ? (
                  <div className="space-y-2.5">
                    {data.items.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 bg-white rounded-2xl flex flex-col sm:flex-row justify-between sm:items-center gap-3"
                      >
                        <div className="flex-1">
                          <p className="font-bold text-sm text-[#0B0F0C] leading-snug">
                            {item.description}
                          </p>
                        </div>
                        <div className="flex items-center gap-6 sm:w-2/5 justify-between">
                          <div className="text-xs font-semibold text-[#6B756D]">
                            {item.quantity} x {formatNaira(item.unit_price)}
                          </div>
                          <div className="font-extrabold text-sm text-[#0B0F0C] whitespace-nowrap">
                            {formatNaira(item.total_price)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#6B756D] text-center py-4">No line items recorded.</p>
                )}
              </div>

              {/* Totals Summary */}
              <div className="bg-[#F4F6F1] p-5 rounded-[24px]">
                <div className="w-full sm:w-3/5 ml-auto space-y-2.5">
                  <div className="flex justify-between text-xs font-semibold text-[#6B756D] px-2">
                    <span>Subtotal</span>
                    <span className="font-bold text-[#0B0F0C]">{formatNaira(data.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-xs font-semibold text-[#6B756D] px-2">
                    <span>VAT (Tax)</span>
                    <span className="font-bold text-[#0B0F0C]">{formatNaira(data.tax_amount)}</span>
                  </div>
                  <div className="flex justify-between items-center text-base font-extrabold text-[#0B0F0C] px-4 py-3 bg-white rounded-2xl mt-2">
                    <span>Total Paid</span>
                    <span className="text-[#1A7A4A]">{formatNaira(data.total_amount)}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </Offcanvas>
  );
};

export default AdminInvoiceDetailModal;
