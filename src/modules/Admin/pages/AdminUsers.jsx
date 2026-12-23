import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  CircleNotch as Loader2,
  MagnifyingGlass as Search,
  DotsThree,
  FileText,
  Crown,
  Coins,
  Warning as AlertTriangle,
} from '@phosphor-icons/react';
import api from '../../../api/axios';
import AdminUserDetailModal from '../components/AdminUserDetailModal';

const formatNaira = (amount) => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [planFilter, setPlanFilter] = useState('all');

  const [selectedUserId, setSelectedUserId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleRowClick = (id) => {
    setSelectedUserId(id);
    setIsModalOpen(true);
  };

  useEffect(() => {
    let isMounted = true;
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const response = await api.get('/api/kasisalienceadministration/users');
        if (isMounted) {
          if (response.data && response.data.status === 'success') {
            setUsers(response.data.data || []);
          } else {
            setError('Failed to load global users');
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
    fetchUsers();
    return () => {
      isMounted = false;
    };
  }, []);

  const summary = useMemo(() => {
    const totalUsers = users.length;
    const activePlans = users.filter((u) => u.subscription_status === 'active').length;
    const trialingPlans = users.filter((u) => !u.subscription_status || u.subscription_status === 'trialing').length;
    const totalInvoices = users.reduce((sum, u) => sum + Number(u.total_invoices || 0), 0);
    const totalRevenue = users.reduce((sum, u) => sum + Number(u.total_revenue || 0), 0);
    return { totalUsers, activePlans, trialingPlans, totalInvoices, totalRevenue };
  }, [users]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesSearch =
        (u.business_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (u.email || '').toLowerCase().includes(searchTerm.toLowerCase());
      if (!matchesSearch) return false;

      const status = (u.subscription_status || 'trialing').toLowerCase();
      if (planFilter === 'active') return status === 'active';
      if (planFilter === 'trialing') return status === 'trialing';
      if (planFilter === 'inactive') return status !== 'active' && status !== 'trialing';
      return true;
    });
  }, [users, searchTerm, planFilter]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="h-8 w-56 bg-white rounded-full" />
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
            All Platform Users
          </h1>
          <p className="text-sm text-[#6B756D] mt-1">
            Monitor registered merchant businesses, credit balances, subscriptions, and lifetime revenue.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B756D]" />
          <input
            type="text"
            placeholder="Search business or email..."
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
              <span className="w-9 h-9 rounded-full bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center">
                <Users size={18} weight="bold" />
              </span>
              <span className="text-xs font-bold text-[#4E5851]">All Platform Users</span>
            </div>
            <DotsThree size={20} className="text-[#8A948D]" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-2xl font-extrabold text-[#0B0F0C] tracking-tight">
              {summary.totalUsers.toLocaleString()}
            </span>
            <span className="text-[11px] font-bold text-[#1A7A4A] bg-[#CCF4E8]/60 px-2.5 py-0.5 rounded-full">
              Registered
            </span>
          </div>
        </div>

        <div className="bg-white rounded-[24px] p-5 shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-[#E6F89C] text-[#0B0F0C] flex items-center justify-center">
                <Crown size={18} weight="bold" />
              </span>
              <span className="text-xs font-bold text-[#4E5851]">Active Subscriptions</span>
            </div>
            <DotsThree size={20} className="text-[#8A948D]" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-2xl font-extrabold text-[#0B0F0C] tracking-tight">
              {summary.activePlans.toLocaleString()}
            </span>
            <span className="text-[11px] font-bold text-[#4E5851] bg-[#F4F6F1] px-2.5 py-0.5 rounded-full">
              {summary.trialingPlans} Trialing
            </span>
          </div>
        </div>

        <div className="bg-white rounded-[24px] p-5 shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-[#F4F6F1] text-[#0B0F0C] flex items-center justify-center">
                <FileText size={18} weight="bold" />
              </span>
              <span className="text-xs font-bold text-[#4E5851]">Generated Invoices</span>
            </div>
            <DotsThree size={20} className="text-[#8A948D]" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-2xl font-extrabold text-[#0B0F0C] tracking-tight">
              {summary.totalInvoices.toLocaleString()}
            </span>
            <span className="text-[11px] font-bold text-[#6B756D]">Across accounts</span>
          </div>
        </div>

        <div className="bg-white rounded-[24px] p-5 shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center">
                <Coins size={18} weight="bold" />
              </span>
              <span className="text-xs font-bold text-[#4E5851]">Merchant Revenue</span>
            </div>
            <DotsThree size={20} className="text-[#8A948D]" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-2xl font-extrabold text-[#0B0F0C] tracking-tight truncate">
              {formatNaira(summary.totalRevenue)}
            </span>
            <span className="text-[11px] font-bold text-[#1A7A4A]">Paid</span>
          </div>
        </div>
      </div>

      {/* Main Monetra Table Card */}
      <div className="bg-white rounded-[28px] p-5 sm:p-7 shadow-[0_10px_32px_rgba(11,15,12,0.04)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: 'All Accounts' },
              { id: 'active', label: 'Active Plan' },
              { id: 'trialing', label: 'Free Trial' },
              { id: 'inactive', label: 'Expired / Other' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPlanFilter(tab.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  planFilter === tab.id
                    ? 'bg-[#F4F6F1] text-[#0B0F0C]'
                    : 'text-[#6B756D] hover:text-[#0B0F0C] hover:bg-[#F4F6F1]/50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <span className="self-start sm:self-center bg-[#CCF4E8] text-[#0F5533] text-xs font-bold px-3.5 py-1.5 rounded-full">
            {filteredUsers.length} users
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F4F6F1] text-[11px] font-bold text-[#6B756D] uppercase tracking-wider">
                <th className="px-4 py-3.5 rounded-l-2xl">ID</th>
                <th className="px-4 py-3.5">Business Name</th>
                <th className="px-4 py-3.5">Email</th>
                <th className="px-4 py-3.5">Joined Date</th>
                <th className="px-4 py-3.5 text-center">Invoices</th>
                <th className="px-4 py-3.5">Credits</th>
                <th className="px-4 py-3.5">Subscription</th>
                <th className="px-4 py-3.5 rounded-r-2xl text-right">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F6F1]">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-14 text-center text-sm text-[#6B756D]">
                    No users found matching your search.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
                  <tr
                    key={u.id}
                    onClick={() => handleRowClick(u.id)}
                    className="hover:bg-[#F4F6F1]/70 transition-colors cursor-pointer group"
                  >
                    <td className="px-4 py-4 whitespace-nowrap text-xs font-extrabold text-[#4E5851]">
                      #{u.id}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-full bg-[#F4F6F1] group-hover:bg-[#DBF361] text-[#0B0F0C] font-bold text-xs flex items-center justify-center transition-colors shrink-0">
                          {(u.business_name || 'B').charAt(0).toUpperCase()}
                        </span>
                        <span className="text-sm font-bold text-[#0B0F0C]">{u.business_name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-xs text-[#4E5851]">{u.email}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-xs text-[#6B756D]">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-bold text-center text-[#0B0F0C]">
                      {u.total_invoices}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-xs font-bold">
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-extrabold ${
                          u.kasi_credits < 0
                            ? 'bg-[#FEF3F2] text-[#D92D20]'
                            : 'bg-[#CCF4E8] text-[#0F5533]'
                        }`}
                      >
                        {u.kasi_credits}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-xs font-semibold text-[#2C352E]">
                      <span className="capitalize">
                        {u.subscription_tier ? u.subscription_tier.replace('_', ' ') : 'Free Trial'}
                      </span>
                      <span
                        className={`ml-1.5 text-[10px] px-2 py-0.5 rounded-full font-bold capitalize ${
                          u.subscription_status === 'active'
                            ? 'bg-[#CCF4E8] text-[#0F5533]'
                            : u.subscription_status === 'trialing'
                              ? 'bg-blue-50 text-blue-700'
                              : 'bg-[#FEF3F2] text-[#D92D20]'
                        }`}
                      >
                        {u.subscription_status || 'Trialing'}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-extrabold text-[#0B0F0C] text-right">
                      {formatNaira(u.total_revenue)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AdminUserDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        userId={selectedUserId}
      />
    </div>
  );
};

export default AdminUsers;
