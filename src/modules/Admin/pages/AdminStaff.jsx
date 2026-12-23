import React, { useState, useEffect } from 'react';
import {
  Shield,
  Plus,
  X,
  CircleNotch as Loader2,
  MagnifyingGlass as Search,
  UserCheck,
  DotsThree,
} from '@phosphor-icons/react';
import api from '../../../api/axios';

const normalizeAdminRole = (role) => {
  if (!role || role === 'None') return 'Super Admin';
  return role;
};

const AdminStaff = () => {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Form State
  const [isAdding, setIsAdding] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState(null);
  const [formSuccess, setFormSuccess] = useState(null);
  const [formData, setFormData] = useState({
    email: '',
    admin_role: 'Finance Admin',
    first_name: '',
  });

  const fetchStaff = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/kasisalienceadministration/list-admins');
      if (response.data?.status === 'success') {
        setStaff(response.data.data || []);
      } else {
        setError('Failed to load staff list.');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError(null);
    setFormSuccess(null);

    try {
      const res = await api.post('/api/kasisalienceadministration/create-admin', formData);
      if (res.data?.status === 'success') {
        setFormSuccess(
          res.data.message +
            (res.data.temp_password ? ` Temp Password: ${res.data.temp_password}` : '')
        );
        setFormData({ email: '', admin_role: 'Finance Admin', first_name: '' });
        fetchStaff();
        setTimeout(() => setIsAdding(false), 5000);
      }
    } catch (err) {
      setFormError(err.response?.data?.message || err.message || 'Failed to create staff member');
    } finally {
      setFormLoading(false);
    }
  };

  const filteredStaff = staff.filter(
    (s) =>
      (s.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.business_name || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRoleBadge = (rawRole) => {
    const role = normalizeAdminRole(rawRole);
    switch (role) {
      case 'Super Admin':
        return 'bg-[#0B0F0C] text-[#DBF361]';
      case 'Finance Admin':
        return 'bg-[#CCF4E8] text-[#0F5533]';
      case 'Support Admin':
        return 'bg-[#E6F89C] text-[#0B0F0C]';
      default:
        return 'bg-[#F4F6F1] text-[#4E5851]';
    }
  };

  if (loading && staff.length === 0) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex justify-between items-center">
          <div className="h-8 w-56 bg-white rounded-full" />
          <div className="h-11 w-72 bg-white rounded-full" />
        </div>
        <div className="bg-white rounded-[28px] h-32" />
        <div className="bg-white rounded-[28px] h-80" />
      </div>
    );
  }

  if (error && staff.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="bg-white p-8 rounded-[28px] shadow-[0_14px_40px_rgba(11,15,12,0.06)] max-w-md w-full text-center">
          <div className="w-12 h-12 rounded-full bg-[#FEF3F2] text-[#D92D20] flex items-center justify-center mx-auto mb-3">
            <Shield size={24} />
          </div>
          <h2 className="text-xl font-bold text-[#0B0F0C] mb-2">Access Denied</h2>
          <p className="text-sm text-[#4E5851]">{error}</p>
        </div>
      </div>
    );
  }

  const superCount = staff.filter((s) => normalizeAdminRole(s.admin_role) === 'Super Admin').length;
  const financeCount = staff.filter((s) => normalizeAdminRole(s.admin_role) === 'Finance Admin').length;
  const supportCount = staff.filter((s) => normalizeAdminRole(s.admin_role) === 'Support Admin').length;

  return (
    <div className="space-y-6">
      {/* Monetra Editorial Header + Floating Search Pill + Lime CTA */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[30px] font-extrabold text-[#0B0F0C] tracking-tight">
            Staff Management
          </h1>
          <p className="text-sm text-[#6B756D] mt-1">
            Provision internal administrators and manage role-based platform access.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B756D]" />
            <input
              type="text"
              placeholder="Search staff..."
              className="w-full pl-11 pr-4 py-2.5 bg-white rounded-full text-sm text-[#0B0F0C] placeholder-[#8A948D] shadow-[0_4px_18px_rgba(11,15,12,0.04)] focus:outline-none focus:ring-2 focus:ring-[#1A7A4A]/20 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <button
            onClick={() => setIsAdding(!isAdding)}
            className={`px-5 py-2.5 rounded-full font-extrabold text-sm transition-all flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer ${
              isAdding
                ? 'bg-white text-[#0B0F0C] shadow-[0_4px_18px_rgba(11,15,12,0.04)] hover:bg-[#ECEFE8]'
                : 'bg-[#DBF361] text-[#0B0F0C] hover:brightness-95 shadow-[0_6px_20px_rgba(11,15,12,0.06)]'
            }`}
          >
            {isAdding ? <X size={17} weight="bold" /> : <Plus size={17} weight="bold" />}
            <span>{isAdding ? 'Cancel' : 'Add Staff'}</span>
          </button>
        </div>
      </div>

      {/* Monetra Avatar Strip + Role Summary Bento */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 bg-white rounded-[24px] p-5 shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-extrabold text-[#0B0F0C]">Active Admin Roster</h3>
              <p className="text-xs text-[#6B756D]">Authorized Kasi staff accounts</p>
            </div>
            <span className="text-xs font-bold bg-[#F4F6F1] text-[#0B0F0C] px-3 py-1 rounded-full">
              {staff.length} members
            </span>
          </div>

          <div className="flex items-center gap-2.5 overflow-x-auto py-1">
            {staff.map((member, idx) => (
              <div
                key={member.id}
                title={`${member.business_name || member.email} (${normalizeAdminRole(member.admin_role)})`}
                className={`w-11 h-11 rounded-full flex items-center justify-center font-extrabold text-sm shrink-0 ${
                  idx === 0
                    ? 'bg-[#0B0F0C] text-[#DBF361] ring-2 ring-[#DBF361]'
                    : 'bg-[#F4F6F1] text-[#0B0F0C]'
                }`}
              >
                {(member.business_name || member.email || 'A').charAt(0).toUpperCase()}
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 grid grid-cols-3 gap-4">
          <div className="bg-white rounded-[24px] p-5 shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#6B756D]">Super Admin</span>
              <DotsThree size={18} className="text-[#8A948D]" />
            </div>
            <span className="text-2xl font-extrabold text-[#0B0F0C] mt-3">{superCount}</span>
          </div>

          <div className="bg-white rounded-[24px] p-5 shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#6B756D]">Finance</span>
              <DotsThree size={18} className="text-[#8A948D]" />
            </div>
            <span className="text-2xl font-extrabold text-[#1A7A4A] mt-3">{financeCount}</span>
          </div>

          <div className="bg-white rounded-[24px] p-5 shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#6B756D]">Support</span>
              <DotsThree size={18} className="text-[#8A948D]" />
            </div>
            <span className="text-2xl font-extrabold text-[#0B0F0C] mt-3">{supportCount}</span>
          </div>
        </div>
      </div>

      {/* Invite / Upgrade Form Card */}
      {isAdding && (
        <div className="bg-white p-6 sm:p-7 rounded-[28px] shadow-[0_10px_32px_rgba(11,15,12,0.04)] animate-in fade-in duration-200">
          <h2 className="text-lg font-extrabold mb-4 text-[#0B0F0C] flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-full bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center">
              <UserCheck size={19} weight="bold" />
            </span>
            Invite / Upgrade Staff Member
          </h2>
          {formError && (
            <div className="mb-4 p-3.5 bg-[#FEF3F2] text-[#D92D20] rounded-2xl text-sm font-medium">
              {formError}
            </div>
          )}
          {formSuccess && (
            <div className="mb-4 p-3.5 bg-[#CCF4E8] text-[#0F5533] rounded-2xl text-sm font-semibold break-all">
              {formSuccess}
            </div>
          )}

          <form onSubmit={handleCreateStaff} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#6B756D] uppercase tracking-wider">
                Email Address
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full rounded-2xl px-4 py-3 bg-[#F4F6F1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1A7A4A]/20 text-sm text-[#0B0F0C] transition-all"
                placeholder="staff@kasi.com"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#6B756D] uppercase tracking-wider">
                First Name
              </label>
              <input
                type="text"
                required
                value={formData.first_name}
                onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                className="w-full rounded-2xl px-4 py-3 bg-[#F4F6F1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1A7A4A]/20 text-sm text-[#0B0F0C] transition-all"
                placeholder="John"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#6B756D] uppercase tracking-wider">
                Admin Role
              </label>
              <select
                value={formData.admin_role}
                onChange={(e) => setFormData({ ...formData, admin_role: e.target.value })}
                className="w-full rounded-2xl px-4 py-3 bg-[#F4F6F1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1A7A4A]/20 text-sm font-semibold text-[#0B0F0C] transition-all"
              >
                <option value="Finance Admin">Finance Admin</option>
                <option value="Support Admin">Support Admin</option>
              </select>
            </div>
            <div>
              <button
                type="submit"
                disabled={formLoading}
                className="w-full bg-[#DBF361] hover:brightness-95 text-[#0B0F0C] rounded-full py-3 px-5 font-extrabold text-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              >
                {formLoading ? <Loader2 size={18} className="animate-spin" /> : 'Create Account'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Monetra Staff Table Card */}
      <div className="bg-white rounded-[28px] p-5 sm:p-7 shadow-[0_10px_32px_rgba(11,15,12,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F4F6F1] text-[11px] font-bold text-[#6B756D] uppercase tracking-wider">
                <th className="px-4 py-3.5 rounded-l-2xl">Account ID</th>
                <th className="px-4 py-3.5">Staff Email</th>
                <th className="px-4 py-3.5">Display Name</th>
                <th className="px-4 py-3.5">Admin Role</th>
                <th className="px-4 py-3.5 rounded-r-2xl">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F6F1]">
              {filteredStaff.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-14 text-center text-sm text-[#6B756D]">
                    No staff members found.
                  </td>
                </tr>
              ) : (
                filteredStaff.map((u) => (
                  <tr key={u.id} className="hover:bg-[#F4F6F1]/70 transition-colors group">
                    <td className="px-4 py-4 whitespace-nowrap text-xs font-extrabold text-[#4E5851]">
                      #{u.id}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-bold text-[#0B0F0C]">
                      {u.email}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-[#4E5851]">
                      {u.business_name}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-xs">
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-bold ${getRoleBadge(
                          u.admin_role
                        )}`}
                      >
                        {!u.admin_role || u.admin_role === 'None'
                          ? 'Super Admin'
                          : u.admin_role}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-xs text-[#6B756D]">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminStaff;
