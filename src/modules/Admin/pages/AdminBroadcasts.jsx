import React, { useState, useEffect } from 'react';
import {
  Megaphone,
  Plus,
  X,
  Power,
  CircleNotch as Loader2,
  Info,
  Warning as AlertTriangle,
  CheckCircle,
  DotsThree,
} from '@phosphor-icons/react';
import api from '../../../api/axios';

const AdminBroadcasts = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isDrafting, setIsDrafting] = useState(false);
  const [formData, setFormData] = useState({ title: '', message: '', type: 'info', is_active: false });
  const [submitLoading, setSubmitLoading] = useState(false);

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/kasisalienceadministration/announcements');
      if (res.data.status === 'success') {
        setAnnouncements(res.data.data || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load broadcasts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitLoading(true);
      const payload = { ...formData, is_active: true };
      await api.post('/api/kasisalienceadministration/announcements', payload);
      setIsDrafting(false);
      setFormData({ title: '', message: '', type: 'info', is_active: false });
      fetchAnnouncements();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to publish broadcast');
    } finally {
      setSubmitLoading(false);
    }
  };

  const toggleStatus = async (id) => {
    try {
      await api.post(`/api/kasisalienceadministration/announcements/${id}/toggle`);
      fetchAnnouncements();
    } catch {
      setError('Failed to toggle broadcast status');
    }
  };

  const getIconBadge = (type) => {
    switch (type) {
      case 'warning':
        return (
          <span className="w-9 h-9 rounded-full bg-[#FEF6E6] text-[#B45309] flex items-center justify-center shrink-0">
            <AlertTriangle size={18} weight="bold" />
          </span>
        );
      case 'success':
        return (
          <span className="w-9 h-9 rounded-full bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center shrink-0">
            <CheckCircle size={18} weight="bold" />
          </span>
        );
      default:
        return (
          <span className="w-9 h-9 rounded-full bg-[#F4F6F1] text-[#0B0F0C] flex items-center justify-center shrink-0">
            <Info size={18} weight="bold" />
          </span>
        );
    }
  };

  const liveCount = announcements.filter((a) => a.is_active).length;
  const archivedCount = announcements.length - liveCount;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Monetra Editorial Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-[30px] font-extrabold text-[#0B0F0C] tracking-tight">
            Global Broadcasts
          </h1>
          <p className="text-[#6B756D] text-sm mt-1">
            Push real-time system alerts to all users across the platform.
          </p>
        </div>

        <button
          onClick={() => setIsDrafting(!isDrafting)}
          className={`px-5 py-2.5 rounded-full text-sm font-extrabold transition-all flex items-center gap-2 cursor-pointer ${
            isDrafting
              ? 'bg-white text-[#0B0F0C] shadow-[0_4px_18px_rgba(11,15,12,0.04)] hover:bg-[#ECEFE8]'
              : 'bg-[#DBF361] text-[#0B0F0C] hover:brightness-95 shadow-[0_6px_20px_rgba(11,15,12,0.06)]'
          }`}
        >
          {isDrafting ? <X size={17} weight="bold" /> : <Plus size={17} weight="bold" />}
          {isDrafting ? 'Cancel Draft' : 'New Broadcast'}
        </button>
      </div>

      {/* Monetra Bento Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-[24px] p-5 shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-[#F4F6F1] text-[#0B0F0C] flex items-center justify-center">
                <Megaphone size={18} weight="bold" />
              </span>
              <span className="text-xs font-bold text-[#4E5851]">Total Broadcasts</span>
            </div>
            <DotsThree size={20} className="text-[#8A948D]" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-[#0B0F0C]">{announcements.length}</span>
            <span className="text-[11px] font-bold text-[#6B756D]">All alerts</span>
          </div>
        </div>

        <div className="bg-white rounded-[24px] p-5 shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center">
                <CheckCircle size={18} weight="bold" />
              </span>
              <span className="text-xs font-bold text-[#4E5851]">Live Banners</span>
            </div>
            <DotsThree size={20} className="text-[#8A948D]" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-[#1A7A4A]">{liveCount}</span>
            <span className="text-[11px] font-bold text-[#1A7A4A] bg-[#CCF4E8]/60 px-2.5 py-0.5 rounded-full">
              Active now
            </span>
          </div>
        </div>

        <div className="bg-white rounded-[24px] p-5 shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-[#E6F89C] text-[#0B0F0C] flex items-center justify-center">
                <Power size={18} weight="bold" />
              </span>
              <span className="text-xs font-bold text-[#4E5851]">Archived</span>
            </div>
            <DotsThree size={20} className="text-[#8A948D]" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-[#0B0F0C]">{archivedCount}</span>
            <span className="text-[11px] font-bold text-[#6B756D]">Offline</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-[#FEF3F2] text-[#D92D20] rounded-[22px] text-sm font-medium">{error}</div>
      )}

      {isDrafting && (
        <div className="bg-white p-6 sm:p-7 rounded-[28px] shadow-[0_10px_32px_rgba(11,15,12,0.04)]">
          <h2 className="text-lg font-extrabold text-[#0B0F0C] mb-4">Draft New Broadcast</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#6B756D] uppercase tracking-wider mb-1.5">
                  Alert Title
                </label>
                <input
                  required
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl bg-[#F4F6F1] focus:bg-white focus:ring-2 focus:ring-[#1A7A4A]/20 outline-none text-[#0B0F0C] text-sm font-semibold transition-all"
                  placeholder="e.g. Scheduled Maintenance"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#6B756D] uppercase tracking-wider mb-1.5">
                  Banner Type
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl bg-[#F4F6F1] focus:bg-white focus:ring-2 focus:ring-[#1A7A4A]/20 outline-none text-[#0B0F0C] text-sm font-semibold transition-all"
                >
                  <option value="info">Information (Blue)</option>
                  <option value="warning">Warning (Yellow)</option>
                  <option value="success">Success (Green)</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#6B756D] uppercase tracking-wider mb-1.5">
                Description Message
              </label>
              <textarea
                required
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full px-4 py-3 rounded-2xl bg-[#F4F6F1] focus:bg-white focus:ring-2 focus:ring-[#1A7A4A]/20 outline-none min-h-[110px] text-[#0B0F0C] text-sm transition-all"
                placeholder="Write your broadcast message here..."
              />
            </div>
            <button
              disabled={submitLoading}
              type="submit"
              className="w-full md:w-auto px-7 py-3 bg-[#DBF361] hover:brightness-95 text-[#0B0F0C] rounded-full font-extrabold text-sm transition-all flex items-center gap-2 justify-center disabled:opacity-50 cursor-pointer"
            >
              {submitLoading ? <Loader2 size={18} className="animate-spin" /> : <Megaphone size={18} weight="bold" />}
              Publish Now
            </button>
          </form>
        </div>
      )}

      {/* Monetra Broadcasts Table Card */}
      <div className="bg-white rounded-[28px] p-5 sm:p-7 shadow-[0_10px_32px_rgba(11,15,12,0.04)]">
        {loading ? (
          <div className="flex justify-center py-14">
            <Loader2 className="w-8 h-8 animate-spin text-[#1A7A4A]" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F4F6F1] text-[11px] font-bold text-[#6B756D] uppercase tracking-wider">
                  <th className="px-4 py-3.5 rounded-l-2xl">Broadcast</th>
                  <th className="px-4 py-3.5">Message</th>
                  <th className="px-4 py-3.5">Date Posted</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 rounded-r-2xl text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4F6F1]">
                {announcements.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F4F6F1]/70 transition-colors">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        {getIconBadge(item.type)}
                        <span className="font-bold text-sm text-[#0B0F0C] whitespace-nowrap">
                          {item.title}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 max-w-md truncate text-sm text-[#4E5851]">{item.message}</td>
                    <td className="px-4 py-4 text-xs text-[#6B756D] whitespace-nowrap">
                      {new Date(item.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`px-3 py-1 text-[11px] font-bold uppercase rounded-full whitespace-nowrap ${
                          item.is_active ? 'bg-[#CCF4E8] text-[#0F5533]' : 'bg-[#F4F6F1] text-[#6B756D]'
                        }`}
                      >
                        {item.is_active ? 'Live' : 'Archived'}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <button
                        onClick={() => toggleStatus(item.id)}
                        className={`w-9 h-9 rounded-full inline-flex items-center justify-center transition-colors cursor-pointer ${
                          item.is_active
                            ? 'bg-[#FEF3F2] text-[#D92D20] hover:brightness-95'
                            : 'bg-[#CCF4E8] text-[#1A7A4A] hover:brightness-95'
                        }`}
                        title={item.is_active ? 'Take Offline' : 'Make Live'}
                      >
                        <Power size={17} weight="bold" />
                      </button>
                    </td>
                  </tr>
                ))}
                {announcements.length === 0 && (
                  <tr>
                    <td colSpan="5" className="p-12 text-center text-sm text-[#6B756D]">
                      No broadcasts found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminBroadcasts;
