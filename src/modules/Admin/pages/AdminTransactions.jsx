import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  MagnifyingGlass as Search,
  ArrowDown as ArrowDownIcon,
  ArrowUp as ArrowUpIcon,
  CurrencyDollar as DollarSign,
  X,
  User,
  FileText,
  Hash,
  ShieldCheck,
  Bank as Landmark,
  DotsThree,
} from '@phosphor-icons/react';
import api from '../../../api/axios';
import { useToast } from '../../../context/ToastContext';
import Offcanvas from '../../../components/common/Offcanvas';

const PAID_SALE_STATUSES = [
  'Paid',
  'Processing',
  'Packed',
  'Ready',
  'Ready for Pickup',
  'Dispatched',
  'In Transit',
  'Delivered',
  'Collected',
  'Completed',
];

const AdminTransactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, sale, subscription
  const [selectedTx, setSelectedTx] = useState(null);
  const { addToast } = useToast();

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await api.get('/api/kasisalienceadministration/transactions');
      setTransactions(res.data.data || []);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to load transactions', 'error');
    } finally {
      setLoading(false);
    }
  };

  const filteredTransactions = transactions.filter((tx) => {
    const bizName = tx.business_name || '';
    const email = tx.email || '';
    const refId = tx.reference_id || '';
    const desc = tx.description || '';

    const matchesSearch =
      bizName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      refId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      desc.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter = filterType === 'all' || tx.transaction_type === filterType;

    return matchesSearch && matchesFilter;
  });

  // Calculate gross sales (Paid sales GMV)
  const totalGrossSales = transactions
    .filter((t) => t.transaction_type === 'sale' && PAID_SALE_STATUSES.includes(t.status))
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  // Calculate platform sales commission fees collected (2%)
  const totalCommissions = transactions
    .filter((t) => t.transaction_type === 'sale' && PAID_SALE_STATUSES.includes(t.status))
    .reduce((sum, t) => sum + (t.fee || 0), 0);

  // Calculate subscription plan revenues
  const totalSubscriptions = transactions
    .filter((t) => t.transaction_type === 'subscription' && t.status === 'success')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  // Calculate overall direct platform earnings (Commission + Subscriptions!)
  const totalPlatformEarnings = totalCommissions + totalSubscriptions;

  return (
    <div className="space-y-6">
      {/* Monetra Editorial Header + Floating Search Pill */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[30px] font-extrabold text-[#0B0F0C] tracking-tight">
            Global Financial Audit
          </h1>
          <p className="text-[#6B756D] text-sm mt-1">
            Immutable platform ledger monitoring all vendor customer sales, commissions, and premium plan subscriptions.
          </p>
        </div>

        <div className="relative w-full md:w-88">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B756D]" size={17} />
          <input
            type="text"
            placeholder="Search merchants, emails, references or descriptions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 bg-white rounded-full text-sm text-[#0B0F0C] placeholder-[#8A948D] shadow-[0_4px_18px_rgba(11,15,12,0.04)] focus:outline-none focus:ring-2 focus:ring-[#1A7A4A]/20 transition-all"
          />
        </div>
      </div>

      {/* Monetra Bento Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Hero Feature Card: Total Kasi Earnings */}
        <div
          className="rounded-[24px] p-5 text-white relative overflow-hidden shadow-[0_12px_32px_rgba(11,15,12,0.12)] flex flex-col justify-between"
          style={{
            background:
              'radial-gradient(120% 100% at 0% 0%, rgba(26, 122, 74, 0.55) 0%, rgba(11, 15, 12, 0.98) 68%), #0B0F0C',
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-white/12 text-[#DBF361] flex items-center justify-center">
                <Landmark size={18} weight="bold" />
              </span>
              <span className="text-xs font-bold text-white/80">Total Kasi Earnings</span>
            </div>
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#DBF361] text-[#0B0F0C]">
              Net Platform
            </span>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-white tracking-tight">
              ₦ {totalPlatformEarnings.toLocaleString(undefined, { minimumFractionDigits: 0 })}
            </h3>
            <p className="text-[11px] text-white/65 font-medium mt-1">Commission + Subscriptions</p>
          </div>
        </div>

        {/* Gross Sales */}
        <div className="bg-white rounded-[24px] p-5 shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-[#F4F6F1] text-[#0B0F0C] flex items-center justify-center">
                <DollarSign size={18} weight="bold" />
              </span>
              <span className="text-xs font-bold text-[#4E5851]">Total Platform GMV</span>
            </div>
            <DotsThree size={20} className="text-[#8A948D]" />
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-[#0B0F0C] tracking-tight">
              ₦ {totalGrossSales.toLocaleString(undefined, { minimumFractionDigits: 0 })}
            </h3>
            <p className="text-[11px] text-[#6B756D] font-medium mt-1">Gross paid vendor sales</p>
          </div>
        </div>

        {/* Total Platform Fee Commissions */}
        <div className="bg-white rounded-[24px] p-5 shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center">
                <ShieldCheck size={18} weight="bold" />
              </span>
              <span className="text-xs font-bold text-[#4E5851]">Total Commissions (2%)</span>
            </div>
            <DotsThree size={20} className="text-[#8A948D]" />
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-[#1A7A4A] tracking-tight">
              ₦ {totalCommissions.toLocaleString(undefined, { minimumFractionDigits: 0 })}
            </h3>
            <p className="text-[11px] text-[#6B756D] font-medium mt-1">Auto Paystack split fees</p>
          </div>
        </div>

        {/* Subscription Revenue */}
        <div className="bg-white rounded-[24px] p-5 shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-[#E6F89C] text-[#0B0F0C] flex items-center justify-center">
                <CreditCard size={18} weight="bold" />
              </span>
              <span className="text-xs font-bold text-[#4E5851]">Subscription Revenue</span>
            </div>
            <DotsThree size={20} className="text-[#8A948D]" />
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-[#0B0F0C] tracking-tight">
              ₦ {totalSubscriptions.toLocaleString(undefined, { minimumFractionDigits: 0 })}
            </h3>
            <p className="text-[11px] text-[#6B756D] font-medium mt-1">Direct merchant upgrades</p>
          </div>
        </div>
      </div>

      {/* Monetra Ledger Table Card */}
      <div className="bg-white rounded-[28px] p-5 sm:p-7 shadow-[0_10px_32px_rgba(11,15,12,0.04)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: 'All Platform Payments' },
              { id: 'sale', label: 'Merchant Customer Sales' },
              { id: 'subscription', label: 'Merchant Plan Subscriptions' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterType(tab.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  filterType === tab.id
                    ? 'bg-[#F4F6F1] text-[#0B0F0C]'
                    : 'text-[#6B756D] hover:text-[#0B0F0C] hover:bg-[#F4F6F1]/50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <span className="self-start sm:self-center bg-[#CCF4E8] text-[#0F5533] text-xs font-bold px-3.5 py-1.5 rounded-full">
            {filteredTransactions.length} entries
          </span>
        </div>

        {loading ? (
          <div className="flex justify-center p-14">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1A7A4A]" />
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="p-14 text-center text-[#6B756D] text-sm">
            {searchTerm ? 'No payments found matching your search.' : 'No financial transactions recorded yet.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-[#F4F6F1] text-[11px] font-bold text-[#6B756D] uppercase tracking-wider">
                  <th className="px-4 py-3.5 rounded-l-2xl">Timestamp</th>
                  <th className="px-4 py-3.5">Merchant Vendor</th>
                  <th className="px-4 py-3.5">Description</th>
                  <th className="px-4 py-3.5">Type</th>
                  <th className="px-4 py-3.5 text-right">Commission Fee</th>
                  <th className="px-4 py-3.5 text-right">Gross Amount</th>
                  <th className="px-4 py-3.5 rounded-r-2xl text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4F6F1] font-medium">
                {filteredTransactions.map((tx) => {
                  const isSale = tx.transaction_type === 'sale';
                  const isPaid = PAID_SALE_STATUSES.includes(tx.status) || tx.status === 'success';
                  return (
                    <tr
                      key={tx.id}
                      onClick={() => setSelectedTx(tx)}
                      className="hover:bg-[#F4F6F1]/70 cursor-pointer transition-colors group"
                    >
                      <td className="px-4 py-4 whitespace-nowrap text-xs text-[#6B756D] font-mono">
                        {new Date(tx.created_at).toLocaleDateString()}
                        <div className="text-[10px] mt-0.5 text-[#8A948D]">
                          {new Date(tx.created_at).toLocaleTimeString()}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="font-bold text-[#0B0F0C]">{tx.business_name}</div>
                        <div className="text-xs text-[#6B756D] font-mono">{tx.email}</div>
                      </td>
                      <td className="px-4 py-4 text-[#2C352E] max-w-xs truncate">{tx.description}</td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        {isSale ? (
                          <span className="inline-flex items-center gap-1 bg-[#CCF4E8] text-[#0F5533] px-3 py-1 rounded-full text-[11px] font-bold">
                            Customer Sale
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-[#E6F89C] text-[#0B0F0C] px-3 py-1 rounded-full text-[11px] font-bold">
                            Subscription
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-right whitespace-nowrap text-xs font-mono font-bold text-[#D92D20]">
                        {isSale && isPaid ? (
                          `-₦${(tx.fee || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`
                        ) : (
                          <span className="text-[#8A948D] italic font-normal">N/A</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-right whitespace-nowrap font-extrabold text-[#0B0F0C]">
                        ₦{(tx.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-center">
                        {isPaid ? (
                          <span className="bg-[#CCF4E8] text-[#0F5533] px-3 py-1 rounded-full text-[11px] font-bold">
                            Success
                          </span>
                        ) : (
                          <span className="bg-[#FEF6E6] text-[#B45309] px-3 py-1 rounded-full text-[11px] font-bold">
                            Pending
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Slide-out Offcanvas for Transaction Details */}
      <Offcanvas
        isOpen={Boolean(selectedTx)}
        onClose={() => setSelectedTx(null)}
        maxWidthClass="max-w-[460px]"
        surfaceClassName="bg-white border-[#ECEFE8]"
      >
        {selectedTx && (
          <>
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-[#F4F6F1] bg-white shrink-0">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    selectedTx.transaction_type === 'sale'
                      ? 'bg-[#CCF4E8] text-[#1A7A4A]'
                      : 'bg-[#E6F89C] text-[#0B0F0C]'
                  }`}
                >
                  {selectedTx.transaction_type === 'sale' ? (
                    <ArrowUpIcon size={20} weight="bold" />
                  ) : (
                    <ArrowDownIcon size={20} weight="bold" />
                  )}
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-[#0B0F0C]">Transaction Breakdown</h2>
                  <p className="text-xs text-[#6B756D]">
                    {new Date(selectedTx.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedTx(null)}
                className="w-9 h-9 flex items-center justify-center text-[#6B756D] hover:text-[#0B0F0C] bg-[#F4F6F1] hover:bg-[#ECEFE8] rounded-full transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5 text-sm">
              {/* Amount Hero Card */}
              <div className="text-center py-7 px-5 bg-[#F4F6F1] rounded-[24px]">
                <p className="text-xs font-bold text-[#6B756D] mb-1.5">Total Transaction Amount</p>
                <h1 className="text-3xl font-extrabold text-[#0B0F0C] tracking-tight">
                  ₦ {(selectedTx.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </h1>
              </div>

              {/* Split calculation detail for sales */}
              {selectedTx.transaction_type === 'sale' && PAID_SALE_STATUSES.includes(selectedTx.status) && (
                <div className="bg-[#F4F6F1]/70 rounded-[22px] p-5 space-y-3 font-semibold text-xs text-[#2C352E]">
                  <h4 className="text-[10px] font-bold text-[#6B756D] uppercase tracking-wider">
                    Split Settlement Details
                  </h4>

                  <div className="flex justify-between items-center">
                    <span className="text-[#6B756D] font-medium">Customer Paid (Gross)</span>
                    <span className="text-[#0B0F0C] font-bold">
                      ₦{(selectedTx.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[#6B756D] font-medium">Kasi Commission (2% platform fee)</span>
                    <span className="text-[#D92D20] font-bold">
                      -₦{(selectedTx.fee || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="border-t border-dashed border-[#D8DFD2] my-1" />
                  <div className="flex justify-between items-center">
                    <span className="text-[#0B0F0C] font-extrabold">Instant Merchant Payout (98%)</span>
                    <span className="text-[#1A7A4A] font-extrabold text-sm">
                      ₦{(selectedTx.net_amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              )}

              {/* Meta Details Grid */}
              <div className="space-y-3.5 pt-1">
                <div className="flex items-start gap-3.5 p-4 rounded-[20px] bg-[#F4F6F1]/60">
                  <div className="w-9 h-9 rounded-full bg-white text-[#0B0F0C] flex items-center justify-center shrink-0">
                    <User size={17} weight="bold" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-[#6B756D] uppercase tracking-wider mb-0.5">
                      Merchant Vendor
                    </p>
                    <p className="text-sm font-bold text-[#0B0F0C] mb-0.5">{selectedTx.business_name}</p>
                    <p className="text-xs text-[#6B756D] font-mono truncate">{selectedTx.email}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-4 rounded-[20px] bg-[#F4F6F1]/60">
                  <div className="w-9 h-9 rounded-full bg-white text-[#1A7A4A] flex items-center justify-center shrink-0">
                    <FileText size={17} weight="bold" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-[#6B756D] uppercase tracking-wider mb-0.5">
                      Description
                    </p>
                    <p className="text-sm font-semibold text-[#0B0F0C] leading-relaxed">
                      {selectedTx.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-4 rounded-[20px] bg-[#F4F6F1]/60">
                  <div className="w-9 h-9 rounded-full bg-white text-[#0B0F0C] flex items-center justify-center shrink-0">
                    <Hash size={17} weight="bold" />
                  </div>
                  <div className="w-full min-w-0">
                    <p className="text-[10px] font-bold text-[#6B756D] uppercase tracking-wider mb-1">
                      Reference ID
                    </p>
                    <div className="text-xs font-mono bg-white px-3 py-2 rounded-xl text-[#2C352E] break-all select-all font-semibold">
                      {selectedTx.reference_id || 'N/A'}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-4 rounded-[20px] bg-[#F4F6F1]/60">
                  <div className="w-9 h-9 rounded-full bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center shrink-0">
                    <ShieldCheck size={17} weight="bold" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-[#6B756D] uppercase tracking-wider mb-0.5">
                      Transaction Type
                    </p>
                    <p className="text-sm font-bold text-[#0B0F0C] capitalize">
                      {selectedTx.transaction_type}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-5 border-t border-[#F4F6F1] bg-white shrink-0">
              <button
                onClick={() => setSelectedTx(null)}
                className="w-full py-3 bg-[#F4F6F1] hover:bg-[#ECEFE8] text-[#0B0F0C] font-bold rounded-full transition-colors cursor-pointer text-xs"
              >
                Close Details
              </button>
            </div>
          </>
        )}
      </Offcanvas>
    </div>
  );
};

export default AdminTransactions;
