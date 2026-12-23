import React, { useState, useEffect } from 'react';
import {
  ShieldWarning as ShieldAlert,
  MagnifyingGlass as Search,
  CaretLeft as ChevronLeft,
  CaretRight as ChevronRight,
  Eye,
  X,
} from '@phosphor-icons/react';
import api from '../../../api/axios';

const AdminAuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Pagination state
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');

  // Modal state
  const [selectedPayload, setSelectedPayload] = useState(null);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
      setPage(1);
    }, 400);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  useEffect(() => {
    fetchLogs(page, debouncedSearchQuery);
  }, [page, debouncedSearchQuery]);

  const fetchLogs = async (pageNumber, filter) => {
    try {
      setLoading(true);
      const queryURL = `/api/kasisalienceadministration/audit-logs?page=${pageNumber}&per_page=50${
        filter ? `&action=${encodeURIComponent(filter)}` : ''
      }`;
      const res = await api.get(queryURL);
      setLogs(res.data.logs || []);
      setTotalPages(res.data.pages || 1);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch admin audit logs:', err);
      setError(err.response?.data?.message || 'Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
    setPage(1);
  };

  const formatAction = (action = '') => action.replace(/_/g, ' ');

  const renderActionBadge = (action = '') => {
    const actionStr = action.toLowerCase();
    let colorClass = 'bg-[#F4F6F1] text-[#4E5851]';

    if (actionStr.includes('login') || actionStr.includes('success') || actionStr.includes('paid')) {
      colorClass = 'bg-[#CCF4E8] text-[#0F5533]';
    } else if (actionStr.includes('delete') || actionStr.includes('ban')) {
      colorClass = 'bg-[#FEF3F2] text-[#D92D20]';
    } else if (actionStr.includes('create') || actionStr.includes('add') || actionStr.includes('initialized')) {
      colorClass = 'bg-[#E6F89C] text-[#0B0F0C]';
    } else if (actionStr.includes('update') || actionStr.includes('change') || actionStr.includes('impersonate')) {
      colorClass = 'bg-[#FEF6E6] text-[#B45309]';
    }

    return (
      <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold tracking-wider uppercase ${colorClass}`}>
        {formatAction(action)}
      </span>
    );
  };

  if (error) {
    return (
      <div className="min-h-[55vh] flex items-center justify-center p-6">
        <div className="bg-white p-8 rounded-[28px] shadow-[0_14px_40px_rgba(11,15,12,0.06)] text-center max-w-md w-full">
          <div className="w-12 h-12 rounded-full bg-[#FEF3F2] text-[#D92D20] flex items-center justify-center mx-auto mb-3">
            <ShieldAlert size={24} />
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
            Global Audit Logs
          </h1>
          <p className="text-sm text-[#6B756D] mt-1">
            Immutable, system-wide ledger of critical security and monetary events.
          </p>
        </div>

        <div className="relative w-full md:w-88">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B756D] w-4 h-4" />
          <input
            type="text"
            placeholder="Search action, email, vendor, IP or payload..."
            value={searchQuery}
            onChange={handleSearch}
            className="w-full pl-11 pr-4 py-2.5 bg-white rounded-full text-sm text-[#0B0F0C] placeholder-[#8A948D] shadow-[0_4px_18px_rgba(11,15,12,0.04)] focus:outline-none focus:ring-2 focus:ring-[#1A7A4A]/20 transition-all"
          />
        </div>
      </div>

      {/* Monetra Logs Table Card */}
      <div className="bg-white rounded-[28px] p-5 sm:p-7 shadow-[0_10px_32px_rgba(11,15,12,0.04)]">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-full bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center">
              <ShieldAlert size={18} weight="bold" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-[#0B0F0C]">Security & Event Stream</h2>
              <p className="text-[11px] text-[#6B756D]">Page {page} of {totalPages}</p>
            </div>
          </div>

          <span className="bg-[#F4F6F1] text-[#4E5851] text-xs font-bold px-3.5 py-1.5 rounded-full">
            50 per page
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F4F6F1] text-[11px] font-bold text-[#6B756D] uppercase tracking-wider">
                <th className="px-4 py-3.5 rounded-l-2xl">Timestamp</th>
                <th className="px-4 py-3.5">User</th>
                <th className="px-4 py-3.5">Action</th>
                <th className="px-4 py-3.5">IP Address</th>
                <th className="px-4 py-3.5 rounded-r-2xl text-right">Payload</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F6F1]">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-14 text-center text-[#6B756D]">
                    <div className="flex justify-center items-center">
                      <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-[#1A7A4A]" />
                    </div>
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-14 text-center text-sm text-[#6B756D]">
                    No audit records found.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#F4F6F1]/70 transition-colors">
                    <td className="px-4 py-4 whitespace-nowrap text-xs text-[#6B756D] font-mono">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-4">
                      {log.user ? (
                        <div>
                          <div className="text-sm font-bold text-[#0B0F0C]">{log.user.business_name}</div>
                          <div className="text-xs text-[#6B756D]">
                            ID: {log.user.id} | {log.user.email}
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-[#8A948D] italic">System / Unknown</span>
                      )}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">{renderActionBadge(log.action)}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-xs font-mono text-[#4E5851]">
                      {log.ip_address || 'N/A'}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-right">
                      <button
                        onClick={() =>
                          setSelectedPayload({ action: log.action, details: log.resource_details })
                        }
                        disabled={!log.resource_details}
                        className="w-8 h-8 rounded-full bg-[#F4F6F1] hover:bg-[#DBF361] text-[#0B0F0C] inline-flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                        title="View JSON Payload"
                      >
                        <Eye size={15} weight="bold" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {!loading && totalPages > 1 && (
          <div className="pt-5 mt-3 border-t border-[#F4F6F1] flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs font-medium text-[#6B756D]">
              Showing page <span className="font-extrabold text-[#0B0F0C]">{page}</span> of{' '}
              <span className="font-extrabold text-[#0B0F0C]">{totalPages}</span>
            </span>

            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 rounded-full bg-[#F4F6F1] hover:bg-[#ECEFE8] text-[#0B0F0C] disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft size={14} weight="bold" /> Prev
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 rounded-full bg-[#0B0F0C] hover:bg-[#1A7A4A] text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                Next <ChevronRight size={14} weight="bold" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Payload Modal */}
      {selectedPayload && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#0B0F0C]/50 backdrop-blur-xs">
          <div className="bg-white rounded-[28px] shadow-[0_24px_60px_rgba(11,15,12,0.18)] w-full max-w-2xl overflow-hidden flex flex-col max-h-[88vh]">
            <div className="px-6 py-5 border-b border-[#F4F6F1] flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-[#0B0F0C]">Audit Payload Details</h3>
                <p className="text-xs text-[#6B756D] font-mono mt-0.5">{selectedPayload.action}</p>
              </div>
              <button
                onClick={() => setSelectedPayload(null)}
                className="w-9 h-9 flex items-center justify-center text-[#6B756D] hover:text-[#0B0F0C] bg-[#F4F6F1] hover:bg-[#ECEFE8] rounded-full transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              <pre className="text-xs p-5 rounded-[20px] bg-[#0B0F0C] text-[#DBF361] font-mono overflow-x-auto whitespace-pre-wrap leading-relaxed">
                {(() => {
                  try {
                    const parsed =
                      typeof selectedPayload.details === 'string'
                        ? JSON.parse(selectedPayload.details)
                        : selectedPayload.details;
                    return JSON.stringify(parsed, null, 2);
                  } catch {
                    return String(selectedPayload.details);
                  }
                })()}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAuditLogs;
