import React, { useState, useEffect } from 'react';
import {
  Users,
  MagnifyingGlass as Search,
  X,
  Phone,
  Medal as Award,
  TrendUp as TrendingUp,
  Warning as AlertTriangle,
  Crown,
  DotsThree,
} from '@phosphor-icons/react';
import api from '../../../api/axios';
import { useToast } from '../../../context/ToastContext';
import Offcanvas from '../../../components/common/Offcanvas';

const CATEGORY_LABELS = {
  product_vendor: 'Product Vendor',
  service_provider: 'Service Provider',
  professional: 'Professional',
  investor: 'Investor',
  regular_user: 'Regular User',
};

const AdminWaitlist = () => {
  const [waitlist, setWaitlist] = useState([]);
  const [filteredWaitlist, setFilteredWaitlist] = useState([]);
  const [analyticsData, setAnalyticsData] = useState({
    platforms: {},
    struggles: {},
    heard_about: {},
    categories: {},
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const { addToast } = useToast();

  useEffect(() => {
    fetchWaitlist();
  }, []);

  const fetchWaitlist = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/kasisalienceadministration/waitlist');
      const data = response.data;
      if (data && data.entries) {
        setWaitlist(data.entries);
        setFilteredWaitlist(data.entries);
        setAnalyticsData(
          data.analytics || { platforms: {}, struggles: {}, heard_about: {}, categories: {} }
        );
      } else {
        setWaitlist(data || []);
        setFilteredWaitlist(data || []);
        setAnalyticsData({ platforms: {}, struggles: {}, heard_about: {}, categories: {} });
      }
    } catch (error) {
      console.error('Error fetching waitlist:', error);
      addToast('Failed to load waitlist entries.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEntry = async (entryId) => {
    if (
      !window.confirm(
        'Are you sure you want to permanently delete this candidate from the waitlist? This action cannot be undone.'
      )
    ) {
      return;
    }

    try {
      setDeletingId(entryId);
      await api.delete(`/api/kasisalienceadministration/waitlist/${entryId}`);
      addToast('Waitlist candidate deleted successfully.', 'success');
      setSelectedEntry(null);
      fetchWaitlist();
    } catch (error) {
      console.error('Error deleting waitlist entry:', error);
      addToast(error.response?.data?.message || 'Failed to delete waitlist candidate.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    const term = searchTerm.toLowerCase();
    const filtered = waitlist.filter(
      (entry) =>
        entry.name?.toLowerCase().includes(term) ||
        entry.email?.toLowerCase().includes(term) ||
        entry.phone_number?.toLowerCase().includes(term) ||
        entry.category?.toLowerCase().includes(term) ||
        entry.commerce_platform?.toLowerCase().includes(term) ||
        entry.heard_about?.toLowerCase().includes(term)
    );
    setFilteredWaitlist(filtered);
  }, [searchTerm, waitlist]);

  // Aggregate platforms for podium
  const platforms = analyticsData?.platforms || {};
  const sortedPlatforms = Object.entries(platforms)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const podiumData = [
    sortedPlatforms[1] || { name: 'N/A', count: 0 }, // 2nd Place
    sortedPlatforms[0] || { name: 'N/A', count: 0 }, // 1st Place
    sortedPlatforms[2] || { name: 'N/A', count: 0 }, // 3rd Place
  ];

  const struggles = analyticsData?.struggles || {};
  const totalEntries = waitlist.length || 1;
  const sortedStruggles = Object.entries(struggles)
    .map(([name, count]) => ({
      name: name || 'Other',
      count,
      percentage: Math.round((count / totalEntries) * 100),
    }))
    .sort((a, b) => b.count - a.count);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex justify-between items-center">
          <div className="h-8 w-56 bg-white rounded-full" />
          <div className="h-11 w-72 bg-white rounded-full" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-[24px] h-32" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-[28px] h-[290px]" />
          <div className="bg-white rounded-[28px] h-[290px]" />
        </div>
        <div className="bg-white rounded-[28px] h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Monetra Editorial Header + Floating Search Pill */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 select-none">
        <div>
          <h1 className="text-2xl sm:text-[30px] font-extrabold text-[#0B0F0C] tracking-tight">
            Kasi Beta Waitlist
          </h1>
          <p className="text-sm text-[#6B756D] mt-1">
            Review prospects & details for the Kasi Beta waitlist campaign
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B756D]" size={17} />
            <input
              type="text"
              placeholder="Search by name, email, category, platform..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-white rounded-full text-sm text-[#0B0F0C] placeholder-[#8A948D] shadow-[0_4px_18px_rgba(11,15,12,0.04)] focus:outline-none focus:ring-2 focus:ring-[#1A7A4A]/20 transition-all"
            />
          </div>

          <div className="px-4 py-2.5 bg-[#DBF361] text-[#0B0F0C] font-extrabold text-xs rounded-full flex items-center justify-center gap-2 shrink-0">
            <Users size={16} weight="bold" />
            {waitlist.length} Sign Ups
          </div>
        </div>
      </div>

      {/* Monetra KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 select-none">
        <div className="bg-white p-5 rounded-[24px] shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center">
                <Users size={18} weight="bold" />
              </span>
              <span className="text-xs font-bold text-[#4E5851]">Waitlist Size</span>
            </div>
            <DotsThree size={20} className="text-[#8A948D]" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-3xl font-extrabold text-[#0B0F0C] tracking-tight">
              {waitlist.length}
            </span>
            <span className="text-[11px] font-bold text-[#6B756D]">Total interested signups</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-[24px] shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-[#E6F89C] text-[#0B0F0C] flex items-center justify-center">
                <TrendingUp size={18} weight="bold" />
              </span>
              <span className="text-xs font-bold text-[#4E5851]">Primary Channel</span>
            </div>
            <DotsThree size={20} className="text-[#8A948D]" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-2xl font-extrabold text-[#0B0F0C] truncate">
              {sortedPlatforms[0]?.name || 'None'}
            </span>
            <span className="text-[11px] font-bold text-[#1A7A4A] bg-[#CCF4E8]/60 px-2.5 py-0.5 rounded-full shrink-0">
              {sortedPlatforms[0]?.count || 0} ({Math.round(((sortedPlatforms[0]?.count || 0) / totalEntries) * 100)}%)
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-[24px] shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-[#F4F6F1] text-[#0B0F0C] flex items-center justify-center">
                <Crown size={18} weight="bold" />
              </span>
              <span className="text-xs font-bold text-[#4E5851]">Key User Persona</span>
            </div>
            <DotsThree size={20} className="text-[#8A948D]" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-2xl font-extrabold text-[#0B0F0C] truncate">
              {sortedStruggles[0]?.name || 'None'}
            </span>
            <span className="text-[11px] font-bold text-[#4E5851] bg-[#F4F6F1] px-2.5 py-0.5 rounded-full shrink-0">
              {sortedStruggles[0]?.count || 0} ({sortedStruggles[0]?.percentage || 0}%)
            </span>
          </div>
        </div>
      </div>

      {/* Monetra Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 select-none">
        {/* Top Selling Channels — Monetra Rounded Pill Bars */}
        <div className="bg-white p-6 sm:p-7 rounded-[28px] shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#0B0F0C] flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center">
                  <Award size={16} weight="bold" />
                </span>
                Top Selling Channels
              </h3>
              <span className="text-[11px] font-bold text-[#6B756D] bg-[#F4F6F1] px-3 py-1 rounded-full">
                Top 3
              </span>
            </div>
            <p className="text-xs text-[#6B756D] mt-2">
              Primary platforms candidates currently utilize for conducting commerce.
            </p>
          </div>

          <div className="flex items-end justify-center gap-6 h-[225px] mt-6">
            {/* 2nd Place */}
            <div className="flex flex-col items-center w-24 sm:w-28">
              <span className="text-[11px] font-bold text-[#6B756D] mb-2">
                {podiumData[0].count} signups
              </span>
              <div
                className="w-16 sm:w-20 bg-[#ECEFE8] rounded-2xl flex flex-col justify-end items-center pb-3 transition-all"
                style={{ height: '98px' }}
              >
                <span className="text-lg font-extrabold text-[#4E5851]">#2</span>
              </div>
              <span className="text-xs font-bold text-[#0B0F0C] text-center truncate w-full mt-2.5">
                {podiumData[0].name}
              </span>
            </div>

            {/* 1st Place — Monetra Highlighted Lime Gradient Pill + Floating Dark Tooltip */}
            <div className="flex flex-col items-center w-28 sm:w-32">
              <div className="relative mb-2.5 bg-[#0B0F0C] text-white text-xs font-extrabold px-3.5 py-1.5 rounded-full shadow-md">
                {podiumData[1].count} signups
                <span className="absolute left-1/2 -bottom-1 -translate-x-1/2 w-2 h-2 bg-[#0B0F0C] rotate-45" />
              </div>
              <div
                className="w-20 sm:w-24 rounded-2xl flex flex-col justify-end items-center pb-4 shadow-[0_10px_24px_rgba(155,225,93,0.28)]"
                style={{
                  height: '146px',
                  background: 'linear-gradient(180deg, #DBF361 0%, #9BE15D 100%)',
                }}
              >
                <Crown size={18} weight="fill" className="text-[#0B0F0C] mb-1" />
                <span className="text-2xl font-extrabold text-[#0B0F0C]">#1</span>
              </div>
              <span className="text-xs font-extrabold text-[#0B0F0C] text-center truncate w-full mt-2.5">
                {podiumData[1].name}
              </span>
            </div>

            {/* 3rd Place */}
            <div className="flex flex-col items-center w-24 sm:w-28">
              <span className="text-[11px] font-bold text-[#6B756D] mb-2">
                {podiumData[2].count} signups
              </span>
              <div
                className="w-16 sm:w-20 bg-[#ECEFE8]/80 rounded-2xl flex flex-col justify-end items-center pb-3 transition-all"
                style={{ height: '70px' }}
              >
                <span className="text-base font-extrabold text-[#6B756D]">#3</span>
              </div>
              <span className="text-xs font-bold text-[#4E5851] text-center truncate w-full mt-2.5">
                {podiumData[2].name}
              </span>
            </div>
          </div>
        </div>

        {/* User Segment Distribution */}
        <div className="bg-white p-6 sm:p-7 rounded-[28px] shadow-[0_10px_32px_rgba(11,15,12,0.04)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#0B0F0C] flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-[#E6F89C] text-[#0B0F0C] flex items-center justify-center">
                  <Users size={16} weight="bold" />
                </span>
                User Segment Distribution
              </h3>
              <span className="text-[11px] font-bold text-[#6B756D] bg-[#F4F6F1] px-3 py-1 rounded-full">
                Personas
              </span>
            </div>
            <p className="text-xs text-[#6B756D] mt-2">
              Breakdown of registered waitlist candidates across different user personas.
            </p>
          </div>

          <div className="space-y-4 mt-6">
            {sortedStruggles.length > 0 ? (
              sortedStruggles.map((st, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-[#0B0F0C]">
                    <span className="truncate max-w-[70%]">{st.name}</span>
                    <span className="text-[#4E5851]">
                      {st.percentage}% ({st.count})
                    </span>
                  </div>
                  <div className="w-full h-3 bg-[#F4F6F1] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${Math.max(st.percentage, 4)}%`,
                        background:
                          idx === 0
                            ? 'linear-gradient(90deg, #1A7A4A 0%, #9BE15D 100%)'
                            : '#1A7A4A',
                      }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-[#6B756D] text-center py-10">No segments aggregated yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-[28px] p-5 sm:p-7 shadow-[0_10px_32px_rgba(11,15,12,0.04)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 select-none">
          <div>
            <h2 className="text-lg font-extrabold text-[#0B0F0C] tracking-tight">
              Registered Beta Candidates
            </h2>
            <p className="text-xs text-[#6B756D] mt-0.5">
              Click any row to examine detailed candidate profiles, shopping spend, and online biz orders.
            </p>
          </div>
          <span className="self-start sm:self-center bg-[#CCF4E8] text-[#0F5533] text-xs font-bold px-3.5 py-1.5 rounded-full">
            {filteredWaitlist.length} entries
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F4F6F1] text-[11px] font-bold text-[#6B756D] uppercase tracking-wider select-none">
                <th className="px-4 py-3.5 rounded-l-2xl">Date Joined</th>
                <th className="px-4 py-3.5">Candidate / Info</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Online Biz?</th>
                <th className="px-4 py-3.5 rounded-r-2xl">Main Platform</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F6F1]">
              {filteredWaitlist.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-14 text-center text-sm text-[#6B756D]">
                    No waitlist entries found.
                  </td>
                </tr>
              ) : (
                filteredWaitlist.map((entry) => (
                  <tr
                    key={entry.id}
                    onClick={() => setSelectedEntry(entry)}
                    className="hover:bg-[#F4F6F1]/70 cursor-pointer transition-colors group"
                  >
                    <td className="px-4 py-4 whitespace-nowrap text-xs text-[#6B756D]">
                      <div className="font-bold text-[#0B0F0C]">
                        {new Date(entry.created_at).toLocaleDateString()}
                      </div>
                      <div className="text-[11px] text-[#8A948D]">
                        {new Date(entry.created_at).toLocaleTimeString()}
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-full bg-[#F4F6F1] group-hover:bg-[#DBF361] text-[#0B0F0C] font-bold text-xs flex items-center justify-center transition-colors shrink-0">
                          {(entry.name || 'C').charAt(0).toUpperCase()}
                        </span>
                        <div>
                          <div className="font-bold text-sm text-[#0B0F0C] leading-none">
                            {entry.name}
                          </div>
                          <div className="text-xs text-[#6B756D] mt-1">{entry.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#F4F6F1] text-[#0B0F0C]">
                        {entry.category
                          ? CATEGORY_LABELS[entry.category] || entry.category
                          : 'Regular User'}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                          entry.runs_online_biz === 'Yes'
                            ? 'bg-[#CCF4E8] text-[#0F5533]'
                            : 'bg-[#F4F6F1] text-[#6B756D]'
                        }`}
                      >
                        {entry.runs_online_biz || 'No'}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#E6F89C] text-[#0B0F0C]">
                        {entry.commerce_platform || entry.primary_platform || 'None'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-out Offcanvas for Waitlist Entry Details */}
      <Offcanvas
        isOpen={Boolean(selectedEntry)}
        onClose={() => setSelectedEntry(null)}
        zIndexClass="z-[160]"
        maxWidthClass="max-w-[480px]"
        panelClassName="text-left"
        surfaceClassName="bg-white border-[#ECEFE8]"
      >
        {selectedEntry && (
          <>
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-[#F4F6F1] bg-white shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center">
                  <Users size={20} weight="bold" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-[#0B0F0C]">Waitlist Assessment</h2>
                  <p className="text-xs text-[#6B756D]">Prospect ID: #{selectedEntry.id}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedEntry(null)}
                className="w-9 h-9 flex items-center justify-center text-[#6B756D] hover:text-[#0B0F0C] bg-[#F4F6F1] hover:bg-[#ECEFE8] rounded-full transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* Identity Display */}
              <div className="text-center py-6 px-4 bg-[#F4F6F1] rounded-[24px] select-none">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-[#1A7A4A] font-extrabold text-2xl mx-auto mb-3 shadow-2xs">
                  {(selectedEntry.name || 'C').charAt(0).toUpperCase()}
                </div>
                <h1 className="text-xl font-extrabold text-[#0B0F0C] tracking-tight leading-none">
                  {selectedEntry.name}
                </h1>
                <p className="text-xs text-[#6B756D] font-medium mt-1.5">{selectedEntry.email}</p>
              </div>

              {/* Commerce Assessment */}
              <div className="bg-[#F4F6F1]/60 rounded-[22px] p-5 space-y-4">
                <h4 className="text-[11px] font-bold text-[#6B756D] uppercase tracking-wider">
                  Commerce Assessment
                </h4>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] font-bold text-[#6B756D] uppercase tracking-wider mb-1">
                      User Category
                    </p>
                    <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold bg-white text-[#0B0F0C]">
                      {selectedEntry.category
                        ? CATEGORY_LABELS[selectedEntry.category] || selectedEntry.category
                        : 'Regular User'}
                    </span>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-[#6B756D] uppercase tracking-wider mb-1">
                      Online Business?
                    </p>
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-[11px] font-bold ${
                        selectedEntry.runs_online_biz === 'Yes'
                          ? 'bg-[#CCF4E8] text-[#0F5533]'
                          : 'bg-white text-[#6B756D]'
                      }`}
                    >
                      {selectedEntry.runs_online_biz || 'No'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[#E4E8DF]">
                  <div>
                    <p className="text-[10px] font-bold text-[#6B756D] uppercase tracking-wider mb-1">
                      Commerce Channel
                    </p>
                    <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold bg-[#E6F89C] text-[#0B0F0C]">
                      {selectedEntry.commerce_platform || selectedEntry.primary_platform || 'None'}
                    </span>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-[#6B756D] uppercase tracking-wider mb-1">
                      Lead Source
                    </p>
                    <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold bg-white text-[#0B0F0C]">
                      {selectedEntry.heard_about || 'Other'}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#E4E8DF]">
                  {selectedEntry.business_orders && selectedEntry.business_orders !== 'None' ? (
                    <div>
                      <p className="text-[10px] font-bold text-[#6B756D] uppercase tracking-wider">
                        Monthly Volume (Orders/Bookings)
                      </p>
                      <p className="text-sm font-extrabold text-[#0B0F0C] mt-0.5">
                        {selectedEntry.business_orders}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-[10px] font-bold text-[#6B756D] uppercase tracking-wider">
                        Monthly Online Shopping Spend
                      </p>
                      <p className="text-sm font-extrabold text-[#0B0F0C] mt-0.5">
                        {selectedEntry.customer_spend || 'Not provided'}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Contact Discovery */}
              <div className="flex items-center justify-between bg-[#F4F6F1] p-4 rounded-[22px]">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-[#CCF4E8] text-[#1A7A4A] rounded-full flex items-center justify-center">
                    <Phone size={18} weight="bold" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-[#6B756D] uppercase tracking-wider">
                      WhatsApp Contact
                    </p>
                    <p className="text-sm font-bold text-[#0B0F0C]">{selectedEntry.phone_number}</p>
                  </div>
                </div>
                {selectedEntry.phone_number && (
                  <a
                    href={`https://wa.me/${selectedEntry.phone_number.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-[#1A7A4A] hover:brightness-95 text-white text-xs font-extrabold rounded-full transition-all cursor-pointer no-underline"
                  >
                    Message Candidate
                  </a>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="p-5 border-t border-[#F4F6F1] bg-white flex gap-3 select-none shrink-0">
              <button
                onClick={() => setSelectedEntry(null)}
                className="flex-1 py-3 bg-[#F4F6F1] hover:bg-[#ECEFE8] text-[#0B0F0C] font-bold rounded-full transition-all cursor-pointer text-xs text-center"
              >
                Dismiss Panel
              </button>
              <button
                onClick={() => handleDeleteEntry(selectedEntry.id)}
                disabled={deletingId === selectedEntry.id}
                className="py-3 px-5 bg-[#FEF3F2] hover:bg-[#D92D20] text-[#D92D20] hover:text-white font-bold rounded-full text-center cursor-pointer transition-all disabled:opacity-50 text-xs flex items-center justify-center gap-1.5"
              >
                <AlertTriangle size={15} weight="bold" />
                <span>{deletingId === selectedEntry.id ? 'Deleting...' : 'Delete Candidate'}</span>
              </button>
            </div>
          </>
        )}
      </Offcanvas>
    </div>
  );
};

export default AdminWaitlist;
