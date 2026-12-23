import React, { useState, useEffect } from 'react';
import {
  X,
  CircleNotch as Loader2,
  Package,
  Users,
  FileText,
  Prohibit as Ban,
  ShieldWarning as ShieldAlert,
  CheckCircle,
  SignIn as LogIn,
  Trash as Trash2,
  Warning as AlertTriangle,
} from '@phosphor-icons/react';
import api from '../../../api/axios';
import Offcanvas from '../../../components/common/Offcanvas';

const PAID_STATUSES = ['Paid', 'Processing', 'Ready', 'Dispatched', 'Delivered', 'Completed'];

const AdminUserDetailModal = ({ isOpen, onClose, userId }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(0); // 0 = none, 1 = step 1, 2 = step 2
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Manual Subscription state variables
  const [isEditingSub, setIsEditingSub] = useState(false);
  const [subForm, setSubForm] = useState({
    tier: 'free_trial',
    type: 'product',
    status: 'trialing',
    days: 30,
  });
  const [subFormLoading, setSubFormLoading] = useState(false);
  const [subFormError, setSubFormError] = useState(null);
  const [impersonateLoading, setImpersonateLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !userId) {
      setConfirmDelete(0);
      setIsEditingSub(false);
      return;
    }

    let isMounted = true;
    const fetchDetail = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await api.get(`/api/kasisalienceadministration/users/${userId}`);
        if (isMounted) {
          if (response.data?.status === 'success') {
            setData(response.data.data);
          } else {
            setError('Failed to fetch user details.');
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
  }, [isOpen, userId]);

  const handleStatusChange = async (newStatus) => {
    try {
      setLoading(true);
      const res = await api.post(`/api/kasisalienceadministration/users/${userId}/status`, {
        account_status: newStatus,
      });
      if (res.data.status === 'success') {
        setData(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${newStatus} user`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async () => {
    try {
      setDeleteLoading(true);
      setError(null);
      const res = await api.delete(`/api/kasisalienceadministration/users/${userId}`);
      if (res.data.status === 'success') {
        setConfirmDelete(0);
        onClose();
        window.location.reload();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete user');
      setConfirmDelete(0);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleImpersonate = async () => {
    try {
      setImpersonateLoading(true);
      setError(null);
      const res = await api.post(`/api/kasisalienceadministration/users/${userId}/impersonate`);
      if (res.data?.status === 'success') {
        try {
          localStorage.setItem('kasi_has_session', '1');
        } catch {
          // ignore storage restrictions
        }
        window.location.href = '/dashboard';
      } else {
        setError(res.data?.message || 'Failed to sign in as user.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to sign in as user.');
    } finally {
      setImpersonateLoading(false);
    }
  };

  const handleSubSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubFormLoading(true);
      setSubFormError(null);
      const res = await api.post(
        `/api/kasisalienceadministration/users/${userId}/manual-subscription`,
        {
          tier: subForm.tier,
          type: subForm.type,
          status: subForm.status,
          days: subForm.days,
        }
      );
      if (res.data.status === 'success') {
        setIsEditingSub(false);
        setData((prev) => ({
          ...prev,
          subscription_tier: subForm.tier,
          subscription_type: subForm.type,
          subscription_status: subForm.status,
          subscription_expires_at: new Date(
            Date.now() + subForm.days * 24 * 60 * 60 * 1000
          ).toISOString(),
        }));
      }
    } catch (err) {
      setSubFormError(err.response?.data?.message || 'Failed to update subscription');
    } finally {
      setSubFormLoading(false);
    }
  };

  return (
    <>
      <Offcanvas
        isOpen={isOpen}
        onClose={onClose}
        maxWidthClass="max-w-2xl"
        surfaceClassName="bg-white border-[#ECEFE8]"
        closeOnEscape={confirmDelete === 0}
      >
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-[#F4F6F1] bg-white/95 backdrop-blur sticky top-0 z-10">
            <div>
              <h2 className="text-lg font-extrabold text-[#0B0F0C]">User Intelligence</h2>
              <p className="text-xs text-[#6B756D]">Account profile, plan controls, and vendor activity</p>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 flex items-center justify-center text-[#6B756D] hover:text-[#0B0F0C] bg-[#F4F6F1] hover:bg-[#ECEFE8] rounded-full transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-[#1A7A4A] mb-3" />
                <p className="text-sm text-[#6B756D]">Compiling user records...</p>
              </div>
            ) : error ? (
              <div className="p-4 bg-[#FEF3F2] text-[#D92D20] rounded-2xl text-center text-sm font-medium">
                {error}
              </div>
            ) : data ? (
              <div className="space-y-6 animate-in fade-in duration-300">
                {/* Profile Hero Bento Card */}
                <div className="bg-[#F4F6F1] p-6 rounded-[26px] flex flex-col sm:flex-row justify-between sm:items-start gap-5">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-[#0B0F0C] text-[#DBF361] font-extrabold text-lg flex items-center justify-center shrink-0">
                        {(data.business_name || 'V').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="text-xl font-extrabold text-[#0B0F0C] flex items-center gap-2 flex-wrap">
                          {data.business_name}
                          {data.account_status === 'suspended' && (
                            <span className="bg-[#FEF6E6] text-[#B45309] text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase">
                              Suspended
                            </span>
                          )}
                          {data.account_status === 'banned' && (
                            <span className="bg-[#FEF3F2] text-[#D92D20] text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase">
                              Banned
                            </span>
                          )}
                        </h3>
                        <p className="text-xs text-[#6B756D] mt-0.5">{data.email}</p>
                      </div>
                    </div>

                    <div className="flex gap-2 text-xs font-bold flex-wrap pt-1">
                      <span className="bg-white px-3 py-1 rounded-full text-[#4E5851]">
                        ID: #{data.id}
                      </span>
                      <span className="bg-white px-3 py-1 rounded-full text-[#4E5851]">
                        Joined: {new Date(data.created_at).toLocaleDateString()}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full font-extrabold ${
                          data.kasi_credits < 0
                            ? 'bg-[#FEF3F2] text-[#D92D20]'
                            : 'bg-[#CCF4E8] text-[#0F5533]'
                        }`}
                      >
                        Credits: {data.kasi_credits}
                      </span>
                    </div>
                  </div>

                  {/* Monetra Pill Action Buttons */}
                  <div className="flex flex-col gap-2 min-w-[165px]">
                    <button
                      onClick={handleImpersonate}
                      disabled={impersonateLoading}
                      className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-[#DBF361] hover:brightness-95 text-[#0B0F0C] rounded-full text-xs font-extrabold transition-all disabled:opacity-60 cursor-pointer shadow-2xs"
                    >
                      {impersonateLoading ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <LogIn size={15} weight="bold" />
                      )}
                      {impersonateLoading ? 'Signing in...' : 'Sign In As User'}
                    </button>

                    <div className="flex gap-1.5">
                      {data.account_status !== 'active' && (
                        <button
                          onClick={() => handleStatusChange('active')}
                          className="flex-1 flex items-center justify-center gap-1 py-2 px-3 bg-[#CCF4E8] hover:brightness-95 text-[#0F5533] rounded-full text-[11px] font-bold transition-all cursor-pointer"
                        >
                          <CheckCircle size={14} weight="bold" /> Activate
                        </button>
                      )}
                      {data.account_status !== 'suspended' && (
                        <button
                          onClick={() => handleStatusChange('suspended')}
                          className="flex-1 flex items-center justify-center gap-1 py-2 px-3 bg-[#FEF6E6] hover:brightness-95 text-[#B45309] rounded-full text-[11px] font-bold transition-all cursor-pointer"
                        >
                          <ShieldAlert size={14} weight="bold" /> Suspend
                        </button>
                      )}
                      {data.account_status !== 'banned' && (
                        <button
                          onClick={() => handleStatusChange('banned')}
                          className="flex-1 flex items-center justify-center gap-1 py-2 px-3 bg-white hover:bg-[#FEF3F2] text-[#D92D20] rounded-full text-[11px] font-bold transition-all cursor-pointer"
                        >
                          <Ban size={14} weight="bold" /> Ban
                        </button>
                      )}
                    </div>

                    <button
                      onClick={() => setConfirmDelete(1)}
                      className="flex items-center justify-center gap-1.5 w-full py-2 px-4 bg-[#FEF3F2] hover:bg-[#D92D20] text-[#D92D20] hover:text-white rounded-full text-[11px] font-bold transition-all cursor-pointer mt-1"
                    >
                      <Trash2 size={14} weight="bold" /> Delete User
                    </button>
                  </div>
                </div>

                {/* Subscription Management Card */}
                <div className="bg-[#F4F6F1]/60 p-6 rounded-[24px] space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-extrabold text-sm text-[#0B0F0C] flex items-center gap-2">
                      <span className="w-8 h-8 rounded-full bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center">
                        <Package size={16} weight="bold" />
                      </span>
                      Subscription Plan Details
                    </h4>
                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                        data.subscription_status === 'active'
                          ? 'bg-[#CCF4E8] text-[#0F5533]'
                          : data.subscription_status === 'trialing'
                            ? 'bg-[#E6F89C] text-[#0B0F0C]'
                            : 'bg-[#FEF3F2] text-[#D92D20]'
                      }`}
                    >
                      {data.subscription_status ? data.subscription_status.toUpperCase() : 'INACTIVE'}
                    </span>
                  </div>

                  {!isEditingSub ? (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                      <div className="bg-white p-3.5 rounded-2xl">
                        <p className="text-[#6B756D] text-[11px] font-bold">Plan Tier</p>
                        <p className="font-extrabold text-[#0B0F0C] capitalize mt-1">
                          {data.subscription_tier
                            ? data.subscription_tier.replace('_', ' ')
                            : 'Free Trial'}
                        </p>
                      </div>
                      <div className="bg-white p-3.5 rounded-2xl">
                        <p className="text-[#6B756D] text-[11px] font-bold">Plan Type</p>
                        <p className="font-extrabold text-[#0B0F0C] capitalize mt-1">
                          {data.subscription_type || 'Product'}
                        </p>
                      </div>
                      <div className="bg-white p-3.5 rounded-2xl">
                        <p className="text-[#6B756D] text-[11px] font-bold">Status</p>
                        <p className="font-extrabold text-[#0B0F0C] capitalize mt-1">
                          {data.subscription_status || 'Trialing'}
                        </p>
                      </div>
                      <div className="bg-white p-3.5 rounded-2xl">
                        <p className="text-[#6B756D] text-[11px] font-bold">Expires At</p>
                        <p className="font-bold text-xs text-[#0B0F0C] mt-1">
                          {data.subscription_expires_at
                            ? new Date(data.subscription_expires_at).toLocaleDateString()
                            : 'Never'}
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          setSubForm({
                            tier: data.subscription_tier || 'free_trial',
                            type: data.subscription_type || 'product',
                            status: data.subscription_status || 'trialing',
                            days: 30,
                          });
                          setIsEditingSub(true);
                        }}
                        className="col-span-2 sm:col-span-4 mt-1 py-2.5 w-full text-center bg-[#0B0F0C] hover:bg-[#1A7A4A] text-white rounded-full font-bold transition-all text-xs cursor-pointer"
                      >
                        Modify Plan Override
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubSubmit} className="space-y-4 text-xs font-semibold">
                      <div className="grid grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-[#6B756D] font-bold mb-1">Tier</label>
                          <select
                            value={subForm.tier}
                            onChange={(e) => setSubForm({ ...subForm, tier: e.target.value })}
                            className="w-full p-2.5 rounded-2xl bg-white text-[#0B0F0C] focus:outline-none focus:ring-2 focus:ring-[#1A7A4A]/20"
                          >
                            <option value="free_trial">Free Trial</option>
                            <option value="starter">Starter Plan</option>
                            <option value="growth">Growth Plan</option>
                            <option value="premium">Premium Plan</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[#6B756D] font-bold mb-1">Type</label>
                          <select
                            value={subForm.type}
                            onChange={(e) => setSubForm({ ...subForm, type: e.target.value })}
                            className="w-full p-2.5 rounded-2xl bg-white text-[#0B0F0C] focus:outline-none focus:ring-2 focus:ring-[#1A7A4A]/20"
                          >
                            <option value="product">Product</option>
                            <option value="service">Service</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[#6B756D] font-bold mb-1">Status</label>
                          <select
                            value={subForm.status}
                            onChange={(e) => setSubForm({ ...subForm, status: e.target.value })}
                            className="w-full p-2.5 rounded-2xl bg-white text-[#0B0F0C] focus:outline-none focus:ring-2 focus:ring-[#1A7A4A]/20"
                          >
                            <option value="active">Active</option>
                            <option value="trialing">Trialing</option>
                            <option value="past_due">Past Due</option>
                            <option value="cancelled">Cancelled</option>
                            <option value="expired">Expired</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[#6B756D] font-bold mb-1">
                            Duration (Days)
                          </label>
                          <input
                            type="number"
                            value={subForm.days}
                            onChange={(e) =>
                              setSubForm({ ...subForm, days: parseInt(e.target.value, 10) || 30 })
                            }
                            className="w-full p-2.5 rounded-2xl bg-white text-[#0B0F0C] focus:outline-none focus:ring-2 focus:ring-[#1A7A4A]/20"
                            min="1"
                          />
                        </div>
                      </div>

                      {subFormError && <p className="text-[#D92D20] text-xs">{subFormError}</p>}

                      <div className="flex gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => setIsEditingSub(false)}
                          className="flex-1 py-2.5 text-center bg-white hover:bg-[#ECEFE8] text-[#0B0F0C] rounded-full font-bold transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={subFormLoading}
                          className="flex-1 py-2.5 text-center bg-[#DBF361] hover:brightness-95 text-[#0B0F0C] rounded-full font-extrabold transition-all flex justify-center items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                        >
                          {subFormLoading && <Loader2 size={13} className="animate-spin" />}
                          Apply Changes
                        </button>
                      </div>
                    </form>
                  )}
                </div>

                {/* Clients & Products Bento Pair */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Clients List */}
                  <div className="bg-[#F4F6F1]/60 p-5 rounded-[24px] space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-[#0B0F0C] font-extrabold text-sm">
                        <span className="w-7 h-7 rounded-full bg-white text-[#1A7A4A] flex items-center justify-center">
                          <Users size={15} weight="bold" />
                        </span>
                        Clients
                      </div>
                      <span className="text-[11px] font-bold bg-white text-[#4E5851] px-2.5 py-0.5 rounded-full">
                        {data.clients?.length || 0}
                      </span>
                    </div>
                    {data.clients?.length > 0 ? (
                      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                        {data.clients.map((c) => (
                          <div key={c.id} className="p-3 bg-white rounded-2xl">
                            <p className="font-bold text-[#0B0F0C] text-xs">{c.name}</p>
                            <p className="text-[11px] text-[#6B756D] truncate">{c.email}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[#6B756D] py-2">No clients compiled.</p>
                    )}
                  </div>

                  {/* Products List */}
                  <div className="bg-[#F4F6F1]/60 p-5 rounded-[24px] space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-[#0B0F0C] font-extrabold text-sm">
                        <span className="w-7 h-7 rounded-full bg-white text-[#1A7A4A] flex items-center justify-center">
                          <Package size={15} weight="bold" />
                        </span>
                        Products
                      </div>
                      <span className="text-[11px] font-bold bg-white text-[#4E5851] px-2.5 py-0.5 rounded-full">
                        {data.products?.length || 0}
                      </span>
                    </div>
                    {data.products?.length > 0 ? (
                      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                        {data.products.map((p) => (
                          <div
                            key={p.id}
                            className="p-3 bg-white rounded-2xl flex justify-between items-center gap-2"
                          >
                            <p className="font-bold text-[#0B0F0C] text-xs truncate">{p.name}</p>
                            <p className="text-xs font-extrabold text-[#1A7A4A] shrink-0">
                              ₦{Number(p.price || 0).toLocaleString()}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[#6B756D] py-2">No products configured.</p>
                    )}
                  </div>
                </div>

                {/* Associated Invoices */}
                <div className="bg-[#F4F6F1]/60 p-5 rounded-[24px] space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[#0B0F0C] font-extrabold text-sm">
                      <span className="w-7 h-7 rounded-full bg-white text-[#0B0F0C] flex items-center justify-center">
                        <FileText size={15} weight="bold" />
                      </span>
                      Associated Invoices
                    </div>
                    <span className="text-[11px] font-bold bg-white text-[#4E5851] px-2.5 py-0.5 rounded-full">
                      {data.invoices?.length || 0}
                    </span>
                  </div>
                  {data.invoices?.length > 0 ? (
                    <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                      {data.invoices.map((inv) => (
                        <div
                          key={inv.id}
                          className="p-3.5 bg-white rounded-2xl flex justify-between items-center"
                        >
                          <div>
                            <p className="font-extrabold text-[#0B0F0C] text-xs font-mono">
                              {inv.reference}
                            </p>
                            <p className="text-[11px] text-[#6B756D] mt-0.5">
                              {inv.customer?.name} &bull; {inv.date_issued}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-extrabold text-[#0B0F0C] text-sm">
                              ₦{inv.total_amount?.toLocaleString()}
                            </p>
                            <span
                              className={`text-[10px] uppercase font-bold mt-1 px-2.5 py-0.5 rounded-full inline-block ${
                                PAID_STATUSES.includes(inv.status)
                                  ? 'bg-[#CCF4E8] text-[#0F5533]'
                                  : 'bg-[#F4F6F1] text-[#6B756D]'
                              }`}
                            >
                              {inv.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[#6B756D] py-2">No invoices generated.</p>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </Offcanvas>

      {/* Double Confirmation Modal for Delete */}
      {isOpen && confirmDelete > 0 && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#0B0F0C]/55 backdrop-blur-xs"
            onClick={() => setConfirmDelete(0)}
          />
          <div className="bg-white rounded-[28px] p-6 sm:p-7 max-w-md w-full shadow-[0_24px_60px_rgba(11,15,12,0.2)] relative z-10 animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 text-[#D92D20] mb-4">
              <span className="w-11 h-11 rounded-full bg-[#FEF3F2] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" weight="bold" />
              </span>
              <h3 className="text-base font-extrabold text-[#0B0F0C]">
                {confirmDelete === 1
                  ? 'Step 1: Soft Delete Vendor?'
                  : 'Step 2: Irreversible Social Cleanup'}
              </h3>
            </div>

            {confirmDelete === 1 ? (
              <div className="space-y-4">
                <p className="text-[#4E5851] text-sm leading-relaxed">
                  You are about to soft delete this vendor account (
                  <span className="font-bold text-[#0B0F0C]">{data?.business_name}</span>).
                </p>
                <div className="bg-[#FEF6E6] p-3.5 rounded-2xl text-xs text-[#B45309] leading-relaxed">
                  <strong>What stays:</strong> Financial/revenue history (for accounting) and
                  conversation transcript logs (for AI training) are retained for 90 days.
                </div>
                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    onClick={() => setConfirmDelete(0)}
                    className="px-5 py-2.5 bg-[#F4F6F1] hover:bg-[#ECEFE8] text-[#0B0F0C] rounded-full text-xs font-bold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => setConfirmDelete(2)}
                    className="px-5 py-2.5 bg-[#D92D20] hover:brightness-95 text-white rounded-full text-xs font-extrabold transition-all cursor-pointer"
                  >
                    Continue to Step 2
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-[#4E5851] text-sm leading-relaxed">
                  <strong className="text-[#0B0F0C]">CRITICAL WARNING:</strong> Proceeding will
                  immediately and permanently destroy:
                </p>
                <ul className="list-disc pl-5 text-xs text-[#D92D20] font-semibold space-y-1">
                  <li>WhatsApp Evolution API instances</li>
                  <li>Telegram Bot webhooks and associations</li>
                  <li>Facebook/Instagram Meta connection tokens</li>
                </ul>
                <p className="text-[#6B756D] text-xs italic">
                  This action is irreversible. All linked integrations are destroyed.
                </p>
                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    onClick={() => setConfirmDelete(0)}
                    className="px-5 py-2.5 bg-[#F4F6F1] hover:bg-[#ECEFE8] text-[#0B0F0C] rounded-full text-xs font-bold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDeleteUser}
                    disabled={deleteLoading}
                    className="px-5 py-2.5 bg-[#D92D20] hover:brightness-95 text-white rounded-full text-xs font-extrabold transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    {deleteLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                    Confirm Irreversible Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default AdminUserDetailModal;
